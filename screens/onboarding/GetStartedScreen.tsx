import React from 'react';
import { View, StyleSheet, ScrollView, Pressable, Text } from 'react-native';
import { useTheme } from '@/hooks/useTheme';
import { Spacing, BorderRadius, BlueprintColors } from '@/constants/theme';
import { APP_NAME } from '@/constants/config';
import { Feather } from '@expo/vector-icons';
import type { FooterProps } from '@/navigation/OnboardingNavigator';

interface GetStartedScreenProps {
  onGetStarted: () => void;
  topPadding?: number;
  footerProps?: FooterProps;
}

export default function GetStartedScreen({ onGetStarted, topPadding = 0, footerProps }: GetStartedScreenProps) {
  const { isDark } = useTheme();
  
  const primaryTextColor = isDark ? BlueprintColors.paper : BlueprintColors.ink;
  const secondaryTextColor = isDark ? BlueprintColors.frost : BlueprintColors.graphite;
  const cardBackground = isDark ? 'rgba(26, 92, 149, 0.4)' : 'rgba(248, 251, 253, 0.85)';
  const cardBorder = isDark ? 'rgba(126, 200, 227, 0.25)' : 'rgba(74, 144, 217, 0.2)';

  return (
    <ScrollView 
      style={styles.container}
      contentContainerStyle={[styles.scrollContent, { paddingTop: topPadding }]}
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.content}>
        <View style={styles.imageContainer}>
          <View style={[styles.iconCircle, { backgroundColor: '#10B981' }]}>
            <Feather name="check-circle" size={48} color="#FFFFFF" />
          </View>
        </View>
        
        <Text style={[styles.title, { color: primaryTextColor }]}>Ready to Start!</Text>
        
        <Text style={[styles.description, { color: secondaryTextColor }]}>
          Join thousands of users already enjoying seamless {APP_NAME} transactions
        </Text>
        
        <View style={styles.featuresGrid}>
          <View style={[styles.featureCard, { backgroundColor: cardBackground, borderColor: cardBorder, borderWidth: 1 }]}>
            <View style={[styles.featureIcon, { backgroundColor: BlueprintColors.azure + '20' }]}>
              <Feather name="zap" size={24} color={BlueprintColors.azure} />
            </View>
            <Text style={[styles.featureTitle, { color: primaryTextColor }]}>Fast</Text>
            <Text style={[styles.featureDesc, { color: secondaryTextColor }]}>
              Instant transfers
            </Text>
          </View>
          
          <View style={[styles.featureCard, { backgroundColor: cardBackground, borderColor: cardBorder, borderWidth: 1 }]}>
            <View style={[styles.featureIcon, { backgroundColor: BlueprintColors.azure + '20' }]}>
              <Feather name="shield" size={24} color={BlueprintColors.azure} />
            </View>
            <Text style={[styles.featureTitle, { color: primaryTextColor }]}>Secure</Text>
            <Text style={[styles.featureDesc, { color: secondaryTextColor }]}>
              Blockchain verified
            </Text>
          </View>
          
          <View style={[styles.featureCard, { backgroundColor: cardBackground, borderColor: cardBorder, borderWidth: 1 }]}>
            <View style={[styles.featureIcon, { backgroundColor: BlueprintColors.azure + '20' }]}>
              <Feather name="trending-up" size={24} color={BlueprintColors.azure} />
            </View>
            <Text style={[styles.featureTitle, { color: primaryTextColor }]}>Rewards</Text>
            <Text style={[styles.featureDesc, { color: secondaryTextColor }]}>
              Earn as you spend
            </Text>
          </View>
          
          <View style={[styles.featureCard, { backgroundColor: cardBackground, borderColor: cardBorder, borderWidth: 1 }]}>
            <View style={[styles.featureIcon, { backgroundColor: BlueprintColors.azure + '20' }]}>
              <Feather name="users" size={24} color={BlueprintColors.azure} />
            </View>
            <Text style={[styles.featureTitle, { color: primaryTextColor }]}>Simple</Text>
            <Text style={[styles.featureDesc, { color: secondaryTextColor }]}>
              Easy to use
            </Text>
          </View>
        </View>
        
        <Pressable
          style={({ pressed }) => [
            styles.getStartedButton,
            { backgroundColor: BlueprintColors.azure, opacity: pressed ? 0.8 : 1 },
          ]}
          onPress={onGetStarted}
        >
          <Text style={styles.getStartedText}>Get Started</Text>
          <Feather name="arrow-right" size={20} color="#FFFFFF" />
        </Pressable>
        
        <Text style={[styles.disclaimer, { color: secondaryTextColor }]}>
          No account required • Start using immediately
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
  scrollContent: {
    paddingHorizontal: Spacing.xl,
    paddingBottom: Spacing['3xl'],
  },
  content: {
    width: '100%',
    paddingHorizontal: 0,
    paddingVertical: Spacing.xl,
    alignItems: 'center',
  },
  footer: {
    alignItems: 'center',
    paddingHorizontal: Spacing.xl,
    marginTop: Spacing.xl,
  },
  imageContainer: {
    marginBottom: Spacing['2xl'],
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconCircle: {
    width: 120,
    height: 120,
    borderRadius: 60,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    fontSize: 32,
    fontWeight: '300',
    textAlign: 'center',
    marginBottom: Spacing.md,
    lineHeight: 40,
    letterSpacing: 0, // Fixed: was negative, caused clipping
  },
  description: {
    fontSize: 16,
    textAlign: 'center',
    lineHeight: 24,
    marginBottom: Spacing['2xl'],
  },
  featuresGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    width: '100%',
    marginBottom: Spacing['3xl'],
  },
  featureCard: {
    width: '48%',
    padding: Spacing.lg,
    borderRadius: BorderRadius.md,
    alignItems: 'center',
    marginBottom: Spacing.md,
  },
  featureIcon: {
    width: 48,
    height: 48,
    borderRadius: BorderRadius.full,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: Spacing.sm,
  },
  featureTitle: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: Spacing.xs,
    lineHeight: 20,
  },
  featureDesc: {
    fontSize: 12,
    textAlign: 'center',
  },
  getStartedButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: Spacing['3xl'],
    paddingVertical: Spacing.lg,
    borderRadius: BorderRadius.full,
    gap: Spacing.sm,
    marginBottom: Spacing.lg,
  },
  getStartedText: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: '700',
  },
  disclaimer: {
    fontSize: 14,
    textAlign: 'center',
  },
});
