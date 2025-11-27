import React from 'react';
import { View, StyleSheet } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { ThemedText } from '@/components/ThemedText';
import { useTheme } from '@/hooks/useTheme';
import { Spacing, BorderRadius, Colors } from '@/constants/theme';
import { Card } from '@/components/Card';

interface POSOwnerMarketingScreenProps {
  mode: 'stablecoin' | 'bch';
}

export default function POSOwnerMarketingScreen({ mode }: POSOwnerMarketingScreenProps) {
  const { theme, isDark } = useTheme();
  const colors = isDark ? Colors.dark : Colors.light;

  const stablecoinContent = {
    title: 'Grow Your Business',
    subtitle: 'Engage customers and build loyalty with powerful tools',
    features: [
      {
        icon: 'tag',
        title: 'Discount Campaigns',
        description: 'Send personalized coupons to previous customers to bring them back.',
        color: colors.error,
        bgColor: colors.errorContainer,
      },
      {
        icon: 'gift',
        title: 'Loyalty Rewards',
        description: 'Reward repeat customers with points, tiers, and exclusive perks.',
        color: '#8B5CF6',
        bgColor: '#8B5CF615',
      },
      {
        icon: 'send',
        title: 'Push Offers',
        description: 'Notify wallet holders about flash sales and special promotions.',
        color: colors.primary,
        bgColor: colors.primaryContainer,
      },
      {
        icon: 'trending-up',
        title: 'Minimal Cost',
        description: 'No middlemen fees - interact directly with customer wallets.',
        color: colors.success,
        bgColor: colors.successContainer,
      },
    ],
  };

  const bchContent = {
    title: 'On-Chain Marketing',
    subtitle: 'Leverage blockchain for customer engagement',
    features: [
      {
        icon: 'tag',
        title: 'Coupon NFTs',
        description: 'Issue discount tokens as CashTokens that customers can redeem.',
        color: colors.error,
        bgColor: colors.errorContainer,
      },
      {
        icon: 'award',
        title: 'Loyalty Tokens',
        description: 'Mint fungible tokens for points and tiered membership NFTs.',
        color: '#8B5CF6',
        bgColor: '#8B5CF615',
      },
      {
        icon: 'database',
        title: 'On-Chain History',
        description: 'Customer purchase history is verifiable on the blockchain.',
        color: colors.primary,
        bgColor: colors.primaryContainer,
      },
      {
        icon: 'shield',
        title: 'Trustless Redemption',
        description: 'Smart contracts automatically validate and process coupons.',
        color: colors.success,
        bgColor: colors.successContainer,
      },
    ],
  };

  const content = mode === 'stablecoin' ? stablecoinContent : bchContent;

  return (
    <View style={[styles.container, { backgroundColor: theme.background }]}>
      <View style={styles.content}>
        <View style={[styles.headerIcon, { backgroundColor: '#8B5CF615' }]}>
          <Feather name="trending-up" size={32} color="#8B5CF6" />
        </View>
        
        <ThemedText style={styles.title}>{content.title}</ThemedText>
        <ThemedText style={[styles.subtitle, { color: theme.textSecondary }]}>
          {content.subtitle}
        </ThemedText>

        <View style={styles.featuresContainer}>
          {content.features.map((feature, index) => (
            <Card key={index} elevation="level1" style={styles.featureCard}>
              <View style={[styles.featureIcon, { backgroundColor: feature.bgColor }]}>
                <Feather name={feature.icon as any} size={20} color={feature.color} />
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
