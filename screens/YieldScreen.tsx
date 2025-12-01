import React, { useState, useEffect } from 'react';
import {
  View,
  StyleSheet,
  Pressable,
  Modal,
  TextInput,
  Platform,
  Text,
} from 'react-native';
import { BlurView } from 'expo-blur';
import { Feather } from '@expo/vector-icons';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withSequence,
  withTiming,
  FadeIn,
  FadeInDown,
} from 'react-native-reanimated';
import * as Haptics from 'expo-haptics';

import { ScreenScrollView } from '@/components/ScreenScrollView';
import { ThemedText } from '@/components/ThemedText';
import { useTheme } from '@/hooks/useTheme';
import { useYield, YieldPool, RiskLevel } from '@/contexts/YieldContext';
import { useApp } from '@/contexts/AppContext';
import { useConfirmationDialog } from '@/components/ConfirmationDialog';
import {
  Colors,
  BlueprintColors,
  Spacing,
  BorderRadius,
  Typography,
  GlassEffect,
  Animation,
} from '@/constants/theme';

const RISK_WARNINGS = {
  low: 'Lower risk with stable returns. Your funds are used in conservative lending strategies.',
  medium: 'Moderate risk with higher potential returns. Includes exposure to market fluctuations.',
  high: 'Higher risk with significant yield potential. Your funds may be subject to volatility and potential loss.',
};

const RISK_COLORS = {
  low: BlueprintColors.success,
  medium: BlueprintColors.warning,
  high: BlueprintColors.error,
};

export default function YieldScreen() {
  const { isDark } = useTheme();
  const colors = isDark ? Colors.dark : Colors.light;
  const glassStyle = isDark ? GlassEffect.dark : GlassEffect.light;
  const {
    pools,
    stakedPositions,
    totalStaked,
    totalEarnings,
    hasAcknowledgedRisks,
    acknowledgeRisks,
    stake,
    unstake,
    claimYield,
    getPoolById,
    refreshYieldEarnings,
  } = useYield();
  const { walletBalance, addFunds, sendFunds } = useApp();
  const { DialogComponent, showSuccess, showError, showConfirm } = useConfirmationDialog();

  const [showRiskModal, setShowRiskModal] = useState(false);
  const [showStakeModal, setShowStakeModal] = useState(false);
  const [selectedPool, setSelectedPool] = useState<YieldPool | null>(null);
  const [stakeAmount, setStakeAmount] = useState('');

  const primaryTextColor = isDark ? BlueprintColors.paper : BlueprintColors.ink;
  const secondaryTextColor = isDark ? BlueprintColors.frost : BlueprintColors.graphite;
  const cardBorder = isDark ? 'rgba(126, 200, 227, 0.25)' : 'rgba(74, 144, 217, 0.2)';

  useEffect(() => {
    refreshYieldEarnings();
  }, []);

  useEffect(() => {
    if (!hasAcknowledgedRisks && pools.length > 0) {
      const timer = setTimeout(() => setShowRiskModal(true), 500);
      return () => clearTimeout(timer);
    }
  }, [hasAcknowledgedRisks]);

  const handlePoolPress = (pool: YieldPool) => {
    if (!hasAcknowledgedRisks) {
      setShowRiskModal(true);
      return;
    }
    setSelectedPool(pool);
    setStakeAmount('');
    setShowStakeModal(true);
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
  };

  const handleStake = async () => {
    if (!selectedPool) return;
    
    const amount = parseFloat(stakeAmount);
    if (isNaN(amount) || amount <= 0) {
      showError('Invalid Amount', 'Please enter a valid amount to stake.');
      return;
    }

    if (amount < selectedPool.minDeposit) {
      showError('Minimum Not Met', `Minimum deposit is $${selectedPool.minDeposit.toFixed(2)}`);
      return;
    }

    if (amount > walletBalance) {
      showError('Insufficient Balance', 'You do not have enough funds in your wallet.');
      return;
    }

    const success = sendFunds(amount, `Yield: ${selectedPool.name}`);
    if (success) {
      await stake(selectedPool.id, amount);
      setShowStakeModal(false);
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      showSuccess(
        'Staked Successfully',
        `$${amount.toFixed(2)} has been staked in ${selectedPool.name}. ${selectedPool.lockPeriodDays > 0 ? `Lock period: ${selectedPool.lockPeriodDays} days.` : 'No lock period.'}`
      );
    } else {
      showError('Stake Failed', 'Unable to process your stake. Please try again.');
    }
  };

  const handleUnstake = (positionId: string, poolName: string) => {
    showConfirm(
      'Unstake Position',
      `Are you sure you want to unstake from ${poolName}? Your principal and earnings will be returned to your wallet.`,
      async () => {
        const result = await unstake(positionId);
        if (result.success) {
          addFunds(result.amount + result.earnings);
          Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
          showSuccess(
            'Unstaked Successfully',
            `$${result.amount.toFixed(2)} principal + $${result.earnings.toFixed(2)} earnings returned to wallet.`
          );
        } else {
          showError('Unstake Failed', 'Position is still locked or an error occurred.');
        }
      },
      undefined,
      'Unstake',
      'Cancel'
    );
  };

  const handleClaimYield = async (positionId: string) => {
    const claimed = await claimYield(positionId);
    if (claimed > 0) {
      addFunds(claimed);
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      showSuccess('Yield Claimed', `$${claimed.toFixed(2)} has been added to your wallet.`);
    } else {
      showError('No Yield', 'No yield available to claim at this time.');
    }
  };

  const getRiskBadge = (riskLevel: RiskLevel) => {
    const color = RISK_COLORS[riskLevel];
    return (
      <View style={[styles.riskBadge, { backgroundColor: `${color}20`, borderColor: color }]}>
        <Text style={[styles.riskBadgeText, { color }]}>
          {riskLevel.toUpperCase()} RISK
        </Text>
      </View>
    );
  };

  const formatTVL = (value: number) => {
    if (value >= 1000000) return `$${(value / 1000000).toFixed(1)}M`;
    if (value >= 1000) return `$${(value / 1000).toFixed(0)}K`;
    return `$${value.toFixed(0)}`;
  };

  const getTimeRemaining = (unlockDate: Date) => {
    const now = new Date();
    const diff = unlockDate.getTime() - now.getTime();
    if (diff <= 0) return 'Unlocked';
    
    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
    
    if (days > 0) return `${days}d ${hours}h`;
    return `${hours}h remaining`;
  };

  return (
    <ScreenScrollView>
      <View style={styles.container}>
        <View style={styles.header}>
          <ThemedText style={[styles.title, { color: colors.primary }]}>
            Yield
          </ThemedText>
          <ThemedText style={[styles.subtitle, { color: secondaryTextColor }]}>
            Earn returns on your digital dollars
          </ThemedText>
        </View>

        <Animated.View 
          entering={FadeInDown.delay(100).springify()}
          style={[
            styles.summaryCard,
            {
              backgroundColor: glassStyle.backgroundColor,
              borderColor: cardBorder,
            },
          ]}
        >
          {Platform.OS === 'ios' ? (
            <BlurView intensity={20} tint={isDark ? 'dark' : 'light'} style={StyleSheet.absoluteFill} />
          ) : null}
          <View style={styles.summaryContent}>
            <View style={styles.summaryItem}>
              <ThemedText style={[styles.summaryLabel, { color: secondaryTextColor }]}>
                TOTAL STAKED
              </ThemedText>
              <ThemedText style={[styles.summaryValue, { color: primaryTextColor }]}>
                ${totalStaked.toFixed(2)}
              </ThemedText>
            </View>
            <View style={[styles.summaryDivider, { backgroundColor: cardBorder }]} />
            <View style={styles.summaryItem}>
              <ThemedText style={[styles.summaryLabel, { color: secondaryTextColor }]}>
                TOTAL EARNINGS
              </ThemedText>
              <ThemedText style={[styles.summaryValue, { color: colors.success }]}>
                +${totalEarnings.toFixed(2)}
              </ThemedText>
            </View>
          </View>
        </Animated.View>

        {stakedPositions.length > 0 ? (
          <View style={styles.section}>
            <ThemedText style={[styles.sectionTitle, { color: primaryTextColor }]}>
              Your Positions
            </ThemedText>
            {stakedPositions.map((position, index) => {
              const pool = getPoolById(position.poolId);
              if (!pool) return null;
              const isUnlocked = new Date() >= position.unlockDate;
              
              return (
                <Animated.View
                  key={position.id}
                  entering={FadeInDown.delay(150 + index * 50).springify()}
                  style={[
                    styles.positionCard,
                    {
                      backgroundColor: glassStyle.backgroundColor,
                      borderColor: cardBorder,
                    },
                  ]}
                >
                  <View style={styles.positionHeader}>
                    <View style={styles.positionInfo}>
                      <View style={[styles.poolIcon, { backgroundColor: `${colors.primary}15` }]}>
                        <Feather name={pool.icon as any} size={20} color={colors.primary} />
                      </View>
                      <View>
                        <ThemedText style={[styles.positionName, { color: primaryTextColor }]}>
                          {pool.name}
                        </ThemedText>
                        <ThemedText style={[styles.positionApy, { color: colors.success }]}>
                          {pool.apy}% APY
                        </ThemedText>
                      </View>
                    </View>
                    {getRiskBadge(pool.riskLevel)}
                  </View>

                  <View style={styles.positionDetails}>
                    <View style={styles.positionRow}>
                      <ThemedText style={[styles.positionLabel, { color: secondaryTextColor }]}>
                        Staked
                      </ThemedText>
                      <ThemedText style={[styles.positionAmount, { color: primaryTextColor }]}>
                        ${position.amount.toFixed(2)}
                      </ThemedText>
                    </View>
                    <View style={styles.positionRow}>
                      <ThemedText style={[styles.positionLabel, { color: secondaryTextColor }]}>
                        Earned
                      </ThemedText>
                      <ThemedText style={[styles.positionAmount, { color: colors.success }]}>
                        +${position.earnedYield.toFixed(4)}
                      </ThemedText>
                    </View>
                    <View style={styles.positionRow}>
                      <ThemedText style={[styles.positionLabel, { color: secondaryTextColor }]}>
                        Status
                      </ThemedText>
                      <ThemedText style={[
                        styles.positionStatus,
                        { color: isUnlocked ? colors.success : colors.warning }
                      ]}>
                        {getTimeRemaining(position.unlockDate)}
                      </ThemedText>
                    </View>
                  </View>

                  <View style={styles.positionActions}>
                    {position.earnedYield >= 0.01 ? (
                      <Pressable
                        onPress={() => handleClaimYield(position.id)}
                        style={({ pressed }) => [
                          styles.actionButton,
                          { backgroundColor: `${colors.success}15`, borderColor: colors.success },
                          pressed && { opacity: 0.8 },
                        ]}
                      >
                        <Feather name="download" size={16} color={colors.success} />
                        <Text style={[styles.actionButtonText, { color: colors.success }]}>
                          Claim
                        </Text>
                      </Pressable>
                    ) : null}
                    {isUnlocked ? (
                      <Pressable
                        onPress={() => handleUnstake(position.id, pool.name)}
                        style={({ pressed }) => [
                          styles.actionButton,
                          { backgroundColor: `${colors.primary}15`, borderColor: colors.primary },
                          pressed && { opacity: 0.8 },
                        ]}
                      >
                        <Feather name="log-out" size={16} color={colors.primary} />
                        <Text style={[styles.actionButtonText, { color: colors.primary }]}>
                          Unstake
                        </Text>
                      </Pressable>
                    ) : null}
                  </View>
                </Animated.View>
              );
            })}
          </View>
        ) : null}

        <View style={styles.section}>
          <ThemedText style={[styles.sectionTitle, { color: primaryTextColor }]}>
            Available Pools
          </ThemedText>
          {pools.map((pool, index) => (
            <Animated.View
              key={pool.id}
              entering={FadeInDown.delay(200 + index * 100).springify()}
            >
              <Pressable
                onPress={() => handlePoolPress(pool)}
                style={({ pressed }) => [
                  styles.poolCard,
                  {
                    backgroundColor: glassStyle.backgroundColor,
                    borderColor: cardBorder,
                    opacity: pressed ? 0.9 : 1,
                  },
                ]}
              >
                <View style={styles.poolHeader}>
                  <View style={styles.poolInfo}>
                    <View style={[styles.poolIcon, { backgroundColor: `${colors.primary}15` }]}>
                      <Feather name={pool.icon as any} size={24} color={colors.primary} />
                    </View>
                    <View>
                      <ThemedText style={[styles.poolName, { color: primaryTextColor }]}>
                        {pool.name}
                      </ThemedText>
                      <ThemedText style={[styles.poolDescription, { color: secondaryTextColor }]} numberOfLines={1}>
                        {pool.description}
                      </ThemedText>
                    </View>
                  </View>
                </View>

                <View style={styles.poolStats}>
                  <View style={styles.poolStat}>
                    <ThemedText style={[styles.statLabel, { color: secondaryTextColor }]}>APY</ThemedText>
                    <ThemedText style={[styles.statValue, { color: colors.success }]}>
                      {pool.apy}%
                    </ThemedText>
                  </View>
                  <View style={styles.poolStat}>
                    <ThemedText style={[styles.statLabel, { color: secondaryTextColor }]}>TVL</ThemedText>
                    <ThemedText style={[styles.statValue, { color: primaryTextColor }]}>
                      {formatTVL(pool.totalValueLocked)}
                    </ThemedText>
                  </View>
                  <View style={styles.poolStat}>
                    <ThemedText style={[styles.statLabel, { color: secondaryTextColor }]}>Lock</ThemedText>
                    <ThemedText style={[styles.statValue, { color: primaryTextColor }]}>
                      {pool.lockPeriodDays > 0 ? `${pool.lockPeriodDays}d` : 'None'}
                    </ThemedText>
                  </View>
                  <View style={styles.poolStat}>
                    {getRiskBadge(pool.riskLevel)}
                  </View>
                </View>

                <View style={[styles.poolFooter, { borderTopColor: cardBorder }]}>
                  <ThemedText style={[styles.minDeposit, { color: secondaryTextColor }]}>
                    Min: ${pool.minDeposit}
                  </ThemedText>
                  <View style={styles.stakePrompt}>
                    <ThemedText style={[styles.stakeText, { color: colors.primary }]}>
                      Stake Now
                    </ThemedText>
                    <Feather name="chevron-right" size={18} color={colors.primary} />
                  </View>
                </View>
              </Pressable>
            </Animated.View>
          ))}
        </View>

        <View style={[styles.disclaimer, { borderColor: cardBorder }]}>
          <Feather name="alert-triangle" size={16} color={colors.warning} />
          <ThemedText style={[styles.disclaimerText, { color: secondaryTextColor }]}>
            Yield involves risk. Past performance does not guarantee future results. 
            You may lose some or all of your staked funds.
          </ThemedText>
        </View>
      </View>

      <Modal
        visible={showRiskModal}
        transparent
        animationType="fade"
        onRequestClose={() => setShowRiskModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={[
            styles.riskModalContent,
            {
              backgroundColor: isDark ? BlueprintColors.midnight : BlueprintColors.paper,
              borderColor: cardBorder,
            },
          ]}>
            <View style={[styles.riskIconCircle, { backgroundColor: `${colors.warning}20` }]}>
              <Feather name="alert-triangle" size={32} color={colors.warning} />
            </View>

            <ThemedText style={[styles.riskModalTitle, { color: primaryTextColor }]}>
              Important Risk Information
            </ThemedText>

            <ThemedText style={[styles.riskModalText, { color: secondaryTextColor }]}>
              Before you start earning yield, please understand the risks involved:
            </ThemedText>

            <View style={styles.riskList}>
              <View style={styles.riskItem}>
                <View style={[styles.riskDot, { backgroundColor: colors.error }]} />
                <ThemedText style={[styles.riskItemText, { color: primaryTextColor }]}>
                  You may lose some or all of your staked funds
                </ThemedText>
              </View>
              <View style={styles.riskItem}>
                <View style={[styles.riskDot, { backgroundColor: colors.warning }]} />
                <ThemedText style={[styles.riskItemText, { color: primaryTextColor }]}>
                  Smart contract vulnerabilities could affect funds
                </ThemedText>
              </View>
              <View style={styles.riskItem}>
                <View style={[styles.riskDot, { backgroundColor: colors.warning }]} />
                <ThemedText style={[styles.riskItemText, { color: primaryTextColor }]}>
                  APY rates are variable and not guaranteed
                </ThemedText>
              </View>
              <View style={styles.riskItem}>
                <View style={[styles.riskDot, { backgroundColor: colors.primary }]} />
                <ThemedText style={[styles.riskItemText, { color: primaryTextColor }]}>
                  Lock periods may prevent immediate withdrawal
                </ThemedText>
              </View>
            </View>

            <ThemedText style={[styles.riskModalFooter, { color: secondaryTextColor }]}>
              Only stake funds you can afford to lose. This is not financial advice.
            </ThemedText>

            <Pressable
              onPress={async () => {
                await acknowledgeRisks();
                setShowRiskModal(false);
                Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
              }}
              style={({ pressed }) => [
                styles.acknowledgeButton,
                { backgroundColor: colors.primary, opacity: pressed ? 0.9 : 1 },
              ]}
            >
              <Feather name="check" size={20} color="#FFFFFF" />
              <Text style={styles.acknowledgeButtonText}>
                I Understand the Risks
              </Text>
            </Pressable>

            <Pressable
              onPress={() => setShowRiskModal(false)}
              style={({ pressed }) => [
                styles.cancelRiskButton,
                pressed && { opacity: 0.8 },
              ]}
            >
              <ThemedText style={[styles.cancelRiskText, { color: secondaryTextColor }]}>
                Cancel
              </ThemedText>
            </Pressable>
          </View>
        </View>
      </Modal>

      <Modal
        visible={showStakeModal}
        transparent
        animationType="fade"
        onRequestClose={() => setShowStakeModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={[
            styles.stakeModalContent,
            {
              backgroundColor: isDark ? BlueprintColors.midnight : BlueprintColors.paper,
              borderColor: cardBorder,
            },
          ]}>
            {selectedPool ? (
              <>
                <View style={styles.stakeModalHeader}>
                  <View style={[styles.poolIcon, { backgroundColor: `${colors.primary}15` }]}>
                    <Feather name={selectedPool.icon as any} size={24} color={colors.primary} />
                  </View>
                  <View>
                    <ThemedText style={[styles.stakeModalTitle, { color: primaryTextColor }]}>
                      Stake in {selectedPool.name}
                    </ThemedText>
                    <View style={styles.stakeModalMeta}>
                      <ThemedText style={[styles.stakeModalApy, { color: colors.success }]}>
                        {selectedPool.apy}% APY
                      </ThemedText>
                      {getRiskBadge(selectedPool.riskLevel)}
                    </View>
                  </View>
                </View>

                <View style={[styles.warningBanner, { backgroundColor: `${RISK_COLORS[selectedPool.riskLevel]}15`, borderColor: RISK_COLORS[selectedPool.riskLevel] }]}>
                  <Feather name="info" size={16} color={RISK_COLORS[selectedPool.riskLevel]} />
                  <ThemedText style={[styles.warningText, { color: RISK_COLORS[selectedPool.riskLevel] }]}>
                    {RISK_WARNINGS[selectedPool.riskLevel]}
                  </ThemedText>
                </View>

                <View style={styles.inputContainer}>
                  <ThemedText style={[styles.inputLabel, { color: secondaryTextColor }]}>
                    Amount to Stake
                  </ThemedText>
                  <View style={[styles.inputWrapper, { borderColor: cardBorder, backgroundColor: glassStyle.backgroundColor }]}>
                    <ThemedText style={[styles.inputPrefix, { color: primaryTextColor }]}>$</ThemedText>
                    <TextInput
                      style={[styles.input, { color: primaryTextColor }]}
                      value={stakeAmount}
                      onChangeText={setStakeAmount}
                      keyboardType="decimal-pad"
                      placeholder="0.00"
                      placeholderTextColor={secondaryTextColor}
                    />
                    <Pressable
                      onPress={() => setStakeAmount(walletBalance.toFixed(2))}
                      style={[styles.maxButton, { backgroundColor: `${colors.primary}15` }]}
                    >
                      <Text style={[styles.maxButtonText, { color: colors.primary }]}>MAX</Text>
                    </Pressable>
                  </View>
                  <ThemedText style={[styles.balanceHint, { color: secondaryTextColor }]}>
                    Available: ${walletBalance.toFixed(2)} | Min: ${selectedPool.minDeposit}
                  </ThemedText>
                </View>

                {selectedPool.lockPeriodDays > 0 ? (
                  <View style={[styles.lockInfo, { backgroundColor: `${colors.primary}10`, borderColor: cardBorder }]}>
                    <Feather name="lock" size={16} color={colors.primary} />
                    <ThemedText style={[styles.lockText, { color: primaryTextColor }]}>
                      {selectedPool.lockPeriodDays} day lock period
                    </ThemedText>
                  </View>
                ) : null}

                <View style={styles.stakeActions}>
                  <Pressable
                    onPress={() => setShowStakeModal(false)}
                    style={({ pressed }) => [
                      styles.cancelStakeButton,
                      { borderColor: cardBorder },
                      pressed && { opacity: 0.8 },
                    ]}
                  >
                    <Text style={[styles.cancelStakeText, { color: primaryTextColor }]}>Cancel</Text>
                  </Pressable>
                  <Pressable
                    onPress={handleStake}
                    style={({ pressed }) => [
                      styles.confirmStakeButton,
                      { backgroundColor: colors.primary, opacity: pressed ? 0.9 : 1 },
                    ]}
                  >
                    <Feather name="arrow-right" size={18} color="#FFFFFF" />
                    <Text style={styles.confirmStakeText}>Stake</Text>
                  </Pressable>
                </View>
              </>
            ) : null}
          </View>
        </View>
      </Modal>

      <DialogComponent />
    </ScreenScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: Spacing.lg,
    gap: Spacing.lg,
    paddingBottom: Spacing['3xl'],
  },
  header: {
    gap: Spacing.xs,
  },
  title: {
    fontSize: 28,
    fontWeight: '300',
    letterSpacing: -0.5,
  },
  subtitle: {
    fontSize: 15,
  },
  summaryCard: {
    borderRadius: BorderRadius.lg,
    borderWidth: 1,
    overflow: 'hidden',
  },
  summaryContent: {
    flexDirection: 'row',
    padding: Spacing.lg,
  },
  summaryItem: {
    flex: 1,
    alignItems: 'center',
    gap: Spacing.xs,
  },
  summaryDivider: {
    width: 1,
    marginHorizontal: Spacing.md,
  },
  summaryLabel: {
    fontSize: 11,
    fontWeight: '600',
    letterSpacing: 0.8,
  },
  summaryValue: {
    fontSize: 24,
    fontWeight: '300',
    letterSpacing: -0.5,
  },
  section: {
    gap: Spacing.md,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '500',
    letterSpacing: -0.3,
  },
  poolCard: {
    borderRadius: BorderRadius.lg,
    borderWidth: 1,
    overflow: 'hidden',
  },
  poolHeader: {
    padding: Spacing.lg,
  },
  poolInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
  },
  poolIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
  },
  poolName: {
    fontSize: 17,
    fontWeight: '600',
  },
  poolDescription: {
    fontSize: 13,
    marginTop: 2,
    maxWidth: 220,
  },
  poolStats: {
    flexDirection: 'row',
    paddingHorizontal: Spacing.lg,
    paddingBottom: Spacing.md,
    gap: Spacing.md,
  },
  poolStat: {
    flex: 1,
    alignItems: 'center',
  },
  statLabel: {
    fontSize: 11,
    fontWeight: '500',
    letterSpacing: 0.5,
    marginBottom: 4,
  },
  statValue: {
    fontSize: 16,
    fontWeight: '600',
  },
  poolFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.md,
    borderTopWidth: 1,
  },
  minDeposit: {
    fontSize: 13,
  },
  stakePrompt: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  stakeText: {
    fontSize: 14,
    fontWeight: '600',
  },
  riskBadge: {
    paddingHorizontal: Spacing.sm,
    paddingVertical: 4,
    borderRadius: BorderRadius.xs,
    borderWidth: 1,
  },
  riskBadgeText: {
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 0.5,
  },
  positionCard: {
    borderRadius: BorderRadius.lg,
    borderWidth: 1,
    padding: Spacing.lg,
    gap: Spacing.md,
  },
  positionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  positionInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
  },
  positionName: {
    fontSize: 16,
    fontWeight: '600',
  },
  positionApy: {
    fontSize: 13,
    fontWeight: '500',
  },
  positionDetails: {
    gap: Spacing.xs,
  },
  positionRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  positionLabel: {
    fontSize: 14,
  },
  positionAmount: {
    fontSize: 14,
    fontWeight: '500',
  },
  positionStatus: {
    fontSize: 14,
    fontWeight: '500',
  },
  positionActions: {
    flexDirection: 'row',
    gap: Spacing.sm,
    marginTop: Spacing.xs,
  },
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    borderRadius: BorderRadius.sm,
    borderWidth: 1,
  },
  actionButtonText: {
    fontSize: 14,
    fontWeight: '600',
  },
  disclaimer: {
    flexDirection: 'row',
    gap: Spacing.sm,
    padding: Spacing.md,
    borderRadius: BorderRadius.md,
    borderWidth: 1,
  },
  disclaimerText: {
    flex: 1,
    fontSize: 12,
    lineHeight: 18,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: Spacing.lg,
  },
  riskModalContent: {
    width: '100%',
    maxWidth: 360,
    borderRadius: BorderRadius.xl,
    borderWidth: 1,
    padding: Spacing.xl,
    alignItems: 'center',
  },
  riskIconCircle: {
    width: 64,
    height: 64,
    borderRadius: 32,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: Spacing.lg,
  },
  riskModalTitle: {
    fontSize: 20,
    fontWeight: '600',
    textAlign: 'center',
    marginBottom: Spacing.sm,
  },
  riskModalText: {
    fontSize: 14,
    textAlign: 'center',
    marginBottom: Spacing.lg,
  },
  riskList: {
    alignSelf: 'stretch',
    gap: Spacing.md,
    marginBottom: Spacing.lg,
  },
  riskItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: Spacing.sm,
  },
  riskDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginTop: 6,
  },
  riskItemText: {
    flex: 1,
    fontSize: 14,
    lineHeight: 20,
  },
  riskModalFooter: {
    fontSize: 12,
    textAlign: 'center',
    fontStyle: 'italic',
    marginBottom: Spacing.lg,
  },
  acknowledgeButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.sm,
    width: '100%',
    paddingVertical: Spacing.md,
    borderRadius: BorderRadius.md,
    marginBottom: Spacing.sm,
  },
  acknowledgeButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
  cancelRiskButton: {
    paddingVertical: Spacing.sm,
  },
  cancelRiskText: {
    fontSize: 14,
  },
  stakeModalContent: {
    width: '100%',
    maxWidth: 360,
    borderRadius: BorderRadius.xl,
    borderWidth: 1,
    padding: Spacing.xl,
  },
  stakeModalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    marginBottom: Spacing.lg,
  },
  stakeModalTitle: {
    fontSize: 18,
    fontWeight: '600',
  },
  stakeModalMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    marginTop: 4,
  },
  stakeModalApy: {
    fontSize: 14,
    fontWeight: '600',
  },
  warningBanner: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: Spacing.sm,
    padding: Spacing.md,
    borderRadius: BorderRadius.md,
    borderWidth: 1,
    marginBottom: Spacing.lg,
  },
  warningText: {
    flex: 1,
    fontSize: 13,
    lineHeight: 18,
  },
  inputContainer: {
    gap: Spacing.sm,
    marginBottom: Spacing.lg,
  },
  inputLabel: {
    fontSize: 13,
    fontWeight: '500',
  },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderRadius: BorderRadius.md,
    paddingHorizontal: Spacing.md,
    height: 52,
  },
  inputPrefix: {
    fontSize: 24,
    fontWeight: '300',
    marginRight: 4,
  },
  input: {
    flex: 1,
    fontSize: 24,
    fontWeight: '300',
  },
  maxButton: {
    paddingHorizontal: Spacing.sm,
    paddingVertical: 6,
    borderRadius: BorderRadius.xs,
  },
  maxButtonText: {
    fontSize: 12,
    fontWeight: '700',
  },
  balanceHint: {
    fontSize: 12,
  },
  lockInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    padding: Spacing.md,
    borderRadius: BorderRadius.md,
    borderWidth: 1,
    marginBottom: Spacing.lg,
  },
  lockText: {
    fontSize: 14,
  },
  stakeActions: {
    flexDirection: 'row',
    gap: Spacing.md,
  },
  cancelStakeButton: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: Spacing.md,
    borderRadius: BorderRadius.md,
    borderWidth: 1,
  },
  cancelStakeText: {
    fontSize: 16,
    fontWeight: '600',
  },
  confirmStakeButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.sm,
    paddingVertical: Spacing.md,
    borderRadius: BorderRadius.md,
  },
  confirmStakeText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
});
