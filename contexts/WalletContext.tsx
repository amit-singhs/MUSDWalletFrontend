import React, { createContext, useContext, useState, useEffect, useCallback, ReactNode } from 'react';
import { Platform } from 'react-native';

type ValidBchNetwork = 'mainnet' | 'chipnet' | 'testnet3' | 'testnet4';

interface WalletEntity {
  walletHash: string;
  name: string;
  balance: bigint;
  created_at: string;
  key_viewed_at: string;
  mnemonic: string;
  passphrase: string;
  derivation: string;
  key_verified_at: string;
  prefix: string;
  network: ValidBchNetwork;
  nonce: number;
  genesis_height: number | null;
  spendable_balance: bigint;
}

interface WalletMeta {
  walletHash: string;
  name: string;
  balance: bigint;
  created_at: string;
  key_viewed_at: string;
}

interface TransactionEntity {
  txid: string;
  address: string;
  height: number;
  amount: bigint;
  fee: bigint;
  timestamp: number;
  memo: string | null;
  direction: 'incoming' | 'outgoing';
}

interface WalletContextType {
  isInitialized: boolean;
  isConnected: boolean;
  isLoading: boolean;
  isSyncing: boolean;
  error: string | null;
  wallet: WalletEntity | null;
  wallets: WalletMeta[];
  balance: bigint;
  balanceBCH: string;
  balanceUSD: string;
  balanceMUSD: string;
  receiveAddress: string;
  transactions: TransactionEntity[];
  network: ValidBchNetwork;
  hasWallet: boolean;
  
  createWallet: (name?: string, passphrase?: string) => Promise<WalletEntity | null>;
  importWallet: (mnemonic: string, name?: string, passphrase?: string) => Promise<WalletEntity | null>;
  deleteWallet: (walletHash: string) => Promise<void>;
  switchWallet: (walletHash: string) => Promise<void>;
  connect: () => Promise<boolean>;
  disconnect: () => Promise<void>;
  sync: () => Promise<void>;
  getMnemonic: () => Promise<string | null>;
  setNetwork: (network: ValidBchNetwork) => Promise<void>;
  refresh: () => Promise<void>;
}

const WalletContext = createContext<WalletContextType | null>(null);

const BCH_TO_USD_RATE = 450;
const USD_TO_MUSD_RATE = 1.00;

interface WalletProviderProps {
  children: ReactNode;
}

export function WalletProvider({ children }: WalletProviderProps) {
  const [isInitialized, setIsInitialized] = useState(false);
  const [isConnected, setIsConnected] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [isSyncing, setIsSyncing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [wallet, setWallet] = useState<WalletEntity | null>(null);
  const [wallets, setWallets] = useState<WalletMeta[]>([]);
  const [balance, setBalance] = useState<bigint>(0n);
  const [receiveAddress, setReceiveAddress] = useState<string>('');
  const [transactions, setTransactions] = useState<TransactionEntity[]>([]);
  const [network, setNetworkState] = useState<ValidBchNetwork>('mainnet');

  const balanceSatoshis = Number(balance);
  const balanceBCH = (balanceSatoshis / 100_000_000).toFixed(8);
  const balanceUSD = ((balanceSatoshis / 100_000_000) * BCH_TO_USD_RATE).toFixed(2);
  const balanceMUSD = ((balanceSatoshis / 100_000_000) * BCH_TO_USD_RATE * USD_TO_MUSD_RATE).toFixed(2);
  
  const hasWallet = wallet !== null;

  useEffect(() => {
    const initWallet = async () => {
      try {
        setIsLoading(true);
        setError(null);

        console.log('[WalletContext] Initializing wallet context...');
        console.log('[WalletContext] Platform:', Platform.OS);
        
        setIsInitialized(true);
      } catch (e) {
        console.error('[WalletContext] Init error:', e);
        setError(e instanceof Error ? e.message : 'Failed to initialize wallet');
      } finally {
        setIsLoading(false);
      }
    };

    initWallet();
  }, []);

  const createWallet = useCallback(async (
    name?: string,
    passphrase?: string
  ): Promise<WalletEntity | null> => {
    console.log('[WalletContext] createWallet called - wallet integration pending');
    return null;
  }, []);

  const importWallet = useCallback(async (
    mnemonic: string,
    name?: string,
    passphrase?: string
  ): Promise<WalletEntity | null> => {
    console.log('[WalletContext] importWallet called - wallet integration pending');
    return null;
  }, []);

  const deleteWalletFn = useCallback(async (walletHash: string): Promise<void> => {
    console.log('[WalletContext] deleteWallet called - wallet integration pending');
  }, []);

  const switchWallet = useCallback(async (walletHash: string): Promise<void> => {
    console.log('[WalletContext] switchWallet called - wallet integration pending');
  }, []);

  const connect = useCallback(async (): Promise<boolean> => {
    console.log('[WalletContext] connect called - wallet integration pending');
    return false;
  }, []);

  const disconnect = useCallback(async (): Promise<void> => {
    console.log('[WalletContext] disconnect called - wallet integration pending');
  }, []);

  const sync = useCallback(async (): Promise<void> => {
    console.log('[WalletContext] sync called - wallet integration pending');
  }, []);

  const getMnemonic = useCallback(async (): Promise<string | null> => {
    console.log('[WalletContext] getMnemonic called - wallet integration pending');
    return null;
  }, [wallet]);

  const setNetwork = useCallback(async (newNetwork: ValidBchNetwork): Promise<void> => {
    console.log('[WalletContext] setNetwork called - wallet integration pending');
    setNetworkState(newNetwork);
  }, []);

  const refresh = useCallback(async (): Promise<void> => {
    console.log('[WalletContext] refresh called - wallet integration pending');
  }, []);

  const value: WalletContextType = {
    isInitialized,
    isConnected,
    isLoading,
    isSyncing,
    error,
    wallet,
    wallets,
    balance,
    balanceBCH,
    balanceUSD,
    balanceMUSD,
    receiveAddress,
    transactions,
    network,
    hasWallet,
    createWallet,
    importWallet,
    deleteWallet: deleteWalletFn,
    switchWallet,
    connect,
    disconnect,
    sync,
    getMnemonic,
    setNetwork,
    refresh,
  };

  return (
    <WalletContext.Provider value={value}>
      {children}
    </WalletContext.Provider>
  );
}

export function useWalletContext(): WalletContextType {
  const context = useContext(WalletContext);
  if (!context) {
    throw new Error('useWalletContext must be used within a WalletProvider');
  }
  return context;
}
