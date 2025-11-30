import React, { useState } from 'react';
import { View, StyleSheet, Pressable, Text } from 'react-native';
import { ThemedText } from '@/components/ThemedText';
import { Card } from '@/components/Card';
import { Spacing, BorderRadius, BlueprintColors } from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';
import { Feather } from '@expo/vector-icons';
import { ScreenScrollView } from '@/components/ScreenScrollView';

interface Transaction {
  id: string;
  customerName: string;
  amount: number;
  timestamp: Date;
  status: 'completed' | 'pending' | 'refunded';
  paymentMethod: 'musd' | 'bch' | 'cash';
  description: string;
}

export default function POSTransactionsScreen() {
  const { theme, isDark } = useTheme();
  const [selectedFilter, setSelectedFilter] = useState<'all' | 'today' | 'week' | 'month'>('today');
  
  const glassBackground = isDark ? 'rgba(26, 92, 149, 0.4)' : 'rgba(248, 251, 253, 0.85)';
  const glassBorder = isDark ? 'rgba(126, 200, 227, 0.25)' : 'rgba(74, 144, 217, 0.2)';
  const primaryTextColor = isDark ? BlueprintColors.paper : BlueprintColors.ink;
  const secondaryTextColor = isDark ? BlueprintColors.frost : BlueprintColors.graphite;

  const transactions: Transaction[] = [
    {
      id: 'txn_001',
      customerName: 'John Doe',
      amount: 45.50,
      timestamp: new Date(Date.now() - 1000 * 60 * 5),
      status: 'completed',
      paymentMethod: 'musd',
      description: 'Coffee & Sandwich',
    },
    {
      id: 'txn_002',
      customerName: 'Sarah Miller',
      amount: 28.00,
      timestamp: new Date(Date.now() - 1000 * 60 * 15),
      status: 'completed',
      paymentMethod: 'musd',
      description: 'Latte & Muffin',
    },
    {
      id: 'txn_003',
      customerName: 'Mike Robinson',
      amount: 67.25,
      timestamp: new Date(Date.now() - 1000 * 60 * 45),
      status: 'refunded',
      paymentMethod: 'bch',
      description: 'Catering Order',
    },
    {
      id: 'txn_004',
      customerName: 'Emma Lee',
      amount: 15.75,
      timestamp: new Date(Date.now() - 1000 * 60 * 120),
      status: 'completed',
      paymentMethod: 'musd',
      description: 'Cappuccino',
    },
    {
      id: 'txn_005',
      customerName: 'David Chen',
      amount: 82.50,
      timestamp: new Date(Date.now() - 1000 * 60 * 180),
      status: 'completed',
      paymentMethod: 'cash',
      description: 'Office Lunch Order',
    },
  ];

  const filters = [
    { id: 'all', label: 'All' },
    { id: 'today', label: 'Today' },
    { id: 'week', label: 'Week' },
    { id: 'month', label: 'Month' },
  ];

  const getPaymentIcon = (method: string) => {
    switch (method) {
      case 'musd':
        return 'dollar-sign';
      case 'bch':
        return 'cpu';
      case 'cash':
        return 'credit-card';
      default:
        return 'credit-card';
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed':
        return BlueprintColors.success;
      case 'pending':
        return BlueprintColors.warning;
      case 'refunded':
        return BlueprintColors.error;
      default:
        return secondaryTextColor;
    }
  };

  const formatTime = (date: Date) => {
    const now = new Date();
    const diff = now.getTime() - date.getTime();
    const minutes = Math.floor(diff / 60000);
    const hours = Math.floor(diff / 3600000);
    
    if (minutes < 60) return `${minutes} min ago`;
    if (hours < 24) return `${hours} hours ago`;
    return date.toLocaleDateString();
  };

  return (
    <ScreenScrollView>
      <View style={styles.container}>
        <View style={styles.filterContainer}>
          {filters.map((filter) => (
            <Pressable
              key={filter.id}
              onPress={() => setSelectedFilter(filter.id as any)}
              style={({ pressed }) => [
                styles.filterTab,
                { borderColor: glassBorder },
                selectedFilter === filter.id && { backgroundColor: BlueprintColors.azure, borderColor: BlueprintColors.azure },
                { opacity: pressed ? 0.8 : 1 }
              ]}
            >
              <Text style={[
                styles.filterText,
                { color: primaryTextColor },
                selectedFilter === filter.id && { color: BlueprintColors.paper }
              ]}>
                {filter.label}
              </Text>
            </Pressable>
          ))}
        </View>

        <View style={[styles.statsCard, { backgroundColor: glassBackground, borderColor: glassBorder }]}>
          <View style={styles.statsContainer}>
            <View style={styles.statItem}>
              <Text style={[styles.statValue, { color: BlueprintColors.success }]}>
                ${transactions
                  .filter(t => t.status === 'completed')
                  .reduce((sum, t) => sum + t.amount, 0)
                  .toFixed(2)}
              </Text>
              <Text style={[styles.statLabel, { color: secondaryTextColor }]}>
                Total Sales
              </Text>
            </View>
            <View style={[styles.statDivider, { backgroundColor: glassBorder }]} />
            <View style={styles.statItem}>
              <Text style={[styles.statValue, { color: BlueprintColors.azure }]}>
                {transactions.filter(t => t.status === 'completed').length}
              </Text>
              <Text style={[styles.statLabel, { color: secondaryTextColor }]}>
                Completed
              </Text>
            </View>
            <View style={[styles.statDivider, { backgroundColor: glassBorder }]} />
            <View style={styles.statItem}>
              <Text style={[styles.statValue, { color: BlueprintColors.error }]}>
                {transactions.filter(t => t.status === 'refunded').length}
              </Text>
              <Text style={[styles.statLabel, { color: secondaryTextColor }]}>
                Refunded
              </Text>
            </View>
          </View>
        </View>

        <View style={styles.transactionsList}>
          {transactions.map((item) => (
            <View key={item.id} style={[styles.transactionCardContainer, { backgroundColor: glassBackground, borderColor: glassBorder }]}>
              <Pressable
                style={({ pressed }) => [
                  styles.transactionCard,
                  { opacity: pressed ? 0.8 : 1 }
                ]}
              >
                <View style={styles.transactionHeader}>
                  <View style={styles.customerInfo}>
                    <View style={[styles.paymentIcon, { backgroundColor: isDark ? 'rgba(74, 144, 217, 0.2)' : 'rgba(74, 144, 217, 0.1)' }]}>
                      <Feather 
                        name={getPaymentIcon(item.paymentMethod) as any} 
                        size={20} 
                        color={BlueprintColors.azure} 
                      />
                    </View>
                    <View>
                      <Text style={[styles.customerName, { color: primaryTextColor }]}>{item.customerName}</Text>
                      <Text style={[styles.description, { color: secondaryTextColor }]}>
                        {item.description}
                      </Text>
                    </View>
                  </View>
                  <View style={styles.amountInfo}>
                    <Text style={[
                      styles.amount,
                      { color: item.status === 'refunded' ? BlueprintColors.error : primaryTextColor }
                    ]}>
                      {item.status === 'refunded' ? '-' : '+'}${item.amount.toFixed(2)}
                    </Text>
                    <Text style={[styles.time, { color: secondaryTextColor }]}>
                      {formatTime(item.timestamp)}
                    </Text>
                  </View>
                </View>
                <View style={styles.transactionFooter}>
                  <View style={[
                    styles.statusBadge,
                    { backgroundColor: `${getStatusColor(item.status)}20` }
                  ]}>
                    <Text style={[styles.statusText, { color: getStatusColor(item.status) }]}>
                      {item.status.toUpperCase()}
                    </Text>
                  </View>
                  <Text style={[styles.transactionId, { color: secondaryTextColor }]}>
                    ID: {item.id}
                  </Text>
                </View>
              </Pressable>
            </View>
          ))}
        </View>
      </View>
    </ScreenScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: Spacing.lg,
    paddingTop: Spacing.lg,
    paddingBottom: Spacing.lg,
    gap: Spacing.lg,
    backgroundColor: 'transparent',
  },
  statsCard: {
    borderRadius: BorderRadius.md,
    borderWidth: 1,
    overflow: 'hidden',
  },
  transactionCardContainer: {
    borderRadius: BorderRadius.md,
    borderWidth: 1,
    overflow: 'hidden',
  },
  filterContainer: {
    flexDirection: 'row',
    gap: Spacing.sm,
  },
  filterTab: {
    flex: 1,
    paddingVertical: Spacing.sm,
    paddingHorizontal: Spacing.md,
    borderRadius: BorderRadius.full,
    backgroundColor: 'transparent',
    borderWidth: 1,
    alignItems: 'center',
  },
  filterText: {
    fontSize: 13,
    fontWeight: '600',
  },
  statsContainer: {
    flexDirection: 'row',
    padding: Spacing.lg,
    justifyContent: 'space-around',
  },
  statItem: {
    alignItems: 'center',
    gap: Spacing.xs,
  },
  statValue: {
    fontSize: 20,
    fontWeight: '700',
  },
  statLabel: {
    fontSize: 12,
  },
  statDivider: {
    width: 1,
    height: 40,
    alignSelf: 'center',
  },
  transactionsList: {
    gap: Spacing.sm,
  },
  transactionCard: {
    padding: Spacing.lg,
  },
  transactionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: Spacing.md,
  },
  customerInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    flex: 1,
  },
  paymentIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
  customerName: {
    fontSize: 14,
    fontWeight: '600',
  },
  description: {
    fontSize: 12,
    marginTop: 2,
  },
  amountInfo: {
    alignItems: 'flex-end',
  },
  amount: {
    fontSize: 16,
    fontWeight: '700',
  },
  time: {
    fontSize: 11,
    marginTop: 2,
  },
  transactionFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  statusBadge: {
    paddingHorizontal: Spacing.sm,
    paddingVertical: 4,
    borderRadius: BorderRadius.sm,
  },
  statusText: {
    fontSize: 10,
    fontWeight: '600',
  },
  transactionId: {
    fontSize: 11,
  },
});
