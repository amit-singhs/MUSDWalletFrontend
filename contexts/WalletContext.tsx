import React, { createContext, useContext, useState, useEffect, useCallback, ReactNode } from 'react';
import {
  getWalletClient,
  WalletClientInstance,
  WalletEntity,
  WalletMeta,
  TransactionEntity,
  ValidBchNetwork,
} from '../wallet-adapter';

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
  const [client, setClient] = useState<WalletClientInstance | null>(null);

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

        const walletClient = getWalletClient();
        setClient(walletClient);

        walletClient.subscribeToBalanceUpdates((newBalance) => {
          setBalance(newBalance);
        });

        walletClient.subscribeToConnectionUpdates((connected) => {
          setIsConnected(connected);
        });

        const activeWallet = await walletClient.init();
        
        if (activeWallet) {
          setWallet(activeWallet);
          setNetworkState(walletClient.getNetwork());
          
          const addr = await walletClient.getReceiveAddress();
          setReceiveAddress(addr);

          const bal = await walletClient.getBalance();
          setBalance(bal);

          const txs = await walletClient.getTransactions();
          setTransactions(txs);
        }

        const walletList = await walletClient.listWallets();
        setWallets(walletList);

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
    if (!client) return null;

    try {
      setIsLoading(true);
      setError(null);

      const newWallet = await client.createWallet(name, passphrase);
      setWallet(newWallet);

      const addr = await client.getReceiveAddress();
      setReceiveAddress(addr);

      const walletList = await client.listWallets();
      setWallets(walletList);

      return newWallet;
    } catch (e) {
      console.error('[WalletContext] Create wallet error:', e);
      setError(e instanceof Error ? e.message : 'Failed to create wallet');
      return null;
    } finally {
      setIsLoading(false);
    }
  }, [client]);

  const importWallet = useCallback(async (
    mnemonic: string,
    name?: string,
    passphrase?: string
  ): Promise<WalletEntity | null> => {
    if (!client) return null;

    try {
      setIsLoading(true);
      setError(null);

      const newWallet = await client.importWallet(mnemonic, name, passphrase);
      setWallet(newWallet);

      const addr = await client.getReceiveAddress();
      setReceiveAddress(addr);

      const walletList = await client.listWallets();
      setWallets(walletList);

      return newWallet;
    } catch (e) {
      console.error('[WalletContext] Import wallet error:', e);
      setError(e instanceof Error ? e.message : 'Failed to import wallet');
      return null;
    } finally {
      setIsLoading(false);
    }
  }, [client]);

  const deleteWalletFn = useCallback(async (walletHash: string): Promise<void> => {
    if (!client) return;

    try {
      setIsLoading(true);
      setError(null);

      await client.deleteWallet(walletHash);

      const activeWallet = await client.getActiveWallet();
      setWallet(activeWallet);

      const walletList = await client.listWallets();
      setWallets(walletList);

      if (activeWallet) {
        const addr = await client.getReceiveAddress();
        setReceiveAddress(addr);
      }
    } catch (e) {
      console.error('[WalletContext] Delete wallet error:', e);
      setError(e instanceof Error ? e.message : 'Failed to delete wallet');
    } finally {
      setIsLoading(false);
    }
  }, [client]);

  const switchWallet = useCallback(async (walletHash: string): Promise<void> => {
    if (!client) return;

    try {
      setIsLoading(true);
      setError(null);

      await client.setActiveWallet(walletHash);

      const activeWallet = await client.getActiveWallet();
      setWallet(activeWallet);

      const addr = await client.getReceiveAddress();
      setReceiveAddress(addr);

      const bal = await client.getBalance();
      setBalance(bal);

      const txs = await client.getTransactions();
      setTransactions(txs);
    } catch (e) {
      console.error('[WalletContext] Switch wallet error:', e);
      setError(e instanceof Error ? e.message : 'Failed to switch wallet');
    } finally {
      setIsLoading(false);
    }
  }, [client]);

  const connect = useCallback(async (): Promise<boolean> => {
    if (!client) return false;

    try {
      setError(null);
      const success = await client.connect();
      setIsConnected(success);
      return success;
    } catch (e) {
      console.error('[WalletContext] Connect error:', e);
      setError(e instanceof Error ? e.message : 'Failed to connect');
      return false;
    }
  }, [client]);

  const disconnect = useCallback(async (): Promise<void> => {
    if (!client) return;

    try {
      await client.disconnect();
      setIsConnected(false);
    } catch (e) {
      console.error('[WalletContext] Disconnect error:', e);
    }
  }, [client]);

  const sync = useCallback(async (): Promise<void> => {
    if (!client) return;

    try {
      setIsSyncing(true);
      setError(null);

      if (!client.isConnected()) {
        await client.connect();
      }

      await client.syncWallet();

      const bal = await client.getBalance();
      setBalance(bal);

      const txs = await client.getTransactions();
      setTransactions(txs);
    } catch (e) {
      console.error('[WalletContext] Sync error:', e);
      setError(e instanceof Error ? e.message : 'Failed to sync wallet');
    } finally {
      setIsSyncing(false);
    }
  }, [client]);

  const getMnemonic = useCallback(async (): Promise<string | null> => {
    if (!client || !wallet) return null;

    try {
      return await client.getMnemonic(wallet.walletHash);
    } catch (e) {
      console.error('[WalletContext] Get mnemonic error:', e);
      return null;
    }
  }, [client, wallet]);

  const setNetwork = useCallback(async (newNetwork: ValidBchNetwork): Promise<void> => {
    if (!client) return;

    try {
      setIsLoading(true);
      await client.setNetwork(newNetwork);
      setNetworkState(newNetwork);
    } catch (e) {
      console.error('[WalletContext] Set network error:', e);
      setError(e instanceof Error ? e.message : 'Failed to set network');
    } finally {
      setIsLoading(false);
    }
  }, [client]);

  const refresh = useCallback(async (): Promise<void> => {
    if (!client) return;

    try {
      const activeWallet = await client.getActiveWallet();
      setWallet(activeWallet);

      if (activeWallet) {
        const addr = await client.getReceiveAddress();
        setReceiveAddress(addr);

        const bal = await client.getBalance();
        setBalance(bal);

        const txs = await client.getTransactions();
        setTransactions(txs);
      }

      const walletList = await client.listWallets();
      setWallets(walletList);
    } catch (e) {
      console.error('[WalletContext] Refresh error:', e);
    }
  }, [client]);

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
