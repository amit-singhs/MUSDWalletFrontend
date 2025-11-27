import React from 'react';
import { View, StyleSheet } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { ThemedText } from '@/components/ThemedText';
import { useTheme } from '@/hooks/useTheme';
import { Spacing, BorderRadius, Colors } from '@/constants/theme';
import { Card } from '@/components/Card';

interface POSOwnerRecordsScreenProps {
  mode: 'stablecoin' | 'bch';
}

export default function POSOwnerRecordsScreen({ mode }: POSOwnerRecordsScreenProps) {
  const { theme, isDark } = useTheme();
  const colors = isDark ? Colors.dark : Colors.light;

  const stablecoinContent = {
    title: 'Receipts & Refunds',
    subtitle: 'Keep perfect records and handle returns with ease',
    features: [
      {
        icon: 'file-text',
        title: 'Digital Receipts',
        description: 'Every purchase generates a tamper-proof receipt that customers can access anytime.',
      },
      {
        icon: 'rotate-ccw',
        title: 'Easy Refunds',
        description: 'Process returns instantly - funds go directly back to customer wallets.',
      },
      {
        icon: 'search',
        title: 'Transaction History',
        description: 'Search and filter all transactions by date, amount, or customer.',
      },
      {
        icon: 'download',
        title: 'Export Reports',
        description: 'Download transaction data for accounting and tax purposes.',
      },
    ],
  };

  const bchContent = {
    title: 'On-Chain Records',
    subtitle: 'Immutable transaction records on the blockchain',
    features: [
      {
        icon: 'award',
        title: 'NFT Receipts',
        description: 'Each receipt is a CashToken NFT with unique category ID and commitment data.',
      },
      {
        icon: 'git-branch',
        title: 'UTXO Refunds',
        description: 'Refunds require Auth UTXO contribution from Badge NFT holders.',
      },
      {
        icon: 'shield',
        title: 'Covenant Enforcement',
        description: 'Smart contracts verify badge authority before processing any refund.',
      },
      {
        icon: 'clock',
        title: 'Velocity Limits',
        description: 'Block-based cooldowns prevent rapid consecutive refunds.',
      },
    ],
  };

  const content = mode === 'stablecoin' ? stablecoinContent : bchContent;

  return (
    <View style={[styles.container, { backgroundColor: theme.background }]}>
      <View style={styles.content}>
        <View style={[styles.headerIcon, { backgroundColor: colors.warningContainer }]}>
          <Feather name="file-text" size={32} color={colors.warning} />
        </View>
        
        <ThemedText style={styles.title}>{content.title}</ThemedText>
        <ThemedText style={[styles.subtitle, { color: theme.textSecondary }]}>
          {content.subtitle}
        </ThemedText>

        <View style={styles.featuresContainer}>
          {content.features.map((feature, index) => (
            <Card key={index} elevation="level1" style={styles.featureCard}>
              <View style={[styles.featureIcon, { backgroundColor: colors.warningContainer }]}>
                <Feather name={feature.icon as any} size={20} color={colors.warning} />
              </View>
              <View style={styles.featureContent}>
                <ThemedText style={[styles.featureTitle, { color: theme.text }]}>
                  {feature.title}
                </ThemedText>
                <ThemedText style={[styles.featureDescription, { color: theme.textSecondary }]}>
                  {feature.description}
                </ThemedText>
              </View>
            </Card>
          ))}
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
  featuresContainer: {
    width: '100%',
    gap: Spacing.md,
  },
  featureCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: Spacing.xl,
    gap: Spacing.md,
  },
  featureIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: Spacing.lg,
    flexShrink: 0,
  },
  featureContent: {
    flex: 1,
    gap: Spacing.xs,
  },
  featureTitle: {
    fontSize: 15,
    fontWeight: '600',
  },
  featureDescription: {
    fontSize: 13,
    lineHeight: 18,
  },
});
