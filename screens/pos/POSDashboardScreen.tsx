import React from 'react';
import { View, StyleSheet, ScrollView, Pressable } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { LinearGradient } from 'expo-linear-gradient';
import { ThemedText } from '@/components/ThemedText';
import { Card } from '@/components/Card';
import { Spacing, BorderRadius } from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';
import { Feather } from '@expo/vector-icons';
import { ScreenScrollView } from '@/components/ScreenScrollView';

export default function POSDashboardScreen() {
  const { theme } = useTheme();
  const navigation = useNavigation<any>();

  const todayStats = {
    totalSales: 2456.50,
    transactions: 23,
    averageOrder: 106.80,
    topCategory: 'Coffee',
  };

  const quickActions = [
    { id: 'payment', label: 'New Sale', icon: 'dollar-sign', color: '#22C55E' },
    { id: 'refund', label: 'Process Refund', icon: 'refresh-cw', color: '#EF4444' },
    { id: 'receipt', label: 'Reprint Receipt', icon: 'file-text', color: '#F59E0B' },
    { id: 'inventory', label: 'Inventory', icon: 'package', color: '#8B5CF6' },
  ];

  const recentTransactions = [
    { id: '1', customer: 'John D.', amount: 45.50, time: '2 min ago', status: 'completed' },
    { id: '2', customer: 'Sarah M.', amount: 28.00, time: '5 min ago', status: 'completed' },
    { id: '3', customer: 'Mike R.', amount: 67.25, time: '12 min ago', status: 'refunded' },
    { id: '4', customer: 'Emma L.', amount: 15.75, time: '18 min ago', status: 'completed' },
  ];

  const handleQuickAction = (actionId: string) => {
    if (actionId === 'payment') {
      navigation.navigate('PaymentTab');
    }
  };

  return (
    <ScreenScrollView>
      <View style={styles.container}>
        {/* Store Header */}
        <LinearGradient
          colors={['#22C55E', '#10B981']}
          style={styles.header}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
        >
          <View style={styles.storeInfo}>
            <View style={styles.storeLogo}>
              <Feather name="shopping-bag" size={24} color="#FFFFFF" />
            </View>
            <View>
              <ThemedText style={styles.storeName}>Coffee House POS</ThemedText>
              <ThemedText style={styles.storeStatus}>● Online</ThemedText>
            </View>
          </View>
        </LinearGradient>

        {/* Today's Stats */}
        <ThemedText style={styles.sectionTitle}>Today's Performance</ThemedText>
        <View style={styles.statsGrid}>
          <Card elevation="small">
            <View style={styles.statCard}>
              <Feather name="trending-up" size={24} color={theme.success} />
              <ThemedText style={[styles.statValue, { color: theme.text }]}>
                ${todayStats.totalSales.toFixed(2)}
              </ThemedText>
              <ThemedText style={[styles.statLabel, { color: theme.textSecondary }]}>
                Total Sales
              </ThemedText>
            </View>
          </Card>

          <Card elevation="small">
            <View style={styles.statCard}>
              <Feather name="shopping-cart" size={24} color={theme.primary} />
              <ThemedText style={[styles.statValue, { color: theme.text }]}>
                {todayStats.transactions}
              </ThemedText>
              <ThemedText style={[styles.statLabel, { color: theme.textSecondary }]}>
                Transactions
              </ThemedText>
            </View>
          </Card>

          <Card elevation="small">
            <View style={styles.statCard}>
              <Feather name="credit-card" size={24} color="#F59E0B" />
              <ThemedText style={[styles.statValue, { color: theme.text }]}>
                ${todayStats.averageOrder.toFixed(2)}
              </ThemedText>
              <ThemedText style={[styles.statLabel, { color: theme.textSecondary }]}>
                Avg. Order
              </ThemedText>
            </View>
          </Card>

          <Card elevation="small">
            <View style={styles.statCard}>
              <Feather name="award" size={24} color="#8B5CF6" />
              <ThemedText style={[styles.statValue, { color: theme.text }]}>
                {todayStats.topCategory}
              </ThemedText>
              <ThemedText style={[styles.statLabel, { color: theme.textSecondary }]}>
                Top Category
              </ThemedText>
            </View>
          </Card>
        </View>

        {/* Quick Actions */}
        <ThemedText style={styles.sectionTitle}>Quick Actions</ThemedText>
        <View style={styles.actionsGrid}>
          {quickActions.map((action) => (
            <Pressable
              key={action.id}
              onPress={() => handleQuickAction(action.id)}
              style={({ pressed }) => [
                { opacity: pressed ? 0.8 : 1 }
              ]}
            >
              <Card elevation="small">
                <View style={styles.actionCard}>
                  <View style={[styles.actionIcon, { backgroundColor: action.color }]}>
                    <Feather name={action.icon as any} size={24} color="#FFFFFF" />
                  </View>
                  <ThemedText style={styles.actionLabel}>{action.label}</ThemedText>
                </View>
              </Card>
            </Pressable>
          ))}
        </View>

        {/* Recent Transactions */}
        <ThemedText style={styles.sectionTitle}>Recent Transactions</ThemedText>
        <Card elevation="small">
          <View style={styles.transactionList}>
            {recentTransactions.map((transaction, index) => (
              <View key={transaction.id}>
                <Pressable
                  style={({ pressed }) => [
                    styles.transactionItem,
                    { opacity: pressed ? 0.8 : 1 }
                  ]}
                  onPress={() => navigation.navigate('TransactionsTab')}
                >
                  <View style={styles.transactionLeft}>
                    <View style={[styles.transactionIcon, { backgroundColor: theme.surface }]}>
                      <Feather name="user" size={16} color={theme.text} />
                    </View>
                    <View>
                      <ThemedText style={styles.customerName}>{transaction.customer}</ThemedText>
                      <ThemedText style={[styles.transactionTime, { color: theme.textSecondary }]}>
                        {transaction.time}
                      </ThemedText>
                    </View>
                  </View>
                  <View style={styles.transactionRight}>
                    <ThemedText style={[
                      styles.transactionAmount,
                      { color: transaction.status === 'refunded' ? theme.error : theme.text }
                    ]}>
                      {transaction.status === 'refunded' ? '-' : '+'}${transaction.amount.toFixed(2)}
                    </ThemedText>
                    <ThemedText style={[
                      styles.transactionStatus,
                      { 
                        color: transaction.status === 'refunded' ? theme.error : theme.success 
                      }
                    ]}>
                      {transaction.status}
                    </ThemedText>
                  </View>
                </Pressable>
                {index < recentTransactions.length - 1 && (
                  <View style={[styles.divider, { backgroundColor: theme.border }]} />
                )}
              </View>
            ))}
          </View>
        </Card>

        {/* View All Button */}
        <Pressable
          onPress={() => navigation.navigate('TransactionsTab')}
          style={({ pressed }) => [
            styles.viewAllButton,
            { borderColor: theme.primary, opacity: pressed ? 0.8 : 1 }
          ]}
        >
          <ThemedText style={[styles.viewAllText, { color: theme.primary }]}>
            View All Transactions
          </ThemedText>
          <Feather name="arrow-right" size={20} color={theme.primary} />
        </Pressable>
      </View>
    </ScreenScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: Spacing.lg,
  },
  header: {
    borderRadius: BorderRadius.lg,
    padding: Spacing.xl,
    marginBottom: Spacing.xl,
  },
  storeInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
  },
  storeLogo: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  storeName: {
    fontSize: 20,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  storeStatus: {
    fontSize: 12,
    color: 'rgba(255, 255, 255, 0.9)',
    marginTop: 4,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: Spacing.md,
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.md,
    marginBottom: Spacing.xl,
  },
  statCard: {
    width: '100%',
    padding: Spacing.lg,
    alignItems: 'center',
    gap: Spacing.sm,
  },
  statValue: {
    fontSize: 20,
    fontWeight: '700',
  },
  statLabel: {
    fontSize: 12,
  },
  actionsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.md,
    marginBottom: Spacing.xl,
  },
  actionCard: {
    width: '100%',
    padding: Spacing.lg,
    alignItems: 'center',
    gap: Spacing.sm,
  },
  actionIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
  },
  actionLabel: {
    fontSize: 13,
    fontWeight: '500',
  },
  transactionList: {
    padding: Spacing.md,
  },
  transactionItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: Spacing.md,
  },
  transactionLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  transactionIcon: {
    width: 32,
    height: 32,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
  },
  customerName: {
    fontSize: 14,
    fontWeight: '500',
  },
  transactionTime: {
    fontSize: 12,
    marginTop: 2,
  },
  transactionRight: {
    alignItems: 'flex-end',
  },
  transactionAmount: {
    fontSize: 14,
    fontWeight: '600',
  },
  transactionStatus: {
    fontSize: 11,
    textTransform: 'uppercase',
    marginTop: 2,
  },
  divider: {
    height: 1,
    marginHorizontal: -Spacing.md,
  },
  viewAllButton: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: Spacing.sm,
    paddingVertical: Spacing.md,
    borderWidth: 1,
    borderRadius: BorderRadius.md,
    marginTop: Spacing.lg,
  },
  viewAllText: {
    fontSize: 14,
    fontWeight: '600',
  },
});