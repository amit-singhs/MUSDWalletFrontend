import React from 'react';
import { View, StyleSheet, Text } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { useTheme } from '@/hooks/useTheme';
import { Spacing, BorderRadius, BlueprintColors } from '@/constants/theme';

interface POSEmployeePaymentsScreenProps {
  mode: 'stablecoin' | 'bch';
}

export default function POSEmployeePaymentsScreen({ mode }: POSEmployeePaymentsScreenProps) {
  const { isDark } = useTheme();

  const primaryTextColor = isDark ? BlueprintColors.paper : BlueprintColors.ink;
  const secondaryTextColor = isDark ? BlueprintColors.frost : BlueprintColors.graphite;
  const cardBackground = isDark ? 'rgba(26, 92, 149, 0.4)' : 'rgba(248, 251, 253, 0.85)';
  const cardBorder = isDark ? 'rgba(126, 200, 227, 0.25)' : 'rgba(74, 144, 217, 0.2)';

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
    <View style={styles.container}>
      <View style={styles.content}>
        <View style={[styles.headerIcon, { backgroundColor: 'rgba(74, 144, 217, 0.15)' }]}>
          <Feather name="smartphone" size={32} color={BlueprintColors.azure} />
        </View>
        
        <Text style={[styles.title, { color: primaryTextColor }]}>{content.title}</Text>
        <Text style={[styles.subtitle, { color: secondaryTextColor }]}>
          {content.subtitle}
        </Text>

        <View style={styles.stepsContainer}>
          {content.steps.map((step, index) => (
            <View key={index} style={styles.stepRow}>
              <View style={[styles.stepNumber, { backgroundColor: BlueprintColors.azure }]}>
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
            styles.differencesCard, 
            { 
              backgroundColor: cardBackground,
              borderColor: cardBorder,
              borderWidth: 1,
              borderLeftColor: BlueprintColors.success, 
              borderLeftWidth: 4 
            }
          ]}
        >
          <Text style={[styles.differencesTitle, { color: primaryTextColor }]}>
            {mode === 'stablecoin' ? 'Unlike Card Payments' : 'Key Differences from Traditional'}
          </Text>
          <View style={styles.differencesList}>
            {content.differences.map((diff, index) => (
              <View key={index} style={styles.differenceRow}>
                <Feather name={diff.icon as any} size={16} color={BlueprintColors.success} />
                <Text style={[styles.differenceText, { color: secondaryTextColor }]}>
                  {diff.text}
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
  differencesCard: {
    width: '100%',
    padding: Spacing.lg,
    borderRadius: BorderRadius.lg,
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
