import React, { useState } from 'react';
import { View, StyleSheet, Pressable } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { ThemedText } from '@/components/ThemedText';
import { Card } from '@/components/Card';
import { Spacing, BorderRadius, Colors, Elevation } from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';
import { Feather } from '@expo/vector-icons';
import { ScreenScrollView } from '@/components/ScreenScrollView';

type AccessLevel = 'employee' | 'manager' | 'owner';

const ACCESS_LEVEL_CONFIG: Record<AccessLevel, { label: string; icon: string; color: string }> = {
  employee: { label: 'Employee', icon: 'user', color: '#3B82F6' },
  manager: { label: 'Manager', icon: 'shield', color: '#F59E0B' },
  owner: { label: 'Owner', icon: 'key', color: '#8B5CF6' },
};

export default function POSDashboardScreen() {
  const { theme, isDark } = useTheme();
  const navigation = useNavigation<any>();
  const colors = isDark ? Colors.dark : Colors.light;
  const [accessLevel] = useState<AccessLevel>('employee');

  const accessConfig = ACCESS_LEVEL_CONFIG[accessLevel];

  const todayStats = {
    totalSales: 2456.50,
    transactions: 23,
    averageOrder: 106.80,
  };

  const mainActions = [
    { id: 'orders', label: 'Orders', icon: 'clipboard', color: colors.primary },
    { id: 'inventory', label: 'Inventory', icon: 'package', color: '#7C3AED' },
    { id: 'customers', label: 'Customers', icon: 'users', color: colors.warning },
    { id: 'reports', label: 'Reports', icon: 'bar-chart-2', color: colors.success },
    { id: 'refund', label: 'Refunds', icon: 'rotate-ccw', color: colors.error },
    { id: 'vault', label: 'Vault', icon: 'shield', color: colors.primary },
  ];

  const handleNewSale = () => {
    navigation.navigate('PaymentTab');
  };

  const handleAction = (actionId: string) => {
    if (actionId === 'orders') {
      navigation.navigate('TransactionsTab');
    } else if (actionId === 'refund') {
      navigation.navigate('Refund');
    } else if (actionId === 'vault') {
      navigation.navigate('OwnerDashboard');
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
          <View style={styles.headerTopRow}>
            <View style={styles.storeInfo}>
              <View style={[styles.statusDot, { backgroundColor: colors.success }]} />
              <ThemedText style={[styles.storeStatus, { color: theme.textSecondary }]}>
                Online
              </ThemedText>
            </View>
            <View style={[styles.accessLevelBadge, { backgroundColor: accessConfig.color + '20' }]}>
              <Feather name={accessConfig.icon as any} size={14} color={accessConfig.color} />
              <ThemedText style={[styles.accessLevelText, { color: accessConfig.color }]}>
                {accessConfig.label}
              </ThemedText>
            </View>
          </View>
          <ThemedText style={[styles.storeName, { color: theme.text }]}>Moria.money POS</ThemedText>
        </View>

        <Pressable onPress={handleNewSale}>
          {({ pressed }) => (
            <View
              style={[
                styles.newSaleButton,
                {
                  backgroundColor: colors.primary,
                  opacity: pressed ? 0.9 : 1,
                  transform: [{ scale: pressed ? 0.98 : 1 }],
                },
                Elevation.level3,
              ]}
            >
              <View style={styles.newSaleContent}>
                <View style={styles.newSaleIconContainer}>
                  <Feather name="plus" size={28} color={colors.buttonText} />
                </View>
                <View style={styles.newSaleTextContainer}>
                  <ThemedText style={[styles.newSaleTitle, { color: colors.buttonText }]}>
                    New Sale
                  </ThemedText>
                  <ThemedText style={[styles.newSaleSubtitle, { color: 'rgba(255,255,255,0.8)' }]}>
                    Start a transaction
                  </ThemedText>
                </View>
              </View>
              <Feather name="chevron-right" size={24} color="rgba(255,255,255,0.7)" />
            </View>
          )}
        </Pressable>

        <Card elevation="level1" style={styles.statsCard}>
          <View style={styles.statsRow}>
            <View style={styles.statItem}>
              <ThemedText style={[styles.statValue, { color: colors.success }]}>
                ${todayStats.totalSales.toLocaleString('en-US', { minimumFractionDigits: 2 })}
              </ThemedText>
              <ThemedText style={[styles.statLabel, { color: theme.textSecondary }]}>
                Today's Sales
              </ThemedText>
            </View>
            <View style={[styles.statDivider, { backgroundColor: theme.border }]} />
            <View style={styles.statItem}>
              <ThemedText style={[styles.statValue, { color: theme.text }]}>
                {todayStats.transactions}
              </ThemedText>
              <ThemedText style={[styles.statLabel, { color: theme.textSecondary }]}>
                Transactions
              </ThemedText>
            </View>
            <View style={[styles.statDivider, { backgroundColor: theme.border }]} />
            <View style={styles.statItem}>
              <ThemedText style={[styles.statValue, { color: theme.text }]}>
                ${todayStats.averageOrder.toFixed(0)}
              </ThemedText>
              <ThemedText style={[styles.statLabel, { color: theme.textSecondary }]}>
                Avg. Order
              </ThemedText>
            </View>
          </View>
        </Card>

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
                { opacity: pressed ? 0.85 : 1, transform: [{ scale: pressed ? 0.97 : 1 }] }
              ]}
            >
              <Card elevation="level1" style={styles.tileCard}>
                <View style={styles.tile}>
                  <View style={[styles.tileIcon, { backgroundColor: action.color + '15' }]}>
                    <Feather name={action.icon as any} size={22} color={action.color} />
                  </View>
                  <ThemedText style={[styles.tileLabel, { color: theme.text }]}>
                    {action.label}
                  </ThemedText>
                </View>
              </Card>
            </Pressable>
          ))}
        </View>

        <Card elevation="level1" style={styles.activityCard}>
          <View style={styles.liveActivityHeader}>
            <View style={[styles.liveIndicator, { backgroundColor: colors.successContainer }]}>
              <View style={[styles.liveDot, { backgroundColor: colors.success }]} />
              <ThemedText style={[styles.liveText, { color: colors.success }]}>LIVE</ThemedText>
            </View>
            <ThemedText style={[styles.liveActivityTitle, { color: theme.text }]}>
              Recent Activity
            </ThemedText>
          </View>
          <View style={styles.activityList}>
            <View style={styles.activityItem}>
              <View style={[styles.activityDot, { backgroundColor: colors.success }]} />
              <ThemedText style={[styles.activityText, { color: theme.textSecondary }]}>
                Sale completed - $45.50
              </ThemedText>
              <ThemedText style={[styles.activityTime, { color: theme.textSecondary }]}>
                2m ago
              </ThemedText>
            </View>
            <View style={styles.activityItem}>
              <View style={[styles.activityDot, { backgroundColor: colors.success }]} />
              <ThemedText style={[styles.activityText, { color: theme.textSecondary }]}>
                NFT Receipt issued
              </ThemedText>
              <ThemedText style={[styles.activityTime, { color: theme.textSecondary }]}>
                5m ago
              </ThemedText>
            </View>
            <View style={styles.activityItem}>
              <View style={[styles.activityDot, { backgroundColor: colors.warning }]} />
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
            <ThemedText style={[styles.viewAllText, { color: colors.primary }]}>
              View all activity
            </ThemedText>
            <Feather name="arrow-right" size={16} color={colors.primary} />
          </Pressable>
        </Card>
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
  },
  headerRow: {
    alignItems: 'center',
    gap: Spacing.xs,
  },
  headerTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    width: '100%',
  },
  storeInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
  },
  accessLevelBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
    paddingHorizontal: Spacing.sm,
    paddingVertical: Spacing.xs,
    borderRadius: BorderRadius.sm,
  },
  accessLevelText: {
    fontSize: 12,
    fontWeight: '600',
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
    fontWeight: '600',
    lineHeight: 30,
  },
  newSaleButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: Spacing.xl,
    paddingHorizontal: Spacing.xl,
    borderRadius: BorderRadius.md,
  },
  newSaleContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.lg,
  },
  newSaleIconContainer: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: 'rgba(255,255,255,0.2)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  newSaleTextContainer: {
    gap: 2,
  },
  newSaleTitle: {
    fontSize: 20,
    fontWeight: '600',
    lineHeight: 28,
  },
  newSaleSubtitle: {
    fontSize: 14,
  },
  statsCard: {
    padding: Spacing.lg,
  },
  statsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
  },
  statItem: {
    flex: 1,
    alignItems: 'center',
    gap: Spacing.xs,
  },
  statDivider: {
    width: 1,
    height: 40,
  },
  statValue: {
    fontSize: 18,
    fontWeight: '600',
    lineHeight: 26,
  },
  statLabel: {
    fontSize: 11,
    fontWeight: '500',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  sectionTitle: {
    fontSize: 17,
    fontWeight: '600',
    marginTop: Spacing.sm,
  },
  tilesGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  tileWrapper: {
    width: '48%',
    marginBottom: Spacing.md,
  },
  tileCard: {
    padding: 0,
  },
  tile: {
    paddingVertical: Spacing.lg,
    paddingHorizontal: Spacing.md,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 100,
    gap: Spacing.sm,
  },
  tileIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
  },
  tileLabel: {
    fontSize: 14,
    fontWeight: '500',
    textAlign: 'center',
  },
  activityCard: {
    padding: Spacing.lg,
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
    paddingHorizontal: Spacing.sm,
    paddingVertical: Spacing.xs,
    borderRadius: BorderRadius.xs,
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
