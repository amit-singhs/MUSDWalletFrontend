import * as bip39 from 'bip39';
import {
  deriveHdPrivateNodeFromSeed,
  deriveHdPrivateNodeChild,
  deriveHdPath,
  encodeCashAddress,
  secp256k1,
  CashAddressType,
  utf8ToBin,
  binToBase64,
} from '@bitauth/libauth';

import { hexToBin, binToHex } from './hex';
import { sha256, ripemd160 } from './hash';
import { WalletStub, ValidBchNetwork, AddressEntity } from './types';

const seedCache = new Map<string, Uint8Array>();

export interface HdNodeServiceInstance {
  generateAddress: (index: number, change?: number) => string;
  getAddressPrivateKey: (address: string, addressLookup: (addr: string) => AddressEntity) => Uint8Array;
  signMessage: (payload: string, address: string, addressLookup: (addr: string) => AddressEntity) => string;
}

export function calculateWalletHash(wallet: WalletStub): string {
  const mnemonicHash = sha256.text(wallet.mnemonic);
  const passphraseHash = wallet.passphrase !== '' ? sha256.text(wallet.passphrase) : '';
  const derivationHash = sha256.text(wallet.derivation);

  const concatHashes = [mnemonicHash, passphraseHash, derivationHash].join('');
  return sha256.text(concatHashes);
}

export function getPrefix(network: ValidBchNetwork): string {
  return network === 'mainnet' ? 'bitcoincash' : 'bchtest';
}

export function createHdNodeService(
  walletStub: WalletStub,
  network: ValidBchNetwork = 'mainnet'
): HdNodeServiceInstance {
  const { mnemonic, derivation, passphrase } = walletStub;

  const seedKey = `${mnemonic}:${passphrase}`;
  if (!seedCache.has(seedKey)) {
    const derivedSeed = bip39.mnemonicToSeedSync(mnemonic, passphrase);
    seedCache.set(seedKey, new Uint8Array(derivedSeed));
  }

  const seed = seedCache.get(seedKey)!;

  const hdMaster = deriveHdPrivateNodeFromSeed(seed);
  if (typeof hdMaster === 'string') {
    throw new Error(`Failed to derive HD master node: ${hdMaster}`);
  }

  const hdMain = deriveHdPath(hdMaster, `${derivation}/0`);
  if (typeof hdMain === 'string') {
    throw new Error(`Failed to derive main HD path: ${hdMain}`);
  }

  const hdChange = deriveHdPath(hdMaster, `${derivation}/1`);
  if (typeof hdChange === 'string') {
    throw new Error(`Failed to derive change HD path: ${hdChange}`);
  }

  const walletPrefix = getPrefix(network);

  function generateAddress(index: number, change: number = 0): string {
    const child = deriveHdPrivateNodeChild(change ? hdChange : hdMain, index);
    if (typeof child === 'string') {
      throw new Error(`Failed to derive child node: ${child}`);
    }

    const pubKey = secp256k1.derivePublicKeyCompressed(child.privateKey);
    if (typeof pubKey === 'string') {
      throw new Error(pubKey);
    }

    const hash = ripemd160.hash(sha256.hash(pubKey));
    const result = encodeCashAddress({
      prefix: walletPrefix as 'bitcoincash' | 'bchtest' | 'bchreg',
      type: CashAddressType.p2pkh,
      payload: hash,
      throwErrors: true,
    });

    if (typeof result === 'string') {
      throw new Error(`Failed to encode cash address: ${result}`);
    }

    return result.address;
  }

  function deriveAddressPrivateKey(
    address: string,
    addressLookup: (addr: string) => AddressEntity
  ): Uint8Array {
    const addressEntity = addressLookup(address);
    const { hd_index, change } = addressEntity;

    const child = deriveHdPrivateNodeChild(
      change ? hdChange : hdMain,
      hd_index
    );
    
    if (typeof child === 'string') {
      throw new Error(`Failed to derive private key: ${child}`);
    }

    return child.privateKey;
  }

  function signMessage(
    payload: string,
    address: string,
    addressLookup: (addr: string) => AddressEntity
  ): string {
    const privateKey = deriveAddressPrivateKey(address, addressLookup);

    const magic = `\x18Bitcoin Signed Message:\n`;
    const length = payload.length.toString(16);
    const preimage = new Uint8Array([
      ...utf8ToBin(magic),
      ...hexToBin(length),
      ...utf8ToBin(payload),
    ]);
    const messageHash = sha256.hash(sha256.hash(preimage));

    const recoverable = secp256k1.signMessageHashRecoverableCompact(
      privateKey,
      messageHash
    );

    if (typeof recoverable === 'string') {
      throw new Error(recoverable);
    }

    const signature = new Uint8Array([
      ...[31 + recoverable.recoveryId],
      ...recoverable.signature,
    ]);

    return binToBase64(signature);
  }

  return {
    generateAddress,
    getAddressPrivateKey: deriveAddressPrivateKey,
    signMessage,
  };
}

export function generateMnemonic(): string {
  return bip39.generateMnemonic();
}

export function validateMnemonic(mnemonic: string): boolean {
  return bip39.validateMnemonic(mnemonic);
}
