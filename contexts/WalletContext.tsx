import React, { createContext, useContext, useState, useEffect, useCallback, ReactNode, useRef } from 'react';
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

interface UtxoEntity {
  address: string;
  txid: string;
  tx_pos: number;
  amount: bigint;
  memo: string | null;
  token_category: string | null;
  token_amount: string | null;
  nft_capability: string | null;
  nft_commitment: string | null;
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
  utxos: UtxoEntity[];
  network: ValidBchNetwork;
  hasWallet: boolean;
  isNativePlatform: boolean;
  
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

const isNative = Platform.OS !== 'web';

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
  const [utxos, setUtxos] = useState<UtxoEntity[]>([]);
  const [network, setNetworkState] = useState<ValidBchNetwork>('mainnet');

  const clientRef = useRef<any>(null);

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
        console.log('[WalletContext] Platform:', Platform.OS, 'isNative:', isNative);
        
        if (!isNative) {
          console.log('[WalletContext] Web platform - wallet features require Expo Go on mobile');
          setIsInitialized(true);
          setIsLoading(false);
          return;
        }

        // Dynamic import for native platforms only
        let walletAdapter;
        try {
          walletAdapter = require('../wallet-adapter');
        } catch (e) {
          console.error('[WalletContext] Failed to load wallet-adapter:', e);
          setError('Failed to load wallet module');
          setIsInitialized(true);
          setIsLoading(false);
          return;
        }

        const client = walletAdapter.getWalletClient();
        clientRef.current = client;

        client.subscribeToBalanceUpdates((newBalance: bigint) => {
          console.log('[WalletContext] Balance updated:', newBalance.toString());
          setBalance(newBalance);
        });

        client.subscribeToConnectionUpdates((connected: boolean) => {
          console.log('[WalletContext] Connection updated:', connected);
          setIsConnected(connected);
        });

        const activeWallet = await client.init();
        console.log('[WalletContext] Initialized, active wallet:', activeWallet?.name || 'none');
        
        if (activeWallet) {
          setWallet(activeWallet);
          setNetworkState(client.getNetwork());
          
          try {
            const addr = await client.getReceiveAddress();
            setReceiveAddress(addr);
            console.log('[WalletContext] Receive address:', addr);
          } catch (e) {
            console.warn('[WalletContext] Could not get receive address:', e);
          }

          const bal = await client.getBalance();
          setBalance(bal);

          const txs = await client.getTransactions();
          setTransactions(txs);

          const utxoList = await client.getUtxos();
          setUtxos(utxoList);
        }

        const walletList = await client.listWallets();
        setWallets(walletList);

        setIsInitialized(true);
      } catch (e) {
        console.error('[WalletContext] Init error:', e);
        setError(e instanceof Error ? e.message : 'Failed to initialize wallet');
        setIsInitialized(true);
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
    if (!clientRef.current) {
      console.log('[WalletContext] createWallet - no client (web platform)');
      return null;
    }

    try {
      setIsLoading(true);
      setError(null);

      console.log('[WalletContext] Creating new wallet:', name);
      const newWallet = await clientRef.current.createWallet(name, passphrase);
      setWallet(newWallet);

      const addr = await clientRef.current.getReceiveAddress();
      setReceiveAddress(addr);

      const walletList = await clientRef.current.listWallets();
      setWallets(walletList);

      console.log('[WalletContext] Wallet created:', newWallet.walletHash);
      return newWallet;
    } catch (e) {
      console.error('[WalletContext] Create wallet error:', e);
      setError(e instanceof Error ? e.message : 'Failed to create wallet');
      return null;
    } finally {
      setIsLoading(false);
    }
  }, []);

  const importWallet = useCallback(async (
    mnemonic: string,
    name?: string,
    passphrase?: string
  ): Promise<WalletEntity | null> => {
    if (!clientRef.current) {
      console.log('[WalletContext] importWallet - no client (web platform)');
      return null;
    }

    try {
      setIsLoading(true);
      setError(null);

      console.log('[WalletContext] Importing wallet:', name);
      const newWallet = await clientRef.current.importWallet(mnemonic, name, passphrase);
      setWallet(newWallet);

      const addr = await clientRef.current.getReceiveAddress();
      setReceiveAddress(addr);

      const walletList = await clientRef.current.listWallets();
      setWallets(walletList);

      console.log('[WalletContext] Wallet imported:', newWallet.walletHash);
      return newWallet;
    } catch (e) {
      console.error('[WalletContext] Import wallet error:', e);
      setError(e instanceof Error ? e.message : 'Failed to import wallet');
      return null;
    } finally {
      setIsLoading(false);
    }
  }, []);

  const deleteWalletFn = useCallback(async (walletHash: string): Promise<void> => {
    if (!clientRef.current) return;

    try {
      setIsLoading(true);
      setError(null);

      await clientRef.current.deleteWallet(walletHash);

      const activeWallet = await clientRef.current.getActiveWallet();
      setWallet(activeWallet);

      const walletList = await clientRef.current.listWallets();
      setWallets(walletList);

      if (activeWallet) {
        const addr = await clientRef.current.getReceiveAddress();
        setReceiveAddress(addr);
      } else {
        setReceiveAddress('');
      }
    } catch (e) {
      console.error('[WalletContext] Delete wallet error:', e);
      setError(e instanceof Error ? e.message : 'Failed to delete wallet');
    } finally {
      setIsLoading(false);
    }
  }, []);

  const switchWallet = useCallback(async (walletHash: string): Promise<void> => {
    if (!clientRef.current) return;

    try {
      setIsLoading(true);
      setError(null);

      await clientRef.current.setActiveWallet(walletHash);

      const activeWallet = await clientRef.current.getActiveWallet();
      setWallet(activeWallet);

      const addr = await clientRef.current.getReceiveAddress();
      setReceiveAddress(addr);

      const bal = await clientRef.current.getBalance();
      setBalance(bal);

      const txs = await clientRef.current.getTransactions();
      setTransactions(txs);

      const utxoList = await clientRef.current.getUtxos();
      setUtxos(utxoList);
    } catch (e) {
      console.error('[WalletContext] Switch wallet error:', e);
      setError(e instanceof Error ? e.message : 'Failed to switch wallet');
    } finally {
      setIsLoading(false);
    }
  }, []);

  const connect = useCallback(async (): Promise<boolean> => {
    if (!clientRef.current) {
      console.log('[WalletContext] connect - no client (web platform)');
      return false;
    }

    try {
      setError(null);
      console.log('[WalletContext] Connecting to Electrum network...');
      const success = await clientRef.current.connect();
      setIsConnected(success);
      console.log('[WalletContext] Connection result:', success);
      return success;
    } catch (e) {
      console.error('[WalletContext] Connect error:', e);
      setError(e instanceof Error ? e.message : 'Failed to connect');
      return false;
    }
  }, []);

  const disconnect = useCallback(async (): Promise<void> => {
    if (!clientRef.current) return;

    try {
      await clientRef.current.disconnect();
      setIsConnected(false);
    } catch (e) {
      console.error('[WalletContext] Disconnect error:', e);
    }
  }, []);

  const sync = useCallback(async (): Promise<void> => {
    if (!clientRef.current) {
      console.log('[WalletContext] sync - no client (web platform)');
      return;
    }

    try {
      setIsSyncing(true);
      setError(null);

      console.log('[WalletContext] Starting wallet sync...');

      if (!clientRef.current.isConnected()) {
        console.log('[WalletContext] Not connected, connecting first...');
        await clientRef.current.connect();
      }

      await clientRef.current.syncWallet();

      const bal = await clientRef.current.getBalance();
      setBalance(bal);

      const txs = await clientRef.current.getTransactions();
      setTransactions(txs);

      const utxoList = await clientRef.current.getUtxos();
      setUtxos(utxoList);

      console.log('[WalletContext] Sync complete, balance:', bal.toString());
    } catch (e) {
      console.error('[WalletContext] Sync error:', e);
      setError(e instanceof Error ? e.message : 'Failed to sync wallet');
    } finally {
      setIsSyncing(false);
    }
  }, []);

  const getMnemonic = useCallback(async (): Promise<string | null> => {
    if (!clientRef.current || !wallet) return null;

    try {
      return await clientRef.current.getMnemonic(wallet.walletHash);
    } catch (e) {
      console.error('[WalletContext] Get mnemonic error:', e);
      return null;
    }
  }, [wallet]);

  const setNetwork = useCallback(async (newNetwork: ValidBchNetwork): Promise<void> => {
    if (!clientRef.current) {
      setNetworkState(newNetwork);
      return;
    }

    try {
      setIsLoading(true);
      await clientRef.current.setNetwork(newNetwork);
      setNetworkState(newNetwork);
    } catch (e) {
      console.error('[WalletContext] Set network error:', e);
      setError(e instanceof Error ? e.message : 'Failed to set network');
    } finally {
      setIsLoading(false);
    }
  }, []);

  const refresh = useCallback(async (): Promise<void> => {
    if (!clientRef.current) return;

    try {
      const activeWallet = await clientRef.current.getActiveWallet();
      setWallet(activeWallet);

      if (activeWallet) {
        const addr = await clientRef.current.getReceiveAddress();
        setReceiveAddress(addr);

        const bal = await clientRef.current.getBalance();
        setBalance(bal);

        const txs = await clientRef.current.getTransactions();
        setTransactions(txs);

        const utxoList = await clientRef.current.getUtxos();
        setUtxos(utxoList);
      }

      const walletList = await clientRef.current.listWallets();
      setWallets(walletList);
    } catch (e) {
      console.error('[WalletContext] Refresh error:', e);
    }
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
    utxos,
    network,
    hasWallet,
    isNativePlatform: isNative,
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
