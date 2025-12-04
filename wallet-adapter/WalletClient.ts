import {
  WalletEntity,
  WalletMeta,
  WalletStub,
  AddressEntity,
  UtxoEntity,
  TransactionEntity,
  ValidBchNetwork,
  DEFAULT_DERIVATION_PATH,
  ChaintipInfo,
  ElectrumUtxo,
} from '../wallet-core/types';
import {
  createHdNodeService,
  calculateWalletHash,
  generateMnemonic,
  validateMnemonic,
  getPrefix,
  HdNodeServiceInstance,
} from '../wallet-core/HdNodeService';
import {
  createElectrumService,
  ElectrumServiceInstance,
} from '../wallet-core/ElectrumService';
import { createStorageService, StorageServiceInstance } from './StorageService';

export interface WalletClientInstance {
  init: () => Promise<WalletEntity | null>;
  createWallet: (name?: string, passphrase?: string) => Promise<WalletEntity>;
  importWallet: (mnemonic: string, name?: string, passphrase?: string) => Promise<WalletEntity>;
  deleteWallet: (walletHash: string) => Promise<void>;
  getActiveWallet: () => Promise<WalletEntity | null>;
  setActiveWallet: (walletHash: string) => Promise<void>;
  listWallets: () => Promise<WalletMeta[]>;
  getBalance: () => Promise<bigint>;
  getBalanceFormatted: () => Promise<string>;
  getReceiveAddress: () => Promise<string>;
  syncWallet: () => Promise<void>;
  getTransactions: () => Promise<TransactionEntity[]>;
  getUtxos: () => Promise<UtxoEntity[]>;
  connect: () => Promise<boolean>;
  disconnect: () => Promise<void>;
  isConnected: () => boolean;
  getNetwork: () => ValidBchNetwork;
  setNetwork: (network: ValidBchNetwork) => Promise<void>;
  getMnemonic: (walletHash: string) => Promise<string | null>;
  getWalletPrefix: () => string;
  subscribeToBalanceUpdates: (callback: (balance: bigint) => void) => void;
  subscribeToConnectionUpdates: (callback: (connected: boolean) => void) => void;
}

const ADDRESS_GAP_LIMIT = 20;

export function createWalletClient(): WalletClientInstance {
  const storage = createStorageService();
  
  let network: ValidBchNetwork = 'mainnet';
  let electrum: ElectrumServiceInstance | null = null;
  let hdNode: HdNodeServiceInstance | null = null;
  let activeWallet: WalletEntity | null = null;
  let chaintip: ChaintipInfo = { height: 0, hex: '' };
  
  const balanceCallbacks: Array<(balance: bigint) => void> = [];
  const connectionCallbacks: Array<(connected: boolean) => void> = [];

  function onAddressStateChange(address: string, state: string | null) {
    console.log('[WalletClient] Address state changed:', address, state);
    if (activeWallet) {
      syncAddressUtxos(address);
    }
  }

  function onChaintipChange(newChaintip: ChaintipInfo) {
    console.log('[WalletClient] Chaintip changed:', newChaintip.height);
    chaintip = newChaintip;
  }

  function onConnectionChange(connected: boolean) {
    console.log('[WalletClient] Connection changed:', connected);
    connectionCallbacks.forEach((cb) => cb(connected));
  }

  async function init(): Promise<WalletEntity | null> {
    try {
      network = await storage.getNetwork();
      
      const walletHash = await storage.getActiveWalletHash();
      if (walletHash) {
        activeWallet = await storage.getWallet(walletHash);
        if (activeWallet) {
          initializeHdNode(activeWallet);
        }
      }

      electrum = createElectrumService(
        network,
        onAddressStateChange,
        onChaintipChange,
        onConnectionChange
      );

      return activeWallet;
    } catch (e) {
      console.error('[WalletClient] Init error:', e);
      return null;
    }
  }

  function initializeHdNode(wallet: WalletEntity) {
    const stub: WalletStub = {
      mnemonic: wallet.mnemonic,
      passphrase: wallet.passphrase,
      derivation: wallet.derivation,
    };
    hdNode = createHdNodeService(stub, network);
  }

  async function createWallet(
    name: string = 'My Wallet',
    passphrase: string = ''
  ): Promise<WalletEntity> {
    const mnemonic = generateMnemonic();
    return importWallet(mnemonic, name, passphrase);
  }

  async function importWallet(
    mnemonic: string,
    name: string = 'Imported Wallet',
    passphrase: string = ''
  ): Promise<WalletEntity> {
    if (!validateMnemonic(mnemonic)) {
      throw new Error('Invalid mnemonic phrase');
    }

    const derivation = DEFAULT_DERIVATION_PATH;
    const stub: WalletStub = { mnemonic, passphrase, derivation };
    const walletHash = calculateWalletHash(stub);

    const now = new Date().toISOString();
    const wallet: WalletEntity = {
      ...stub,
      walletHash,
      name,
      balance: 0n,
      created_at: now,
      key_viewed_at: now,
      key_verified_at: '',
      prefix: getPrefix(network),
      network,
      nonce: 0,
      genesis_height: null,
      spendable_balance: 0n,
    };

    await storage.saveWallet(wallet);
    await storage.setActiveWalletHash(walletHash);

    activeWallet = wallet;
    initializeHdNode(wallet);

    await generateInitialAddresses();

    return wallet;
  }

  async function generateInitialAddresses(): Promise<void> {
    if (!hdNode || !activeWallet) return;

    for (let i = 0; i < ADDRESS_GAP_LIMIT; i++) {
      const address = hdNode.generateAddress(i, 0);
      const addressEntity: AddressEntity = {
        address,
        hd_index: i,
        change: 0,
        balance: 0n,
        state: null,
        memo: null,
      };
      await storage.saveAddress(activeWallet.walletHash, addressEntity);
    }

    for (let i = 0; i < 5; i++) {
      const address = hdNode.generateAddress(i, 1);
      const addressEntity: AddressEntity = {
        address,
        hd_index: i,
        change: 1,
        balance: 0n,
        state: null,
        memo: null,
      };
      await storage.saveAddress(activeWallet.walletHash, addressEntity);
    }
  }

  async function deleteWallet(walletHash: string): Promise<void> {
    await storage.deleteWallet(walletHash);
    
    if (activeWallet?.walletHash === walletHash) {
      const wallets = await storage.listWallets();
      if (wallets.length > 0) {
        await setActiveWallet(wallets[0].walletHash);
      } else {
        activeWallet = null;
        hdNode = null;
      }
    }
  }

  async function getActiveWallet(): Promise<WalletEntity | null> {
    if (activeWallet) return activeWallet;
    
    const walletHash = await storage.getActiveWalletHash();
    if (walletHash) {
      activeWallet = await storage.getWallet(walletHash);
      if (activeWallet) {
        initializeHdNode(activeWallet);
      }
    }
    return activeWallet;
  }

  async function setActiveWallet(walletHash: string): Promise<void> {
    await storage.setActiveWalletHash(walletHash);
    activeWallet = await storage.getWallet(walletHash);
    if (activeWallet) {
      initializeHdNode(activeWallet);
    }
  }

  async function listWallets(): Promise<WalletMeta[]> {
    return storage.listWallets();
  }

  async function getBalance(): Promise<bigint> {
    if (!activeWallet) return 0n;
    
    const utxos = await storage.getUtxos(activeWallet.walletHash);
    const balance = utxos
      .filter((u) => u.token_category === null)
      .reduce((sum, u) => sum + u.amount, 0n);
    
    return balance;
  }

  async function getBalanceFormatted(): Promise<string> {
    const balance = await getBalance();
    const bch = Number(balance) / 100_000_000;
    return bch.toFixed(8);
  }

  async function getReceiveAddress(): Promise<string> {
    if (!activeWallet) throw new Error('No active wallet');
    
    const addresses = await storage.getAddresses(activeWallet.walletHash);
    const receiveAddresses = addresses.filter((a) => a.change === 0);
    
    const unusedAddress = receiveAddresses.find((a) => a.balance === 0n && !a.state);
    if (unusedAddress) return unusedAddress.address;
    
    return receiveAddresses[0]?.address || '';
  }

  async function syncWallet(): Promise<void> {
    if (!electrum || !activeWallet) return;

    console.log('[WalletClient] Syncing wallet...');
    
    const addresses = await storage.getAddresses(activeWallet.walletHash);
    
    await storage.clearUtxos(activeWallet.walletHash);
    
    let totalBalance = 0n;

    for (const addr of addresses) {
      try {
        await electrum.subscribeToAddress(addr.address);
        
        const utxos = await electrum.requestUtxos(addr.address);
        
        let addressBalance = 0n;
        for (const utxo of utxos) {
          const utxoEntity: UtxoEntity = {
            address: addr.address,
            txid: utxo.tx_hash,
            tx_pos: utxo.tx_pos,
            amount: BigInt(utxo.value),
            memo: null,
            token_category: utxo.token_data?.category || null,
            token_amount: utxo.token_data?.amount || null,
            nft_capability: utxo.token_data?.nft?.capability || null,
            nft_commitment: utxo.token_data?.nft?.commitment || null,
          };
          await storage.saveUtxo(activeWallet!.walletHash, utxoEntity);
          
          if (!utxo.token_data) {
            addressBalance += BigInt(utxo.value);
          }
        }
        
        await storage.updateAddressBalance(
          activeWallet!.walletHash,
          addr.address,
          addressBalance
        );
        
        totalBalance += addressBalance;
      } catch (e) {
        console.error('[WalletClient] Error syncing address:', addr.address, e);
      }
    }

    activeWallet!.balance = totalBalance;
    activeWallet!.spendable_balance = totalBalance;
    await storage.saveWallet(activeWallet!);

    console.log('[WalletClient] Sync complete. Balance:', totalBalance.toString());
    
    balanceCallbacks.forEach((cb) => cb(totalBalance));
  }

  async function syncAddressUtxos(address: string): Promise<void> {
    if (!electrum || !activeWallet) return;

    try {
      const utxos = await electrum.requestUtxos(address);
      
      const existingUtxos = await storage.getUtxos(activeWallet.walletHash);
      const otherUtxos = existingUtxos.filter((u) => u.address !== address);
      
      let addressBalance = 0n;
      for (const utxo of utxos) {
        const utxoEntity: UtxoEntity = {
          address,
          txid: utxo.tx_hash,
          tx_pos: utxo.tx_pos,
          amount: BigInt(utxo.value),
          memo: null,
          token_category: utxo.token_data?.category || null,
          token_amount: utxo.token_data?.amount || null,
          nft_capability: utxo.token_data?.nft?.capability || null,
          nft_commitment: utxo.token_data?.nft?.commitment || null,
        };
        await storage.saveUtxo(activeWallet.walletHash, utxoEntity);
        
        if (!utxo.token_data) {
          addressBalance += BigInt(utxo.value);
        }
      }

      await storage.updateAddressBalance(
        activeWallet.walletHash,
        address,
        addressBalance
      );

      const newBalance = await getBalance();
      activeWallet.balance = newBalance;
      await storage.saveWallet(activeWallet);

      balanceCallbacks.forEach((cb) => cb(newBalance));
    } catch (e) {
      console.error('[WalletClient] Error syncing address UTXOs:', e);
    }
  }

  async function getTransactions(): Promise<TransactionEntity[]> {
    if (!activeWallet) return [];
    return storage.getTransactions(activeWallet.walletHash);
  }

  async function getUtxos(): Promise<UtxoEntity[]> {
    if (!activeWallet) return [];
    return storage.getUtxos(activeWallet.walletHash);
  }

  async function connect(): Promise<boolean> {
    if (!electrum) {
      electrum = createElectrumService(
        network,
        onAddressStateChange,
        onChaintipChange,
        onConnectionChange
      );
    }

    try {
      await electrum.connect();
      await electrum.subscribeToChaintip();
      return true;
    } catch (e) {
      console.error('[WalletClient] Connection error:', e);
      
      try {
        const fallbackServer = electrum.selectFallbackServer();
        await electrum.connect(fallbackServer);
        await electrum.subscribeToChaintip();
        return true;
      } catch (e2) {
        console.error('[WalletClient] Fallback connection error:', e2);
        return false;
      }
    }
  }

  async function disconnect(): Promise<void> {
    if (electrum) {
      await electrum.disconnect(true);
    }
  }

  function isConnected(): boolean {
    return electrum?.getIsConnected() || false;
  }

  function getNetwork(): ValidBchNetwork {
    return network;
  }

  async function setNetworkFn(newNetwork: ValidBchNetwork): Promise<void> {
    network = newNetwork;
    await storage.setNetwork(newNetwork);
    
    if (electrum) {
      await electrum.disconnect(true);
    }
    
    electrum = createElectrumService(
      network,
      onAddressStateChange,
      onChaintipChange,
      onConnectionChange
    );
  }

  async function getMnemonic(walletHash: string): Promise<string | null> {
    return storage.getMnemonic(walletHash);
  }

  function getWalletPrefix(): string {
    return getPrefix(network);
  }

  function subscribeToBalanceUpdates(callback: (balance: bigint) => void): void {
    balanceCallbacks.push(callback);
  }

  function subscribeToConnectionUpdates(callback: (connected: boolean) => void): void {
    connectionCallbacks.push(callback);
  }

  return {
    init,
    createWallet,
    importWallet,
    deleteWallet,
    getActiveWallet,
    setActiveWallet,
    listWallets,
    getBalance,
    getBalanceFormatted,
    getReceiveAddress,
    syncWallet,
    getTransactions,
    getUtxos,
    connect,
    disconnect,
    isConnected,
    getNetwork,
    setNetwork: setNetworkFn,
    getMnemonic,
    getWalletPrefix,
    subscribeToBalanceUpdates,
    subscribeToConnectionUpdates,
  };
}

let walletClientInstance: WalletClientInstance | null = null;

export function getWalletClient(): WalletClientInstance {
  if (!walletClientInstance) {
    walletClientInstance = createWalletClient();
  }
  return walletClientInstance;
}
