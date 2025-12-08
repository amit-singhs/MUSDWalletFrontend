import React from 'react';
import { View, StyleSheet, ScrollView, Text } from 'react-native';
import { useTheme } from '@/hooks/useTheme';
import { Spacing, BorderRadius, BlueprintColors } from '@/constants/theme';
import { Feather } from '@expo/vector-icons';
import type { FooterProps } from '@/navigation/OnboardingNavigator';

interface CouponRewardsScreenProps {
  topPadding?: number;
  footerProps?: FooterProps;
}

export default function CouponRewardsScreen({ topPadding = 0, footerProps }: CouponRewardsScreenProps) {
  const { isDark } = useTheme();
  
  const primaryTextColor = isDark ? BlueprintColors.paper : BlueprintColors.ink;
  const secondaryTextColor = isDark ? BlueprintColors.frost : BlueprintColors.graphite;
  const cardBackground = isDark ? 'rgba(26, 92, 149, 0.4)' : 'rgba(248, 251, 253, 0.85)';
  const cardBorder = isDark ? 'rgba(126, 200, 227, 0.25)' : 'rgba(74, 144, 217, 0.2)';

  const rewards = [
    {
      icon: 'gift' as const,
      title: 'Automatic Rewards',
      description: 'Earn points with every purchase at participating stores',
      color: '#EC4899',
    },
    {
      icon: 'percent' as const,
      title: 'Special Discounts',
      description: 'Receive exclusive coupons from your favorite stores',
      color: '#10B981',
    },
    {
      icon: 'star' as const,
      title: 'Loyalty Benefits',
      description: 'The more you shop, the better rewards you unlock',
      color: '#F59E0B',
    },
  ];

  const exampleOffers = [
    {
      merchant: 'Coffee House',
      offer: '20% off your next latte',
      icon: 'coffee' as const,
    },
    {
      merchant: 'Fresh Market',
      offer: '$5 off $30+ purchase',
      icon: 'shopping-bag' as const,
    },
    {
      merchant: 'Pizza Palace',
      offer: 'Free drink with any pizza',
      icon: 'package' as const,
    },
  ];

  return (
    <ScrollView 
      style={styles.container}
      contentContainerStyle={[styles.content, { paddingTop: topPadding }]}
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.headerSection}>
        <View style={[styles.mainIcon, { backgroundColor: '#EC4899' }]}>
          <Feather name="award" size={32} color="#FFFFFF" />
        </View>
        
        <Text style={[styles.title, { color: primaryTextColor }]}>
          Save Money Automatically
        </Text>
        
        <Text style={[styles.subtitle, { color: secondaryTextColor }]}>
          Get rewards and discounts from stores you shop at regularly
        </Text>
      </View>

      <View style={styles.rewardsContainer}>
        {rewards.map((reward, index) => (
          <View 
            key={index}
            style={[
              styles.rewardCardWrapper,
              { backgroundColor: cardBackground, borderColor: cardBorder, borderWidth: 1, borderRadius: BorderRadius.md }
            ]}
          >
            <View style={styles.rewardCard}>
              <View style={[styles.rewardIcon, { backgroundColor: reward.color + '20' }]}>
                <Feather name={reward.icon} size={24} color={reward.color} />
              </View>
              
              <View style={styles.rewardContent}>
                <Text style={[styles.rewardTitle, { color: primaryTextColor }]}>
                  {reward.title}
                </Text>
                <Text style={[styles.rewardDescription, { color: secondaryTextColor }]}>
                  {reward.description}
                </Text>
              </View>
            </View>
          </View>
        ))}
      </View>

      <View style={styles.exampleSection}>
        <Text style={[styles.sectionTitle, { color: primaryTextColor }]}>
          Example Offers You Might Receive
        </Text>
        
        <View style={styles.offersContainer}>
          {exampleOffers.map((offer, index) => (
            <View 
              key={index} 
              style={[styles.offerCard, { backgroundColor: cardBackground, borderColor: cardBorder }]}
            >
              <View style={[styles.offerIcon, { backgroundColor: BlueprintColors.azure + '20' }]}>
                <Feather name={offer.icon} size={20} color={BlueprintColors.azure} />
              </View>
              
              <View style={styles.offerContent}>
                <Text style={[styles.offerMerchant, { color: primaryTextColor }]}>
                  {offer.merchant}
                </Text>
                <Text style={[styles.offerText, { color: secondaryTextColor }]}>
                  {offer.offer}
                </Text>
              </View>
              
              <Feather name="chevron-right" size={20} color={secondaryTextColor} />
            </View>
          ))}
        </View>
      </View>

      <View style={[styles.infoBox, { backgroundColor: BlueprintColors.azure + '10' }]}>
        <Feather name="info" size={16} color={BlueprintColors.azure} />
        <Text style={[styles.infoText, { color: primaryTextColor }]}>
          All rewards are sent directly to your wallet. No need to sign up for separate loyalty programs!
        </Text>
      </View>

      {footerProps && (
        <View style={[styles.footer, { paddingBottom: footerProps.bottomPadding }]}>
          {footerProps.renderProgressDots()}
          {footerProps.renderNextButton && footerProps.renderNextButton()}
        </View>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    paddingHorizontal: Spacing.lg,
    paddingBottom: 0,
  },
  footer: {
    alignItems: 'center',
    paddingHorizontal: Spacing.lg,
    marginTop: Spacing.xl,
  },
  headerSection: {
    alignItems: 'center',
    marginBottom: Spacing['3xl'],
  },
  mainIcon: {
    width: 80,
    height: 80,
    borderRadius: 40,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.xl,
  },
  title: {
    fontSize: 28,
    fontWeight: '300',
    textAlign: 'center',
    marginBottom: Spacing.sm,
    lineHeight: 36,
    letterSpacing: 0, // Fixed: was negative, caused clipping
  },
  subtitle: {
    fontSize: 16,
    textAlign: 'center',
    lineHeight: 24,
  },
  rewardsContainer: {
    gap: Spacing.md,
    marginBottom: Spacing['3xl'],
  },
  rewardCardWrapper: {
    overflow: 'hidden',
  },
  rewardCard: {
    flexDirection: 'row',
    padding: Spacing.xl,
    alignItems: 'center',
  },
  rewardIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: Spacing.lg,
  },
  rewardContent: {
    flex: 1,
  },
  rewardTitle: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: Spacing.xs,
    lineHeight: 22,
  },
  rewardDescription: {
    fontSize: 14,
    lineHeight: 20,
  },
  exampleSection: {
    marginBottom: Spacing['2xl'],
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: Spacing.lg,
    lineHeight: 24,
  },
  offersContainer: {
    gap: Spacing.sm,
  },
  offerCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: Spacing.lg,
    borderRadius: BorderRadius.md,
    borderWidth: 1,
  },
  offerIcon: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: Spacing.md,
  },
  offerContent: {
    flex: 1,
  },
  offerMerchant: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 2,
  },
  offerText: {
    fontSize: 12,
  },
  infoBox: {
    flexDirection: 'row',
    padding: Spacing.lg,
    borderRadius: BorderRadius.md,
    alignItems: 'flex-start',
  },
  infoText: {
    flex: 1,
    fontSize: 14,
    lineHeight: 20,
    marginLeft: Spacing.sm,
  },
});
