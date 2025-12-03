import React from 'react';
import { View, StyleSheet, Pressable, Alert, Text } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { ThemedText } from '@/components/ThemedText';
import { Card } from '@/components/Card';
import { Spacing, BorderRadius, Colors, Elevation, BlueprintColors } from '@/constants/theme';
import { APP_NAME } from '@/constants/config';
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
    { id: 'inventory', label: 'Inventory', icon: 'package', color: BlueprintColors.azure },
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
              <View style={[styles.statusDot, { backgroundColor: BlueprintColors.success }]} />
              <Text style={[styles.storeStatus, { color: isDark ? BlueprintColors.frost : BlueprintColors.graphite }]}>
                Online
              </Text>
            </View>
            <View style={[styles.badgeContainer, { backgroundColor: badgeConfig.color + '15' }]}>
              <View style={[styles.badgeNFTIcon, { backgroundColor: badgeConfig.color }]}>
                <Feather name={badgeConfig.icon as any} size={12} color={BlueprintColors.paper} />
              </View>
              <View style={styles.badgeTextContainer}>
                <Text style={[styles.badgeLabel, { color: badgeConfig.color }]}>
                  {badgeConfig.label}
                </Text>
                <Text style={[styles.badgeLimit, { color: isDark ? BlueprintColors.frost : BlueprintColors.graphite }]}>
                  {badgeType === 'owner' ? 'Full Access' : `Up to $${badgeConfig.refundLimit}`}
                </Text>
              </View>
            </View>
          </View>
          <Text style={[styles.storeName, { color: isDark ? BlueprintColors.paper : BlueprintColors.ink }]}>{APP_NAME}</Text>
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
            <View style={[styles.primaryActionCircle, { backgroundColor: BlueprintColors.azure }, Elevation.level4]}>
              <Feather name="plus" size={36} color={BlueprintColors.paper} />
            </View>
            <Text style={[styles.primaryActionLabel, { color: isDark ? BlueprintColors.paper : BlueprintColors.ink }]}>
              New Sale
            </Text>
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
              <Card elevation="level1" style={[styles.quickActionCard, { backgroundColor: isDark ? 'rgba(26, 92, 149, 0.4)' : 'rgba(248, 251, 253, 0.85)', borderWidth: 1, borderColor: isDark ? 'rgba(126, 200, 227, 0.25)' : 'rgba(74, 144, 217, 0.2)' }]}>
                <View style={styles.quickActionContent}>
                  <View style={[styles.quickActionIcon, { backgroundColor: action.color + '15' }]}>
                    <Feather name={action.icon as any} size={22} color={action.color} />
                  </View>
                  <Text style={[styles.quickActionLabel, { color: isDark ? BlueprintColors.paper : BlueprintColors.ink }]}>
                    {action.label}
                  </Text>
                </View>
              </Card>
            </Pressable>
          ))}
        </View>

        <Card elevation="level1" style={[styles.statsCard, { backgroundColor: isDark ? 'rgba(26, 92, 149, 0.4)' : 'rgba(248, 251, 253, 0.85)', borderWidth: 1, borderColor: isDark ? 'rgba(126, 200, 227, 0.25)' : 'rgba(74, 144, 217, 0.2)' }]}>
          <View style={styles.statsRow}>
            <View style={styles.statItem}>
              <Text style={[styles.statValue, { color: BlueprintColors.success }]}>
                ${todayStats.totalSales.toLocaleString('en-US', { minimumFractionDigits: 2 })}
              </Text>
              <Text style={[styles.statLabel, { color: isDark ? BlueprintColors.frost : BlueprintColors.graphite }]}>
                Today's Sales
              </Text>
            </View>
            <View style={[styles.statDivider, { backgroundColor: isDark ? 'rgba(126, 200, 227, 0.25)' : 'rgba(74, 144, 217, 0.2)' }]} />
            <View style={styles.statItem}>
              <Text style={[styles.statValue, { color: isDark ? BlueprintColors.paper : BlueprintColors.ink }]}>
                {todayStats.transactions}
              </Text>
              <Text style={[styles.statLabel, { color: isDark ? BlueprintColors.frost : BlueprintColors.graphite }]}>
                Transactions
              </Text>
            </View>
            <View style={[styles.statDivider, { backgroundColor: isDark ? 'rgba(126, 200, 227, 0.25)' : 'rgba(74, 144, 217, 0.2)' }]} />
            <View style={styles.statItem}>
              <Text style={[styles.statValue, { color: isDark ? BlueprintColors.paper : BlueprintColors.ink }]}>
                ${todayStats.averageOrder.toFixed(0)}
              </Text>
              <Text style={[styles.statLabel, { color: isDark ? BlueprintColors.frost : BlueprintColors.graphite }]}>
                Avg. Order
              </Text>
            </View>
          </View>
        </Card>

        <Card elevation="level1" style={[styles.vaultCard, { backgroundColor: isDark ? 'rgba(26, 92, 149, 0.4)' : 'rgba(248, 251, 253, 0.85)', borderWidth: 1, borderColor: isDark ? 'rgba(126, 200, 227, 0.25)' : 'rgba(74, 144, 217, 0.2)' }]}>
          <View style={styles.vaultHeader}>
            <View style={[styles.vaultIcon, { backgroundColor: isDark ? 'rgba(74, 144, 217, 0.2)' : 'rgba(74, 144, 217, 0.15)' }]}>
              <Feather name="lock" size={18} color={BlueprintColors.azure} />
            </View>
            <View style={styles.vaultInfo}>
              <Text style={[styles.vaultTitle, { color: isDark ? BlueprintColors.paper : BlueprintColors.ink }]}>
                Cash Register
              </Text>
              <Text style={[styles.vaultSubtitle, { color: isDark ? BlueprintColors.frost : BlueprintColors.graphite }]}>
                {posViewMode === 'beginner' ? 'Secure Funds' : 'P2SH Protected Balance'}
              </Text>
            </View>
            <View style={styles.vaultBalanceContainer}>
              <Text style={[styles.vaultBalance, { color: BlueprintColors.success }]}>
                ${vaultState.balance.toLocaleString('en-US', { minimumFractionDigits: 2 })}
              </Text>
              <Text style={[styles.vaultBalanceLabel, { color: isDark ? BlueprintColors.frost : BlueprintColors.graphite }]}>
                Available
              </Text>
            </View>
          </View>
          
          <View style={[styles.vaultDivider, { backgroundColor: isDark ? 'rgba(126, 200, 227, 0.25)' : 'rgba(74, 144, 217, 0.2)' }]} />
          
          {posViewMode === 'advanced' ? (
            <View style={styles.vaultDetailsRow}>
              <View style={styles.vaultDetailItem}>
                <Feather name="shield" size={14} color={BlueprintColors.azure} />
                <Text style={[styles.vaultDetailText, { color: isDark ? BlueprintColors.frost : BlueprintColors.graphite }]}>
                  Covenant Protected
                </Text>
              </View>
              <View style={styles.vaultDetailItem}>
                <Feather name="box" size={14} color={BlueprintColors.azure} />
                <Text style={[styles.vaultDetailText, { color: isDark ? BlueprintColors.frost : BlueprintColors.graphite }]}>
                  Block #{vaultState.currentBlockHeight.toLocaleString()}
                </Text>
              </View>
            </View>
          ) : (
            <View style={styles.vaultDetailsRow}>
              <View style={styles.vaultDetailItem}>
                <Feather name="shield" size={14} color={BlueprintColors.azure} />
                <Text style={[styles.vaultDetailText, { color: isDark ? BlueprintColors.frost : BlueprintColors.graphite }]}>
                  Protected
                </Text>
              </View>
              <View style={styles.vaultDetailItem}>
                <Feather name="check-circle" size={14} color={BlueprintColors.success} />
                <Text style={[styles.vaultDetailText, { color: isDark ? BlueprintColors.frost : BlueprintColors.graphite }]}>
                  Verified
                </Text>
              </View>
            </View>
          )}
          
          {badgeType === 'employee' && velocityCooldown.blocksRemaining > 0 ? (
            <View style={[styles.velocityWarning, { backgroundColor: isDark ? 'rgba(212, 168, 83, 0.15)' : 'rgba(212, 168, 83, 0.1)' }]}>
              <Feather name="clock" size={14} color={BlueprintColors.warning} />
              <Text style={[styles.velocityText, { color: BlueprintColors.warning }]}>
                {posViewMode === 'beginner' 
                  ? `Cooldown: ~${velocityCooldown.estimatedMinutes} minutes remaining`
                  : `Velocity Lock: ${velocityCooldown.blocksRemaining} blocks (~${velocityCooldown.estimatedMinutes}min)`}
              </Text>
            </View>
          ) : badgeType === 'employee' ? (
            <View style={[styles.velocityReady, { backgroundColor: isDark ? 'rgba(45, 157, 120, 0.15)' : 'rgba(45, 157, 120, 0.1)' }]}>
              <Feather name="check-circle" size={14} color={BlueprintColors.success} />
              <Text style={[styles.velocityText, { color: BlueprintColors.success }]}>
                Ready to process refunds
              </Text>
            </View>
          ) : null}
        </Card>

        <Text style={[styles.sectionTitle, { color: isDark ? BlueprintColors.paper : BlueprintColors.ink }]}>
          More Actions
        </Text>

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
              <Card elevation="level1" style={[styles.tileCard, { backgroundColor: isDark ? 'rgba(26, 92, 149, 0.4)' : 'rgba(248, 251, 253, 0.85)', borderWidth: 1, borderColor: isDark ? 'rgba(126, 200, 227, 0.25)' : 'rgba(74, 144, 217, 0.2)' }]}>
                <View style={styles.tile}>
                  <View style={[styles.tileIcon, { backgroundColor: action.color + '15' }]}>
                    <Feather name={action.icon as any} size={22} color={action.color} />
                  </View>
                  <Text style={[styles.tileLabel, { color: isDark ? BlueprintColors.paper : BlueprintColors.ink }]}>
                    {action.label}
                  </Text>
                </View>
              </Card>
            </Pressable>
          ))}
        </View>

        <Card elevation="level1" style={[styles.activityCard, { backgroundColor: isDark ? 'rgba(26, 92, 149, 0.4)' : 'rgba(248, 251, 253, 0.85)', borderWidth: 1, borderColor: isDark ? 'rgba(126, 200, 227, 0.25)' : 'rgba(74, 144, 217, 0.2)' }]}>
          <View style={styles.liveActivityHeader}>
            <View style={[styles.liveIndicator, { backgroundColor: isDark ? 'rgba(45, 157, 120, 0.15)' : 'rgba(45, 157, 120, 0.1)' }]}>
              <View style={[styles.liveDot, { backgroundColor: BlueprintColors.success }]} />
              <Text style={[styles.liveText, { color: BlueprintColors.success }]}>LIVE</Text>
            </View>
            <Text style={[styles.liveActivityTitle, { color: isDark ? BlueprintColors.paper : BlueprintColors.ink }]}>
              Recent Activity
            </Text>
          </View>
          <View style={styles.activityList}>
            <View style={styles.activityItem}>
              <View style={[styles.activityDot, { backgroundColor: BlueprintColors.success }]} />
              <Text style={[styles.activityText, { color: isDark ? BlueprintColors.frost : BlueprintColors.graphite }]}>
                Sale completed - $45.50
              </Text>
              <Text style={[styles.activityTime, { color: isDark ? BlueprintColors.frost : BlueprintColors.graphite }]}>
                2m ago
              </Text>
            </View>
            <View style={styles.activityItem}>
              <View style={[styles.activityDot, { backgroundColor: BlueprintColors.success }]} />
              <Text style={[styles.activityText, { color: isDark ? BlueprintColors.frost : BlueprintColors.graphite }]}>
                {posViewMode === 'beginner' ? 'Digital Receipt issued' : 'NFT Receipt issued'}
              </Text>
              <Text style={[styles.activityTime, { color: isDark ? BlueprintColors.frost : BlueprintColors.graphite }]}>
                5m ago
              </Text>
            </View>
            <View style={styles.activityItem}>
              <View style={[styles.activityDot, { backgroundColor: BlueprintColors.warning }]} />
              <Text style={[styles.activityText, { color: isDark ? BlueprintColors.frost : BlueprintColors.graphite }]}>
                New customer registered
              </Text>
              <Text style={[styles.activityTime, { color: isDark ? BlueprintColors.frost : BlueprintColors.graphite }]}>
                12m ago
              </Text>
            </View>
          </View>
          <Pressable
            onPress={() => navigation.navigate('TransactionsTab')}
            style={({ pressed }) => [
              styles.viewAllLink,
              { opacity: pressed ? 0.7 : 1 }
            ]}
          >
            <Text style={[styles.viewAllText, { color: BlueprintColors.azure }]}>
              View all activity
            </Text>
            <Feather name="arrow-right" size={16} color={BlueprintColors.azure} />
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
