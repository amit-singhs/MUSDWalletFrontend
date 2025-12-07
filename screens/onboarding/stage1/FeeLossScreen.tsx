import React from 'react';
import { View, Text, StyleSheet, Pressable } from 'react-native';
import Animated, { FadeIn, FadeInUp } from 'react-native-reanimated';
import { Feather } from '@expo/vector-icons';
import { Colors, BlueprintColors, Spacing, BorderRadius, Typography } from '@/constants/theme';
import { FeeAwareness } from '@/utils/onboardingData';

interface Props {
  feeAwareness: FeeAwareness;
  monthlyAmount?: number;
  onContinue: () => void;
}

const getFeeInfo = (awareness: FeeAwareness) => {
  switch (awareness) {
    case 'lose_5_10':
      return { percentage: 7, label: '~7% lost on average' };
    case 'lose_10_15':
      return { percentage: 12, label: '~12% lost on average' };
    case 'lose_15_plus':
      return { percentage: 17, label: '~17% lost on average' };
    case 'not_sure':
    default:
      return { percentage: 11, label: 'Most people lose 8-15%' };
  }
};

export default function FeeLossScreen({ feeAwareness, monthlyAmount = 200, onContinue }: Props) {
  const colors = Colors.dark;
  const primaryTextColor = BlueprintColors.paper;
  const secondaryTextColor = BlueprintColors.frost;
  const accentColor = BlueprintColors.cyan;
  const warningColor = colors.error;

  const feeInfo = getFeeInfo(feeAwareness);
  
  const fees = Math.round(monthlyAmount * 0.075);
  const totalPaid = monthlyAmount + fees;
  const received = Math.round(monthlyAmount * (1 - feeInfo.percentage / 100));
  const lostMonthly = totalPaid - received;
  const lostYearly = lostMonthly * 12;

  return (
    <View style={styles.container}>
      <View style={styles.contentContainer}>
        <Animated.View entering={FadeIn.delay(100).duration(600)} style={styles.textContainer}>
          <Text style={[styles.headline, { color: primaryTextColor }]}>
            Here's what's happening to your money
          </Text>

          <View style={[styles.card, { backgroundColor: colors.surfaceVariant, borderColor: colors.border }]}>
            <Text style={[styles.cardLabel, { color: secondaryTextColor }]}>
              Current loss rate
            </Text>
            <Text style={[styles.cardPercentage, { color: warningColor }]}>
              {feeInfo.label}
            </Text>
          </View>

          <View style={styles.exampleContainer}>
            <Text style={[styles.exampleTitle, { color: accentColor }]}>
              If your family sends ${monthlyAmount}/month:
            </Text>
            
            <View style={styles.breakdownContainer}>
              <View style={styles.breakdownRow}>
                <Text style={[styles.breakdownLabel, { color: secondaryTextColor }]}>
                  They pay:
                </Text>
                <Text style={[styles.breakdownValue, { color: primaryTextColor }]}>
                  ${monthlyAmount} + ~${fees} fees = ${totalPaid}
                </Text>
              </View>
              
              <View style={styles.breakdownRow}>
                <Text style={[styles.breakdownLabel, { color: secondaryTextColor }]}>
                  You receive:
                </Text>
                <Text style={[styles.breakdownValue, { color: primaryTextColor }]}>
                  ~${received} worth
                </Text>
              </View>
              
              <View style={[styles.divider, { backgroundColor: colors.border }]} />
              
              <View style={styles.breakdownRow}>
                <Text style={[styles.breakdownLabel, { color: secondaryTextColor }]}>
                  Lost:
                </Text>
                <Text style={[styles.lostValue, { color: warningColor }]}>
                  ${lostMonthly}/month = ${lostYearly}/year
                </Text>
              </View>
            </View>
          </View>
        </Animated.View>
      </View>

      <Animated.View 
        entering={FadeInUp.delay(600).springify()}
        style={styles.buttonContainer}
      >
        <Pressable
          style={[styles.button, { backgroundColor: colors.primary }]}
          onPress={onContinue}
        >
          <Text style={styles.buttonText}>This needs to change</Text>
          <Feather name="arrow-right" size={20} color="#FFFFFF" />
        </Pressable>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: Spacing.xl,
    paddingTop: Spacing.xl,
    paddingBottom: Spacing['2xl'],
    justifyContent: 'space-between',
  },
  contentContainer: {
    flex: 1,
    justifyContent: 'center',
  },
  textContainer: {
    gap: Spacing.xl,
  },
  headline: {
    ...Typography.displayMedium,
    fontSize: 28,
    lineHeight: 38,
    textAlign: 'left',
  },
  card: {
    padding: Spacing.lg,
    borderRadius: BorderRadius.lg,
    borderWidth: 1,
    gap: Spacing.xs,
  },
  cardLabel: {
    ...Typography.bodySmall,
  },
  cardPercentage: {
    ...Typography.titleLarge,
    fontWeight: '600',
  },
  exampleContainer: {
    gap: Spacing.md,
  },
  exampleTitle: {
    ...Typography.titleMedium,
    fontWeight: '500',
  },
  breakdownContainer: {
    gap: Spacing.sm,
  },
  breakdownRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  breakdownLabel: {
    ...Typography.body,
  },
  breakdownValue: {
    ...Typography.body,
    fontWeight: '500',
  },
  divider: {
    height: 1,
    marginVertical: Spacing.xs,
  },
  lostValue: {
    ...Typography.titleMedium,
    fontWeight: '700',
  },
  buttonContainer: {
    paddingTop: Spacing.xl,
  },
  button: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: Spacing.lg,
    borderRadius: BorderRadius.lg,
    gap: Spacing.sm,
  },
  buttonText: {
    ...Typography.button,
    color: '#FFFFFF',
  },
});
