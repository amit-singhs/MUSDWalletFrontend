import React from 'react';
import { View, StyleSheet } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { ThemedText } from '@/components/ThemedText';
import { useTheme } from '@/hooks/useTheme';
import { Spacing, BorderRadius, Colors } from '@/constants/theme';
import { Card } from '@/components/Card';

interface POSEmployeePaymentsScreenProps {
  mode: 'stablecoin' | 'bch';
}

export default function POSEmployeePaymentsScreen({ mode }: POSEmployeePaymentsScreenProps) {
  const { theme, isDark } = useTheme();
  const colors = isDark ? Colors.dark : Colors.light;

  const stablecoinContent = {
    title: 'Accepting Digital Dollars',
    subtitle: 'It\'s similar to card payments, but even simpler',
    steps: [
      {
        number: '1',
        title: 'Enter the Amount',
        description: 'Just like with a card, enter the sale amount on the POS.',
        icon: 'edit-3',
      },
      {
        number: '2',
        title: 'Show the QR Code',
        description: 'A QR code appears on screen. The customer scans it with their wallet app.',
        icon: 'maximize',
      },
      {
        number: '3',
        title: 'Instant Confirmation',
        description: 'Once they approve, you\'ll see a success message immediately.',
        icon: 'check-circle',
      },
    ],
    differences: [
      { icon: 'clock', text: 'No waiting for card authorization' },
      { icon: 'x', text: 'No signatures or PINs needed' },
      { icon: 'wifi-off', text: 'Works even with poor internet' },
    ],
  };

  const bchContent = {
    title: 'Processing BCH Payments',
    subtitle: 'Understanding the blockchain payment flow',
    steps: [
      {
        number: '1',
        title: 'Generate Payment Request',
        description: 'System creates a payment address and encodes it as BIP21 URI in QR.',
        icon: 'code',
      },
      {
        number: '2',
        title: 'Customer Signs Transaction',
        description: 'Customer\'s wallet builds and signs a transaction spending their UTXO.',
        icon: 'edit-2',
      },
      {
        number: '3',
        title: 'Broadcast & Confirmation',
        description: 'Transaction broadcasts to mempool; 0-conf accepted, 1+ confirmations for large amounts.',
        icon: 'radio',
      },
    ],
    differences: [
      { icon: 'box', text: 'Block confirmations vs. bank settlement' },
      { icon: 'lock', text: 'Cryptographic signatures instead of chip/PIN' },
      { icon: 'activity', text: 'Real-time mempool monitoring' },
    ],
  };

  const content = mode === 'stablecoin' ? stablecoinContent : bchContent;

  return (
    <View style={[styles.container, { backgroundColor: theme.background }]}>
      <View style={styles.content}>
        <View style={[styles.headerIcon, { backgroundColor: colors.primaryContainer }]}>
          <Feather name="smartphone" size={32} color={colors.primary} />
        </View>
        
        <ThemedText style={styles.title}>{content.title}</ThemedText>
        <ThemedText style={[styles.subtitle, { color: theme.textSecondary }]}>
          {content.subtitle}
        </ThemedText>

        <View style={styles.stepsContainer}>
          {content.steps.map((step, index) => (
            <View key={index} style={styles.stepRow}>
              <View style={[styles.stepNumber, { backgroundColor: colors.primary }]}>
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

        <Card elevation="level1" style={[styles.differencesCard, { borderLeftColor: colors.success, borderLeftWidth: 4 }]}>
          <ThemedText style={[styles.differencesTitle, { color: theme.text }]}>
            {mode === 'stablecoin' ? 'Unlike Card Payments' : 'Key Differences from Traditional'}
          </ThemedText>
          <View style={styles.differencesList}>
            {content.differences.map((diff, index) => (
              <View key={index} style={styles.differenceRow}>
                <Feather name={diff.icon as any} size={16} color={colors.success} />
                <ThemedText style={[styles.differenceText, { color: theme.textSecondary }]}>
                  {diff.text}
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
    paddingTop: Spacing['3xl'],
    alignItems: 'center',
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
  differencesCard: {
    width: '100%',
    padding: Spacing.lg,
  },
  differencesTitle: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: Spacing.md,
  },
  differencesList: {
    gap: Spacing.sm,
  },
  differenceRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  differenceText: {
    fontSize: 13,
  },
});
