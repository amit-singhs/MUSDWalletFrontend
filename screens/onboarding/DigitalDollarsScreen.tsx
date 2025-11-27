import React from 'react';
import { View, StyleSheet, ScrollView } from 'react-native';
import { ThemedText } from '@/components/ThemedText';
import { useTheme } from '@/hooks/useTheme';
import { Spacing, BorderRadius } from '@/constants/theme';
import { Feather } from '@expo/vector-icons';
import type { FooterProps } from '@/navigation/OnboardingNavigator';

type FeatherIconName = 'shield' | 'zap' | 'lock' | 'trending-up';

interface DigitalDollarsScreenProps {
  topPadding?: number;
  footerProps?: FooterProps;
}

export default function DigitalDollarsScreen({ topPadding = 0, footerProps }: DigitalDollarsScreenProps) {
  const { theme } = useTheme();

  const features: { icon: FeatherIconName; text: string }[] = [
    { icon: 'shield', text: 'USD-pegged stablecoin' },
    { icon: 'zap', text: 'Instant transactions' },
    { icon: 'lock', text: 'Secured on Bitcoin Cash' },
    { icon: 'trending-up', text: 'Optional savings with APY' },
  ];

  return (
    <ScrollView 
      style={[styles.container, { backgroundColor: theme.background }]}
      contentContainerStyle={[styles.scrollContent, { paddingTop: topPadding }]}
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.content}>
        <View style={styles.imageContainer}>
          <View style={[styles.iconCircle, { backgroundColor: '#22C55E' }]}>
            <Feather name="dollar-sign" size={48} color="#FFFFFF" />
          </View>
        </View>
        
        <ThemedText style={styles.title}>Digital Dollars (MUSD)</ThemedText>
        
        <ThemedText style={[styles.description, { color: theme.textSecondary }]}>
          MUSD is a USD-pegged stablecoin that brings the stability of dollars to the speed and efficiency of blockchain
        </ThemedText>
        
        <View style={styles.featuresContainer}>
          {features.map((feature, index) => (
            <View key={index} style={styles.featureRow}>
              <View style={[styles.iconContainer, { backgroundColor: theme.surface }]}>
                <Feather name={feature.icon} size={20} color="#4F92FD" />
              </View>
              <ThemedText style={styles.featureText}>{feature.text}</ThemedText>
            </View>
          ))}
        </View>
        
        <View style={[styles.valueCard, { backgroundColor: theme.surface }]}>
          <ThemedText style={[styles.valueTitle, { color: '#4F92FD' }]}>
            1 MUSD = 1 USD
          </ThemedText>
          <ThemedText style={[styles.valueDescription, { color: theme.textSecondary }]}>
            Designed to maintain parity with the US dollar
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
    fontSize: 28,
    fontWeight: '700',
    textAlign: 'center',
    marginBottom: Spacing.lg,
    lineHeight: 36,
  },
  description: {
    fontSize: 16,
    textAlign: 'center',
    lineHeight: 24,
    marginBottom: Spacing['2xl'],
  },
  featuresContainer: {
    width: '100%',
    marginBottom: Spacing['2xl'],
  },
  featureRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: Spacing.md,
  },
  iconContainer: {
    width: 40,
    height: 40,
    borderRadius: BorderRadius.full,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: Spacing.md,
  },
  featureText: {
    fontSize: 16,
    flex: 1,
    lineHeight: 22,
  },
  valueCard: {
    paddingHorizontal: Spacing.xl,
    paddingVertical: Spacing.lg,
    borderRadius: BorderRadius.md,
    alignItems: 'center',
  },
  valueTitle: {
    fontSize: 20,
    fontWeight: '700',
    marginBottom: Spacing.xs,
    lineHeight: 28,
  },
  valueDescription: {
    fontSize: 14,
  },
});