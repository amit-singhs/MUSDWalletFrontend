import React from 'react';
import { View, StyleSheet, Text } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { useTheme } from '@/hooks/useTheme';
import { Spacing, BorderRadius, BlueprintColors } from '@/constants/theme';

interface POSOwnerMarketingScreenProps {
  mode: 'stablecoin' | 'bch';
}

export default function POSOwnerMarketingScreen({ mode }: POSOwnerMarketingScreenProps) {
  const { isDark } = useTheme();

  const primaryTextColor = isDark ? BlueprintColors.paper : BlueprintColors.ink;
  const secondaryTextColor = isDark ? BlueprintColors.frost : BlueprintColors.graphite;
  const cardBackground = isDark ? 'rgba(26, 92, 149, 0.4)' : 'rgba(248, 251, 253, 0.85)';
  const cardBorder = isDark ? 'rgba(126, 200, 227, 0.25)' : 'rgba(74, 144, 217, 0.2)';

  const stablecoinContent = {
    title: 'Grow Your Business',
    subtitle: 'Engage customers and build loyalty with powerful tools',
    features: [
      {
        icon: 'tag',
        title: 'Discount Campaigns',
        description: 'Send personalized coupons to previous customers to bring them back.',
        color: BlueprintColors.error,
        bgColor: 'rgba(199, 91, 91, 0.15)',
      },
      {
        icon: 'gift',
        title: 'Loyalty Rewards',
        description: 'Reward repeat customers with points, tiers, and exclusive perks.',
        color: BlueprintColors.cyan,
        bgColor: 'rgba(126, 200, 227, 0.15)',
      },
      {
        icon: 'send',
        title: 'Push Offers',
        description: 'Notify wallet holders about flash sales and special promotions.',
        color: BlueprintColors.azure,
        bgColor: 'rgba(74, 144, 217, 0.15)',
      },
      {
        icon: 'trending-up',
        title: 'Minimal Cost',
        description: 'No middlemen fees - interact directly with customer wallets.',
        color: BlueprintColors.success,
        bgColor: 'rgba(45, 157, 120, 0.15)',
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
        color: BlueprintColors.error,
        bgColor: 'rgba(199, 91, 91, 0.15)',
      },
      {
        icon: 'award',
        title: 'Loyalty Tokens',
        description: 'Mint fungible tokens for points and tiered membership NFTs.',
        color: BlueprintColors.cyan,
        bgColor: 'rgba(126, 200, 227, 0.15)',
      },
      {
        icon: 'database',
        title: 'On-Chain History',
        description: 'Customer purchase history is verifiable on the blockchain.',
        color: BlueprintColors.azure,
        bgColor: 'rgba(74, 144, 217, 0.15)',
      },
      {
        icon: 'shield',
        title: 'Trustless Redemption',
        description: 'Smart contracts automatically validate and process coupons.',
        color: BlueprintColors.success,
        bgColor: 'rgba(45, 157, 120, 0.15)',
      },
    ],
  };

  const content = mode === 'stablecoin' ? stablecoinContent : bchContent;

  return (
    <View style={styles.container}>
      <View style={styles.content}>
        <View style={[styles.headerIcon, { backgroundColor: 'rgba(126, 200, 227, 0.15)' }]}>
          <Feather name="trending-up" size={32} color={BlueprintColors.cyan} />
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
              <View style={[styles.featureIcon, { backgroundColor: feature.bgColor }]}>
                <Feather name={feature.icon as any} size={20} color={feature.color} />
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
