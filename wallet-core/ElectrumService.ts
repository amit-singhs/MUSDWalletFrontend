import {
  ElectrumClient,
  ConnectionStatus,
} from '@electrum-cash/network';
import { ElectrumWebSocket } from '@electrum-cash/web-socket';

import {
  electrum_servers,
  ElectrumServer,
} from './electrumServers';
import {
  ValidBchNetwork,
  ChaintipInfo,
  ElectrumUtxo,
  ElectrumTransaction,
} from './types';

export class ElectrumNotConnectedError extends Error {
  constructor() {
    super('ElectrumNotConnectedError');
  }
}

export class ElectrumVersionMismatchError extends Error {}

export const ELECTRUM_PROTOCOL_VERSION = '1.5';
export const ROSTRUM_PROTOCOL_VERSION = '1.4.3';

const electrum_handles = new Map<string, ElectrumClient<any> | null>();
const server_blacklist: Array<string> = [];

interface WithListenersI {
  connected: () => void;
  notification: (data: unknown) => void;
  disconnected: () => void;
}

export interface ElectrumServiceInstance {
  connect: (server?: string, withListeners?: WithListenersI) => Promise<boolean>;
  disconnect: (force?: boolean) => Promise<boolean>;
  getIsConnected: () => boolean;
  subscribeToAddress: (address: string) => Promise<string | null>;
  subscribeToChaintip: () => Promise<ChaintipInfo>;
  requestAddressState: (address: string) => Promise<string | null>;
  requestAddressHistory: (address: string, startHeight?: number, endHeight?: number) => Promise<Array<{ tx_hash: string; height: number }>>;
  requestUtxos: (address: string) => Promise<ElectrumUtxo[]>;
  requestTransaction: (tx_hash: string, verbose?: boolean) => Promise<ElectrumTransaction>;
  broadcastTransaction: (tx_hex: string) => Promise<string>;
  selectFallbackServer: (prevServer?: string) => string;
  getElectrumHost: () => string;
}

let chaintip: ChaintipInfo = { height: 0, hex: '' };

export function createElectrumService(
  bchNetwork: ValidBchNetwork = 'mainnet',
  onAddressStateChange?: (address: string, state: string | null) => void,
  onChaintipChange?: (chaintip: ChaintipInfo) => void,
  onConnectionChange?: (connected: boolean) => void
): ElectrumServiceInstance {
  
  function getElectrumHandle(): ElectrumClient<any> | null | undefined {
    return electrum_handles.get(bchNetwork);
  }

  function handleElectrumNotifications(data: { method: string; params: unknown[] }) {
    if (data.method === 'blockchain.address.subscribe') {
      const [address, state] = data.params as [string, string | null];
      onAddressStateChange?.(address, state);
    }

    if (data.method === 'blockchain.headers.subscribe') {
      const chainInfo = (data.params as ChaintipInfo[])[0];
      if (chainInfo) {
        chaintip = chainInfo;
        onChaintipChange?.(chainInfo);
      }
    }
  }

  async function connect(server?: string, withListeners?: WithListenersI): Promise<boolean> {
    const server_list = electrum_servers[bchNetwork] || electrum_servers.mainnet;
    const connectServer = server || server_list[0];

    console.log('[Electrum] Connecting to', connectServer, bchNetwork);

    await disconnect(true);
    electrum_handles.set(bchNetwork, null);

    const parts = ElectrumServer.toParts(connectServer);
    const socket = new ElectrumWebSocket(parts.host, parts.port, true, 17500);

    const protocolVersion = bchNetwork === 'cauldron' as any
      ? ROSTRUM_PROTOCOL_VERSION
      : ELECTRUM_PROTOCOL_VERSION;

    const electrum = new ElectrumClient(
      'BlueDollar',
      protocolVersion,
      socket,
      { disableBrowserVisibilityHandling: true }
    );

    electrum_handles.set(bchNetwork, electrum);

    electrum.addListener('connected', () => {
      console.log('[Electrum] CONNECTED', connectServer, bchNetwork);
      if (withListeners?.connected) {
        withListeners.connected();
      } else {
        onConnectionChange?.(true);
      }
    });

    electrum.addListener('notification', (data) => {
      if (withListeners?.notification) {
        withListeners.notification(data);
      } else {
        handleElectrumNotifications(data as { method: string; params: unknown[] });
      }
    });

    electrum.addListener('disconnected', () => {
      console.log('[Electrum] DISCONNECTED', bchNetwork);
      if (withListeners?.disconnected) {
        withListeners.disconnected();
      } else {
        onConnectionChange?.(false);
      }
    });

    electrum.addListener('error', (error) => {
      console.warn('[Electrum] Error:', error);
    });

    try {
      await electrum.connect();
      return true;
    } catch (e) {
      const isProtocolVersionMismatch = `${e}`.includes(ELECTRUM_PROTOCOL_VERSION);
      if (isProtocolVersionMismatch) {
        throw new ElectrumVersionMismatchError();
      }
      console.error('[Electrum] Connection failed:', e);
      throw new Error(`Connection to ${server} failed. ${e}`);
    }
  }

  async function disconnect(force: boolean = false): Promise<boolean> {
    const electrum = getElectrumHandle();
    if (electrum) {
      console.log('[Electrum] Disconnecting');
      return electrum.disconnect(force);
    }
    return true;
  }

  function getIsConnected(): boolean {
    const electrum = getElectrumHandle();
    return electrum ? electrum.status === ConnectionStatus.CONNECTED : false;
  }

  async function subscribeToAddress(address: string): Promise<string | null> {
    const electrum = getElectrumHandle();
    if (!electrum || electrum.status !== ConnectionStatus.CONNECTED) {
      throw new ElectrumNotConnectedError();
    }

    const result = await electrum.request(
      'blockchain.address.subscribe',
      address
    );

    handleElectrumNotifications({
      method: 'blockchain.address.subscribe',
      params: [address, result],
    });

    return result as string | null;
  }

  async function subscribeToChaintip(): Promise<ChaintipInfo> {
    const electrum = getElectrumHandle();
    if (!electrum || electrum.status !== ConnectionStatus.CONNECTED) {
      throw new ElectrumNotConnectedError();
    }

    const result = await electrum.request('blockchain.headers.subscribe');

    handleElectrumNotifications({
      method: 'blockchain.headers.subscribe',
      params: [result],
    });

    return result as ChaintipInfo;
  }

  async function requestAddressState(address: string): Promise<string | null> {
    const electrum = getElectrumHandle();
    if (!electrum || electrum.status !== ConnectionStatus.CONNECTED) {
      throw new ElectrumNotConnectedError();
    }

    const addressState = await electrum.request(
      'blockchain.address.subscribe',
      address
    );

    if (addressState instanceof Error) {
      throw addressState;
    }

    return addressState as string | null;
  }

  async function requestAddressHistory(
    address: string,
    startHeight: number = 0,
    endHeight: number = -1
  ): Promise<Array<{ tx_hash: string; height: number }>> {
    const electrum = getElectrumHandle();
    if (!electrum || electrum.status !== ConnectionStatus.CONNECTED) {
      throw new ElectrumNotConnectedError();
    }

    const history = await electrum.request(
      'blockchain.address.get_history',
      address,
      startHeight,
      endHeight
    );

    if (history instanceof Error) {
      throw history;
    }

    return history as Array<{ tx_hash: string; height: number }>;
  }

  async function requestUtxos(address: string): Promise<ElectrumUtxo[]> {
    const electrum = getElectrumHandle();
    if (!electrum || electrum.status !== ConnectionStatus.CONNECTED) {
      throw new ElectrumNotConnectedError();
    }

    const utxos = await electrum.request(
      'blockchain.address.listunspent',
      address
    );

    if (utxos instanceof Error) {
      throw utxos;
    }

    return utxos as ElectrumUtxo[];
  }

  async function requestTransaction(
    tx_hash: string,
    verbose: boolean = true
  ): Promise<ElectrumTransaction> {
    const electrum = getElectrumHandle();
    if (!electrum || electrum.status !== ConnectionStatus.CONNECTED) {
      throw new ElectrumNotConnectedError();
    }

    const tx = await electrum.request(
      'blockchain.transaction.get',
      tx_hash,
      verbose
    );

    if (tx instanceof Error) {
      throw tx;
    }

    const height = (tx as any).confirmations
      ? chaintip.height - (tx as any).confirmations
      : 0;

    return { ...(tx as ElectrumTransaction), height };
  }

  async function broadcastTransaction(tx_hex: string): Promise<string> {
    const electrum = getElectrumHandle();
    if (!electrum) {
      throw new ElectrumNotConnectedError();
    }

    const tx_hash = await electrum.request(
      'blockchain.transaction.broadcast',
      tx_hex
    );

    if (typeof tx_hash !== 'string') {
      throw new Error(tx_hash?.toString());
    }

    console.log('[Electrum] Broadcast transaction:', tx_hash);
    return tx_hash;
  }

  function selectFallbackServer(prevServer?: string): string {
    const server_list = electrum_servers[bchNetwork] || electrum_servers.mainnet;

    if (prevServer && prevServer !== server_list[0]) {
      server_blacklist.push(prevServer);
    }

    const filtered_server_list = server_list.filter(
      (s) => !server_blacklist.includes(s)
    );

    const newServer = filtered_server_list[
      Math.floor(Math.random() * filtered_server_list.length)
    ];

    console.log('[Electrum] Selected fallback server:', newServer);
    return newServer;
  }

  function getElectrumHost(): string {
    const electrum = getElectrumHandle();
    return electrum ? electrum.hostIdentifier : '';
  }

  return {
    connect,
    disconnect,
    getIsConnected,
    subscribeToAddress,
    subscribeToChaintip,
    requestAddressState,
    requestAddressHistory,
    requestUtxos,
    requestTransaction,
    broadcastTransaction,
    selectFallbackServer,
    getElectrumHost,
  };
}
