import React, { createContext, useContext, useState, ReactNode, useEffect } from "react";
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Receipt, RefundRequest, RefundStatus, MOCK_RECEIPTS } from '@/constants/mockData';
import {
  FamilyContact,
  RemittanceOnboardingData,
  SenderLocation,
  loadRemittanceOnboardingData,
  saveRemittanceOnboardingData,
  loadDollarName,
  saveDollarName,
  loadFamilyContacts,
  saveFamilyContacts,
  DOLLAR_NAME_KEY,
  FAMILY_CONTACTS_KEY,
  REMITTANCE_ONBOARDING_KEY,
  resetOnboardingStage1,
} from '@/utils/onboardingData';

// Wallet Transaction Types
export interface WalletTransaction {
  id: string;
  type: 'send' | 'receive';
  amount: number;
  merchant: string;
  date: Date;
  status: 'pending' | 'confirmed';
}

export type ThemePreference = 'light' | 'dark' | 'system' | 'blueDolla';

// Badge NFT Types - Authority comes from holding specific CashToken NFT categories
export type BadgeType = 'employee' | 'manager' | 'owner';

// Legacy alias for backward compatibility
export type StaffRole = BadgeType;

// Badge NFT Configuration - Each badge type has a distinct token category
export const BADGE_CONFIG: Record<BadgeType, { 
  label: string; 
  icon: string; 
  color: string;
  tokenCategory: string;
  description: string;
  refundLimit: number;
  velocityBlocks: number;
}> = {
  employee: { 
    label: 'Employee', 
    icon: 'user', 
    color: '#F59E0B',
    tokenCategory: 'employee_badge_category',
    description: 'Standard refund authority',
    refundLimit: 50,
    velocityBlocks: 10,
  },
  manager: { 
    label: 'Manager', 
    icon: 'shield', 
    color: '#3B82F6',
    tokenCategory: 'manager_badge_category',
    description: 'Elevated refund authority',
    refundLimit: 500,
    velocityBlocks: 0,
  },
  owner: { 
    label: 'Owner', 
    icon: 'key', 
    color: '#8B5CF6',
    tokenCategory: 'owner_badge_category',
    description: 'Full vault access',
    refundLimit: Infinity,
    velocityBlocks: 0,
  },
};

// Legacy alias for backward compatibility
export const STAFF_ROLE_CONFIG = BADGE_CONFIG;

// Cash Register State - The Rolling Cash Register (P2SH Smart Contract)
export interface VaultState {
  balance: number;
  lastRefundBlockHeight: number;
  currentBlockHeight: number;
  dailyRefundsProcessed: number;
  isVelocityLocked: boolean;
  blocksUntilUnlock: number;
}

interface RefundSession {
  status: 'idle' | 'customer_qr_generated' | 'merchant_scanned' | 'merchant_configuring' | 'merchant_qr_generated' | 'customer_scanning' | 'customer_confirmed' | 'completed';
  receiptId: string | null;
  customerToken: string | null;
  merchantToken: string | null;
  refundAmount: number | null;
  originalAmount: number | null;
  merchantName: string | null;
  timestamp: number | null;
}

interface AppContextType {
  appMode: "wallet" | "pos" | null;
  setAppMode: (mode: "wallet" | "pos" | null) => void;
  resetAppMode: () => void;
  viewMode: "beginner" | "advanced";
  setViewMode: (mode: "beginner" | "advanced") => void;
  posViewMode: "beginner" | "advanced";
  setPosViewMode: (mode: "beginner" | "advanced") => void;
  themePreference: ThemePreference;
  setThemePreference: (preference: ThemePreference) => void;
  savingsMode: boolean;
  setSavingsMode: (enabled: boolean) => void;
  autoNFTReceipts: boolean;
  setAutoNFTReceipts: (enabled: boolean) => void;
  showBCH: boolean;
  setShowBCH: (show: boolean) => void;
  // Wallet Balance
  walletBalance: number;
  incomingFunds: { amount: number; timestamp: number } | null;
  addFunds: (amount: number) => void;
  sendFunds: (amount: number, recipient: string) => boolean;
  mergeIncomingFunds: () => void;
  // ROSCA Collection
  roscaBalance: number;
  roscaAddress: string;
  addToRosca: (amount: number) => void;
  sendFromRosca: (amount: number, recipient: string) => boolean;
  // Seed phrase backup
  hasBackedUpSeedPhrase: boolean;
  setHasBackedUpSeedPhrase: (backed: boolean) => void;
  // Wallet transactions
  transactions: WalletTransaction[];
  addTransaction: (type: 'send' | 'receive', amount: number, merchant: string) => void;
  // Badge NFT (Token-Based Access Control)
  badgeType: BadgeType;
  setBadgeType: (badge: BadgeType) => void;
  badgeConfig: typeof BADGE_CONFIG[BadgeType];
  // Legacy aliases
  staffRole: StaffRole;
  setStaffRole: (role: StaffRole) => void;
  isManagerOrAbove: boolean;
  isOwner: boolean;
  // Cash Register State (Rolling Cash Register)
  vaultState: VaultState;
  canProcessRefund: (amount: number) => boolean;
  getVelocityCooldown: () => { isLocked: boolean; blocksRemaining: number; estimatedMinutes: number };
  receipts: Receipt[];
  submitRefundRequest: (receiptId: string, reason: string, amount: number) => void;
  approveRefund: (receiptId: string, merchantNote?: string) => void;
  rejectRefund: (receiptId: string, merchantNote?: string) => void;
  processRefund: (receiptId: string) => void;
  processRefundTransaction: (receiptId: string, refundAmount: number) => void;
  refundSession: RefundSession;
  beginCustomerRefund: (receiptId: string) => void;
  setMerchantScanned: () => void;
  merchantConfigureRefund: (amount: number) => void;
  completeRefund: () => void;
  resetRefundSession: () => void;
  // Remittance features
  dollarName: string | null;
  setDollarName: (name: string) => void;
  familyContacts: FamilyContact[];
  addFamilyContact: (contact: Omit<FamilyContact, 'id' | 'invitedAt' | 'status'>) => Promise<void>;
  updateFamilyContactStatus: (id: string, status: 'invited' | 'pending' | 'active') => void;
  sendReminder: (contactId: string) => void;
  remittanceProfile: RemittanceOnboardingData | null;
  setRemittanceProfile: (data: RemittanceOnboardingData) => void;
  logout: () => Promise<void>;
}

const AppContext = createContext<AppContextType | undefined>(undefined);
const DISPLAY_MODE_KEY = '@musd_wallet_display_mode';
const POS_VIEW_MODE_KEY = '@musd_pos_view_mode';
const APP_MODE_KEY = '@musd_app_mode';
const THEME_PREFERENCE_KEY = '@musd_theme_preference';
const BADGE_TYPE_KEY = '@musd_badge_type';
// Legacy key alias
const STAFF_ROLE_KEY = BADGE_TYPE_KEY;

// Initial cash register state - simulated P2SH smart contract
const INITIAL_VAULT_STATE: VaultState = {
  balance: 2500.00,
  lastRefundBlockHeight: 875420,
  currentBlockHeight: 875432,
  dailyRefundsProcessed: 3,
  isVelocityLocked: false,
  blocksUntilUnlock: 0,
};

export function AppProvider({ children }: { children: ReactNode }) {
  const [appMode, setAppModeState] = useState<"wallet" | "pos" | null>(null);
  const [viewMode, setViewModeState] = useState<"beginner" | "advanced">("beginner");
  const [posViewMode, setPosViewModeState] = useState<"beginner" | "advanced">("beginner");
  const [themePreference, setThemePreferenceState] = useState<ThemePreference>('dark');
  const [savingsMode, setSavingsMode] = useState(false);
  const [autoNFTReceipts, setAutoNFTReceipts] = useState(true);
  const [showBCH, setShowBCH] = useState(false);
  const [walletBalance, setWalletBalance] = useState(0);
  const [incomingFunds, setIncomingFunds] = useState<{ amount: number; timestamp: number } | null>(null);
  const [hasBackedUpSeedPhrase, setHasBackedUpSeedPhrase] = useState(false);
  const [transactions, setTransactions] = useState<WalletTransaction[]>([]);
  
  // ROSCA Collection state
  const [roscaBalance, setRoscaBalance] = useState(125.50);
  const roscaAddress = "bitcoincash:qp4m2abcdefghijklmnopqrstuvwxyz123456789";
  const [badgeType, setBadgeTypeState] = useState<BadgeType>('employee');
  const [vaultState, setVaultState] = useState<VaultState>(INITIAL_VAULT_STATE);
  const [receipts, setReceipts] = useState<Receipt[]>(MOCK_RECEIPTS);

  // Remittance state
  const [dollarName, setDollarNameState] = useState<string | null>(null);
  const [familyContacts, setFamilyContacts] = useState<FamilyContact[]>([]);
  const [remittanceProfile, setRemittanceProfileState] = useState<RemittanceOnboardingData | null>(null);

  // Add funds to wallet (triggers incoming animation)
  const addFunds = (amount: number) => {
    setIncomingFunds({ amount, timestamp: Date.now() });
  };

  // Merge incoming funds into wallet balance (called after animation)
  const mergeIncomingFunds = () => {
    if (incomingFunds) {
      setWalletBalance(prev => prev + incomingFunds.amount);
      setIncomingFunds(null);
    }
  };

  // Send funds from wallet (deducts balance and records transaction)
  const sendFunds = (amount: number, recipient: string): boolean => {
    if (amount <= 0 || amount > walletBalance) {
      return false;
    }
    setWalletBalance(prev => prev - amount);
    addTransaction('send', amount, recipient || 'Unknown Recipient');
    return true;
  };

  // Add a transaction to history
  const addTransaction = (type: 'send' | 'receive', amount: number, merchant: string) => {
    const newTransaction: WalletTransaction = {
      id: `tx_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      type,
      amount,
      merchant,
      date: new Date(),
      status: 'confirmed',
    };
    setTransactions(prev => [newTransaction, ...prev]);
  };

  // Collection Box functions (internal names kept for backward compatibility)
  const addToRosca = (amount: number) => {
    if (amount > 0) {
      setRoscaBalance(prev => prev + amount);
    }
  };

  const sendFromRosca = (amount: number, recipient: string): boolean => {
    if (amount <= 0 || amount > roscaBalance) {
      return false;
    }
    setRoscaBalance(prev => prev - amount);
    addTransaction('send', amount, `Collection Box: ${recipient.slice(0, 20)}...`);
    return true;
  };

  // Legacy alias
  const staffRole = badgeType;
  const setStaffRoleState = setBadgeTypeState;

  // Derived values from badge type
  const badgeConfig = BADGE_CONFIG[badgeType];
  const isManagerOrAbove = badgeType === 'manager' || badgeType === 'owner';
  const isOwner = badgeType === 'owner';

  // Check if a refund can be processed based on badge limits and vault state
  const canProcessRefund = (amount: number): boolean => {
    const config = BADGE_CONFIG[badgeType];
    
    // Check badge limit
    if (amount > config.refundLimit) {
      return false;
    }
    
    // Check vault balance
    if (amount > vaultState.balance) {
      return false;
    }
    
    // Check velocity lock for employees
    if (badgeType === 'employee' && vaultState.isVelocityLocked) {
      return false;
    }
    
    return true;
  };

  // Get velocity cooldown information
  const getVelocityCooldown = () => {
    const config = BADGE_CONFIG[badgeType];
    
    // Managers and owners bypass velocity limits
    if (config.velocityBlocks === 0) {
      return { isLocked: false, blocksRemaining: 0, estimatedMinutes: 0 };
    }
    
    const blocksSinceLastRefund = vaultState.currentBlockHeight - vaultState.lastRefundBlockHeight;
    const blocksRemaining = Math.max(0, config.velocityBlocks - blocksSinceLastRefund);
    const isLocked = blocksRemaining > 0;
    
    // BCH averages ~10 minutes per block
    const estimatedMinutes = blocksRemaining * 10;
    
    return { isLocked, blocksRemaining, estimatedMinutes };
  };
  
  // Initialize refund session state
  const [refundSession, setRefundSession] = useState<RefundSession>({
    status: 'idle',
    receiptId: null,
    customerToken: null,
    merchantToken: null,
    refundAmount: null,
    originalAmount: null,
    merchantName: null,
    timestamp: null,
  });

  // Load app mode and display mode preference from AsyncStorage on mount
  useEffect(() => {
    const loadSettings = async () => {
      console.log('[AppContext] === LOADING SETTINGS FROM ASYNCSTORAGE ===');
      try {
        const storedAppMode = await AsyncStorage.getItem(APP_MODE_KEY);
        console.log('[AppContext] Stored app mode from AsyncStorage:', storedAppMode);
        
        if (storedAppMode) {
          console.log('[AppContext] Setting app mode from storage:', storedAppMode);
          setAppModeState(storedAppMode as "wallet" | "pos");
        } else {
          console.log('[AppContext] No app mode found in storage, will show selector');
        }
        
        const storedDisplayMode = await AsyncStorage.getItem(DISPLAY_MODE_KEY);
        console.log('[AppContext] Stored display mode from AsyncStorage:', storedDisplayMode);
        
        if (storedDisplayMode) {
          const mode = storedDisplayMode === 'advanced' ? 'advanced' : 'beginner';
          console.log('[AppContext] Setting view mode from storage:', mode);
          setViewModeState(mode);
          setShowBCH(mode === 'advanced');
        }

        const storedThemePreference = await AsyncStorage.getItem(THEME_PREFERENCE_KEY);
        console.log('[AppContext] Stored theme preference from AsyncStorage:', storedThemePreference);
        
        if (storedThemePreference && ['light', 'dark', 'system', 'blueDolla'].includes(storedThemePreference)) {
          console.log('[AppContext] Setting theme preference from storage:', storedThemePreference);
          setThemePreferenceState(storedThemePreference as ThemePreference);
        }

        const storedBadgeType = await AsyncStorage.getItem(STAFF_ROLE_KEY);
        console.log('[AppContext] Stored badge type from AsyncStorage:', storedBadgeType);
        
        if (storedBadgeType && ['employee', 'manager', 'owner'].includes(storedBadgeType)) {
          console.log('[AppContext] Setting badge type from storage:', storedBadgeType);
          setStaffRoleState(storedBadgeType as StaffRole);
        }
        
        const storedPosViewMode = await AsyncStorage.getItem(POS_VIEW_MODE_KEY);
        console.log('[AppContext] Stored POS view mode from AsyncStorage:', storedPosViewMode);
        
        if (storedPosViewMode && ['beginner', 'advanced'].includes(storedPosViewMode)) {
          console.log('[AppContext] Setting POS view mode from storage:', storedPosViewMode);
          setPosViewModeState(storedPosViewMode as 'beginner' | 'advanced');
        }

        // Load remittance data
        const storedDollarName = await loadDollarName();
        console.log('[AppContext] Stored dollar name from AsyncStorage:', storedDollarName);
        if (storedDollarName) {
          console.log('[AppContext] Setting dollar name from storage:', storedDollarName);
          setDollarNameState(storedDollarName);
        }

        const storedFamilyContacts = await loadFamilyContacts();
        console.log('[AppContext] Stored family contacts from AsyncStorage:', storedFamilyContacts.length, 'contacts');
        if (storedFamilyContacts.length > 0) {
          console.log('[AppContext] Setting family contacts from storage');
          setFamilyContacts(storedFamilyContacts);
        }

        const storedRemittanceProfile = await loadRemittanceOnboardingData();
        console.log('[AppContext] Stored remittance profile from AsyncStorage:', storedRemittanceProfile ? 'found' : 'not found');
        if (storedRemittanceProfile) {
          console.log('[AppContext] Setting remittance profile from storage');
          setRemittanceProfileState(storedRemittanceProfile);
        }
        
        console.log('[AppContext] === SETTINGS LOADED SUCCESSFULLY ===');
      } catch (error) {
        console.error('[AppContext] Error loading settings from AsyncStorage:', error);
      }
    };
    loadSettings();
  }, []);

  // Save app mode preference when it changes
  const setAppMode = async (mode: "wallet" | "pos" | null) => {
    console.log('[AppContext] === SAVING APP MODE ===');
    console.log('[AppContext] New mode:', mode);
    console.log('[AppContext] Previous mode:', appMode);
    
    // Update state first
    setAppModeState(mode);
    console.log('[AppContext] State updated to:', mode);
    
    // Save to or clear from AsyncStorage
    try {
      if (mode === null) {
        console.log('[AppContext] Clearing app mode from AsyncStorage');
        await AsyncStorage.removeItem(APP_MODE_KEY);
        console.log('[AppContext] Successfully cleared mode from AsyncStorage');
      } else {
        console.log('[AppContext] Saving to AsyncStorage with key:', APP_MODE_KEY);
        await AsyncStorage.setItem(APP_MODE_KEY, mode);
        console.log('[AppContext] Successfully saved mode to AsyncStorage');
        
        // Verify it was saved
        const verifyMode = await AsyncStorage.getItem(APP_MODE_KEY);
        console.log('[AppContext] Verification - saved mode:', verifyMode);
      }
      console.log('[AppContext] === APP MODE SAVE COMPLETED ===');
    } catch (error) {
      console.error('[AppContext] Error updating app mode in AsyncStorage:', error);
    }
  };

  // Reset app mode to show selector
  const resetAppMode = async () => {
    console.log('[AppContext] Resetting app mode to null');
    await setAppMode(null);
  };

  // Logout - clears all user data and onboarding
  const logout = async () => {
    console.log('[AppContext] === LOGOUT STARTED ===');
    try {
      // Clear onboarding data
      await resetOnboardingStage1();
      
      // Clear remittance profile and family contacts
      setDollarNameState(null);
      setRemittanceProfileState(null);
      setFamilyContacts([]);
      
      // Clear from storage
      await AsyncStorage.removeItem(DOLLAR_NAME_KEY);
      await AsyncStorage.removeItem(REMITTANCE_ONBOARDING_KEY);
      await AsyncStorage.removeItem(FAMILY_CONTACTS_KEY);
      
      // Reset app mode to show selector
      await setAppMode(null);
      
      console.log('[AppContext] === LOGOUT COMPLETED ===');
    } catch (error) {
      console.error('[AppContext] Error during logout:', error);
    }
  };

  // Save display mode preference when it changes
  const setViewMode = async (mode: "beginner" | "advanced") => {
    setViewModeState(mode);
    setShowBCH(mode === 'advanced');
    try {
      await AsyncStorage.setItem(DISPLAY_MODE_KEY, mode === 'advanced' ? 'advanced' : 'simple');
    } catch (error) {
      console.error('Error saving display mode:', error);
    }
  };

  // Save POS display mode preference when it changes
  const setPosViewMode = async (mode: "beginner" | "advanced") => {
    console.log('[AppContext] Setting POS view mode to:', mode);
    setPosViewModeState(mode);
    try {
      await AsyncStorage.setItem(POS_VIEW_MODE_KEY, mode);
      console.log('[AppContext] POS view mode saved successfully');
    } catch (error) {
      console.error('[AppContext] Error saving POS view mode:', error);
    }
  };

  // Save theme preference when it changes
  const setThemePreference = async (preference: ThemePreference) => {
    console.log('[AppContext] Setting theme preference to:', preference);
    setThemePreferenceState(preference);
    try {
      await AsyncStorage.setItem(THEME_PREFERENCE_KEY, preference);
      console.log('[AppContext] Theme preference saved successfully');
    } catch (error) {
      console.error('[AppContext] Error saving theme preference:', error);
    }
  };

  // Save badge type when it changes
  const setBadgeType = async (badge: BadgeType) => {
    console.log('[AppContext] Setting badge type to:', badge);
    setBadgeTypeState(badge);
    try {
      await AsyncStorage.setItem(BADGE_TYPE_KEY, badge);
      console.log('[AppContext] Badge type saved successfully');
    } catch (error) {
      console.error('[AppContext] Error saving badge type:', error);
    }
  };

  // Legacy alias for backward compatibility
  const setStaffRole = setBadgeType;

  // Remittance functions
  const setDollarName = async (name: string) => {
    console.log('[AppContext] Setting dollar name to:', name);
    setDollarNameState(name);
    try {
      await saveDollarName(name);
      console.log('[AppContext] Dollar name saved successfully');
    } catch (error) {
      console.error('[AppContext] Error saving dollar name:', error);
    }
  };

  const addFamilyContactToState = async (contact: Omit<FamilyContact, 'id' | 'invitedAt' | 'status'>) => {
    console.log('[AppContext] Adding family contact:', contact.name);
    const newContact: FamilyContact = {
      ...contact,
      id: `contact_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      status: 'invited',
      invitedAt: new Date().toISOString(),
    };
    const updatedContacts = [...familyContacts, newContact];
    setFamilyContacts(updatedContacts);
    try {
      await saveFamilyContacts(updatedContacts);
      console.log('[AppContext] Family contact added successfully:', newContact.id);
    } catch (error) {
      console.error('[AppContext] Error saving family contacts:', error);
    }
  };

  const updateFamilyContactStatus = async (id: string, status: 'invited' | 'pending' | 'active') => {
    console.log('[AppContext] Updating contact status:', id, status);
    const updatedContacts = familyContacts.map(contact => 
      contact.id === id ? { ...contact, status } : contact
    );
    setFamilyContacts(updatedContacts);
    try {
      await saveFamilyContacts(updatedContacts);
      console.log('[AppContext] Contact status updated successfully');
    } catch (error) {
      console.error('[AppContext] Error updating contact status:', error);
    }
  };

  const sendReminder = async (contactId: string) => {
    console.log('[AppContext] Sending reminder to contact:', contactId);
    const updatedContacts = familyContacts.map(contact => 
      contact.id === contactId 
        ? { ...contact, lastReminderAt: new Date().toISOString() } 
        : contact
    );
    setFamilyContacts(updatedContacts);
    try {
      await saveFamilyContacts(updatedContacts);
      console.log('[AppContext] Reminder sent and saved successfully');
    } catch (error) {
      console.error('[AppContext] Error saving reminder:', error);
    }
  };

  const setRemittanceProfile = async (data: RemittanceOnboardingData) => {
    console.log('[AppContext] Setting remittance profile');
    setRemittanceProfileState(data);
    try {
      await saveRemittanceOnboardingData(data);
      console.log('[AppContext] Remittance profile saved successfully');
    } catch (error) {
      console.error('[AppContext] Error saving remittance profile:', error);
    }
  };

  // Submit a refund request for a receipt
  const submitRefundRequest = (receiptId: string, reason: string, amount: number) => {
    setReceipts(prevReceipts => 
      prevReceipts.map(receipt => {
        if (receipt.id === receiptId) {
          const refundRequest: RefundRequest = {
            id: `ref_${receiptId}_${Date.now()}`,
            receiptId: receiptId,
            requestDate: new Date(),
            reason: reason,
            amount: amount,
            status: "requested"
          };
          
          return {
            ...receipt,
            refundStatus: "requested",
            refundRequest: refundRequest
          };
        }
        return receipt;
      })
    );
  };

  // Approve a refund request
  const approveRefund = (receiptId: string, merchantNote?: string) => {
    setReceipts(prevReceipts => 
      prevReceipts.map(receipt => {
        if (receipt.id === receiptId && receipt.refundRequest) {
          return {
            ...receipt,
            refundStatus: "approved",
            refundRequest: {
              ...receipt.refundRequest,
              status: "approved",
              merchantResponseDate: new Date(),
              merchantNote: merchantNote || "Refund approved. Processing will begin shortly."
            }
          };
        }
        return receipt;
      })
    );
    
    // Simulate processing after approval (transition to "processing" after 2 seconds)
    setTimeout(() => {
      processRefund(receiptId);
    }, 2000);
  };

  // Reject a refund request
  const rejectRefund = (receiptId: string, merchantNote?: string) => {
    setReceipts(prevReceipts => 
      prevReceipts.map(receipt => {
        if (receipt.id === receiptId && receipt.refundRequest) {
          return {
            ...receipt,
            refundStatus: "rejected",
            refundRequest: {
              ...receipt.refundRequest,
              status: "rejected",
              merchantResponseDate: new Date(),
              merchantNote: merchantNote || "Refund request has been rejected."
            }
          };
        }
        return receipt;
      })
    );
  };

  // Process a refund (transition from approved to processing to refunded)
  const processRefund = (receiptId: string) => {
    // First set to processing
    setReceipts(prevReceipts => 
      prevReceipts.map(receipt => {
        if (receipt.id === receiptId && receipt.refundRequest) {
          return {
            ...receipt,
            refundStatus: "processing",
            refundRequest: {
              ...receipt.refundRequest,
              status: "processing"
            }
          };
        }
        return receipt;
      })
    );
    
    // Then set to refunded after 3 seconds (simulating blockchain transaction)
    setTimeout(() => {
      setReceipts(prevReceipts => 
        prevReceipts.map(receipt => {
          if (receipt.id === receiptId && receipt.refundRequest) {
            return {
              ...receipt,
              refundStatus: "refunded",
              refundRequest: {
                ...receipt.refundRequest,
                status: "refunded",
                refundTxHash: `0x${Math.random().toString(16).substr(2, 16)}...${Math.random().toString(16).substr(2, 8)}`
              }
            };
          }
          return receipt;
        })
      );
    }, 3000);
  };

  // Process a synchronous refund transaction at POS
  const processRefundTransaction = (receiptId: string, refundAmount: number) => {
    setReceipts(prevReceipts => 
      prevReceipts.map(receipt => {
        if (receipt.id === receiptId) {
          return {
            ...receipt,
            refundStatus: "refunded",
            refundRequest: {
              id: `refund-${Date.now()}`,
              receiptId: receiptId,
              requestDate: new Date(),
              reason: "POS Return",
              amount: refundAmount,
              status: "refunded",
              merchantResponseDate: new Date(),
              merchantNote: "Refunded at point of sale",
              refundTxHash: `0x${Math.random().toString(16).substr(2, 16)}...${Math.random().toString(16).substr(2, 8)}`
            }
          };
        }
        return receipt;
      })
    );
  };

  // Begin customer-initiated refund flow
  const beginCustomerRefund = (receiptId: string) => {
    const receipt = receipts.find(r => r.id === receiptId);
    if (!receipt) return;

    const customerToken = `CUST_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    
    setRefundSession({
      status: 'customer_qr_generated',
      receiptId,
      customerToken,
      merchantToken: null,
      refundAmount: null,
      originalAmount: receipt.amount,
      merchantName: receipt.merchantName,
      timestamp: Date.now(),
    });
  };

  // Set status to merchant_scanned when merchant scans customer QR
  const setMerchantScanned = () => {
    if (refundSession.status !== 'customer_qr_generated') {
      return;
    }
    
    setRefundSession(prev => ({
      ...prev,
      status: 'merchant_scanned',
    }));
  };

  // Merchant configures refund amount after scanning customer QR
  const merchantConfigureRefund = (amount: number) => {
    if (refundSession.status !== 'merchant_scanned' && refundSession.status !== 'merchant_configuring' && refundSession.status !== 'customer_qr_generated') {
      return;
    }

    const merchantToken = `MERCH_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    
    setRefundSession(prev => ({
      ...prev,
      status: 'merchant_qr_generated',
      merchantToken,
      refundAmount: amount,
    }));
  };

  // Complete the refund after customer confirms
  const completeRefund = () => {
    if (!refundSession.receiptId || !refundSession.refundAmount) return;

    // Process the actual refund
    processRefundTransaction(refundSession.receiptId, refundSession.refundAmount);

    // Update session status
    setRefundSession(prev => ({
      ...prev,
      status: 'completed',
    }));

    // Reset after a delay
    setTimeout(() => {
      resetRefundSession();
    }, 3000);
  };

  // Reset refund session to initial state
  const resetRefundSession = () => {
    setRefundSession({
      status: 'idle',
      receiptId: null,
      customerToken: null,
      merchantToken: null,
      refundAmount: null,
      originalAmount: null,
      merchantName: null,
      timestamp: null,
    });
  };

  return (
    <AppContext.Provider
      value={{
        appMode,
        setAppMode,
        resetAppMode,
        logout,
        viewMode,
        setViewMode,
        posViewMode,
        setPosViewMode,
        themePreference,
        setThemePreference,
        savingsMode,
        setSavingsMode,
        autoNFTReceipts,
        setAutoNFTReceipts,
        showBCH,
        setShowBCH,
        // Wallet Balance
        walletBalance,
        incomingFunds,
        addFunds,
        sendFunds,
        mergeIncomingFunds,
        // ROSCA Collection
        roscaBalance,
        roscaAddress,
        addToRosca,
        sendFromRosca,
        // Seed phrase backup
        hasBackedUpSeedPhrase,
        setHasBackedUpSeedPhrase,
        // Wallet transactions
        transactions,
        addTransaction,
        // Badge NFT (Token-Based Access Control)
        badgeType,
        setBadgeType,
        badgeConfig,
        // Legacy aliases
        staffRole,
        setStaffRole,
        isManagerOrAbove,
        isOwner,
        // Vault State
        vaultState,
        canProcessRefund,
        getVelocityCooldown,
        receipts,
        submitRefundRequest,
        approveRefund,
        rejectRefund,
        processRefund,
        processRefundTransaction,
        refundSession,
        beginCustomerRefund,
        setMerchantScanned,
        merchantConfigureRefund,
        completeRefund,
        resetRefundSession,
        // Remittance features
        dollarName,
        setDollarName,
        familyContacts,
        addFamilyContact: addFamilyContactToState,
        updateFamilyContactStatus,
        sendReminder,
        remittanceProfile,
        setRemittanceProfile,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error("useApp must be used within an AppProvider");
  }
  return context;
}