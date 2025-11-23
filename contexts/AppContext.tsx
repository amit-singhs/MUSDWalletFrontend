import React, { createContext, useContext, useState, ReactNode, useEffect } from "react";
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Receipt, RefundRequest, RefundStatus, MOCK_RECEIPTS } from '@/constants/mockData';

interface AppContextType {
  viewMode: "beginner" | "advanced";
  setViewMode: (mode: "beginner" | "advanced") => void;
  savingsMode: boolean;
  setSavingsMode: (enabled: boolean) => void;
  autoNFTReceipts: boolean;
  setAutoNFTReceipts: (enabled: boolean) => void;
  showBCH: boolean;
  setShowBCH: (show: boolean) => void;
  receipts: Receipt[];
  submitRefundRequest: (receiptId: string, reason: string, amount: number) => void;
  approveRefund: (receiptId: string, merchantNote?: string) => void;
  rejectRefund: (receiptId: string, merchantNote?: string) => void;
  processRefund: (receiptId: string) => void;
  processRefundTransaction: (receiptId: string, refundAmount: number) => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);
const DISPLAY_MODE_KEY = '@musd_wallet_display_mode';

export function AppProvider({ children }: { children: ReactNode }) {
  const [viewMode, setViewModeState] = useState<"beginner" | "advanced">("beginner");
  const [savingsMode, setSavingsMode] = useState(false);
  const [autoNFTReceipts, setAutoNFTReceipts] = useState(true);
  const [showBCH, setShowBCH] = useState(false);
  const [receipts, setReceipts] = useState<Receipt[]>(MOCK_RECEIPTS);

  // Load display mode preference from AsyncStorage on mount
  useEffect(() => {
    const loadDisplayMode = async () => {
      try {
        const storedMode = await AsyncStorage.getItem(DISPLAY_MODE_KEY);
        if (storedMode) {
          const mode = storedMode === 'advanced' ? 'advanced' : 'beginner';
          setViewModeState(mode);
          setShowBCH(mode === 'advanced');
        }
      } catch (error) {
        console.error('Error loading display mode:', error);
      }
    };
    loadDisplayMode();
  }, []);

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

  return (
    <AppContext.Provider
      value={{
        viewMode,
        setViewMode,
        savingsMode,
        setSavingsMode,
        autoNFTReceipts,
        setAutoNFTReceipts,
        showBCH,
        setShowBCH,
        receipts,
        submitRefundRequest,
        approveRefund,
        rejectRefund,
        processRefund,
        processRefundTransaction,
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