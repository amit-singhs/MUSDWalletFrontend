import AsyncStorage from '@react-native-async-storage/async-storage';
import * as SecureStore from 'expo-secure-store';
import {
  WalletEntity,
  WalletMeta,
  WalletStub,
  AddressEntity,
  UtxoEntity,
  TransactionEntity,
  ValidBchNetwork,
  DEFAULT_DERIVATION_PATH,
} from '../wallet-core/types';
import { calculateWalletHash, getPrefix } from '../wallet-core/HdNodeService';

const STORAGE_KEYS = {
  WALLETS_LIST: '@bluedollar/wallets',
  WALLET_PREFIX: '@bluedollar/wallet/',
  ADDRESSES_PREFIX: '@bluedollar/addresses/',
  UTXOS_PREFIX: '@bluedollar/utxos/',
  TRANSACTIONS_PREFIX: '@bluedollar/transactions/',
  ACTIVE_WALLET: '@bluedollar/activeWallet',
  NETWORK: '@bluedollar/network',
};

export interface StorageServiceInstance {
  listWallets: () => Promise<WalletMeta[]>;
  getWallet: (walletHash: string) => Promise<WalletEntity | null>;
  saveWallet: (wallet: WalletEntity) => Promise<void>;
  deleteWallet: (walletHash: string) => Promise<void>;
  getActiveWalletHash: () => Promise<string | null>;
  setActiveWalletHash: (walletHash: string) => Promise<void>;
  getAddresses: (walletHash: string) => Promise<AddressEntity[]>;
  saveAddress: (walletHash: string, address: AddressEntity) => Promise<void>;
  updateAddressBalance: (walletHash: string, address: string, balance: bigint) => Promise<void>;
  updateAddressState: (walletHash: string, address: string, state: string | null) => Promise<void>;
  getUtxos: (walletHash: string) => Promise<UtxoEntity[]>;
  saveUtxo: (walletHash: string, utxo: UtxoEntity) => Promise<void>;
  deleteUtxo: (walletHash: string, txid: string, tx_pos: number) => Promise<void>;
  clearUtxos: (walletHash: string) => Promise<void>;
  getTransactions: (walletHash: string) => Promise<TransactionEntity[]>;
  saveTransaction: (walletHash: string, tx: TransactionEntity) => Promise<void>;
  getNetwork: () => Promise<ValidBchNetwork>;
  setNetwork: (network: ValidBchNetwork) => Promise<void>;
  storeMnemonic: (walletHash: string, mnemonic: string) => Promise<void>;
  getMnemonic: (walletHash: string) => Promise<string | null>;
  deleteMnemonic: (walletHash: string) => Promise<void>;
}

function serializeBigInt(obj: any): any {
  if (obj === null || obj === undefined) return obj;
  if (typeof obj === 'bigint') return obj.toString() + 'n';
  if (Array.isArray(obj)) return obj.map(serializeBigInt);
  if (typeof obj === 'object') {
    const result: any = {};
    for (const key in obj) {
      result[key] = serializeBigInt(obj[key]);
    }
    return result;
  }
  return obj;
}

function deserializeBigInt(obj: any): any {
  if (obj === null || obj === undefined) return obj;
  if (typeof obj === 'string' && obj.endsWith('n') && /^\d+n$/.test(obj)) {
    return BigInt(obj.slice(0, -1));
  }
  if (Array.isArray(obj)) return obj.map(deserializeBigInt);
  if (typeof obj === 'object') {
    const result: any = {};
    for (const key in obj) {
      result[key] = deserializeBigInt(obj[key]);
    }
    return result;
  }
  return obj;
}

export function createStorageService(): StorageServiceInstance {
  async function listWallets(): Promise<WalletMeta[]> {
    try {
      const data = await AsyncStorage.getItem(STORAGE_KEYS.WALLETS_LIST);
      if (!data) return [];
      return deserializeBigInt(JSON.parse(data));
    } catch (e) {
      console.error('[Storage] Error listing wallets:', e);
      return [];
    }
  }

  async function getWallet(walletHash: string): Promise<WalletEntity | null> {
    try {
      const data = await AsyncStorage.getItem(
        `${STORAGE_KEYS.WALLET_PREFIX}${walletHash}`
      );
      if (!data) return null;
      
      const wallet = deserializeBigInt(JSON.parse(data));
      
      const mnemonic = await getMnemonic(walletHash);
      if (mnemonic) {
        wallet.mnemonic = mnemonic;
      }
      
      return wallet;
    } catch (e) {
      console.error('[Storage] Error getting wallet:', e);
      return null;
    }
  }

  async function saveWallet(wallet: WalletEntity): Promise<void> {
    try {
      if (wallet.mnemonic) {
        await storeMnemonic(wallet.walletHash, wallet.mnemonic);
      }
      
      const walletToStore = { ...wallet };
      delete (walletToStore as any).mnemonic;
      
      await AsyncStorage.setItem(
        `${STORAGE_KEYS.WALLET_PREFIX}${wallet.walletHash}`,
        JSON.stringify(serializeBigInt(walletToStore))
      );

      const wallets = await listWallets();
      const existingIndex = wallets.findIndex(
        (w) => w.walletHash === wallet.walletHash
      );

      const meta: WalletMeta = {
        walletHash: wallet.walletHash,
        name: wallet.name,
        balance: wallet.balance,
        created_at: wallet.created_at,
        key_viewed_at: wallet.key_viewed_at,
      };

      if (existingIndex >= 0) {
        wallets[existingIndex] = meta;
      } else {
        wallets.push(meta);
      }

      await AsyncStorage.setItem(
        STORAGE_KEYS.WALLETS_LIST,
        JSON.stringify(serializeBigInt(wallets))
      );
    } catch (e) {
      console.error('[Storage] Error saving wallet:', e);
      throw e;
    }
  }

  async function deleteWallet(walletHash: string): Promise<void> {
    try {
      await deleteMnemonic(walletHash);
      
      await AsyncStorage.removeItem(`${STORAGE_KEYS.WALLET_PREFIX}${walletHash}`);
      await AsyncStorage.removeItem(`${STORAGE_KEYS.ADDRESSES_PREFIX}${walletHash}`);
      await AsyncStorage.removeItem(`${STORAGE_KEYS.UTXOS_PREFIX}${walletHash}`);
      await AsyncStorage.removeItem(`${STORAGE_KEYS.TRANSACTIONS_PREFIX}${walletHash}`);

      const wallets = await listWallets();
      const filtered = wallets.filter((w) => w.walletHash !== walletHash);
      await AsyncStorage.setItem(
        STORAGE_KEYS.WALLETS_LIST,
        JSON.stringify(serializeBigInt(filtered))
      );
    } catch (e) {
      console.error('[Storage] Error deleting wallet:', e);
      throw e;
    }
  }

  async function getActiveWalletHash(): Promise<string | null> {
    try {
      return await AsyncStorage.getItem(STORAGE_KEYS.ACTIVE_WALLET);
    } catch (e) {
      console.error('[Storage] Error getting active wallet:', e);
      return null;
    }
  }

  async function setActiveWalletHash(walletHash: string): Promise<void> {
    try {
      await AsyncStorage.setItem(STORAGE_KEYS.ACTIVE_WALLET, walletHash);
    } catch (e) {
      console.error('[Storage] Error setting active wallet:', e);
      throw e;
    }
  }

  async function getAddresses(walletHash: string): Promise<AddressEntity[]> {
    try {
      const data = await AsyncStorage.getItem(
        `${STORAGE_KEYS.ADDRESSES_PREFIX}${walletHash}`
      );
      if (!data) return [];
      return deserializeBigInt(JSON.parse(data));
    } catch (e) {
      console.error('[Storage] Error getting addresses:', e);
      return [];
    }
  }

  async function saveAddress(
    walletHash: string,
    address: AddressEntity
  ): Promise<void> {
    try {
      const addresses = await getAddresses(walletHash);
      const existingIndex = addresses.findIndex(
        (a) => a.address === address.address
      );

      if (existingIndex >= 0) {
        addresses[existingIndex] = address;
      } else {
        addresses.push(address);
      }

      await AsyncStorage.setItem(
        `${STORAGE_KEYS.ADDRESSES_PREFIX}${walletHash}`,
        JSON.stringify(serializeBigInt(addresses))
      );
    } catch (e) {
      console.error('[Storage] Error saving address:', e);
      throw e;
    }
  }

  async function updateAddressBalance(
    walletHash: string,
    address: string,
    balance: bigint
  ): Promise<void> {
    const addresses = await getAddresses(walletHash);
    const addr = addresses.find((a) => a.address === address);
    if (addr) {
      addr.balance = balance;
      await AsyncStorage.setItem(
        `${STORAGE_KEYS.ADDRESSES_PREFIX}${walletHash}`,
        JSON.stringify(serializeBigInt(addresses))
      );
    }
  }

  async function updateAddressState(
    walletHash: string,
    address: string,
    state: string | null
  ): Promise<void> {
    const addresses = await getAddresses(walletHash);
    const addr = addresses.find((a) => a.address === address);
    if (addr) {
      addr.state = state;
      await AsyncStorage.setItem(
        `${STORAGE_KEYS.ADDRESSES_PREFIX}${walletHash}`,
        JSON.stringify(serializeBigInt(addresses))
      );
    }
  }

  async function getUtxos(walletHash: string): Promise<UtxoEntity[]> {
    try {
      const data = await AsyncStorage.getItem(
        `${STORAGE_KEYS.UTXOS_PREFIX}${walletHash}`
      );
      if (!data) return [];
      return deserializeBigInt(JSON.parse(data));
    } catch (e) {
      console.error('[Storage] Error getting UTXOs:', e);
      return [];
    }
  }

  async function saveUtxo(walletHash: string, utxo: UtxoEntity): Promise<void> {
    try {
      const utxos = await getUtxos(walletHash);
      const existingIndex = utxos.findIndex(
        (u) => u.txid === utxo.txid && u.tx_pos === utxo.tx_pos
      );

      if (existingIndex >= 0) {
        utxos[existingIndex] = utxo;
      } else {
        utxos.push(utxo);
      }

      await AsyncStorage.setItem(
        `${STORAGE_KEYS.UTXOS_PREFIX}${walletHash}`,
        JSON.stringify(serializeBigInt(utxos))
      );
    } catch (e) {
      console.error('[Storage] Error saving UTXO:', e);
      throw e;
    }
  }

  async function deleteUtxo(
    walletHash: string,
    txid: string,
    tx_pos: number
  ): Promise<void> {
    try {
      const utxos = await getUtxos(walletHash);
      const filtered = utxos.filter(
        (u) => !(u.txid === txid && u.tx_pos === tx_pos)
      );
      await AsyncStorage.setItem(
        `${STORAGE_KEYS.UTXOS_PREFIX}${walletHash}`,
        JSON.stringify(serializeBigInt(filtered))
      );
    } catch (e) {
      console.error('[Storage] Error deleting UTXO:', e);
      throw e;
    }
  }

  async function clearUtxos(walletHash: string): Promise<void> {
    try {
      await AsyncStorage.setItem(
        `${STORAGE_KEYS.UTXOS_PREFIX}${walletHash}`,
        JSON.stringify([])
      );
    } catch (e) {
      console.error('[Storage] Error clearing UTXOs:', e);
      throw e;
    }
  }

  async function getTransactions(walletHash: string): Promise<TransactionEntity[]> {
    try {
      const data = await AsyncStorage.getItem(
        `${STORAGE_KEYS.TRANSACTIONS_PREFIX}${walletHash}`
      );
      if (!data) return [];
      return deserializeBigInt(JSON.parse(data));
    } catch (e) {
      console.error('[Storage] Error getting transactions:', e);
      return [];
    }
  }

  async function saveTransaction(
    walletHash: string,
    tx: TransactionEntity
  ): Promise<void> {
    try {
      const txs = await getTransactions(walletHash);
      const existingIndex = txs.findIndex((t) => t.txid === tx.txid);

      if (existingIndex >= 0) {
        txs[existingIndex] = tx;
      } else {
        txs.unshift(tx);
      }

      await AsyncStorage.setItem(
        `${STORAGE_KEYS.TRANSACTIONS_PREFIX}${walletHash}`,
        JSON.stringify(serializeBigInt(txs))
      );
    } catch (e) {
      console.error('[Storage] Error saving transaction:', e);
      throw e;
    }
  }

  async function getNetwork(): Promise<ValidBchNetwork> {
    try {
      const network = await AsyncStorage.getItem(STORAGE_KEYS.NETWORK);
      return (network as ValidBchNetwork) || 'mainnet';
    } catch (e) {
      console.error('[Storage] Error getting network:', e);
      return 'mainnet';
    }
  }

  async function setNetwork(network: ValidBchNetwork): Promise<void> {
    try {
      await AsyncStorage.setItem(STORAGE_KEYS.NETWORK, network);
    } catch (e) {
      console.error('[Storage] Error setting network:', e);
      throw e;
    }
  }

  async function storeMnemonic(walletHash: string, mnemonic: string): Promise<void> {
    try {
      await SecureStore.setItemAsync(`mnemonic_${walletHash}`, mnemonic);
    } catch (e) {
      console.error('[Storage] Error storing mnemonic (fallback to AsyncStorage):', e);
      await AsyncStorage.setItem(`@bluedollar/mnemonic/${walletHash}`, mnemonic);
    }
  }

  async function getMnemonic(walletHash: string): Promise<string | null> {
    try {
      const mnemonic = await SecureStore.getItemAsync(`mnemonic_${walletHash}`);
      if (mnemonic) return mnemonic;
      
      return await AsyncStorage.getItem(`@bluedollar/mnemonic/${walletHash}`);
    } catch (e) {
      console.error('[Storage] Error getting mnemonic:', e);
      return await AsyncStorage.getItem(`@bluedollar/mnemonic/${walletHash}`);
    }
  }

  async function deleteMnemonic(walletHash: string): Promise<void> {
    try {
      await SecureStore.deleteItemAsync(`mnemonic_${walletHash}`);
    } catch (e) {
      console.error('[Storage] Error deleting mnemonic from SecureStore:', e);
    }
    try {
      await AsyncStorage.removeItem(`@bluedollar/mnemonic/${walletHash}`);
    } catch (e) {
      console.error('[Storage] Error deleting mnemonic from AsyncStorage:', e);
    }
  }

  return {
    listWallets,
    getWallet,
    saveWallet,
    deleteWallet,
    getActiveWalletHash,
    setActiveWalletHash,
    getAddresses,
    saveAddress,
    updateAddressBalance,
    updateAddressState,
    getUtxos,
    saveUtxo,
    deleteUtxo,
    clearUtxos,
    getTransactions,
    saveTransaction,
    getNetwork,
    setNetwork,
    storeMnemonic,
    getMnemonic,
    deleteMnemonic,
  };
}
