import React from 'react';
import { View, StyleSheet } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { ThemedText } from '@/components/ThemedText';
import { Card } from '@/components/Card';
import { Spacing, BorderRadius, Colors } from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';
import { useApp, BADGE_CONFIG } from '@/contexts/AppContext';
import { useRefund } from '@/contexts/RefundContext';
import { Feather } from '@expo/vector-icons';
import { ScreenScrollView } from '@/components/ScreenScrollView';

export default function POSEmployeeCashRegisterScreen() {
  const { theme, isDark } = useTheme();
  const navigation = useNavigation<any>();
  const colors = isDark ? Colors.dark : Colors.light;
  const { badgeType, badgeConfig, vaultState, getVelocityCooldown, posViewMode } = useApp();
  const { remainingAllowance } = useRefund();

  const velocityCooldown = getVelocityCooldown();
  const employeeConfig = BADGE_CONFIG['employee'];
  const isOnCooldown = velocityCooldown.blocksRemaining > 0;

  const recentRefunds = [
    { id: '1', amount: 25.50, time: '2m ago', customer: 'Jane D.' },
    { id: '2', amount: 15.00, time: '15m ago', customer: 'John M.' },
    { id: '3', amount: 9.99, time: '1h ago', customer: 'Sarah L.' },
  ];

  return (
    <ScreenScrollView>
      <View style={styles.container}>
        {/* Employee Status Card */}
        <Card elevation="level1" style={styles.statusCard}>
          <View style={styles.statusHeader}>
            <View style={[styles.badgeIcon, { backgroundColor: employeeConfig.color }]}>
              <Feather name={employeeConfig.icon as any} size={24} color="#FFFFFF" />
            </View>
            <View style={styles.statusInfo}>
              <ThemedText style={[styles.statusTitle, { color: theme.text }]}>
                {badgeConfig.label}
              </ThemedText>
              <ThemedText style={[styles.statusSubtitle, { color: theme.textSecondary }]}>
                Refund Authority
              </ThemedText>
            </View>
          </View>
        </Card>

        {/* Vault Balance Overview */}
        <Card elevation="level1" style={styles.vaultCard}>
          <View style={styles.vaultRow}>
            <View style={styles.vaultItem}>
              <ThemedText style={[styles.vaultLabel, { color: theme.textSecondary }]}>
                {posViewMode === 'beginner' ? 'Available Funds' : 'Vault Balance'}
              </ThemedText>
              <ThemedText style={[styles.vaultValue, { color: colors.success }]}>
                ${vaultState.balance.toLocaleString('en-US', { minimumFractionDigits: 2 })}
              </ThemedText>
            </View>
            <View style={[styles.vaultDivider, { backgroundColor: theme.border }]} />
            <View style={styles.vaultItem}>
              <ThemedText style={[styles.vaultLabel, { color: theme.textSecondary }]}>
                Your Daily Allowance
              </ThemedText>
              <ThemedText style={[styles.vaultValue, { color: colors.primary }]}>
                ${remainingAllowance.toLocaleString('en-US', { minimumFractionDigits: 2 })}
              </ThemedText>
            </View>
          </View>
        </Card>

        {/* Refund Limits */}
        <Card elevation="level1" style={styles.limitsCard}>
          <View style={styles.limitItem}>
            <View style={styles.limitHeader}>
              <Feather name="shield" size={18} color={employeeConfig.color} />
              <ThemedText style={[styles.limitTitle, { color: theme.text }]}>
                Per-Transaction Limit
              </ThemedText>
            </View>
            <ThemedText style={[styles.limitValue, { color: employeeConfig.color }]}>
              ${employeeConfig.refundLimit}
            </ThemedText>
          </View>

          <View style={[styles.limitDivider, { backgroundColor: theme.border }]} />

          <View style={styles.limitItem}>
            <View style={styles.limitHeader}>
              <Feather name="clock" size={18} color={colors.warning} />
              <ThemedText style={[styles.limitTitle, { color: theme.text }]}>
                {posViewMode === 'beginner' ? 'Time Between Refunds' : 'Velocity Protection'}
              </ThemedText>
            </View>
            <ThemedText style={[styles.limitValue, { color: colors.warning }]}>
              {posViewMode === 'beginner' ? '~10 minutes' : '10 block minimum'}
            </ThemedText>
          </View>
        </Card>

        {/* Cooldown Status */}
        {isOnCooldown ? (
          <Card elevation="level1" style={[styles.statusMessageCard, { backgroundColor: colors.warningContainer }]}>
            <View style={styles.statusMessageContent}>
              <Feather name="alert-circle" size={20} color={colors.warning} />
              <View style={styles.statusMessageText}>
                <ThemedText style={[styles.statusMessageTitle, { color: colors.warning }]}>
                  Cooldown Active
                </ThemedText>
                <ThemedText style={[styles.statusMessageSubtitle, { color: colors.warning }]}>
                  {posViewMode === 'beginner' 
                    ? `Available in ~${velocityCooldown.estimatedMinutes} minutes`
                    : `${velocityCooldown.blocksRemaining} blocks remaining`}
                </ThemedText>
              </View>
            </View>
          </Card>
        ) : (
          <Card elevation="level1" style={[styles.statusMessageCard, { backgroundColor: colors.successContainer }]}>
            <View style={styles.statusMessageContent}>
              <Feather name="check-circle" size={20} color={colors.success} />
              <View style={styles.statusMessageText}>
                <ThemedText style={[styles.statusMessageTitle, { color: colors.success }]}>
                  Ready to Process
                </ThemedText>
                <ThemedText style={[styles.statusMessageSubtitle, { color: colors.success }]}>
                  You can process refunds now
                </ThemedText>
              </View>
            </View>
          </Card>
        )}

        {/* Recent Refunds */}
        <View style={styles.sectionContainer}>
          <ThemedText style={[styles.sectionTitle, { color: theme.text }]}>
            Your Recent Refunds
          </ThemedText>
          <Card elevation="level1" style={styles.refundsCard}>
            {recentRefunds.map((refund, index) => (
              <View key={refund.id}>
                {index > 0 && <View style={[styles.refundDivider, { backgroundColor: theme.border }]} />}
                <View style={styles.refundItem}>
                  <View style={styles.refundInfo}>
                    <ThemedText style={[styles.refundCustomer, { color: theme.text }]}>
                      {refund.customer}
                    </ThemedText>
                    <ThemedText style={[styles.refundTime, { color: theme.textSecondary }]}>
                      {refund.time}
                    </ThemedText>
                  </View>
                  <ThemedText style={[styles.refundAmount, { color: colors.success }]}>
                    ${refund.amount.toFixed(2)}
                  </ThemedText>
                </View>
              </View>
            ))}
          </Card>
        </View>

        {/* Info Card */}
        <Card elevation="level1" style={[styles.infoCard, { backgroundColor: colors.primaryContainer }]}>
          <View style={styles.infoContent}>
            <Feather name="info" size={18} color={colors.primary} />
            <ThemedText style={[styles.infoText, { color: colors.primary }]}>
              Need to process a refund beyond your limit? Ask a manager to override.
            </ThemedText>
          </View>
        </Card>
      </View>
    </ScreenScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.lg,
    gap: Spacing.lg,
  },
  statusCard: {
    paddingVertical: Spacing.md,
    paddingHorizontal: Spacing.lg,
  },
  statusHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
  },
  badgeIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },
  statusInfo: {
    flex: 1,
  },
  statusTitle: {
    fontSize: 16,
    fontWeight: '600',
  },
  statusSubtitle: {
    fontSize: 13,
  },
  vaultCard: {
    paddingVertical: Spacing.md,
    paddingHorizontal: Spacing.lg,
  },
  vaultRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  vaultItem: {
    flex: 1,
    alignItems: 'center',
    gap: Spacing.xs,
  },
  vaultLabel: {
    fontSize: 12,
  },
  vaultValue: {
    fontSize: 18,
    fontWeight: '700',
  },
  vaultDivider: {
    width: 1,
    height: 40,
  },
  limitsCard: {
    paddingVertical: Spacing.lg,
    paddingHorizontal: Spacing.lg,
    gap: Spacing.md,
  },
  limitItem: {
    gap: Spacing.sm,
  },
  limitHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  limitTitle: {
    fontSize: 14,
    fontWeight: '500',
  },
  limitValue: {
    fontSize: 16,
    fontWeight: '600',
    marginLeft: 26,
  },
  limitDivider: {
    height: 1,
  },
  statusMessageCard: {
    paddingVertical: Spacing.lg,
    paddingHorizontal: Spacing.lg,
  },
  statusMessageContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
  },
  statusMessageText: {
    flex: 1,
    gap: Spacing.xs,
  },
  statusMessageTitle: {
    fontSize: 14,
    fontWeight: '600',
  },
  statusMessageSubtitle: {
    fontSize: 12,
  },
  sectionContainer: {
    gap: Spacing.md,
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: '600',
    paddingHorizontal: Spacing.sm,
  },
  refundsCard: {
    paddingVertical: Spacing.lg,
    paddingHorizontal: Spacing.lg,
    gap: Spacing.md,
  },
  refundItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  refundInfo: {
    flex: 1,
    gap: Spacing.xs,
  },
  refundCustomer: {
    fontSize: 14,
    fontWeight: '500',
  },
  refundTime: {
    fontSize: 12,
  },
  refundAmount: {
    fontSize: 14,
    fontWeight: '600',
  },
  refundDivider: {
    height: 1,
    marginVertical: Spacing.md,
  },
  infoCard: {
    paddingVertical: Spacing.lg,
    paddingHorizontal: Spacing.lg,
  },
  infoContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
  },
  infoText: {
    fontSize: 13,
    flex: 1,
  },
});
