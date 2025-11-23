import React, { createContext, useContext, useState, ReactNode, useEffect } from "react";
import AsyncStorage from '@react-native-async-storage/async-storage';

interface AppContextType {
  viewMode: "beginner" | "advanced";
  setViewMode: (mode: "beginner" | "advanced") => void;
  savingsMode: boolean;
  setSavingsMode: (enabled: boolean) => void;
  autoNFTReceipts: boolean;
  setAutoNFTReceipts: (enabled: boolean) => void;
  showBCH: boolean;
  setShowBCH: (show: boolean) => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);
const DISPLAY_MODE_KEY = '@musd_wallet_display_mode';

export function AppProvider({ children }: { children: ReactNode }) {
  const [viewMode, setViewModeState] = useState<"beginner" | "advanced">("beginner");
  const [savingsMode, setSavingsMode] = useState(false);
  const [autoNFTReceipts, setAutoNFTReceipts] = useState(true);
  const [showBCH, setShowBCH] = useState(false);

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