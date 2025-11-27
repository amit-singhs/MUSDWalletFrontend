import React from 'react';
import { View, StyleSheet } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { ThemedText } from '@/components/ThemedText';
import { useTheme } from '@/hooks/useTheme';
import { Spacing, BorderRadius, Colors } from '@/constants/theme';
import { Card } from '@/components/Card';

interface POSEmployeeRefundsScreenProps {
  mode: 'stablecoin' | 'bch';
}

export default function POSEmployeeRefundsScreen({ mode }: POSEmployeeRefundsScreenProps) {
  const { theme, isDark } = useTheme();
  const colors = isDark ? Colors.dark : Colors.light;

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
      { label: 'Your Refund Limit', value: '$50 per transaction', color: colors.warning },
      { label: 'Time Between Refunds', value: '~10 minutes', color: colors.warning },
      { label: 'Over Limit?', value: 'Request manager approval', color: colors.primary },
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
      { label: 'Badge Limit', value: '$50 per tx (Employee)', color: colors.warning },
      { label: 'Velocity Constraint', value: '10 blocks between refunds', color: colors.warning },
      { label: 'Manager Override', value: 'Requires Manager Badge UTXO', color: colors.primary },
    ],
  };

  const content = mode === 'stablecoin' ? stablecoinContent : bchContent;

  return (
    <View style={[styles.container, { backgroundColor: theme.background }]}>
      <View style={styles.content}>
        <View style={[styles.headerIcon, { backgroundColor: colors.errorContainer }]}>
          <Feather name="rotate-ccw" size={32} color={colors.error} />
        </View>
        
        <ThemedText style={styles.title}>{content.title}</ThemedText>
        <ThemedText style={[styles.subtitle, { color: theme.textSecondary }]}>
          {content.subtitle}
        </ThemedText>

        <View style={styles.stepsContainer}>
          {content.steps.map((step, index) => (
            <View key={index} style={styles.stepRow}>
              <View style={[styles.stepNumber, { backgroundColor: colors.error }]}>
                <ThemedText style={styles.stepNumberText}>{step.number}</ThemedText>
              </View>
              <View style={styles.stepContent}>
                <ThemedText style={[styles.stepTitle, { color: theme.text }]}>
                  {step.title}
                </ThemedText>
                <ThemedText style={[styles.stepDescription, { color: theme.textSecondary }]}>
                  {step.description}
                </ThemedText>
              </View>
            </View>
          ))}
        </View>

        <Card elevation="level1" style={styles.limitsCard}>
          <ThemedText style={[styles.limitsTitle, { color: theme.text }]}>
            Your Limits
          </ThemedText>
          <View style={styles.limitsList}>
            {content.limits.map((limit, index) => (
              <View key={index} style={styles.limitRow}>
                <ThemedText style={[styles.limitLabel, { color: theme.textSecondary }]}>
                  {limit.label}
                </ThemedText>
                <ThemedText style={[styles.limitValue, { color: limit.color }]}>
                  {limit.value}
                </ThemedText>
              </View>
            ))}
          </View>
        </Card>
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
    fontWeight: '700',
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
