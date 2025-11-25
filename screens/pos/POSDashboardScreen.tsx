import React from 'react';
import { View, StyleSheet, Pressable, Dimensions } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { LinearGradient } from 'expo-linear-gradient';
import { ThemedText } from '@/components/ThemedText';
import { Card } from '@/components/Card';
import { Spacing, BorderRadius } from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';
import { Feather } from '@expo/vector-icons';
import { ScreenScrollView } from '@/components/ScreenScrollView';

const { width: screenWidth } = Dimensions.get('window');
const TILE_GAP = Spacing.md;
const CONTAINER_PADDING = Spacing.lg;
const TILE_WIDTH = (screenWidth - CONTAINER_PADDING * 2 - TILE_GAP) / 2;

export default function POSDashboardScreen() {
  const { theme } = useTheme();
  const navigation = useNavigation<any>();

  const todayStats = {
    totalSales: 2456.50,
    transactions: 23,
    averageOrder: 106.80,
  };

  const mainActions = [
    { id: 'orders', label: 'Orders', icon: 'clipboard', color: '#4F92FD', description: 'View & manage' },
    { id: 'inventory', label: 'Inventory', icon: 'package', color: '#8B5CF6', description: 'Stock & items' },
    { id: 'customers', label: 'Customers', icon: 'users', color: '#F59E0B', description: 'Loyalty & contacts' },
    { id: 'reports', label: 'Reports', icon: 'bar-chart-2', color: '#10B981', description: 'Analytics' },
    { id: 'refund', label: 'Refunds', icon: 'rotate-ccw', color: '#EF4444', description: 'Process returns' },
    { id: 'settings', label: 'Settings', icon: 'settings', color: '#6B7280', description: 'Configuration' },
  ];

  const handleNewSale = () => {
    navigation.navigate('PaymentTab');
  };

  const handleAction = (actionId: string) => {
    if (actionId === 'orders' || actionId === 'refund') {
      navigation.navigate('TransactionsTab');
    } else if (actionId === 'settings') {
      navigation.navigate('SettingsTab');
    } else if (actionId === 'reports') {
      navigation.navigate('TransactionsTab');
    }
  };

  return (
    <ScreenScrollView>
      <View style={styles.container}>
        <View style={styles.headerRow}>
          <View style={styles.storeInfo}>
            <View style={[styles.statusDot, { backgroundColor: '#22C55E' }]} />
            <ThemedText style={[styles.storeStatus, { color: theme.textSecondary }]}>
              Online
            </ThemedText>
          </View>
          <ThemedText style={styles.storeName}>Moria.money POS</ThemedText>
        </View>

        <Pressable onPress={handleNewSale}>
          {({ pressed }) => (
            <LinearGradient
              colors={pressed ? ['#0000CC', '#3A7AD9'] : ['#0000EE', '#4F92FD']}
              style={[styles.newSaleButton, { opacity: pressed ? 0.95 : 1 }]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
            >
              <View style={styles.newSaleContent}>
                <View style={styles.newSaleIconContainer}>
                  <Feather name="plus" size={32} color="#FFFFFF" />
                </View>
                <View style={styles.newSaleTextContainer}>
                  <ThemedText style={styles.newSaleTitle}>New Sale</ThemedText>
                  <ThemedText style={styles.newSaleSubtitle}>Tap to start transaction</ThemedText>
                </View>
              </View>
              <Feather name="chevron-right" size={28} color="rgba(255,255,255,0.8)" />
            </LinearGradient>
          )}
        </Pressable>

        <View style={styles.statsRow}>
          <View style={[styles.statItem, { backgroundColor: theme.surface }]}>
            <ThemedText style={[styles.statValue, { color: theme.success }]}>
              ${todayStats.totalSales.toLocaleString('en-US', { minimumFractionDigits: 2 })}
            </ThemedText>
            <ThemedText style={[styles.statLabel, { color: theme.textSecondary }]}>
              Today's Sales
            </ThemedText>
          </View>
          <View style={styles.statDivider} />
          <View style={[styles.statItem, { backgroundColor: theme.surface }]}>
            <ThemedText style={[styles.statValue, { color: theme.text }]}>
              {todayStats.transactions}
            </ThemedText>
            <ThemedText style={[styles.statLabel, { color: theme.textSecondary }]}>
              Transactions
            </ThemedText>
          </View>
          <View style={styles.statDivider} />
          <View style={[styles.statItem, { backgroundColor: theme.surface }]}>
            <ThemedText style={[styles.statValue, { color: theme.text }]}>
              ${todayStats.averageOrder.toFixed(0)}
            </ThemedText>
            <ThemedText style={[styles.statLabel, { color: theme.textSecondary }]}>
              Avg. Order
            </ThemedText>
          </View>
        </View>

        <ThemedText style={[styles.sectionTitle, { color: theme.text }]}>
          Quick Actions
        </ThemedText>

        <View style={styles.tilesGrid}>
          {mainActions.map((action) => (
            <Pressable
              key={action.id}
              onPress={() => handleAction(action.id)}
              style={({ pressed }) => [
                styles.tileWrapper,
                { opacity: pressed ? 0.8 : 1, transform: [{ scale: pressed ? 0.98 : 1 }] }
              ]}
            >
              <Card elevation="small">
                <View style={styles.tile}>
                  <View style={[styles.tileIcon, { backgroundColor: action.color }]}>
                    <Feather name={action.icon as any} size={28} color="#FFFFFF" />
                  </View>
                  <ThemedText style={[styles.tileLabel, { color: theme.text }]}>
                    {action.label}
                  </ThemedText>
                  <ThemedText style={[styles.tileDescription, { color: theme.textSecondary }]}>
                    {action.description}
                  </ThemedText>
                </View>
              </Card>
            </Pressable>
          ))}
        </View>

        <Card elevation="small">
          <View style={[styles.liveActivityCard, { borderLeftColor: '#0000EE' }]}>
            <View style={styles.liveActivityHeader}>
              <View style={styles.liveIndicator}>
                <View style={[styles.liveDot, { backgroundColor: '#22C55E' }]} />
                <ThemedText style={[styles.liveText, { color: theme.success }]}>LIVE</ThemedText>
              </View>
              <ThemedText style={[styles.liveActivityTitle, { color: theme.text }]}>
                Recent Activity
              </ThemedText>
            </View>
            <View style={styles.activityList}>
              <View style={styles.activityItem}>
                <View style={[styles.activityDot, { backgroundColor: theme.success }]} />
                <ThemedText style={[styles.activityText, { color: theme.textSecondary }]}>
                  Sale completed - $45.50
                </ThemedText>
                <ThemedText style={[styles.activityTime, { color: theme.textSecondary }]}>
                  2m ago
                </ThemedText>
              </View>
              <View style={styles.activityItem}>
                <View style={[styles.activityDot, { backgroundColor: theme.success }]} />
                <ThemedText style={[styles.activityText, { color: theme.textSecondary }]}>
                  NFT Receipt issued
                </ThemedText>
                <ThemedText style={[styles.activityTime, { color: theme.textSecondary }]}>
                  5m ago
                </ThemedText>
              </View>
              <View style={styles.activityItem}>
                <View style={[styles.activityDot, { backgroundColor: '#F59E0B' }]} />
                <ThemedText style={[styles.activityText, { color: theme.textSecondary }]}>
                  New customer registered
                </ThemedText>
                <ThemedText style={[styles.activityTime, { color: theme.textSecondary }]}>
                  12m ago
                </ThemedText>
              </View>
            </View>
            <Pressable
              onPress={() => navigation.navigate('TransactionsTab')}
              style={({ pressed }) => [
                styles.viewAllLink,
                { opacity: pressed ? 0.7 : 1 }
              ]}
            >
              <ThemedText style={[styles.viewAllText, { color: '#0000EE' }]}>
                View all activity
              </ThemedText>
              <Feather name="arrow-right" size={16} color="#0000EE" />
            </Pressable>
          </View>
        </Card>
      </View>
    </ScreenScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: CONTAINER_PADDING,
    gap: Spacing.lg,
  },
  headerRow: {
    alignItems: 'center',
    gap: Spacing.xs,
  },
  storeInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
  },
  statusDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  storeStatus: {
    fontSize: 12,
    fontWeight: '500',
  },
  storeName: {
    fontSize: 22,
    fontWeight: '700',
  },
  newSaleButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: Spacing.xl,
    borderRadius: BorderRadius.lg,
    minHeight: 100,
  },
  newSaleContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.lg,
  },
  newSaleIconContainer: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: 'rgba(255,255,255,0.2)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  newSaleTextContainer: {
    gap: Spacing.xs,
  },
  newSaleTitle: {
    fontSize: 24,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  newSaleSubtitle: {
    fontSize: 14,
    color: 'rgba(255,255,255,0.8)',
  },
  statsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
    paddingVertical: Spacing.md,
    paddingHorizontal: Spacing.sm,
    borderRadius: BorderRadius.md,
  },
  statItem: {
    flex: 1,
    alignItems: 'center',
    gap: Spacing.xs,
  },
  statDivider: {
    width: 1,
    height: 40,
    backgroundColor: 'rgba(0,0,0,0.1)',
  },
  statValue: {
    fontSize: 20,
    fontWeight: '700',
  },
  statLabel: {
    fontSize: 11,
    fontWeight: '500',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
  },
  tilesGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: TILE_GAP,
  },
  tileWrapper: {
    width: TILE_WIDTH,
  },
  tile: {
    padding: Spacing.lg,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 120,
    gap: Spacing.sm,
  },
  tileIcon: {
    width: 56,
    height: 56,
    borderRadius: 28,
    justifyContent: 'center',
    alignItems: 'center',
  },
  tileLabel: {
    fontSize: 15,
    fontWeight: '600',
    textAlign: 'center',
  },
  tileDescription: {
    fontSize: 12,
    textAlign: 'center',
  },
  liveActivityCard: {
    padding: Spacing.lg,
    borderLeftWidth: 4,
    gap: Spacing.md,
  },
  liveActivityHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
  },
  liveIndicator: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
    backgroundColor: 'rgba(34, 197, 94, 0.1)',
    paddingHorizontal: Spacing.sm,
    paddingVertical: Spacing.xs,
    borderRadius: BorderRadius.sm,
  },
  liveDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  liveText: {
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 1,
  },
  liveActivityTitle: {
    fontSize: 16,
    fontWeight: '600',
  },
  activityList: {
    gap: Spacing.sm,
  },
  activityItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  activityDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  activityText: {
    flex: 1,
    fontSize: 13,
  },
  activityTime: {
    fontSize: 12,
  },
  viewAllLink: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-end',
    gap: Spacing.xs,
    paddingTop: Spacing.sm,
  },
  viewAllText: {
    fontSize: 13,
    fontWeight: '600',
  },
});
