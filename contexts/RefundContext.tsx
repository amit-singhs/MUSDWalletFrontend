import React, { createContext, useContext, useState, useCallback, ReactNode, useEffect, useRef } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Crypto from 'expo-crypto';

const PIN_STORAGE_KEY = '@musd_manager_pin_v2';
const PIN_ATTEMPT_KEY = '@musd_pin_attempts';
const PIN_LOCKOUT_KEY = '@musd_pin_lockout';
const PIN_SECURE_FLAG_KEY = '@musd_pin_secure';
const MAX_PIN_ATTEMPTS = 5;
const LOCKOUT_DURATION_MS = 5 * 60 * 1000;
const AUTH_TOKEN_EXPIRY_MS = 5 * 60 * 1000;

type ActionType = 'refund' | 'sweep' | 'reset' | null;

export interface RefundVaultState {
  hotWalletBalance: number;
  coldWalletBalance: number;
  dailyRefundAllowance: number;
  employeeLimit: number;
  todaysRefundsTotal: number;
}

interface AuthToken {
  token: string;
  expiresAt: number;
  forAmount: number;
  actionType: ActionType;
}

interface RefundContextType {
  vault: RefundVaultState;
  isAllowanceDepleted: boolean;
  remainingAllowance: number;
  canEmployeeRefund: (amount: number) => boolean;
  canManagerRefund: (amount: number) => boolean;
  processRefund: (amount: number, isManagerOverride: boolean, authToken?: string) => boolean;
  verifyManagerPin: (pin: string, forAmount: number, actionType: ActionType) => Promise<{ success: boolean; attemptsRemaining?: number; lockedUntil?: number; authToken?: string }>;
  registerExternalAuth: (forAmount: number, actionType: ActionType) => Promise<string>;
  isLockedOut: boolean;
  lockoutTimeRemaining: number;
  sweepToColdstorage: (authToken: string) => { success: boolean; amountSwept: number };
  resetDailyAllowance: (authToken: string) => boolean;
  updateEmployeeLimit: (limit: number) => void;
  setManagerPin: (newPin: string) => Promise<boolean>;
  isPinSet: boolean;
  requiresPinSetup: boolean;
  pendingRefund: PendingRefund | null;
  setPendingRefund: (refund: PendingRefund | null) => void;
  clearAuthToken: () => void;
}

export interface PendingRefund {
  amount: number;
  customerAddress: string;
  receiptId: string;
  timestamp: number;
  status: 'pending' | 'processing' | 'completed' | 'failed';
}

const defaultVaultState: RefundVaultState = {
  hotWalletBalance: 500.00,
  coldWalletBalance: 15750.00,
  dailyRefundAllowance: 500.00,
  employeeLimit: 50.00,
  todaysRefundsTotal: 0,
};

const RefundContext = createContext<RefundContextType | undefined>(undefined);

async function hashPin(pin: string): Promise<string> {
  const digest = await Crypto.digestStringAsync(
    Crypto.CryptoDigestAlgorithm.SHA256,
    pin + '_MUSD_SALT_V2_2024'
  );
  return digest;
}

async function generateAuthToken(): Promise<string> {
  const randomBytes = await Crypto.getRandomBytesAsync(32);
  return Array.from(new Uint8Array(randomBytes))
    .map(b => b.toString(16).padStart(2, '0'))
    .join('');
}

function isWeakPin(pin: string): boolean {
  if (/^(.)\1*$/.test(pin)) return true;
  if (pin === '1234' || pin === '0000' || pin === '4321') return true;
  if (pin === '1111' || pin === '2222' || pin === '3333' || pin === '4444') return true;
  if (pin === '5555' || pin === '6666' || pin === '7777' || pin === '8888' || pin === '9999') return true;
  return false;
}

export function RefundProvider({ children }: { children: ReactNode }) {
  const [vault, setVault] = useState<RefundVaultState>(defaultVaultState);
  const [pendingRefund, setPendingRefundState] = useState<PendingRefund | null>(null);
  const [pinHash, setPinHash] = useState<string | null>(null);
  const [isSecurePin, setIsSecurePin] = useState(false);
  const [pinAttempts, setPinAttempts] = useState(0);
  const [lockoutUntil, setLockoutUntil] = useState<number | null>(null);
  const [lockoutTimeRemaining, setLockoutTimeRemaining] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  
  const activeAuthToken = useRef<AuthToken | null>(null);

  useEffect(() => {
    loadSecurityState();
  }, []);

  useEffect(() => {
    if (lockoutUntil && lockoutUntil > Date.now()) {
      const interval = setInterval(() => {
        const remaining = Math.max(0, lockoutUntil - Date.now());
        setLockoutTimeRemaining(remaining);
        if (remaining === 0) {
          setLockoutUntil(null);
          setPinAttempts(0);
          AsyncStorage.removeItem(PIN_LOCKOUT_KEY);
          AsyncStorage.setItem(PIN_ATTEMPT_KEY, '0');
        }
      }, 1000);
      return () => clearInterval(interval);
    }
  }, [lockoutUntil]);

  const loadSecurityState = async () => {
    try {
      const [storedPinHash, storedAttempts, storedLockout, storedSecureFlag] = await Promise.all([
        AsyncStorage.getItem(PIN_STORAGE_KEY),
        AsyncStorage.getItem(PIN_ATTEMPT_KEY),
        AsyncStorage.getItem(PIN_LOCKOUT_KEY),
        AsyncStorage.getItem(PIN_SECURE_FLAG_KEY),
      ]);

      if (storedPinHash && storedSecureFlag === 'true') {
        setPinHash(storedPinHash);
        setIsSecurePin(true);
      } else {
        setPinHash(null);
        setIsSecurePin(false);
      }

      if (storedAttempts) {
        setPinAttempts(parseInt(storedAttempts, 10));
      }

      if (storedLockout) {
        const lockoutTime = parseInt(storedLockout, 10);
        if (lockoutTime > Date.now()) {
          setLockoutUntil(lockoutTime);
          setLockoutTimeRemaining(lockoutTime - Date.now());
        } else {
          await AsyncStorage.removeItem(PIN_LOCKOUT_KEY);
          await AsyncStorage.setItem(PIN_ATTEMPT_KEY, '0');
        }
      }
    } catch (error) {
      console.error('Failed to load security state:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const remainingAllowance = vault.dailyRefundAllowance - vault.todaysRefundsTotal;
  const isAllowanceDepleted = remainingAllowance <= 0;
  const isLockedOut = lockoutUntil !== null && lockoutUntil > Date.now();
  const isPinSet = isSecurePin && pinHash !== null;
  const requiresPinSetup = !isLoading && !isPinSet;

  const canEmployeeRefund = useCallback((amount: number): boolean => {
    if (amount <= 0) return false;
    return amount <= vault.employeeLimit && amount <= remainingAllowance;
  }, [vault.employeeLimit, remainingAllowance]);

  const canManagerRefund = useCallback((amount: number): boolean => {
    if (amount <= 0) return false;
    return amount <= remainingAllowance;
  }, [remainingAllowance]);

  const setManagerPin = useCallback(async (newPin: string): Promise<boolean> => {
    try {
      if (newPin.length < 4 || newPin.length > 6) {
        return false;
      }
      if (isWeakPin(newPin)) {
        return false;
      }
      const hash = await hashPin(newPin);
      await Promise.all([
        AsyncStorage.setItem(PIN_STORAGE_KEY, hash),
        AsyncStorage.setItem(PIN_SECURE_FLAG_KEY, 'true'),
        AsyncStorage.setItem(PIN_ATTEMPT_KEY, '0'),
      ]);
      setPinHash(hash);
      setIsSecurePin(true);
      setPinAttempts(0);
      return true;
    } catch (error) {
      console.error('Failed to set manager PIN:', error);
      return false;
    }
  }, []);

  const clearAuthToken = useCallback(() => {
    activeAuthToken.current = null;
  }, []);

  // Register external authentication (e.g., manager's private key signature from QR scan)
  const registerExternalAuth = useCallback(async (
    forAmount: number,
    actionType: ActionType
  ): Promise<string> => {
    const token = await generateAuthToken();
    activeAuthToken.current = {
      token,
      expiresAt: Date.now() + AUTH_TOKEN_EXPIRY_MS,
      forAmount,
      actionType,
    };
    return token;
  }, []);

  const verifyManagerPin = useCallback(async (
    pin: string, 
    forAmount: number, 
    actionType: ActionType
  ): Promise<{ success: boolean; attemptsRemaining?: number; lockedUntil?: number; authToken?: string }> => {
    if (isLockedOut) {
      return { success: false, lockedUntil: lockoutUntil! };
    }

    if (!isPinSet || !pinHash) {
      return { success: false, attemptsRemaining: MAX_PIN_ATTEMPTS };
    }

    try {
      const inputHash = await hashPin(pin);
      
      if (inputHash === pinHash) {
        await AsyncStorage.setItem(PIN_ATTEMPT_KEY, '0');
        setPinAttempts(0);
        
        const token = await generateAuthToken();
        activeAuthToken.current = {
          token,
          expiresAt: Date.now() + AUTH_TOKEN_EXPIRY_MS,
          forAmount,
          actionType,
        };
        
        return { success: true, authToken: token };
      }

      const newAttempts = pinAttempts + 1;
      setPinAttempts(newAttempts);
      await AsyncStorage.setItem(PIN_ATTEMPT_KEY, newAttempts.toString());

      if (newAttempts >= MAX_PIN_ATTEMPTS) {
        const lockoutTime = Date.now() + LOCKOUT_DURATION_MS;
        setLockoutUntil(lockoutTime);
        setLockoutTimeRemaining(LOCKOUT_DURATION_MS);
        await AsyncStorage.setItem(PIN_LOCKOUT_KEY, lockoutTime.toString());
        return { success: false, lockedUntil: lockoutTime };
      }

      return { success: false, attemptsRemaining: MAX_PIN_ATTEMPTS - newAttempts };
    } catch (error) {
      console.error('Failed to verify PIN:', error);
      return { success: false, attemptsRemaining: MAX_PIN_ATTEMPTS - pinAttempts - 1 };
    }
  }, [pinHash, pinAttempts, isLockedOut, lockoutUntil, isPinSet]);

  const validateAuthToken = useCallback((token: string, amount: number, expectedAction: ActionType): boolean => {
    if (!activeAuthToken.current) return false;
    if (activeAuthToken.current.token !== token) return false;
    if (activeAuthToken.current.expiresAt < Date.now()) {
      activeAuthToken.current = null;
      return false;
    }
    if (activeAuthToken.current.actionType !== expectedAction) return false;
    if (activeAuthToken.current.forAmount !== amount) return false;
    return true;
  }, []);

  const consumeAuthToken = useCallback(() => {
    activeAuthToken.current = null;
  }, []);

  const processRefund = useCallback((amount: number, isManagerOverride: boolean, authToken?: string): boolean => {
    if (amount <= 0) return false;
    
    if (amount > remainingAllowance) {
      return false;
    }

    if (amount > vault.hotWalletBalance) {
      return false;
    }

    if (isManagerOverride) {
      if (!authToken || !validateAuthToken(authToken, amount, 'refund')) {
        console.error('Invalid or missing authorization token for manager override');
        return false;
      }
      consumeAuthToken();
    } else {
      if (amount > vault.employeeLimit) {
        return false;
      }
    }

    setVault(prev => ({
      ...prev,
      hotWalletBalance: prev.hotWalletBalance - amount,
      todaysRefundsTotal: prev.todaysRefundsTotal + amount,
    }));

    return true;
  }, [vault.employeeLimit, vault.hotWalletBalance, remainingAllowance, validateAuthToken, consumeAuthToken]);

  const setPendingRefund = useCallback((refund: PendingRefund | null) => {
    setPendingRefundState(refund);
  }, []);

  const sweepToColdstorage = useCallback((authToken: string): { success: boolean; amountSwept: number } => {
    if (!validateAuthToken(authToken, vault.hotWalletBalance, 'sweep')) {
      console.error('Invalid authorization token for sweep operation');
      return { success: false, amountSwept: 0 };
    }
    
    consumeAuthToken();
    const amountSwept = vault.hotWalletBalance;
    
    setVault(prev => ({
      ...prev,
      coldWalletBalance: prev.coldWalletBalance + prev.hotWalletBalance,
      hotWalletBalance: 0,
    }));
    
    return { success: true, amountSwept };
  }, [vault.hotWalletBalance, validateAuthToken, consumeAuthToken]);

  const resetDailyAllowance = useCallback((authToken: string): boolean => {
    if (!validateAuthToken(authToken, 0, 'reset')) {
      console.error('Invalid authorization token for reset operation');
      return false;
    }
    
    consumeAuthToken();
    
    setVault(prev => ({
      ...prev,
      todaysRefundsTotal: 0,
    }));
    
    return true;
  }, [validateAuthToken, consumeAuthToken]);

  const updateEmployeeLimit = useCallback((limit: number) => {
    setVault(prev => ({
      ...prev,
      employeeLimit: limit,
    }));
  }, []);

  return (
    <RefundContext.Provider
      value={{
        vault,
        isAllowanceDepleted,
        remainingAllowance,
        canEmployeeRefund,
        canManagerRefund,
        processRefund,
        verifyManagerPin,
        registerExternalAuth,
        isLockedOut,
        lockoutTimeRemaining,
        sweepToColdstorage,
        resetDailyAllowance,
        updateEmployeeLimit,
        setManagerPin,
        isPinSet,
        requiresPinSetup,
        pendingRefund,
        setPendingRefund,
        clearAuthToken,
      }}
    >
      {children}
    </RefundContext.Provider>
  );
}

export function useRefund() {
  const context = useContext(RefundContext);
  if (context === undefined) {
    throw new Error('useRefund must be used within a RefundProvider');
  }
  return context;
}
