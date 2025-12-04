import { useState, useEffect, useCallback, useRef } from 'react';
import {
  getWalletClient,
  WalletClientInstance,
  WalletEntity,
  WalletMeta,
  UtxoEntity,
  TransactionEntity,
  ValidBchNetwork,
} from '../wallet-adapter';

export interface UseWalletResult {
  isInitialized: boolean;
  isConnected: boolean;
  isLoading: boolean;
  isSyncing: boolean;
  error: string | null;
  wallet: WalletEntity | null;
  wallets: WalletMeta[];
  balance: bigint;
  balanceFormatted: string;
  balanceBCH: string;
  balanceUSD: string;
  receiveAddress: string;
  transactions: TransactionEntity[];
  utxos: UtxoEntity[];
  network: ValidBchNetwork;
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

const BCH_TO_USD_RATE = 450;

export function useWallet(): UseWalletResult {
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

  const clientRef = useRef<WalletClientInstance | null>(null);

  const balanceBCH = (Number(balance) / 100_000_000).toFixed(8);
  const balanceUSD = ((Number(balance) / 100_000_000) * BCH_TO_USD_RATE).toFixed(2);
  const balanceFormatted = `${balanceBCH} BCH`;

  useEffect(() => {
    const initWallet = async () => {
      try {
        setIsLoading(true);
        setError(null);

        const client = getWalletClient();
        clientRef.current = client;

        client.subscribeToBalanceUpdates((newBalance) => {
          setBalance(newBalance);
        });

        client.subscribeToConnectionUpdates((connected) => {
          setIsConnected(connected);
        });

        const activeWallet = await client.init();
        
        if (activeWallet) {
          setWallet(activeWallet);
          setNetworkState(client.getNetwork());
          
          const addr = await client.getReceiveAddress();
          setReceiveAddress(addr);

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
        console.error('[useWallet] Init error:', e);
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
    if (!clientRef.current) return null;

    try {
      setIsLoading(true);
      setError(null);

      const newWallet = await clientRef.current.createWallet(name, passphrase);
      setWallet(newWallet);

      const addr = await clientRef.current.getReceiveAddress();
      setReceiveAddress(addr);

      const walletList = await clientRef.current.listWallets();
      setWallets(walletList);

      return newWallet;
    } catch (e) {
      console.error('[useWallet] Create wallet error:', e);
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
    if (!clientRef.current) return null;

    try {
      setIsLoading(true);
      setError(null);

      const newWallet = await clientRef.current.importWallet(mnemonic, name, passphrase);
      setWallet(newWallet);

      const addr = await clientRef.current.getReceiveAddress();
      setReceiveAddress(addr);

      const walletList = await clientRef.current.listWallets();
      setWallets(walletList);

      return newWallet;
    } catch (e) {
      console.error('[useWallet] Import wallet error:', e);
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
      }
    } catch (e) {
      console.error('[useWallet] Delete wallet error:', e);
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
      console.error('[useWallet] Switch wallet error:', e);
      setError(e instanceof Error ? e.message : 'Failed to switch wallet');
    } finally {
      setIsLoading(false);
    }
  }, []);

  const connect = useCallback(async (): Promise<boolean> => {
    if (!clientRef.current) return false;

    try {
      setError(null);
      const success = await clientRef.current.connect();
      setIsConnected(success);
      return success;
    } catch (e) {
      console.error('[useWallet] Connect error:', e);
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
      console.error('[useWallet] Disconnect error:', e);
    }
  }, []);

  const sync = useCallback(async (): Promise<void> => {
    if (!clientRef.current) return;

    try {
      setIsSyncing(true);
      setError(null);

      if (!clientRef.current.isConnected()) {
        await clientRef.current.connect();
      }

      await clientRef.current.syncWallet();

      const bal = await clientRef.current.getBalance();
      setBalance(bal);

      const txs = await clientRef.current.getTransactions();
      setTransactions(txs);

      const utxoList = await clientRef.current.getUtxos();
      setUtxos(utxoList);
    } catch (e) {
      console.error('[useWallet] Sync error:', e);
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
      console.error('[useWallet] Get mnemonic error:', e);
      return null;
    }
  }, [wallet]);

  const setNetwork = useCallback(async (newNetwork: ValidBchNetwork): Promise<void> => {
    if (!clientRef.current) return;

    try {
      setIsLoading(true);
      await clientRef.current.setNetwork(newNetwork);
      setNetworkState(newNetwork);
    } catch (e) {
      console.error('[useWallet] Set network error:', e);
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
      console.error('[useWallet] Refresh error:', e);
    }
  }, []);

  return {
    isInitialized,
    isConnected,
    isLoading,
    isSyncing,
    error,
    wallet,
    wallets,
    balance,
    balanceFormatted,
    balanceBCH,
    balanceUSD,
    receiveAddress,
    transactions,
    utxos,
    network,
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
}
