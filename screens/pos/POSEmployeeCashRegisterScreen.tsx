import React from 'react';
import { View, StyleSheet, Text } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { Card } from '@/components/Card';
import { Spacing, BorderRadius, Colors, BlueprintColors } from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';
import { useApp, BADGE_CONFIG } from '@/contexts/AppContext';
import { useRefund } from '@/contexts/RefundContext';
import { Feather } from '@expo/vector-icons';
import { ScreenScrollView } from '@/components/ScreenScrollView';

export default function POSEmployeeCashRegisterScreen() {
  const { isDark } = useTheme();
  const navigation = useNavigation<any>();
  const colors = isDark ? Colors.dark : Colors.light;
  const { badgeType, badgeConfig, vaultState, getVelocityCooldown, posViewMode } = useApp();
  const { remainingAllowance } = useRefund();

  const velocityCooldown = getVelocityCooldown();
  const employeeConfig = BADGE_CONFIG['employee'];
  const isOnCooldown = velocityCooldown.blocksRemaining > 0;

  const primaryTextColor = isDark ? BlueprintColors.paper : BlueprintColors.ink;
  const secondaryTextColor = isDark ? BlueprintColors.frost : BlueprintColors.graphite;
  const cardBackground = isDark ? 'rgba(26, 92, 149, 0.4)' : 'rgba(248, 251, 253, 0.85)';
  const cardBorder = isDark ? 'rgba(126, 200, 227, 0.25)' : 'rgba(74, 144, 217, 0.2)';

  const recentRefunds = [
    { id: '1', amount: 25.50, time: '2m ago', customer: 'Jane D.' },
    { id: '2', amount: 15.00, time: '15m ago', customer: 'John M.' },
    { id: '3', amount: 9.99, time: '1h ago', customer: 'Sarah L.' },
  ];

  return (
    <ScreenScrollView>
      <View style={styles.container}>
        <Card elevation="level1" style={[styles.statusCard, { backgroundColor: cardBackground, borderColor: cardBorder, borderWidth: 1 }]}>
          <View style={styles.statusHeader}>
            <View style={[styles.badgeIcon, { backgroundColor: employeeConfig.color }]}>
              <Feather name={employeeConfig.icon as any} size={24} color="#FFFFFF" />
            </View>
            <View style={styles.statusInfo}>
              <Text style={[styles.statusTitle, { color: primaryTextColor }]}>
                {badgeConfig.label}
              </Text>
              <Text style={[styles.statusSubtitle, { color: secondaryTextColor }]}>
                Refund Authority
              </Text>
            </View>
          </View>
        </Card>

        <Card elevation="level1" style={[styles.vaultCard, { backgroundColor: cardBackground, borderColor: cardBorder, borderWidth: 1 }]}>
          <View style={styles.vaultRow}>
            <View style={styles.vaultItem}>
              <Text style={[styles.vaultLabel, { color: secondaryTextColor }]}>
                {posViewMode === 'beginner' ? 'Available Funds' : 'Vault Balance'}
              </Text>
              <Text style={[styles.vaultValue, { color: colors.success }]}>
                ${vaultState.balance.toLocaleString('en-US', { minimumFractionDigits: 2 })}
              </Text>
            </View>
            <View style={[styles.vaultDivider, { backgroundColor: cardBorder }]} />
            <View style={styles.vaultItem}>
              <Text style={[styles.vaultLabel, { color: secondaryTextColor }]}>
                Your Daily Allowance
              </Text>
              <Text style={[styles.vaultValue, { color: BlueprintColors.azure }]}>
                ${remainingAllowance.toLocaleString('en-US', { minimumFractionDigits: 2 })}
              </Text>
            </View>
          </View>
        </Card>

        <Card elevation="level1" style={[styles.limitsCard, { backgroundColor: cardBackground, borderColor: cardBorder, borderWidth: 1 }]}>
          <View style={styles.limitItem}>
            <View style={styles.limitHeader}>
              <Feather name="shield" size={18} color={employeeConfig.color} />
              <Text style={[styles.limitTitle, { color: primaryTextColor }]}>
                Per-Transaction Limit
              </Text>
            </View>
            <Text style={[styles.limitValue, { color: employeeConfig.color }]}>
              ${employeeConfig.refundLimit}
            </Text>
          </View>

          <View style={[styles.limitDivider, { backgroundColor: cardBorder }]} />

          <View style={styles.limitItem}>
            <View style={styles.limitHeader}>
              <Feather name="clock" size={18} color={colors.warning} />
              <Text style={[styles.limitTitle, { color: primaryTextColor }]}>
                {posViewMode === 'beginner' ? 'Time Between Refunds' : 'Velocity Protection'}
              </Text>
            </View>
            <Text style={[styles.limitValue, { color: colors.warning }]}>
              {posViewMode === 'beginner' ? '~10 minutes' : '10 block minimum'}
            </Text>
          </View>
        </Card>

        {isOnCooldown ? (
          <Card elevation="level1" style={[styles.statusMessageCard, { backgroundColor: colors.warningContainer, borderColor: cardBorder, borderWidth: 1 }]}>
            <View style={styles.statusMessageContent}>
              <Feather name="alert-circle" size={20} color={colors.warning} />
              <View style={styles.statusMessageText}>
                <Text style={[styles.statusMessageTitle, { color: colors.warning }]}>
                  Cooldown Active
                </Text>
                <Text style={[styles.statusMessageSubtitle, { color: colors.warning }]}>
                  {posViewMode === 'beginner' 
                    ? `Available in ~${velocityCooldown.estimatedMinutes} minutes`
                    : `${velocityCooldown.blocksRemaining} blocks remaining`}
                </Text>
              </View>
            </View>
          </Card>
        ) : (
          <Card elevation="level1" style={[styles.statusMessageCard, { backgroundColor: colors.successContainer, borderColor: cardBorder, borderWidth: 1 }]}>
            <View style={styles.statusMessageContent}>
              <Feather name="check-circle" size={20} color={colors.success} />
              <View style={styles.statusMessageText}>
                <Text style={[styles.statusMessageTitle, { color: colors.success }]}>
                  Ready to Process
                </Text>
                <Text style={[styles.statusMessageSubtitle, { color: colors.success }]}>
                  You can process refunds now
                </Text>
              </View>
            </View>
          </Card>
        )}

        <View style={styles.sectionContainer}>
          <Text style={[styles.sectionTitle, { color: primaryTextColor }]}>
            Your Recent Refunds
          </Text>
          <Card elevation="level1" style={[styles.refundsCard, { backgroundColor: cardBackground, borderColor: cardBorder, borderWidth: 1 }]}>
            {recentRefunds.map((refund, index) => (
              <View key={refund.id}>
                {index > 0 && <View style={[styles.refundDivider, { backgroundColor: cardBorder }]} />}
                <View style={styles.refundItem}>
                  <View style={styles.refundInfo}>
                    <Text style={[styles.refundCustomer, { color: primaryTextColor }]}>
                      {refund.customer}
                    </Text>
                    <Text style={[styles.refundTime, { color: secondaryTextColor }]}>
                      {refund.time}
                    </Text>
                  </View>
                  <Text style={[styles.refundAmount, { color: colors.success }]}>
                    ${refund.amount.toFixed(2)}
                  </Text>
                </View>
              </View>
            ))}
          </Card>
        </View>

        <Card elevation="level1" style={[styles.infoCard, { backgroundColor: isDark ? 'rgba(26, 92, 149, 0.3)' : 'rgba(232, 244, 252, 0.9)', borderColor: cardBorder, borderWidth: 1 }]}>
          <View style={styles.infoContent}>
            <Feather name="info" size={18} color={BlueprintColors.azure} />
            <Text style={[styles.infoText, { color: BlueprintColors.azure }]}>
              Need to process a refund beyond your limit? Ask a manager to override.
            </Text>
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
    backgroundColor: 'transparent',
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
