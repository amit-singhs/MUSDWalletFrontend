export type ValidBchNetwork = 'mainnet' | 'chipnet' | 'testnet3' | 'testnet4';

export const DERIVATION_PATHS: string[] = [
  "m/44'/145'/0'",
  "m/44'/0'/0'",
  "m/0'",
  "m/145'",
];

export type ValidDerivationPath = (typeof DERIVATION_PATHS)[number];
export const DEFAULT_DERIVATION_PATH: ValidDerivationPath = DERIVATION_PATHS[0];

export interface WalletStub {
  mnemonic: string;
  passphrase: string;
  derivation: ValidDerivationPath;
}

export interface WalletMeta {
  walletHash: string;
  name: string;
  balance: bigint;
  created_at: string;
  key_viewed_at: string;
}

export interface WalletEntity extends WalletStub, WalletMeta {
  key_verified_at: string;
  prefix: string;
  network: ValidBchNetwork;
  nonce: number;
  genesis_height: number | null;
  spendable_balance: bigint;
}

export type TokenNftCapability = 'none' | 'mutable' | 'minting';

export interface UtxoEntity {
  address: string;
  txid: string;
  tx_pos: number;
  amount: bigint;
  memo: string | null;
  token_category: string | null;
  token_amount: bigint | null;
  nft_capability: TokenNftCapability | null;
  nft_commitment: string | null;
}

export interface AddressEntity {
  address: string;
  hd_index: number;
  change: number;
  balance: bigint;
  state: string | null;
  memo: string | null;
}

export interface TransactionEntity {
  txid: string;
  address: string;
  height: number;
  amount: bigint;
  fee: bigint;
  timestamp: number;
  memo: string | null;
  direction: 'incoming' | 'outgoing';
}

export interface ElectrumTransaction {
  txid: string;
  hash: string;
  version: number;
  size: number;
  vsize: number;
  weight: number;
  locktime: number;
  vin: Array<{
    txid: string;
    vout: number;
    scriptSig: { asm: string; hex: string };
    sequence: number;
  }>;
  vout: Array<{
    value: number;
    n: number;
    scriptPubKey: {
      asm: string;
      hex: string;
      type: string;
      addresses?: string[];
    };
  }>;
  hex: string;
  blockhash?: string;
  confirmations?: number;
  time?: number;
  blocktime?: number;
  height: number;
}

export interface ElectrumUtxo {
  tx_hash: string;
  tx_pos: number;
  value: number;
  height: number;
  token_data?: {
    category: string;
    amount: bigint;
    nft?: {
      capability: TokenNftCapability;
      commitment: string;
    };
  };
}

export interface ChaintipInfo {
  height: number;
  hex: string;
}
