import React from 'react';
import { View, StyleSheet, Text } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { useTheme } from '@/hooks/useTheme';
import { Spacing, BorderRadius, BlueprintColors } from '@/constants/theme';

interface POSOwnerRecordsScreenProps {
  mode: 'stablecoin' | 'bch';
}

export default function POSOwnerRecordsScreen({ mode }: POSOwnerRecordsScreenProps) {
  const { isDark } = useTheme();

  const primaryTextColor = isDark ? BlueprintColors.paper : BlueprintColors.ink;
  const secondaryTextColor = isDark ? BlueprintColors.frost : BlueprintColors.graphite;
  const cardBackground = isDark ? 'rgba(26, 92, 149, 0.4)' : 'rgba(248, 251, 253, 0.85)';
  const cardBorder = isDark ? 'rgba(126, 200, 227, 0.25)' : 'rgba(74, 144, 217, 0.2)';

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
    <View style={styles.container}>
      <View style={styles.content}>
        <View style={[styles.headerIcon, { backgroundColor: 'rgba(212, 168, 83, 0.15)' }]}>
          <Feather name="file-text" size={32} color={BlueprintColors.warning} />
        </View>
        
        <Text style={[styles.title, { color: primaryTextColor }]}>{content.title}</Text>
        <Text style={[styles.subtitle, { color: secondaryTextColor }]}>
          {content.subtitle}
        </Text>

        <View style={styles.featuresContainer}>
          {content.features.map((feature, index) => (
            <View 
              key={index} 
              style={[
                styles.featureCard,
                {
                  backgroundColor: cardBackground,
                  borderColor: cardBorder,
                  borderWidth: 1,
                }
              ]}
            >
              <View style={[styles.featureIcon, { backgroundColor: 'rgba(212, 168, 83, 0.15)' }]}>
                <Feather name={feature.icon as any} size={20} color={BlueprintColors.warning} />
              </View>
              <View style={styles.featureContent}>
                <Text style={[styles.featureTitle, { color: primaryTextColor }]}>
                  {feature.title}
                </Text>
                <Text style={[styles.featureDescription, { color: secondaryTextColor }]}>
                  {feature.description}
                </Text>
              </View>
            </View>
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
  featuresContainer: {
    width: '100%',
    gap: Spacing.md,
  },
  featureCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: Spacing.xl,
    gap: Spacing.md,
    borderRadius: BorderRadius.lg,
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
