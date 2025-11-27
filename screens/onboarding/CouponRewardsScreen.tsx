import React from 'react';
import { View, StyleSheet, ScrollView } from 'react-native';
import { ThemedText } from '@/components/ThemedText';
import { useTheme } from '@/hooks/useTheme';
import { Spacing, BorderRadius } from '@/constants/theme';
import { Feather } from '@expo/vector-icons';
import { Card } from '@/components/Card';
import type { FooterProps } from '@/navigation/OnboardingNavigator';

interface CouponRewardsScreenProps {
  topPadding?: number;
  footerProps?: FooterProps;
}

export default function CouponRewardsScreen({ topPadding = 0, footerProps }: CouponRewardsScreenProps) {
  const { theme } = useTheme();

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
      style={[styles.container, { backgroundColor: theme.background }]}
      contentContainerStyle={[styles.content, { paddingTop: topPadding }]}
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.headerSection}>
        <View style={[styles.mainIcon, { backgroundColor: '#EC4899' }]}>
          <Feather name="award" size={32} color="#FFFFFF" />
        </View>
        
        <ThemedText style={styles.title}>
          Save Money Automatically
        </ThemedText>
        
        <ThemedText style={[styles.subtitle, { color: theme.textSecondary }]}>
          Get rewards and discounts from stores you shop at regularly
        </ThemedText>
      </View>

      <View style={styles.rewardsContainer}>
        {rewards.map((reward, index) => (
          <Card key={index} elevation="small">
            <View style={styles.rewardCard}>
              <View style={[styles.rewardIcon, { backgroundColor: reward.color + '20' }]}>
                <Feather name={reward.icon} size={24} color={reward.color} />
              </View>
              
              <View style={styles.rewardContent}>
                <ThemedText style={styles.rewardTitle}>
                  {reward.title}
                </ThemedText>
                <ThemedText style={[styles.rewardDescription, { color: theme.textSecondary }]}>
                  {reward.description}
                </ThemedText>
              </View>
            </View>
          </Card>
        ))}
      </View>

      <View style={styles.exampleSection}>
        <ThemedText style={styles.sectionTitle}>
          Example Offers You Might Receive
        </ThemedText>
        
        <View style={styles.offersContainer}>
          {exampleOffers.map((offer, index) => (
            <View 
              key={index} 
              style={[styles.offerCard, { backgroundColor: theme.surface, borderColor: theme.border }]}
            >
              <View style={[styles.offerIcon, { backgroundColor: '#4F92FD' + '20' }]}>
                <Feather name={offer.icon} size={20} color="#4F92FD" />
              </View>
              
              <View style={styles.offerContent}>
                <ThemedText style={styles.offerMerchant}>
                  {offer.merchant}
                </ThemedText>
                <ThemedText style={[styles.offerText, { color: theme.textSecondary }]}>
                  {offer.offer}
                </ThemedText>
              </View>
              
              <Feather name="chevron-right" size={20} color={theme.textSecondary} />
            </View>
          ))}
        </View>
      </View>

      <View style={[styles.infoBox, { backgroundColor: '#4F92FD' + '10' }]}>
        <Feather name="info" size={16} color="#4F92FD" />
        <ThemedText style={[styles.infoText, { color: theme.text }]}>
          All rewards are sent directly to your wallet. No need to sign up for separate loyalty programs!
        </ThemedText>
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
    fontWeight: '700',
    textAlign: 'center',
    marginBottom: Spacing.sm,
    lineHeight: 36,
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