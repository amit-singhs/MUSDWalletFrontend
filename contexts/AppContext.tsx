import React, { createContext, useContext, useState, ReactNode } from "react";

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

export function AppProvider({ children }: { children: ReactNode }) {
  const [viewMode, setViewMode] = useState<"beginner" | "advanced">("beginner");
  const [savingsMode, setSavingsMode] = useState(false);
  const [autoNFTReceipts, setAutoNFTReceipts] = useState(true);
  const [showBCH, setShowBCH] = useState(false);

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