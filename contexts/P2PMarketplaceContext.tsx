import React, { createContext, useContext, useState, ReactNode, useCallback } from "react";
import * as Crypto from 'expo-crypto';

export type PaymentMethod = 'bank_transfer' | 'mobile_money' | 'cash';

export type TradeStatus = 
  | 'initiated'           
  | 'payment_pending'     
  | 'payment_sent'        
  | 'payment_confirmed'   
  | 'completed'           
  | 'cancelled'           
  | 'disputed';

export type DisputeReason = 
  | 'payment_sent_not_acknowledged'
  | 'payment_not_received'
  | 'wrong_amount'
  | 'payment_reversed'
  | 'trader_unresponsive'
  | 'other';

export type DisputeStatus = 'open' | 'evidence_needed' | 'under_review' | 'resolved';

export type UserTier = 'new' | 'developing' | 'established' | 'trusted';

export interface TraderRequirements {
  emailVerified: boolean;
  phoneVerified: boolean;
  identityVerified: boolean;
  minTrades: number;
  minCompletionRate: number;
  minAccountAgeDays: number;
}

export interface PaymentDetails {
  bankName: string;
  accountNumber: string;
  accountName: string;
}

export interface P2POffer {
  id: string;
  type: 'buy' | 'sell';
  userId: string;
  username: string;
  amount: number;
  availableAmount: number;
  rate: number;
  currency: string;
  paymentMethods: PaymentMethod[];
  paymentDetails?: PaymentDetails;
  terms: string;
  requirements: TraderRequirements;
  avgReleaseTime: number;
  isOnline: boolean;
  lastSeen: Date;
  createdAt: Date;
  isPaused: boolean;
}

export interface TraderStats {
  tradesCompleted: number;
  tradesAsBuyer: number;
  tradesAsSeller: number;
  completionRate: number;
  avgReleaseTime: number;
  avgPaymentTime: number;
  tradesCancelledByUser: number;
  tradesCancelledByCounterparty: number;
  disputesTotal: number;
  disputesWon: number;
  disputesLost: number;
  disputesResolved: number;
  memberSince: Date;
  lastTradeDate: Date;
  tradesThisWeek: number;
  tradesThisMonth: number;
}

export interface UserProfile {
  id: string;
  username: string;
  emailVerified: boolean;
  phoneVerified: boolean;
  identityVerified: boolean;
  accountCreatedAt: Date;
  stats: TraderStats;
}

export interface TradeMessage {
  id: string;
  senderId: string;
  message: string;
  timestamp: Date;
}

export interface Trade {
  id: string;
  offerId: string;
  type: 'buy' | 'sell';
  buyerId: string;
  buyerUsername: string;
  sellerId: string;
  sellerUsername: string;
  amount: number;
  rate: number;
  currency: string;
  localAmount: number;
  paymentMethod: PaymentMethod;
  paymentDetails: PaymentDetails;
  status: TradeStatus;
  escrowLocked: boolean;
  timeline: {
    initiated?: Date;
    paymentSent?: Date;
    paymentConfirmed?: Date;
    completed?: Date;
    cancelled?: Date;
    disputed?: Date;
  };
  paymentDeadline: Date;
  confirmationDeadline?: Date;
  messages: TradeMessage[];
  disputeId?: string;
  rating?: 'positive' | 'negative';
  ratingNote?: string;
}

export interface Dispute {
  id: string;
  tradeId: string;
  openedBy: string;
  reason: DisputeReason;
  explanation: string;
  status: DisputeStatus;
  evidence: {
    oderId: string;
    fileUrls: string[];
    explanation: string;
    timestamp: Date;
  }[];
  resolution?: {
    winner: 'buyer' | 'seller';
    timestamp: Date;
    notes: string;
  };
  openedAt: Date;
  evidenceDeadline: Date;
}

interface P2PMarketplaceContextType {
  currentUser: UserProfile;
  offers: P2POffer[];
  myOffers: P2POffer[];
  trades: Trade[];
  activeTrades: Trade[];
  disputes: Dispute[];
  marketStats: {
    sellersOnline: number;
    buyersOnline: number;
    bestBuyRate: number;
    bestSellRate: number;
    tradesToday: number;
  };
  getUserTier: () => UserTier;
  getTradeLimits: () => { maxPerTrade: number; maxActiveTrades: number };
  meetsRequirements: (requirements: TraderRequirements) => boolean;
  getQualifyingOffers: (offers: P2POffer[]) => P2POffer[];
  createOffer: (offer: Omit<P2POffer, 'id' | 'userId' | 'username' | 'createdAt' | 'isOnline' | 'lastSeen' | 'avgReleaseTime'>) => P2POffer;
  updateOffer: (offerId: string, updates: Partial<P2POffer>) => void;
  pauseOffer: (offerId: string) => void;
  resumeOffer: (offerId: string) => void;
  deleteOffer: (offerId: string) => void;
  initiateTrade: (offer: P2POffer, amount: number) => Trade;
  markPaymentSent: (tradeId: string) => void;
  confirmPaymentReceived: (tradeId: string) => void;
  reportPaymentNotReceived: (tradeId: string) => void;
  cancelTrade: (tradeId: string) => void;
  openDispute: (tradeId: string, reason: DisputeReason, explanation: string) => Dispute;
  submitEvidence: (disputeId: string, fileUrls: string[], explanation: string) => void;
  rateTrade: (tradeId: string, rating: 'positive' | 'negative', note?: string) => void;
  sendMessage: (tradeId: string, message: string) => void;
  getTraderProfile: (userId: string) => UserProfile | undefined;
  getPendingActions: () => Trade[];
  refreshMarket: () => void;
}

const P2PMarketplaceContext = createContext<P2PMarketplaceContextType | undefined>(undefined);

const generateId = (): string => {
  return Crypto.randomUUID();
};

const MOCK_USERS: Record<string, UserProfile> = {
  'current': {
    id: 'current',
    username: 'You',
    emailVerified: true,
    phoneVerified: true,
    identityVerified: false,
    accountCreatedAt: new Date(Date.now() - 60 * 24 * 60 * 60 * 1000),
    stats: {
      tradesCompleted: 12,
      tradesAsBuyer: 8,
      tradesAsSeller: 4,
      completionRate: 92,
      avgReleaseTime: 8,
      avgPaymentTime: 5,
      tradesCancelledByUser: 1,
      tradesCancelledByCounterparty: 0,
      disputesTotal: 0,
      disputesWon: 0,
      disputesLost: 0,
      disputesResolved: 0,
      memberSince: new Date(Date.now() - 60 * 24 * 60 * 60 * 1000),
      lastTradeDate: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000),
      tradesThisWeek: 3,
      tradesThisMonth: 8,
    },
  },
  'trader1': {
    id: 'trader1',
    username: 'ChidiTrades',
    emailVerified: true,
    phoneVerified: true,
    identityVerified: true,
    accountCreatedAt: new Date(Date.now() - 365 * 24 * 60 * 60 * 1000),
    stats: {
      tradesCompleted: 847,
      tradesAsBuyer: 423,
      tradesAsSeller: 424,
      completionRate: 99.2,
      avgReleaseTime: 9,
      avgPaymentTime: 4,
      tradesCancelledByUser: 7,
      tradesCancelledByCounterparty: 12,
      disputesTotal: 5,
      disputesWon: 4,
      disputesLost: 0,
      disputesResolved: 1,
      memberSince: new Date(Date.now() - 365 * 24 * 60 * 60 * 1000),
      lastTradeDate: new Date(Date.now() - 1 * 60 * 60 * 1000),
      tradesThisWeek: 23,
      tradesThisMonth: 89,
    },
  },
  'trader2': {
    id: 'trader2',
    username: 'LagosExchange',
    emailVerified: true,
    phoneVerified: true,
    identityVerified: true,
    accountCreatedAt: new Date(Date.now() - 500 * 24 * 60 * 60 * 1000),
    stats: {
      tradesCompleted: 1247,
      tradesAsBuyer: 312,
      tradesAsSeller: 935,
      completionRate: 99.8,
      avgReleaseTime: 6,
      avgPaymentTime: 3,
      tradesCancelledByUser: 2,
      tradesCancelledByCounterparty: 8,
      disputesTotal: 3,
      disputesWon: 3,
      disputesLost: 0,
      disputesResolved: 0,
      memberSince: new Date(Date.now() - 500 * 24 * 60 * 60 * 1000),
      lastTradeDate: new Date(Date.now() - 30 * 60 * 1000),
      tradesThisWeek: 45,
      tradesThisMonth: 156,
    },
  },
  'trader3': {
    id: 'trader3',
    username: 'GracePay',
    emailVerified: true,
    phoneVerified: true,
    identityVerified: false,
    accountCreatedAt: new Date(Date.now() - 120 * 24 * 60 * 60 * 1000),
    stats: {
      tradesCompleted: 156,
      tradesAsBuyer: 89,
      tradesAsSeller: 67,
      completionRate: 97.5,
      avgReleaseTime: 12,
      avgPaymentTime: 6,
      tradesCancelledByUser: 4,
      tradesCancelledByCounterparty: 2,
      disputesTotal: 1,
      disputesWon: 1,
      disputesLost: 0,
      disputesResolved: 0,
      memberSince: new Date(Date.now() - 120 * 24 * 60 * 60 * 1000),
      lastTradeDate: new Date(Date.now() - 4 * 60 * 60 * 1000),
      tradesThisWeek: 8,
      tradesThisMonth: 28,
    },
  },
  'trader4': {
    id: 'trader4',
    username: 'QuickNaira',
    emailVerified: true,
    phoneVerified: false,
    identityVerified: false,
    accountCreatedAt: new Date(Date.now() - 45 * 24 * 60 * 60 * 1000),
    stats: {
      tradesCompleted: 34,
      tradesAsBuyer: 28,
      tradesAsSeller: 6,
      completionRate: 94.1,
      avgReleaseTime: 15,
      avgPaymentTime: 8,
      tradesCancelledByUser: 2,
      tradesCancelledByCounterparty: 1,
      disputesTotal: 0,
      disputesWon: 0,
      disputesLost: 0,
      disputesResolved: 0,
      memberSince: new Date(Date.now() - 45 * 24 * 60 * 60 * 1000),
      lastTradeDate: new Date(Date.now() - 12 * 60 * 60 * 1000),
      tradesThisWeek: 5,
      tradesThisMonth: 15,
    },
  },
  'trader5': {
    id: 'trader5',
    username: 'AbujaTrader',
    emailVerified: true,
    phoneVerified: true,
    identityVerified: false,
    accountCreatedAt: new Date(Date.now() - 200 * 24 * 60 * 60 * 1000),
    stats: {
      tradesCompleted: 312,
      tradesAsBuyer: 156,
      tradesAsSeller: 156,
      completionRate: 98.4,
      avgReleaseTime: 7,
      avgPaymentTime: 5,
      tradesCancelledByUser: 5,
      tradesCancelledByCounterparty: 3,
      disputesTotal: 2,
      disputesWon: 2,
      disputesLost: 0,
      disputesResolved: 0,
      memberSince: new Date(Date.now() - 200 * 24 * 60 * 60 * 1000),
      lastTradeDate: new Date(Date.now() - 2 * 60 * 60 * 1000),
      tradesThisWeek: 12,
      tradesThisMonth: 45,
    },
  },
};

const INITIAL_OFFERS: P2POffer[] = [
  {
    id: 'offer1',
    type: 'sell',
    userId: 'trader1',
    username: 'ChidiTrades',
    amount: 500,
    availableAmount: 500,
    rate: 1520,
    currency: 'NGN',
    paymentMethods: ['bank_transfer'],
    paymentDetails: {
      bankName: 'GTBank',
      accountNumber: '0123456789',
      accountName: 'Chidi Okonkwo',
    },
    terms: 'Bank transfer only. Available weekdays 9am-6pm. Fast release guaranteed.',
    requirements: {
      emailVerified: true,
      phoneVerified: false,
      identityVerified: false,
      minTrades: 5,
      minCompletionRate: 90,
      minAccountAgeDays: 0,
    },
    avgReleaseTime: 9,
    isOnline: true,
    lastSeen: new Date(),
    createdAt: new Date(Date.now() - 2 * 60 * 60 * 1000),
    isPaused: false,
  },
  {
    id: 'offer2',
    type: 'sell',
    userId: 'trader2',
    username: 'LagosExchange',
    amount: 2000,
    availableAmount: 2000,
    rate: 1515,
    currency: 'NGN',
    paymentMethods: ['bank_transfer', 'mobile_money'],
    paymentDetails: {
      bankName: 'Access Bank',
      accountNumber: '9876543210',
      accountName: 'Lagos Exchange Ltd',
    },
    terms: 'Professional trader. 24/7 availability. Instant release after confirmation.',
    requirements: {
      emailVerified: true,
      phoneVerified: true,
      identityVerified: false,
      minTrades: 50,
      minCompletionRate: 95,
      minAccountAgeDays: 30,
    },
    avgReleaseTime: 6,
    isOnline: true,
    lastSeen: new Date(),
    createdAt: new Date(Date.now() - 1 * 60 * 60 * 1000),
    isPaused: false,
  },
  {
    id: 'offer3',
    type: 'sell',
    userId: 'trader3',
    username: 'GracePay',
    amount: 200,
    availableAmount: 200,
    rate: 1525,
    currency: 'NGN',
    paymentMethods: ['bank_transfer', 'mobile_money'],
    paymentDetails: {
      bankName: 'First Bank',
      accountNumber: '1122334455',
      accountName: 'Grace Adeyemi',
    },
    terms: 'Friendly trader! New users welcome. Payment within 15 minutes please.',
    requirements: {
      emailVerified: true,
      phoneVerified: false,
      identityVerified: false,
      minTrades: 0,
      minCompletionRate: 0,
      minAccountAgeDays: 0,
    },
    avgReleaseTime: 12,
    isOnline: true,
    lastSeen: new Date(),
    createdAt: new Date(Date.now() - 30 * 60 * 1000),
    isPaused: false,
  },
  {
    id: 'offer4',
    type: 'sell',
    userId: 'trader4',
    username: 'QuickNaira',
    amount: 100,
    availableAmount: 100,
    rate: 1530,
    currency: 'NGN',
    paymentMethods: ['mobile_money'],
    paymentDetails: {
      bankName: 'OPay',
      accountNumber: '08012345678',
      accountName: 'Quick Naira',
    },
    terms: 'Mobile money only. Fast and easy!',
    requirements: {
      emailVerified: false,
      phoneVerified: false,
      identityVerified: false,
      minTrades: 0,
      minCompletionRate: 0,
      minAccountAgeDays: 0,
    },
    avgReleaseTime: 15,
    isOnline: false,
    lastSeen: new Date(Date.now() - 2 * 60 * 60 * 1000),
    createdAt: new Date(Date.now() - 5 * 60 * 60 * 1000),
    isPaused: false,
  },
  {
    id: 'offer5',
    type: 'sell',
    userId: 'trader5',
    username: 'AbujaTrader',
    amount: 1000,
    availableAmount: 1000,
    rate: 1518,
    currency: 'NGN',
    paymentMethods: ['bank_transfer'],
    paymentDetails: {
      bankName: 'Zenith Bank',
      accountNumber: '5566778899',
      accountName: 'Abuja Trading Co',
    },
    terms: 'Reliable trader in Abuja. Bank transfer preferred. Quick confirmation.',
    requirements: {
      emailVerified: true,
      phoneVerified: true,
      identityVerified: false,
      minTrades: 10,
      minCompletionRate: 90,
      minAccountAgeDays: 7,
    },
    avgReleaseTime: 7,
    isOnline: true,
    lastSeen: new Date(),
    createdAt: new Date(Date.now() - 45 * 60 * 1000),
    isPaused: false,
  },
  {
    id: 'offer6',
    type: 'buy',
    userId: 'trader1',
    username: 'ChidiTrades',
    amount: 300,
    availableAmount: 300,
    rate: 1510,
    currency: 'NGN',
    paymentMethods: ['bank_transfer'],
    paymentDetails: {
      bankName: 'GTBank',
      accountNumber: '0123456789',
      accountName: 'Chidi Okonkwo',
    },
    terms: 'Looking to buy MUSD. Quick payment guaranteed via bank transfer.',
    requirements: {
      emailVerified: true,
      phoneVerified: false,
      identityVerified: false,
      minTrades: 0,
      minCompletionRate: 0,
      minAccountAgeDays: 0,
    },
    avgReleaseTime: 9,
    isOnline: true,
    lastSeen: new Date(),
    createdAt: new Date(Date.now() - 1 * 60 * 60 * 1000),
    isPaused: false,
  },
  {
    id: 'offer7',
    type: 'buy',
    userId: 'trader2',
    username: 'LagosExchange',
    amount: 1500,
    availableAmount: 1500,
    rate: 1505,
    currency: 'NGN',
    paymentMethods: ['bank_transfer', 'mobile_money'],
    paymentDetails: {
      bankName: 'Access Bank',
      accountNumber: '9876543210',
      accountName: 'Lagos Exchange Ltd',
    },
    terms: 'Professional buyer. 24/7 availability. Instant payment after escrow confirmation.',
    requirements: {
      emailVerified: true,
      phoneVerified: true,
      identityVerified: false,
      minTrades: 10,
      minCompletionRate: 90,
      minAccountAgeDays: 14,
    },
    avgReleaseTime: 6,
    isOnline: true,
    lastSeen: new Date(),
    createdAt: new Date(Date.now() - 30 * 60 * 1000),
    isPaused: false,
  },
  {
    id: 'offer8',
    type: 'buy',
    userId: 'trader3',
    username: 'GracePay',
    amount: 100,
    availableAmount: 100,
    rate: 1512,
    currency: 'NGN',
    paymentMethods: ['mobile_money'],
    paymentDetails: {
      bankName: 'OPay',
      accountNumber: '08011223344',
      accountName: 'Grace Adeyemi',
    },
    terms: 'Small amounts welcome! New sellers okay. Mobile money preferred.',
    requirements: {
      emailVerified: false,
      phoneVerified: false,
      identityVerified: false,
      minTrades: 0,
      minCompletionRate: 0,
      minAccountAgeDays: 0,
    },
    avgReleaseTime: 12,
    isOnline: false,
    lastSeen: new Date(Date.now() - 45 * 60 * 1000),
    createdAt: new Date(Date.now() - 3 * 60 * 60 * 1000),
    isPaused: false,
  },
  {
    id: 'offer9',
    type: 'buy',
    userId: 'trader5',
    username: 'AbujaTrader',
    amount: 750,
    availableAmount: 750,
    rate: 1508,
    currency: 'NGN',
    paymentMethods: ['bank_transfer'],
    paymentDetails: {
      bankName: 'Zenith Bank',
      accountNumber: '5566778899',
      accountName: 'Abuja Trading Co',
    },
    terms: 'Looking to buy MUSD for business. Fast bank transfer. Reliable buyer.',
    requirements: {
      emailVerified: true,
      phoneVerified: false,
      identityVerified: false,
      minTrades: 5,
      minCompletionRate: 85,
      minAccountAgeDays: 0,
    },
    avgReleaseTime: 7,
    isOnline: true,
    lastSeen: new Date(),
    createdAt: new Date(Date.now() - 20 * 60 * 1000),
    isPaused: false,
  },
];

export function P2PMarketplaceProvider({ children }: { children: ReactNode }) {
  const [currentUser, setCurrentUser] = useState<UserProfile>(MOCK_USERS['current']);
  const [offers, setOffers] = useState<P2POffer[]>(INITIAL_OFFERS);
  const [trades, setTrades] = useState<Trade[]>([]);
  const [disputes, setDisputes] = useState<Dispute[]>([]);

  const myOffers = offers.filter(o => o.userId === 'current');
  const activeTrades = trades.filter(t => 
    ['initiated', 'payment_pending', 'payment_sent', 'disputed'].includes(t.status)
  );

  const marketStats = {
    sellersOnline: offers.filter(o => o.type === 'sell' && o.isOnline && !o.isPaused).length,
    buyersOnline: offers.filter(o => o.type === 'buy' && o.isOnline && !o.isPaused).length,
    bestBuyRate: Math.min(...offers.filter(o => o.type === 'sell' && !o.isPaused).map(o => o.rate)),
    bestSellRate: Math.max(...offers.filter(o => o.type === 'buy' && !o.isPaused).map(o => o.rate)),
    tradesToday: 47,
  };

  const getUserTier = useCallback((): UserTier => {
    const trades = currentUser.stats.tradesCompleted;
    const rate = currentUser.stats.completionRate;
    
    if (trades >= 100 && rate >= 98) return 'trusted';
    if (trades >= 26) return 'established';
    if (trades >= 6) return 'developing';
    return 'new';
  }, [currentUser]);

  const getTradeLimits = useCallback(() => {
    const tier = getUserTier();
    switch (tier) {
      case 'trusted': return { maxPerTrade: 5000, maxActiveTrades: 25 };
      case 'established': return { maxPerTrade: 1000, maxActiveTrades: 10 };
      case 'developing': return { maxPerTrade: 200, maxActiveTrades: 3 };
      default: return { maxPerTrade: 50, maxActiveTrades: 1 };
    }
  }, [getUserTier]);

  const meetsRequirements = useCallback((requirements: TraderRequirements): boolean => {
    const user = currentUser;
    const accountAgeDays = Math.floor((Date.now() - user.accountCreatedAt.getTime()) / (24 * 60 * 60 * 1000));
    
    if (requirements.emailVerified && !user.emailVerified) return false;
    if (requirements.phoneVerified && !user.phoneVerified) return false;
    if (requirements.identityVerified && !user.identityVerified) return false;
    if (user.stats.tradesCompleted < requirements.minTrades) return false;
    if (requirements.minCompletionRate > 0 && user.stats.completionRate < requirements.minCompletionRate) return false;
    if (accountAgeDays < requirements.minAccountAgeDays) return false;
    
    return true;
  }, [currentUser]);

  const getQualifyingOffers = useCallback((offerList: P2POffer[]): P2POffer[] => {
    return offerList.filter(offer => meetsRequirements(offer.requirements));
  }, [meetsRequirements]);

  const createOffer = useCallback((offerData: Omit<P2POffer, 'id' | 'userId' | 'username' | 'createdAt' | 'isOnline' | 'lastSeen' | 'avgReleaseTime'>): P2POffer => {
    const newOffer: P2POffer = {
      ...offerData,
      id: generateId(),
      userId: 'current',
      username: currentUser.username,
      createdAt: new Date(),
      isOnline: true,
      lastSeen: new Date(),
      avgReleaseTime: currentUser.stats.avgReleaseTime,
    };
    setOffers(prev => [newOffer, ...prev]);
    return newOffer;
  }, [currentUser]);

  const updateOffer = useCallback((offerId: string, updates: Partial<P2POffer>) => {
    setOffers(prev => prev.map(o => o.id === offerId ? { ...o, ...updates } : o));
  }, []);

  const pauseOffer = useCallback((offerId: string) => {
    updateOffer(offerId, { isPaused: true });
  }, [updateOffer]);

  const resumeOffer = useCallback((offerId: string) => {
    updateOffer(offerId, { isPaused: false });
  }, [updateOffer]);

  const deleteOffer = useCallback((offerId: string) => {
    setOffers(prev => prev.filter(o => o.id !== offerId));
  }, []);

  const initiateTrade = useCallback((offer: P2POffer, amount: number): Trade => {
    const isBuying = offer.type === 'sell';
    const localAmount = amount * offer.rate;
    
    const newTrade: Trade = {
      id: generateId(),
      offerId: offer.id,
      type: isBuying ? 'buy' : 'sell',
      buyerId: isBuying ? 'current' : offer.userId,
      buyerUsername: isBuying ? currentUser.username : offer.username,
      sellerId: isBuying ? offer.userId : 'current',
      sellerUsername: isBuying ? offer.username : currentUser.username,
      amount,
      rate: offer.rate,
      currency: offer.currency,
      localAmount,
      paymentMethod: offer.paymentMethods[0],
      paymentDetails: offer.paymentDetails!,
      status: 'payment_pending',
      escrowLocked: true,
      timeline: {
        initiated: new Date(),
      },
      paymentDeadline: new Date(Date.now() + 30 * 60 * 1000),
      messages: [],
    };
    
    setTrades(prev => [newTrade, ...prev]);
    
    if (offer.availableAmount <= amount) {
      pauseOffer(offer.id);
    } else {
      updateOffer(offer.id, { availableAmount: offer.availableAmount - amount });
    }
    
    return newTrade;
  }, [currentUser, pauseOffer, updateOffer]);

  const markPaymentSent = useCallback((tradeId: string) => {
    setTrades(prev => prev.map(t => {
      if (t.id === tradeId) {
        return {
          ...t,
          status: 'payment_sent' as TradeStatus,
          timeline: { ...t.timeline, paymentSent: new Date() },
          confirmationDeadline: new Date(Date.now() + 60 * 60 * 1000),
        };
      }
      return t;
    }));
  }, []);

  const confirmPaymentReceived = useCallback((tradeId: string) => {
    setTrades(prev => prev.map(t => {
      if (t.id === tradeId) {
        return {
          ...t,
          status: 'completed' as TradeStatus,
          escrowLocked: false,
          timeline: { 
            ...t.timeline, 
            paymentConfirmed: new Date(),
            completed: new Date(),
          },
        };
      }
      return t;
    }));
  }, []);

  const reportPaymentNotReceived = useCallback((tradeId: string) => {
    setTrades(prev => prev.map(t => {
      if (t.id === tradeId) {
        return {
          ...t,
          confirmationDeadline: new Date(Date.now() + 30 * 60 * 1000),
        };
      }
      return t;
    }));
  }, []);

  const cancelTrade = useCallback((tradeId: string) => {
    setTrades(prev => prev.map(t => {
      if (t.id === tradeId) {
        return {
          ...t,
          status: 'cancelled' as TradeStatus,
          escrowLocked: false,
          timeline: { ...t.timeline, cancelled: new Date() },
        };
      }
      return t;
    }));
  }, []);

  const openDispute = useCallback((tradeId: string, reason: DisputeReason, explanation: string): Dispute => {
    const newDispute: Dispute = {
      id: generateId(),
      tradeId,
      openedBy: 'current',
      reason,
      explanation,
      status: 'evidence_needed',
      evidence: [],
      openedAt: new Date(),
      evidenceDeadline: new Date(Date.now() + 24 * 60 * 60 * 1000),
    };
    
    setDisputes(prev => [newDispute, ...prev]);
    setTrades(prev => prev.map(t => {
      if (t.id === tradeId) {
        return {
          ...t,
          status: 'disputed' as TradeStatus,
          disputeId: newDispute.id,
          timeline: { ...t.timeline, disputed: new Date() },
        };
      }
      return t;
    }));
    
    return newDispute;
  }, []);

  const submitEvidence = useCallback((disputeId: string, fileUrls: string[], explanation: string) => {
    setDisputes(prev => prev.map(d => {
      if (d.id === disputeId) {
        return {
          ...d,
          status: 'under_review' as DisputeStatus,
          evidence: [
            ...d.evidence,
            {
              oderId: 'current',
              fileUrls,
              explanation,
              timestamp: new Date(),
            },
          ],
        };
      }
      return d;
    }));
  }, []);

  const rateTrade = useCallback((tradeId: string, rating: 'positive' | 'negative', note?: string) => {
    setTrades(prev => prev.map(t => {
      if (t.id === tradeId) {
        return { ...t, rating, ratingNote: note };
      }
      return t;
    }));
  }, []);

  const sendMessage = useCallback((tradeId: string, message: string) => {
    const newMessage: TradeMessage = {
      id: generateId(),
      senderId: 'current',
      message,
      timestamp: new Date(),
    };
    
    setTrades(prev => prev.map(t => {
      if (t.id === tradeId) {
        return { ...t, messages: [...t.messages, newMessage] };
      }
      return t;
    }));
  }, []);

  const getTraderProfile = useCallback((userId: string): UserProfile | undefined => {
    return MOCK_USERS[userId];
  }, []);

  const getPendingActions = useCallback((): Trade[] => {
    return trades.filter(t => {
      const isCurrentBuyer = t.buyerId === 'current';
      const isCurrentSeller = t.sellerId === 'current';
      
      if (isCurrentBuyer && t.status === 'payment_pending') return true;
      if (isCurrentSeller && t.status === 'payment_sent') return true;
      if (t.status === 'disputed') return true;
      
      return false;
    });
  }, [trades]);

  const refreshMarket = useCallback(() => {
    setOffers(prev => prev.map(o => ({
      ...o,
      lastSeen: o.isOnline ? new Date() : o.lastSeen,
    })));
  }, []);

  return (
    <P2PMarketplaceContext.Provider
      value={{
        currentUser,
        offers,
        myOffers,
        trades,
        activeTrades,
        disputes,
        marketStats,
        getUserTier,
        getTradeLimits,
        meetsRequirements,
        getQualifyingOffers,
        createOffer,
        updateOffer,
        pauseOffer,
        resumeOffer,
        deleteOffer,
        initiateTrade,
        markPaymentSent,
        confirmPaymentReceived,
        reportPaymentNotReceived,
        cancelTrade,
        openDispute,
        submitEvidence,
        rateTrade,
        sendMessage,
        getTraderProfile,
        getPendingActions,
        refreshMarket,
      }}
    >
      {children}
    </P2PMarketplaceContext.Provider>
  );
}

export function useP2PMarketplace() {
  const context = useContext(P2PMarketplaceContext);
  if (context === undefined) {
    throw new Error('useP2PMarketplace must be used within a P2PMarketplaceProvider');
  }
  return context;
}
