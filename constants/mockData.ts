export interface Transaction {
  id: string;
  merchantName: string;
  amount: number;
  date: Date;
  type: "sent" | "received";
  hasNFT: boolean;
  merchantColor: string;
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
  },
  {
    id: "2",
    merchantName: "Gas Station",
    amount: -45.2,
    date: new Date(2025, 10, 21, 16, 15),
    type: "sent",
    hasNFT: true,
    merchantColor: "#DC143C",
  },
  {
    id: "3",
    merchantName: "Grocery Store",
    amount: -67.89,
    date: new Date(2025, 10, 20, 12, 0),
    type: "sent",
    hasNFT: true,
    merchantColor: "#228B22",
  },
  {
    id: "4",
    merchantName: "Friend",
    amount: 50.0,
    date: new Date(2025, 10, 19, 14, 30),
    type: "received",
    hasNFT: false,
    merchantColor: "#4169E1",
  },
  {
    id: "5",
    merchantName: "Restaurant",
    amount: -32.15,
    date: new Date(2025, 10, 18, 19, 45),
    type: "sent",
    hasNFT: true,
    merchantColor: "#FF6347",
  },
  {
    id: "6",
    merchantName: "Online Store",
    amount: -89.99,
    date: new Date(2025, 10, 17, 10, 20),
    type: "sent",
    hasNFT: true,
    merchantColor: "#9370DB",
  },
  {
    id: "7",
    merchantName: "Coffee Shop",
    amount: -5.25,
    date: new Date(2025, 10, 16, 7, 45),
    type: "sent",
    hasNFT: true,
    merchantColor: "#8B4513",
  },
  {
    id: "8",
    merchantName: "Grocery Store",
    amount: -112.34,
    date: new Date(2025, 10, 15, 11, 30),
    type: "sent",
    hasNFT: true,
    merchantColor: "#228B22",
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
  },
  {
    id: "2",
    merchantName: "Restaurant",
    discount: "Buy 1 Get 1",
    expiresAt: new Date(2025, 10, 28),
    merchantColor: "#FF6347",
  },
  {
    id: "3",
    merchantName: "Online Store",
    discount: "$10 off $50",
    expiresAt: new Date(2025, 10, 30),
    merchantColor: "#9370DB",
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
