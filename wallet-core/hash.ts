import {
  sha256 as _sha256,
  ripemd160 as _ripemd160,
} from '@bitauth/libauth';
import { binToHex } from './hex';

interface ExtendedSha256 {
  hash: (input: Uint8Array) => Uint8Array;
  text: (payload: string) => string;
}

export const sha256: ExtendedSha256 = {
  hash: (input: Uint8Array) => _sha256.hash(input),
  text: (payload: string): string => {
    const encodedPayload = new TextEncoder().encode(payload);
    return binToHex(_sha256.hash(encodedPayload));
  },
};

export const ripemd160 = _ripemd160;
