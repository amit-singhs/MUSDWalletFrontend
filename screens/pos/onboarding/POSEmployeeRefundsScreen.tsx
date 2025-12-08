import React from 'react';
import { View, StyleSheet, Text } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { useTheme } from '@/hooks/useTheme';
import { Spacing, BorderRadius, BlueprintColors } from '@/constants/theme';

interface POSEmployeeRefundsScreenProps {
  mode: 'stablecoin' | 'bch';
}

export default function POSEmployeeRefundsScreen({ mode }: POSEmployeeRefundsScreenProps) {
  const { isDark } = useTheme();

  const primaryTextColor = isDark ? BlueprintColors.paper : BlueprintColors.ink;
  const secondaryTextColor = isDark ? BlueprintColors.frost : BlueprintColors.graphite;
  const cardBackground = isDark ? 'rgba(26, 92, 149, 0.4)' : 'rgba(248, 251, 253, 0.85)';
  const cardBorder = isDark ? 'rgba(126, 200, 227, 0.25)' : 'rgba(74, 144, 217, 0.2)';

  const stablecoinContent = {
    title: 'Processing Refunds',
    subtitle: 'Handle returns quickly and securely',
    steps: [
      {
        number: '1',
        title: 'Scan the Receipt',
        description: 'Customer shows their digital receipt QR code from their wallet app.',
        icon: 'maximize',
      },
      {
        number: '2',
        title: 'Verify & Enter Amount',
        description: 'Confirm the purchase details and enter the refund amount (partial or full).',
        icon: 'check-square',
      },
      {
        number: '3',
        title: 'Process the Refund',
        description: 'Within your limit ($50), tap Process. Funds go directly to customer.',
        icon: 'send',
      },
    ],
    limits: [
      { label: 'Your Refund Limit', value: '$50 per transaction', color: BlueprintColors.warning },
      { label: 'Time Between Refunds', value: '~10 minutes', color: BlueprintColors.warning },
      { label: 'Over Limit?', value: 'Request manager approval', color: BlueprintColors.azure },
    ],
  };

  const bchContent = {
    title: 'UTXO Refund Process',
    subtitle: 'Understanding badge-based refund authorization',
    steps: [
      {
        number: '1',
        title: 'Scan NFT Receipt',
        description: 'Receipt contains commitment data with original transaction details.',
        icon: 'award',
      },
      {
        number: '2',
        title: 'Authorize with Badge',
        description: 'Your Employee Badge NFT provides Auth UTXO for the transaction.',
        icon: 'shield',
      },
      {
        number: '3',
        title: 'Covenant Execution',
        description: 'P2SH contract validates badge type and enforces velocity limits.',
        icon: 'lock',
      },
    ],
    limits: [
      { label: 'Badge Limit', value: '$50 per tx (Employee)', color: BlueprintColors.warning },
      { label: 'Velocity Constraint', value: '10 blocks between refunds', color: BlueprintColors.warning },
      { label: 'Manager Override', value: 'Requires Manager Badge UTXO', color: BlueprintColors.azure },
    ],
  };

  const content = mode === 'stablecoin' ? stablecoinContent : bchContent;

  return (
    <View style={styles.container}>
      <View style={styles.content}>
        <View style={[styles.headerIcon, { backgroundColor: 'rgba(199, 91, 91, 0.15)' }]}>
          <Feather name="rotate-ccw" size={32} color={BlueprintColors.error} />
        </View>
        
        <Text style={[styles.title, { color: primaryTextColor }]}>{content.title}</Text>
        <Text style={[styles.subtitle, { color: secondaryTextColor }]}>
          {content.subtitle}
        </Text>

        <View style={styles.stepsContainer}>
          {content.steps.map((step, index) => (
            <View key={index} style={styles.stepRow}>
              <View style={[styles.stepNumber, { backgroundColor: BlueprintColors.error }]}>
                <Text style={styles.stepNumberText}>{step.number}</Text>
              </View>
              <View style={styles.stepContent}>
                <Text style={[styles.stepTitle, { color: primaryTextColor }]}>
                  {step.title}
                </Text>
                <Text style={[styles.stepDescription, { color: secondaryTextColor }]}>
                  {step.description}
                </Text>
              </View>
            </View>
          ))}
        </View>

        <View 
          style={[
            styles.limitsCard,
            {
              backgroundColor: cardBackground,
              borderColor: cardBorder,
              borderWidth: 1,
            }
          ]}
        >
          <Text style={[styles.limitsTitle, { color: primaryTextColor }]}>
            Your Limits
          </Text>
          <View style={styles.limitsList}>
            {content.limits.map((limit, index) => (
              <View key={index} style={styles.limitRow}>
                <Text style={[styles.limitLabel, { color: secondaryTextColor }]}>
                  {limit.label}
                </Text>
                <Text style={[styles.limitValue, { color: limit.color }]}>
                  {limit.value}
                </Text>
              </View>
            ))}
          </View>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    flex: 1,
    width: '100%',
    paddingHorizontal: Spacing.xl,
    paddingVertical: Spacing['3xl'],
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerIcon: {
    width: 72,
    height: 72,
    borderRadius: 36,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.xl,
  },
  title: {
    fontSize: 24,
    fontWeight: '300',
    letterSpacing: 0, // Fixed: was negative, caused clipping
    textAlign: 'center',
    marginBottom: Spacing.sm,
    lineHeight: 32,
  },
  subtitle: {
    fontSize: 15,
    textAlign: 'center',
    marginBottom: Spacing.xl,
    lineHeight: 22,
    paddingHorizontal: Spacing.lg,
  },
  stepsContainer: {
    width: '100%',
    gap: Spacing.lg,
    marginBottom: Spacing.xl,
  },
  stepRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: Spacing.md,
  },
  stepNumber: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepNumberText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '700',
  },
  stepContent: {
    flex: 1,
    gap: Spacing.xs,
  },
  stepTitle: {
    fontSize: 16,
    fontWeight: '600',
  },
  stepDescription: {
    fontSize: 13,
    lineHeight: 18,
  },
  limitsCard: {
    width: '100%',
    padding: Spacing.lg,
    borderRadius: BorderRadius.lg,
  },
  limitsTitle: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: Spacing.md,
  },
  limitsList: {
    gap: Spacing.sm,
  },
  limitRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  limitLabel: {
    fontSize: 13,
  },
  limitValue: {
    fontSize: 13,
    fontWeight: '600',
  },
});
