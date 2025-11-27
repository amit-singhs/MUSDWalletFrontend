import React from 'react';
import { View, StyleSheet, ScrollView } from 'react-native';
import { ThemedText } from '@/components/ThemedText';
import { useTheme } from '@/hooks/useTheme';
import { Spacing, BorderRadius } from '@/constants/theme';
import { Feather } from '@expo/vector-icons';
import { Card } from '@/components/Card';
import type { FooterProps } from '@/navigation/OnboardingNavigator';

interface PurchaseFlowScreenProps {
  topPadding?: number;
  footerProps?: FooterProps;
}

export default function PurchaseFlowScreen({ topPadding = 0, footerProps }: PurchaseFlowScreenProps) {
  const { theme } = useTheme();

  const steps = [
    {
      icon: 'smartphone' as const,
      title: 'Scan to Pay',
      description: 'Point your camera at any merchant QR code to instantly pay with Digital Dollars',
      color: '#4F92FD',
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
      style={[styles.container, { backgroundColor: theme.background }]}
      contentContainerStyle={[styles.content, { paddingTop: topPadding }]}
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.headerSection}>
        <View style={[styles.mainIcon, { backgroundColor: '#4F92FD' }]}>
          <Feather name="shopping-cart" size={32} color="#FFFFFF" />
        </View>
        
        <ThemedText style={styles.title}>
          Simple Digital Payments
        </ThemedText>
        
        <ThemedText style={[styles.subtitle, { color: theme.textSecondary }]}>
          Pay at stores and keep all your receipts organized in one place
        </ThemedText>
      </View>

      <View style={styles.stepsContainer}>
        {steps.map((step, index) => (
          <Card key={index} elevation="small">
            <View style={styles.stepCard}>
              <View style={[styles.stepIcon, { backgroundColor: step.color + '20' }]}>
                <Feather name={step.icon} size={24} color={step.color} />
              </View>
              
              <View style={styles.stepContent}>
                <ThemedText style={styles.stepTitle}>
                  {step.title}
                </ThemedText>
                <ThemedText style={[styles.stepDescription, { color: theme.textSecondary }]}>
                  {step.description}
                </ThemedText>
              </View>
            </View>
          </Card>
        ))}
      </View>

      <View style={[styles.featureBox, { backgroundColor: theme.surface, borderColor: theme.border }]}>
        <Feather name="zap" size={20} color="#4F92FD" />
        <View style={styles.featureContent}>
          <ThemedText style={styles.featureTitle}>
            No Paper Receipts Needed
          </ThemedText>
          <ThemedText style={[styles.featureText, { color: theme.textSecondary }]}>
            Help the environment and never lose a receipt again
          </ThemedText>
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
  stepsContainer: {
    gap: Spacing.md,
    marginBottom: Spacing['3xl'],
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