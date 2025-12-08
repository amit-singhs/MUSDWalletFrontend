import React from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { useTheme } from '@/hooks/useTheme';
import { Spacing, BorderRadius, BlueprintColors } from '@/constants/theme';
import { Feather } from '@expo/vector-icons';
import type { FooterProps } from '@/navigation/OnboardingNavigator';

type FeatherIconName = 'shield' | 'zap' | 'lock' | 'trending-up';

interface DigitalDollarsScreenProps {
  topPadding?: number;
  footerProps?: FooterProps;
}

export default function DigitalDollarsScreen({ topPadding = 0, footerProps }: DigitalDollarsScreenProps) {
  const { isDark } = useTheme();

  const primaryTextColor = isDark ? BlueprintColors.paper : BlueprintColors.ink;
  const secondaryTextColor = isDark ? BlueprintColors.frost : BlueprintColors.graphite;
  const cardBg = isDark ? 'rgba(26, 92, 149, 0.4)' : 'rgba(248, 251, 253, 0.85)';
  const cardBorder = isDark ? 'rgba(126, 200, 227, 0.25)' : 'rgba(74, 144, 217, 0.2)';

  const features: { icon: FeatherIconName; text: string }[] = [
    { icon: 'shield', text: 'USD-pegged stablecoin' },
    { icon: 'zap', text: 'Instant transactions' },
    { icon: 'lock', text: 'Secured on Bitcoin Cash' },
    { icon: 'trending-up', text: 'Optional savings with APY' },
  ];

  return (
    <ScrollView 
      style={styles.container}
      contentContainerStyle={[styles.scrollContent, { paddingTop: topPadding }]}
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.content}>
        <View style={styles.imageContainer}>
          <View style={[styles.iconCircle, { backgroundColor: BlueprintColors.success }]}>
            <Feather name="dollar-sign" size={48} color="#FFFFFF" />
          </View>
        </View>
        
        <Text style={[styles.title, { color: primaryTextColor }]}>Digital Dollars (MUSD)</Text>
        
        <Text style={[styles.description, { color: secondaryTextColor }]}>
          MUSD is a USD-pegged stablecoin that brings the stability of dollars to the speed and efficiency of blockchain
        </Text>
        
        <View style={styles.featuresContainer}>
          {features.map((feature, index) => (
            <View key={index} style={styles.featureRow}>
              <View style={[styles.iconContainer, { backgroundColor: cardBg, borderColor: cardBorder, borderWidth: 1 }]}>
                <Feather name={feature.icon} size={20} color={BlueprintColors.azure} />
              </View>
              <Text style={[styles.featureText, { color: primaryTextColor }]}>{feature.text}</Text>
            </View>
          ))}
        </View>
        
        <View style={[styles.valueCard, { backgroundColor: cardBg, borderColor: cardBorder, borderWidth: 1 }]}>
          <Text style={[styles.valueTitle, { color: BlueprintColors.azure }]}>
            1 MUSD = 1 USD
          </Text>
          <Text style={[styles.valueDescription, { color: secondaryTextColor }]}>
            Designed to maintain parity with the US dollar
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
    fontWeight: '300',
    textAlign: 'center',
    marginBottom: Spacing.lg,
    lineHeight: 36,
    letterSpacing: 0, // Fixed: was negative, caused clipping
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
