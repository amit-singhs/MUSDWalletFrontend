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

export type RefundStatus = 
  | "none"
  | "requested"
  | "processing"
  | "approved"
  | "rejected"
  | "refunded"
  | "expired";

export interface RefundRequest {
  id: string;
  receiptId: string;
  requestDate: Date;
  reason: string;
  amount: number;
  status: RefundStatus;
  merchantResponseDate?: Date;
  merchantNote?: string;
  refundTxHash?: string;
}

export interface Receipt {
  id: string;
  transactionId: string;
  merchantName: string;
  amount: number;
  date: Date;
  txHash: string;
  merchantColor: string;
  refundStatus?: RefundStatus;
  refundRequest?: RefundRequest;
  isEligibleForRefund?: boolean;
}

export interface Coupon {
  id: string;
  merchantId: string;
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

export interface MembershipNFT {
  id: string;
  merchantId: string;
  merchantName: string;
  levelName: string;
  benefits: string[];
  tokenId: string;
  contractAddress: string;
  tokenStandard: string;
  airdropDate: Date;
  expiryDate?: Date;
  imageUrl?: string;
  collectionName: string;
  mintNumber: number;
  totalSupply: number;
}

export interface MerchantLoyaltyCollection {
  merchantId: string;
  merchantName: string;
  merchantColor: string;
  membershipNFT?: MembershipNFT;
  coupons: Coupon[];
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
).map((tx, index) => {
  const now = new Date();
  const daysSincePurchase = Math.floor((now.getTime() - tx.date.getTime()) / (1000 * 60 * 60 * 24));
  const isEligibleForRefund = daysSincePurchase <= 30;
  
  // Add different refund statuses for demonstration
  let refundStatus: RefundStatus = "none";
  let refundRequest: RefundRequest | undefined;
  
  if (index === 1) { // Gas Station - Refund requested
    refundStatus = "requested";
    refundRequest = {
      id: `ref_${tx.id}`,
      receiptId: tx.id,
      requestDate: new Date(2025, 10, 22, 10, 0),
      reason: "Product quality issue",
      amount: Math.abs(tx.amount),
      status: "requested"
    };
  } else if (index === 5) { // Online Store - Refund approved
    refundStatus = "approved";
    refundRequest = {
      id: `ref_${tx.id}`,
      receiptId: tx.id,
      requestDate: new Date(2025, 10, 18, 14, 0),
      reason: "Item not as described",
      amount: Math.abs(tx.amount),
      status: "approved",
      merchantResponseDate: new Date(2025, 10, 19, 9, 0),
      merchantNote: "Refund approved. Please return the NFT receipt to process."
    };
  } else if (index === 6) { // Older Coffee Shop - Refunded
    refundStatus = "refunded";
    refundRequest = {
      id: `ref_${tx.id}`,
      receiptId: tx.id,
      requestDate: new Date(2025, 10, 17, 8, 0),
      reason: "Wrong order received",
      amount: 5.25,
      status: "refunded",
      merchantResponseDate: new Date(2025, 10, 17, 8, 30),
      merchantNote: "Refund processed successfully.",
      refundTxHash: "0xr3fund..." + Math.random().toString(16).substring(2, 10)
    };
  }
  
  return {
    id: tx.id,
    transactionId: tx.id,
    merchantName: tx.merchantName,
    amount: Math.abs(tx.amount),
    date: tx.date,
    txHash: `0x${Math.random().toString(16).substring(2, 66)}`,
    merchantColor: tx.merchantColor,
    refundStatus,
    refundRequest,
    isEligibleForRefund
  };
});

export const MOCK_MEMBERSHIP_NFTS: MembershipNFT[] = [
  {
    id: "m1",
    merchantId: "starbucks",
    merchantName: "Starbucks",
    levelName: "Gold Star Member",
    benefits: [
      "Free refills on brewed coffee",
      "Birthday reward",
      "Double stars on Tuesdays",
      "Mobile order & pay"
    ],
    tokenId: "SBX-GOLD-2025-042",
    contractAddress: "0x00612...8f3a",
    tokenStandard: "ERC-721",
    airdropDate: new Date(2025, 9, 1, 10, 0),
    collectionName: "Starbucks Gold Membership",
    mintNumber: 42,
    totalSupply: 10000,
  },
  {
    id: "m3",
    merchantId: "target",
    merchantName: "Target",
    levelName: "Circle Member",
    benefits: [
      "5% off with RedCard",
      "Free 2-day shipping",
      "Extended returns",
      "Birthday gift"
    ],
    tokenId: "TGT-CIRCLE-2025-3421",
    contractAddress: "0xCC000...5b9e",
    tokenStandard: "ERC-721",
    airdropDate: new Date(2025, 10, 5, 11, 15),
    collectionName: "Target Circle Membership",
    mintNumber: 3421,
    totalSupply: 25000,
  },
  // User does not have Walmart membership NFT yet
];

export const MOCK_COUPONS: Coupon[] = [
  // Starbucks coupons
  {
    id: "c1",
    merchantId: "starbucks",
    merchantName: "Starbucks",
    discount: "Free Drink",
    expiresAt: new Date(2025, 11, 1),
    merchantColor: "#00704A",
    airdropDate: new Date(2025, 10, 15, 9, 0),
    tokenId: "SBX-CPN-2025-001247",
    collectionName: "Starbucks Rewards Collection",
    contractAddress: "0x00612...3a2f",
    tokenStandard: "ERC-1155",
    rarity: "rare",
    mintNumber: 247,
    totalSupply: 1000,
  },
  {
    id: "c2",
    merchantId: "starbucks",
    merchantName: "Starbucks",
    discount: "20% off Food",
    expiresAt: new Date(2025, 10, 28),
    merchantColor: "#00704A",
    airdropDate: new Date(2025, 10, 20, 14, 30),
    tokenId: "SBX-CPN-2025-000892",
    collectionName: "Starbucks Rewards Collection",
    contractAddress: "0x00612...3a2f",
    tokenStandard: "ERC-1155",
    rarity: "uncommon",
    mintNumber: 892,
    totalSupply: 5000,
  },
  // Walmart coupons
  {
    id: "c3",
    merchantId: "walmart",
    merchantName: "Walmart",
    discount: "$10 off $50",
    expiresAt: new Date(2025, 10, 30),
    merchantColor: "#0071DC",
    airdropDate: new Date(2025, 10, 18, 11, 0),
    tokenId: "WMT-CPN-2025-003421",
    collectionName: "Walmart Savings NFTs",
    contractAddress: "0xE8942...4c8d",
    tokenStandard: "ERC-721",
    rarity: "common",
    mintNumber: 3421,
    totalSupply: 10000,
  },
  {
    id: "c4",
    merchantId: "walmart",
    merchantName: "Walmart",
    discount: "15% off Electronics",
    expiresAt: new Date(2025, 11, 5),
    merchantColor: "#0071DC",
    airdropDate: new Date(2025, 10, 10, 8, 0),
    tokenId: "WMT-CPN-2025-001156",
    collectionName: "Walmart Savings NFTs",
    contractAddress: "0xE8942...4c8d",
    tokenStandard: "ERC-721",
    rarity: "uncommon",
    mintNumber: 1156,
    totalSupply: 5000,
  },
  // Target coupons (user has coupons but no membership)
  {
    id: "c5",
    merchantId: "target",
    merchantName: "Target",
    discount: "Buy 2 Get 1 Free",
    expiresAt: new Date(2025, 10, 27),
    merchantColor: "#CC0000",
    airdropDate: new Date(2025, 10, 12, 15, 0),
    tokenId: "TGT-CPN-2025-000456",
    collectionName: "Target Circle Offers",
    contractAddress: "0xCC000...9e7f",
    tokenStandard: "ERC-1155",
    rarity: "rare",
    mintNumber: 456,
    totalSupply: 2000,
  },
  {
    id: "c6",
    merchantId: "target",
    merchantName: "Target",
    discount: "$5 off $25",
    expiresAt: new Date(2025, 11, 3),
    merchantColor: "#CC0000",
    airdropDate: new Date(2025, 10, 19, 12, 30),
    tokenId: "TGT-CPN-2025-002891",
    collectionName: "Target Circle Offers",
    contractAddress: "0xCC000...9e7f",
    tokenStandard: "ERC-1155",
    rarity: "common",
    mintNumber: 2891,
    totalSupply: 15000,
  },
];

export const MOCK_MERCHANT_LOYALTY: MerchantLoyaltyCollection[] = [
  {
    merchantId: "starbucks",
    merchantName: "Starbucks",
    merchantColor: "#00704A",
    membershipNFT: MOCK_MEMBERSHIP_NFTS.find(m => m.merchantId === "starbucks"),
    coupons: MOCK_COUPONS.filter(c => c.merchantId === "starbucks"),
  },
  {
    merchantId: "walmart",
    merchantName: "Walmart",
    merchantColor: "#0071DC",
    membershipNFT: undefined, // User doesn't have Walmart membership NFT yet
    coupons: MOCK_COUPONS.filter(c => c.merchantId === "walmart"),
  },
  {
    merchantId: "target",
    merchantName: "Target",
    merchantColor: "#CC0000",
    membershipNFT: MOCK_MEMBERSHIP_NFTS.find(m => m.merchantId === "target"),
    coupons: MOCK_COUPONS.filter(c => c.merchantId === "target"),
  },
];
