import { hexToBin as libauthHexToBin, binToUtf8 } from '@bitauth/libauth';

const LUT_HEX_4B = [
  '0', '1', '2', '3', '4', '5', '6', '7',
  '8', '9', 'a', 'b', 'c', 'd', 'e', 'f',
];

const LUT_HEX_8B = new Array(0x100);
for (let n = 0; n < 0x100; n++) {
  LUT_HEX_8B[n] = `${LUT_HEX_4B[(n >>> 4) & 0xf]}${LUT_HEX_4B[n & 0xf]}`;
}

export function binToHex(buffer: Uint8Array): string {
  let out = '';
  for (let idx = 0, edx = buffer.length; idx < edx; idx++) {
    out += LUT_HEX_8B[buffer[idx]];
  }
  return out;
}

export function hexToBin(hex: string): Uint8Array {
  return libauthHexToBin(hex);
}

export function hexToUtf8(hex: string): string {
  return binToUtf8(hexToBin(hex));
}
