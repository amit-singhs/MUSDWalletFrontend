import React from 'react';
import { View, StyleSheet, ScrollView, Text } from 'react-native';
import { useTheme } from '@/hooks/useTheme';
import { Spacing, BorderRadius, BlueprintColors } from '@/constants/theme';
import { Feather } from '@expo/vector-icons';
import type { FooterProps } from '@/navigation/OnboardingNavigator';

interface PurchaseFlowScreenProps {
  topPadding?: number;
  footerProps?: FooterProps;
}

export default function PurchaseFlowScreen({ topPadding = 0, footerProps }: PurchaseFlowScreenProps) {
  const { isDark } = useTheme();
  
  const primaryTextColor = isDark ? BlueprintColors.paper : BlueprintColors.ink;
  const secondaryTextColor = isDark ? BlueprintColors.frost : BlueprintColors.graphite;
  const cardBackground = isDark ? 'rgba(26, 92, 149, 0.4)' : 'rgba(248, 251, 253, 0.85)';
  const cardBorder = isDark ? 'rgba(126, 200, 227, 0.25)' : 'rgba(74, 144, 217, 0.2)';

  const steps = [
    {
      icon: 'smartphone' as const,
      title: 'Scan to Pay',
      description: 'Point your camera at any merchant QR code to instantly pay with Digital Dollars',
      color: BlueprintColors.azure,
    },
    {
      icon: 'file-text' as const,
      title: 'Get Digital Receipt',
      description: 'Every purchase creates a digital receipt stored safely in your wallet',
      color: '#22C55E',
    },
    {
      icon: 'search' as const,
      title: 'Find Receipts Easily',
      description: 'Search and filter your receipts by store, date, or amount',
      color: '#F59E0B',
    },
    {
      icon: 'shield' as const,
      title: 'Always Secure',
      description: 'Your receipts are protected and only you can access them',
      color: '#8B5CF6',
    },
  ];

  return (
    <ScrollView 
      style={styles.container}
      contentContainerStyle={[styles.content, { paddingTop: topPadding }]}
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.headerSection}>
        <View style={[styles.mainIcon, { backgroundColor: BlueprintColors.azure }]}>
          <Feather name="shopping-cart" size={32} color="#FFFFFF" />
        </View>
        
        <Text style={[styles.title, { color: primaryTextColor }]}>
          Simple Digital Payments
        </Text>
        
        <Text style={[styles.subtitle, { color: secondaryTextColor }]}>
          Pay at stores and keep all your receipts organized in one place
        </Text>
      </View>

      <View style={styles.stepsContainer}>
        {steps.map((step, index) => (
          <View 
            key={index} 
            style={[
              styles.stepCardWrapper, 
              { backgroundColor: cardBackground, borderColor: cardBorder, borderWidth: 1, borderRadius: BorderRadius.md }
            ]}
          >
            <View style={styles.stepCard}>
              <View style={[styles.stepIcon, { backgroundColor: step.color + '20' }]}>
                <Feather name={step.icon} size={24} color={step.color} />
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
          </View>
        ))}
      </View>

      <View style={[styles.featureBox, { backgroundColor: cardBackground, borderColor: cardBorder }]}>
        <Feather name="zap" size={20} color={BlueprintColors.azure} />
        <View style={styles.featureContent}>
          <Text style={[styles.featureTitle, { color: primaryTextColor }]}>
            No Paper Receipts Needed
          </Text>
          <Text style={[styles.featureText, { color: secondaryTextColor }]}>
            Help the environment and never lose a receipt again
          </Text>
        </View>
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
  stepsContainer: {
    gap: Spacing.md,
    marginBottom: Spacing['3xl'],
  },
  stepCardWrapper: {
    overflow: 'hidden',
  },
  stepCard: {
    flexDirection: 'row',
    padding: Spacing.xl,
    alignItems: 'center',
  },
  stepIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: Spacing.lg,
  },
  stepContent: {
    flex: 1,
  },
  stepTitle: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: Spacing.xs,
    lineHeight: 22,
  },
  stepDescription: {
    fontSize: 14,
    lineHeight: 20,
  },
  featureBox: {
    flexDirection: 'row',
    padding: Spacing.xl,
    borderRadius: BorderRadius.md,
    borderWidth: 1,
    alignItems: 'flex-start',
  },
  featureContent: {
    flex: 1,
    marginLeft: Spacing.md,
  },
  featureTitle: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: Spacing.xs,
    lineHeight: 22,
  },
  featureText: {
    fontSize: 14,
    lineHeight: 20,
  },
});
