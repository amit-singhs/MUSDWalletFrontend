export interface Transaction {
  id: string;
  merchantName: string;
  amount: number;
  date: Date;
  type: "sent" | "received";
  hasNFT: boolean;
  merchantColor: string;
  bchAmount?: number;
  txHash?: string;
  confirmations?: number;
  networkFee?: number;
}

export interface Receipt {
  id: string;
  transactionId: string;
  merchantName: string;
  amount: number;
  date: Date;
  txHash: string;
  merchantColor: string;
}

export interface Coupon {
  id: string;
  merchantName: string;
  discount: string;
  expiresAt: Date;
  merchantColor: string;
  // NFT-specific fields
  airdropDate: Date;
  tokenId: string;
  collectionName: string;
  contractAddress: string;
  tokenStandard: string;
  rarity: "common" | "uncommon" | "rare" | "legendary";
  mintNumber: number;
  totalSupply: number;
}

export interface LoyaltyProgram {
  id: string;
  merchantName: string;
  points: number;
  tier: "silver" | "gold";
  merchantColor: string;
}

export const MOCK_BALANCE = 1247.85;
export const MOCK_BCH_BALANCE = 2.4567;
export const MOCK_APY = 2.4;
export const MOCK_REFERRAL_COUNT = 2;

export const MOCK_TRANSACTIONS: Transaction[] = [
  {
    id: "1",
    merchantName: "Coffee Shop",
    amount: -4.5,
    date: new Date(2025, 10, 22, 8, 30),
    type: "sent",
    hasNFT: true,
    merchantColor: "#8B4513",
    bchAmount: -0.00886,
    txHash: "0x7f9fade1c0d5...b2aa1c79c564",
    confirmations: 6,
    networkFee: 0.000021,
  },
  {
    id: "2",
    merchantName: "Gas Station",
    amount: -45.2,
    date: new Date(2025, 10, 21, 16, 15),
    type: "sent",
    hasNFT: true,
    merchantColor: "#DC143C",
    bchAmount: -0.08914,
    txHash: "0x3e8fd9c2a1b5...d4cc2e91f768",
    confirmations: 12,
    networkFee: 0.000023,
  },
  {
    id: "3",
    merchantName: "Grocery Store",
    amount: -67.89,
    date: new Date(2025, 10, 20, 12, 0),
    type: "sent",
    hasNFT: true,
    merchantColor: "#228B22",
    bchAmount: -0.13391,
    txHash: "0x9b4e2c8d7a3f...e1fa6c8b5d92",
    confirmations: 24,
    networkFee: 0.000025,
  },
  {
    id: "4",
    merchantName: "Friend",
    amount: 50.0,
    date: new Date(2025, 10, 19, 14, 30),
    type: "received",
    hasNFT: false,
    merchantColor: "#4169E1",
    bchAmount: 0.09863,
    txHash: "0x5d7c9e2f1a8b...c3df4e6b7a91",
    confirmations: 48,
    networkFee: 0.000022,
  },
  {
    id: "5",
    merchantName: "Restaurant",
    amount: -32.15,
    date: new Date(2025, 10, 18, 19, 45),
    type: "sent",
    hasNFT: true,
    merchantColor: "#FF6347",
    bchAmount: -0.06343,
    txHash: "0x2a9f6e3c8d1b...f7ae5c9b2d83",
    confirmations: 72,
    networkFee: 0.000021,
  },
  {
    id: "6",
    merchantName: "Online Store",
    amount: -89.99,
    date: new Date(2025, 10, 17, 10, 20),
    type: "sent",
    hasNFT: true,
    merchantColor: "#9370DB",
    bchAmount: -0.17752,
    txHash: "0x8c3d5f9a2e7b...d1bc6e4a9f72",
    confirmations: 96,
    networkFee: 0.000024,
  },
  {
    id: "7",
    merchantName: "Coffee Shop",
    amount: -5.25,
    date: new Date(2025, 10, 16, 7, 45),
    type: "sent",
    hasNFT: true,
    merchantColor: "#8B4513",
    bchAmount: -0.01036,
    txHash: "0x1f8e7c3a9d2b...e6cf8b4a5d91",
    confirmations: 120,
    networkFee: 0.000020,
  },
  {
    id: "8",
    merchantName: "Grocery Store",
    amount: -112.34,
    date: new Date(2025, 10, 15, 11, 30),
    type: "sent",
    hasNFT: true,
    merchantColor: "#228B22",
    bchAmount: -0.22156,
    txHash: "0x4b7e2f9c8a3d...b9fa5e6c1d82",
    confirmations: 144,
    networkFee: 0.000026,
  },
];

export const MOCK_RECEIPTS: Receipt[] = MOCK_TRANSACTIONS.filter(
  (tx) => tx.hasNFT
).map((tx) => ({
  id: tx.id,
  transactionId: tx.id,
  merchantName: tx.merchantName,
  amount: Math.abs(tx.amount),
  date: tx.date,
  txHash: `0x${Math.random().toString(16).substring(2, 66)}`,
  merchantColor: tx.merchantColor,
}));

export const MOCK_COUPONS: Coupon[] = [
  {
    id: "1",
    merchantName: "Coffee Shop",
    discount: "20% off",
    expiresAt: new Date(2025, 11, 1),
    merchantColor: "#8B4513",
    airdropDate: new Date(2025, 10, 15, 9, 0),
    tokenId: "CSP-2025-001247",
    collectionName: "Coffee Shop Rewards NFT",
    contractAddress: "0x8B4513...3a2f",
    tokenStandard: "ERC-721",
    rarity: "uncommon",
    mintNumber: 247,
    totalSupply: 1000,
  },
  {
    id: "2",
    merchantName: "Restaurant",
    discount: "Buy 1 Get 1",
    expiresAt: new Date(2025, 10, 28),
    merchantColor: "#FF6347",
    airdropDate: new Date(2025, 10, 20, 14, 30),
    tokenId: "RST-2025-000089",
    collectionName: "Restaurant VIP Offers",
    contractAddress: "0xFF6347...7b9e",
    tokenStandard: "ERC-1155",
    rarity: "rare",
    mintNumber: 89,
    totalSupply: 500,
  },
  {
    id: "3",
    merchantName: "Online Store",
    discount: "$10 off $50",
    expiresAt: new Date(2025, 10, 30),
    merchantColor: "#9370DB",
    airdropDate: new Date(2025, 10, 18, 11, 0),
    tokenId: "ONS-2025-003421",
    collectionName: "Digital Store Loyalty NFT",
    contractAddress: "0x9370DB...4c8d",
    tokenStandard: "ERC-721",
    rarity: "common",
    mintNumber: 3421,
    totalSupply: 10000,
  },
];

export const MOCK_LOYALTY_PROGRAMS: LoyaltyProgram[] = [
  {
    id: "1",
    merchantName: "Coffee Shop",
    points: 450,
    tier: "silver",
    merchantColor: "#8B4513",
  },
  {
    id: "2",
    merchantName: "Grocery Store",
    points: 1200,
    tier: "gold",
    merchantColor: "#228B22",
  },
  {
    id: "3",
    merchantName: "Gas Station",
    points: 300,
    tier: "silver",
    merchantColor: "#DC143C",
  },
];

export const MOCK_TIER_PROGRESS = 0.8;
export const MOCK_CURRENT_TIER = "silver";
