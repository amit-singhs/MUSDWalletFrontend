import React from 'react';
import { View, StyleSheet } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { ThemedText } from '@/components/ThemedText';
import { useTheme } from '@/hooks/useTheme';
import { Spacing, BorderRadius, Colors } from '@/constants/theme';
import { Card } from '@/components/Card';

interface POSOwnerPaymentsScreenProps {
  mode: 'stablecoin' | 'bch';
}

export default function POSOwnerPaymentsScreen({ mode }: POSOwnerPaymentsScreenProps) {
  const { theme, isDark } = useTheme();
  const colors = isDark ? Colors.dark : Colors.light;

  const stablecoinContent = {
    title: 'Accept Digital Dollars',
    subtitle: 'Start receiving payments from customers with digital wallets',
    features: [
      {
        icon: 'zap',
        title: 'Instant Settlement',
        description: 'Funds arrive in your cash register within seconds, not days like credit cards.',
      },
      {
        icon: 'dollar-sign',
        title: 'Stable Value',
        description: 'Digital dollars maintain their value - $1 is always $1, no price volatility.',
      },
      {
        icon: 'shield',
        title: 'Secure & Protected',
        description: 'Your cash register is protected with multi-layer security controls.',
      },
      {
        icon: 'percent',
        title: 'Lower Fees',
        description: 'Save on transaction fees compared to traditional payment processors.',
      },
    ],
  };

  const bchContent = {
    title: 'Accept BCH Payments',
    subtitle: 'Receive Bitcoin Cash payments with on-chain settlement',
    features: [
      {
        icon: 'box',
        title: 'On-Chain Settlement',
        description: 'Transactions are confirmed on the Bitcoin Cash blockchain within 1-2 blocks.',
      },
      {
        icon: 'lock',
        title: 'P2SH Smart Contracts',
        description: 'Your vault uses Pay-to-Script-Hash for programmable access control.',
      },
      {
        icon: 'key',
        title: 'UTXO Model',
        description: 'Funds are managed as Unspent Transaction Outputs with Badge NFT authorization.',
      },
      {
        icon: 'activity',
        title: 'Covenant Protection',
        description: 'Smart contracts enforce spending rules and badge-based access limits.',
      },
    ],
  };

  const content = mode === 'stablecoin' ? stablecoinContent : bchContent;

  return (
    <View style={[styles.container, { backgroundColor: theme.background }]}>
      <View style={styles.content}>
        <View style={[styles.headerIcon, { backgroundColor: colors.successContainer }]}>
          <Feather name="credit-card" size={32} color={colors.success} />
        </View>
        
        <ThemedText style={styles.title}>{content.title}</ThemedText>
        <ThemedText style={[styles.subtitle, { color: theme.textSecondary }]}>
          {content.subtitle}
        </ThemedText>

        <View style={styles.featuresContainer}>
          {content.features.map((feature, index) => (
            <Card key={index} elevation="level1" style={styles.featureCard}>
              <View style={[styles.featureIcon, { backgroundColor: colors.primaryContainer }]}>
                <Feather name={feature.icon as any} size={20} color={colors.primary} />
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
