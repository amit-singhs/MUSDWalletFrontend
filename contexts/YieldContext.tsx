import React, { createContext, useContext, useState, useEffect, useCallback, ReactNode } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

export type RiskLevel = 'low' | 'medium' | 'high';

export interface YieldPool {
  id: string;
  name: string;
  description: string;
  apy: number;
  riskLevel: RiskLevel;
  minDeposit: number;
  lockPeriodDays: number;
  totalValueLocked: number;
  icon: string;
  isActive: boolean;
}

export interface StakedPosition {
  id: string;
  poolId: string;
  amount: number;
  stakedAt: Date;
  unlockDate: Date;
  earnedYield: number;
  lastYieldUpdate: Date;
}

export interface YieldTransaction {
  id: string;
  type: 'stake' | 'unstake' | 'yield_claim';
  poolId: string;
  amount: number;
  timestamp: Date;
}

interface YieldContextType {
  pools: YieldPool[];
  stakedPositions: StakedPosition[];
  transactions: YieldTransaction[];
  totalStaked: number;
  totalEarnings: number;
  hasAcknowledgedRisks: boolean;
  acknowledgeRisks: () => Promise<void>;
  stake: (poolId: string, amount: number) => Promise<boolean>;
  unstake: (positionId: string) => Promise<{ success: boolean; amount: number; earnings: number }>;
  claimYield: (positionId: string) => Promise<number>;
  getPoolById: (poolId: string) => YieldPool | undefined;
  getPositionsByPool: (poolId: string) => StakedPosition[];
  refreshYieldEarnings: () => void;
}

const RISK_ACKNOWLEDGED_KEY = '@musd_yield_risk_acknowledged';
const STAKED_POSITIONS_KEY = '@musd_staked_positions';
const YIELD_TRANSACTIONS_KEY = '@musd_yield_transactions';

const DEFAULT_POOLS: YieldPool[] = [
  {
    id: 'stable-yield',
    name: 'Stable Yield',
    description: 'Low-risk stablecoin lending pool with consistent returns',
    apy: 4.5,
    riskLevel: 'low',
    minDeposit: 10,
    lockPeriodDays: 0,
    totalValueLocked: 2450000,
    icon: 'shield',
    isActive: true,
  },
  {
    id: 'growth-pool',
    name: 'Growth Pool',
    description: 'Balanced yield strategy with moderate risk exposure',
    apy: 8.2,
    riskLevel: 'medium',
    minDeposit: 50,
    lockPeriodDays: 7,
    totalValueLocked: 890000,
    icon: 'trending-up',
    isActive: true,
  },
  {
    id: 'alpha-vault',
    name: 'Alpha Vault',
    description: 'Higher yield potential with increased market exposure',
    apy: 15.5,
    riskLevel: 'high',
    minDeposit: 100,
    lockPeriodDays: 30,
    totalValueLocked: 340000,
    icon: 'zap',
    isActive: true,
  },
];

const YieldContext = createContext<YieldContextType | undefined>(undefined);

export function YieldProvider({ children }: { children: ReactNode }) {
  const [pools] = useState<YieldPool[]>(DEFAULT_POOLS);
  const [stakedPositions, setStakedPositions] = useState<StakedPosition[]>([]);
  const [transactions, setTransactions] = useState<YieldTransaction[]>([]);
  const [hasAcknowledgedRisks, setHasAcknowledgedRisks] = useState(false);

  useEffect(() => {
    loadPersistedData();
  }, []);

  useEffect(() => {
    const interval = setInterval(() => {
      refreshYieldEarnings();
    }, 60000);
    return () => clearInterval(interval);
  }, [stakedPositions]);

  const loadPersistedData = async () => {
    try {
      const [riskAck, positions, txs] = await Promise.all([
        AsyncStorage.getItem(RISK_ACKNOWLEDGED_KEY),
        AsyncStorage.getItem(STAKED_POSITIONS_KEY),
        AsyncStorage.getItem(YIELD_TRANSACTIONS_KEY),
      ]);

      if (riskAck === 'true') {
        setHasAcknowledgedRisks(true);
      }

      if (positions) {
        const parsed = JSON.parse(positions).map((p: any) => ({
          ...p,
          stakedAt: new Date(p.stakedAt),
          unlockDate: new Date(p.unlockDate),
          lastYieldUpdate: new Date(p.lastYieldUpdate),
        }));
        setStakedPositions(parsed);
      }

      if (txs) {
        const parsed = JSON.parse(txs).map((t: any) => ({
          ...t,
          timestamp: new Date(t.timestamp),
        }));
        setTransactions(parsed);
      }
    } catch (error) {
      console.error('Error loading yield data:', error);
    }
  };

  const persistPositions = async (positions: StakedPosition[]) => {
    try {
      await AsyncStorage.setItem(STAKED_POSITIONS_KEY, JSON.stringify(positions));
    } catch (error) {
      console.error('Error saving positions:', error);
    }
  };

  const persistTransactions = async (txs: YieldTransaction[]) => {
    try {
      await AsyncStorage.setItem(YIELD_TRANSACTIONS_KEY, JSON.stringify(txs));
    } catch (error) {
      console.error('Error saving transactions:', error);
    }
  };

  const acknowledgeRisks = async () => {
    try {
      await AsyncStorage.setItem(RISK_ACKNOWLEDGED_KEY, 'true');
      setHasAcknowledgedRisks(true);
    } catch (error) {
      console.error('Error acknowledging risks:', error);
    }
  };

  const refreshYieldEarnings = useCallback(() => {
    setStakedPositions(prev => {
      const now = new Date();
      const updated = prev.map(position => {
        const pool = pools.find(p => p.id === position.poolId);
        if (!pool) return position;

        const hoursSinceLastUpdate = (now.getTime() - position.lastYieldUpdate.getTime()) / (1000 * 60 * 60);
        const hourlyRate = pool.apy / 100 / 365 / 24;
        const newEarnings = position.amount * hourlyRate * hoursSinceLastUpdate;

        return {
          ...position,
          earnedYield: position.earnedYield + newEarnings,
          lastYieldUpdate: now,
        };
      });

      persistPositions(updated);
      return updated;
    });
  }, [pools]);

  const stake = async (poolId: string, amount: number): Promise<boolean> => {
    const pool = pools.find(p => p.id === poolId);
    if (!pool || amount < pool.minDeposit) {
      return false;
    }

    const now = new Date();
    const unlockDate = new Date(now.getTime() + pool.lockPeriodDays * 24 * 60 * 60 * 1000);

    const newPosition: StakedPosition = {
      id: `pos_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      poolId,
      amount,
      stakedAt: now,
      unlockDate,
      earnedYield: 0,
      lastYieldUpdate: now,
    };

    const newTransaction: YieldTransaction = {
      id: `tx_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      type: 'stake',
      poolId,
      amount,
      timestamp: now,
    };

    const updatedPositions = [...stakedPositions, newPosition];
    const updatedTransactions = [newTransaction, ...transactions];

    setStakedPositions(updatedPositions);
    setTransactions(updatedTransactions);

    await Promise.all([
      persistPositions(updatedPositions),
      persistTransactions(updatedTransactions),
    ]);

    return true;
  };

  const unstake = async (positionId: string): Promise<{ success: boolean; amount: number; earnings: number }> => {
    const position = stakedPositions.find(p => p.id === positionId);
    if (!position) {
      return { success: false, amount: 0, earnings: 0 };
    }

    const now = new Date();
    if (now < position.unlockDate) {
      return { success: false, amount: 0, earnings: 0 };
    }

    refreshYieldEarnings();

    const updatedPosition = stakedPositions.find(p => p.id === positionId);
    const earnings = updatedPosition?.earnedYield || position.earnedYield;
    const totalAmount = position.amount + earnings;

    const newTransaction: YieldTransaction = {
      id: `tx_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      type: 'unstake',
      poolId: position.poolId,
      amount: totalAmount,
      timestamp: now,
    };

    const updatedPositions = stakedPositions.filter(p => p.id !== positionId);
    const updatedTransactions = [newTransaction, ...transactions];

    setStakedPositions(updatedPositions);
    setTransactions(updatedTransactions);

    await Promise.all([
      persistPositions(updatedPositions),
      persistTransactions(updatedTransactions),
    ]);

    return { success: true, amount: position.amount, earnings };
  };

  const claimYield = async (positionId: string): Promise<number> => {
    refreshYieldEarnings();

    const position = stakedPositions.find(p => p.id === positionId);
    if (!position || position.earnedYield <= 0) {
      return 0;
    }

    const claimedAmount = position.earnedYield;

    const newTransaction: YieldTransaction = {
      id: `tx_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      type: 'yield_claim',
      poolId: position.poolId,
      amount: claimedAmount,
      timestamp: new Date(),
    };

    const updatedPositions = stakedPositions.map(p =>
      p.id === positionId ? { ...p, earnedYield: 0 } : p
    );
    const updatedTransactions = [newTransaction, ...transactions];

    setStakedPositions(updatedPositions);
    setTransactions(updatedTransactions);

    await Promise.all([
      persistPositions(updatedPositions),
      persistTransactions(updatedTransactions),
    ]);

    return claimedAmount;
  };

  const getPoolById = (poolId: string) => pools.find(p => p.id === poolId);

  const getPositionsByPool = (poolId: string) => stakedPositions.filter(p => p.poolId === poolId);

  const totalStaked = stakedPositions.reduce((sum, p) => sum + p.amount, 0);
  const totalEarnings = stakedPositions.reduce((sum, p) => sum + p.earnedYield, 0);

  return (
    <YieldContext.Provider
      value={{
        pools,
        stakedPositions,
        transactions,
        totalStaked,
        totalEarnings,
        hasAcknowledgedRisks,
        acknowledgeRisks,
        stake,
        unstake,
        claimYield,
        getPoolById,
        getPositionsByPool,
        refreshYieldEarnings,
      }}
    >
      {children}
    </YieldContext.Provider>
  );
}

export function useYield() {
  const context = useContext(YieldContext);
  if (context === undefined) {
    throw new Error('useYield must be used within a YieldProvider');
  }
  return context;
}
