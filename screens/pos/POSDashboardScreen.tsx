import React from 'react';
import { View, StyleSheet, Pressable, Alert } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { ThemedText } from '@/components/ThemedText';
import { Card } from '@/components/Card';
import { Spacing, BorderRadius, Colors, Elevation } from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';
import { Feather } from '@expo/vector-icons';
import { ScreenScrollView } from '@/components/ScreenScrollView';
import { useApp, BADGE_CONFIG } from '@/contexts/AppContext';

export default function POSDashboardScreen() {
  const { theme, isDark } = useTheme();
  const navigation = useNavigation<any>();
  const colors = isDark ? Colors.dark : Colors.light;
  const { badgeType, badgeConfig, vaultState, getVelocityCooldown, posViewMode } = useApp();

  const velocityCooldown = getVelocityCooldown();

  const todayStats = {
    totalSales: 2456.50,
    transactions: 23,
    averageOrder: 106.80,
  };

  const quickActions = [
    { id: 'refund', label: 'Refunds', icon: 'rotate-ccw', color: colors.error },
    { id: 'vault', label: 'Register', icon: 'lock', color: colors.primary },
    { id: 'reports', label: 'Reports', icon: 'bar-chart-2', color: colors.success },
  ];

  const secondaryActions = [
    { id: 'orders', label: 'Orders', icon: 'clipboard', color: colors.primary },
    { id: 'inventory', label: 'Inventory', icon: 'package', color: '#7C3AED' },
    { id: 'customers', label: 'Customers', icon: 'users', color: colors.warning },
  ];

  const handleNewSale = () => {
    navigation.navigate('PaymentTab');
  };

  const handleAction = (actionId: string) => {
    if (actionId === 'orders') {
      navigation.navigate('TransactionsTab');
    } else if (actionId === 'refund') {
      navigation.navigate('POSScanReceipt');
    } else if (actionId === 'vault') {
      // Route to appropriate cash register view based on badge type
      if (badgeType === 'owner') {
        navigation.navigate('OwnerDashboard');
      } else {
        navigation.navigate('POSEmployeeCashRegister');
      }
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
            <View style={[styles.badgeContainer, { backgroundColor: badgeConfig.color + '15' }]}>
              <View style={[styles.badgeNFTIcon, { backgroundColor: badgeConfig.color }]}>
                <Feather name={badgeConfig.icon as any} size={12} color="#FFFFFF" />
              </View>
              <View style={styles.badgeTextContainer}>
                <ThemedText style={[styles.badgeLabel, { color: badgeConfig.color }]}>
                  {badgeConfig.label}
                </ThemedText>
                <ThemedText style={[styles.badgeLimit, { color: theme.textSecondary }]}>
                  {badgeType === 'owner' ? 'Full Access' : `Up to $${badgeConfig.refundLimit}`}
                </ThemedText>
              </View>
            </View>
          </View>
          <ThemedText style={[styles.storeName, { color: theme.text }]}>Moria.money POS</ThemedText>
        </View>

        {/* Primary Action - New Sale Circular Button */}
        <View style={styles.primaryActionContainer}>
          <Pressable
            onPress={handleNewSale}
            style={({ pressed }) => [
              styles.primaryActionWrapper,
              { opacity: pressed ? 0.9 : 1, transform: [{ scale: pressed ? 0.95 : 1 }] }
            ]}
          >
            <View style={[styles.primaryActionCircle, { backgroundColor: colors.primary }, Elevation.level4]}>
              <Feather name="plus" size={36} color="#FFFFFF" />
            </View>
            <ThemedText style={[styles.primaryActionLabel, { color: theme.text }]}>
              New Sale
            </ThemedText>
          </Pressable>
        </View>

        {/* Quick Actions Row */}
        <View style={styles.quickActionsRow}>
          {quickActions.map((action) => (
            <Pressable
              key={action.id}
              onPress={() => handleAction(action.id)}
              style={({ pressed }) => [
                styles.quickActionWrapper,
                { opacity: pressed ? 0.85 : 1, transform: [{ scale: pressed ? 0.97 : 1 }] }
              ]}
            >
              <Card elevation="level1" style={styles.quickActionCard}>
                <View style={styles.quickActionContent}>
                  <View style={[styles.quickActionIcon, { backgroundColor: action.color + '15' }]}>
                    <Feather name={action.icon as any} size={22} color={action.color} />
                  </View>
                  <ThemedText style={[styles.quickActionLabel, { color: theme.text }]}>
                    {action.label}
                  </ThemedText>
                </View>
              </Card>
            </Pressable>
          ))}
        </View>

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

        <Card elevation="level1" style={styles.vaultCard}>
          <View style={styles.vaultHeader}>
            <View style={[styles.vaultIcon, { backgroundColor: colors.primaryContainer }]}>
              <Feather name="lock" size={18} color={colors.primary} />
            </View>
            <View style={styles.vaultInfo}>
              <ThemedText style={[styles.vaultTitle, { color: theme.text }]}>
                Cash Register
              </ThemedText>
              <ThemedText style={[styles.vaultSubtitle, { color: theme.textSecondary }]}>
                {posViewMode === 'beginner' ? 'Secure Funds' : 'P2SH Protected Balance'}
              </ThemedText>
            </View>
            <View style={styles.vaultBalanceContainer}>
              <ThemedText style={[styles.vaultBalance, { color: colors.success }]}>
                ${vaultState.balance.toLocaleString('en-US', { minimumFractionDigits: 2 })}
              </ThemedText>
              <ThemedText style={[styles.vaultBalanceLabel, { color: theme.textSecondary }]}>
                Available
              </ThemedText>
            </View>
          </View>
          
          <View style={[styles.vaultDivider, { backgroundColor: theme.border }]} />
          
          {posViewMode === 'advanced' ? (
            <View style={styles.vaultDetailsRow}>
              <View style={styles.vaultDetailItem}>
                <Feather name="shield" size={14} color={colors.primary} />
                <ThemedText style={[styles.vaultDetailText, { color: theme.textSecondary }]}>
                  Covenant Protected
                </ThemedText>
              </View>
              <View style={styles.vaultDetailItem}>
                <Feather name="box" size={14} color={colors.primary} />
                <ThemedText style={[styles.vaultDetailText, { color: theme.textSecondary }]}>
                  Block #{vaultState.currentBlockHeight.toLocaleString()}
                </ThemedText>
              </View>
            </View>
          ) : (
            <View style={styles.vaultDetailsRow}>
              <View style={styles.vaultDetailItem}>
                <Feather name="shield" size={14} color={colors.primary} />
                <ThemedText style={[styles.vaultDetailText, { color: theme.textSecondary }]}>
                  Protected
                </ThemedText>
              </View>
              <View style={styles.vaultDetailItem}>
                <Feather name="check-circle" size={14} color={colors.success} />
                <ThemedText style={[styles.vaultDetailText, { color: theme.textSecondary }]}>
                  Verified
                </ThemedText>
              </View>
            </View>
          )}
          
          {badgeType === 'employee' && velocityCooldown.blocksRemaining > 0 ? (
            <View style={[styles.velocityWarning, { backgroundColor: colors.warningContainer }]}>
              <Feather name="clock" size={14} color={colors.warning} />
              <ThemedText style={[styles.velocityText, { color: colors.warning }]}>
                {posViewMode === 'beginner' 
                  ? `Cooldown: ~${velocityCooldown.estimatedMinutes} minutes remaining`
                  : `Velocity Lock: ${velocityCooldown.blocksRemaining} blocks (~${velocityCooldown.estimatedMinutes}min)`}
              </ThemedText>
            </View>
          ) : badgeType === 'employee' ? (
            <View style={[styles.velocityReady, { backgroundColor: colors.successContainer }]}>
              <Feather name="check-circle" size={14} color={colors.success} />
              <ThemedText style={[styles.velocityText, { color: colors.success }]}>
                Ready to process refunds
              </ThemedText>
            </View>
          ) : null}
        </Card>

        <ThemedText style={[styles.sectionTitle, { color: theme.text }]}>
          More Actions
        </ThemedText>

        <View style={styles.tilesGrid}>
          {secondaryActions.map((action) => (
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
                {posViewMode === 'beginner' ? 'Digital Receipt issued' : 'NFT Receipt issued'}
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
  badgeContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    paddingHorizontal: Spacing.sm,
    paddingVertical: Spacing.xs,
    borderRadius: BorderRadius.sm,
  },
  badgeNFTIcon: {
    width: 24,
    height: 24,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  badgeTextContainer: {
    gap: 1,
  },
  badgeLabel: {
    fontSize: 11,
    fontWeight: '600',
    lineHeight: 14,
  },
  badgeLimit: {
    fontSize: 9,
    fontWeight: '500',
    lineHeight: 11,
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
  primaryActionContainer: {
    alignItems: 'center',
    marginVertical: Spacing.md,
  },
  primaryActionWrapper: {
    alignItems: 'center',
    gap: Spacing.md,
  },
  primaryActionCircle: {
    width: 72,
    height: 72,
    borderRadius: 36,
    alignItems: 'center',
    justifyContent: 'center',
  },
  primaryActionLabel: {
    fontSize: 16,
    fontWeight: '600',
  },
  quickActionsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: Spacing.sm,
  },
  quickActionWrapper: {
    flex: 1,
  },
  quickActionCard: {
    padding: 0,
  },
  quickActionContent: {
    alignItems: 'center',
    paddingVertical: Spacing.lg,
    paddingHorizontal: Spacing.sm,
    gap: Spacing.sm,
  },
  quickActionIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },
  quickActionLabel: {
    fontSize: 14,
    fontWeight: '500',
  },
  statsCard: {
    padding: Spacing.lg,
  },
  vaultCard: {
    padding: Spacing.lg,
  },
  vaultHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
  },
  vaultIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
  vaultInfo: {
    flex: 1,
  },
  vaultTitle: {
    fontSize: 15,
    fontWeight: '600',
  },
  vaultSubtitle: {
    fontSize: 11,
    fontWeight: '500',
  },
  vaultBalanceContainer: {
    alignItems: 'flex-end',
  },
  vaultBalance: {
    fontSize: 18,
    fontWeight: '700',
  },
  vaultBalanceLabel: {
    fontSize: 10,
    fontWeight: '500',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  vaultDivider: {
    height: 1,
    marginVertical: Spacing.md,
  },
  vaultDetailsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  vaultDetailItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
  },
  vaultDetailText: {
    fontSize: 12,
    fontWeight: '500',
  },
  velocityWarning: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    padding: Spacing.sm,
    borderRadius: BorderRadius.sm,
    marginTop: Spacing.md,
  },
  velocityReady: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    padding: Spacing.sm,
    borderRadius: BorderRadius.sm,
    marginTop: Spacing.md,
  },
  velocityText: {
    fontSize: 12,
    fontWeight: '500',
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
