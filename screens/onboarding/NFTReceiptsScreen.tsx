import React from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { useTheme } from '@/hooks/useTheme';
import { Spacing, BorderRadius, BlueprintColors } from '@/constants/theme';
import { Feather } from '@expo/vector-icons';
import type { FooterProps } from '@/navigation/OnboardingNavigator';

type FeatherIconName = 'check-circle' | 'clock' | 'gift' | 'shield' | 'check';

interface NFTReceiptsScreenProps {
  topPadding?: number;
  footerProps?: FooterProps;
}

export default function NFTReceiptsScreen({ topPadding = 0, footerProps }: NFTReceiptsScreenProps) {
  const { isDark } = useTheme();

  const primaryTextColor = isDark ? BlueprintColors.paper : BlueprintColors.ink;
  const secondaryTextColor = isDark ? BlueprintColors.frost : BlueprintColors.graphite;
  const cardBg = isDark ? 'rgba(26, 92, 149, 0.4)' : 'rgba(248, 251, 253, 0.85)';
  const cardBorder = isDark ? 'rgba(126, 200, 227, 0.25)' : 'rgba(74, 144, 217, 0.2)';

  const benefits: { icon: FeatherIconName; text: string }[] = [
    { icon: 'check-circle', text: 'Digital proof of purchase' },
    { icon: 'clock', text: 'Permanent transaction history' },
    { icon: 'gift', text: 'Unlock loyalty rewards' },
    { icon: 'shield', text: 'Blockchain verified' },
  ];

  return (
    <ScrollView 
      style={styles.container}
      contentContainerStyle={[styles.scrollContent, { paddingTop: topPadding }]}
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.content}>
        <View style={styles.imageContainer}>
          <View style={[styles.iconCircle, { backgroundColor: '#8B5CF6' }]}>
            <Feather name="file-text" size={48} color="#FFFFFF" />
          </View>
        </View>
        
        <Text style={[styles.title, { color: primaryTextColor }]}>NFT Receipts</Text>
        
        <Text style={[styles.description, { color: secondaryTextColor }]}>
          Every purchase creates a unique NFT receipt - like thermal paper receipts, but digital and permanent!
        </Text>
        
        <View style={styles.benefitsContainer}>
          {benefits.map((benefit, index) => (
            <View key={index} style={styles.benefitRow}>
              <Feather name={benefit.icon} size={20} color={BlueprintColors.azure} />
              <Text style={[styles.benefitText, { color: primaryTextColor }]}>{benefit.text}</Text>
            </View>
          ))}
        </View>
        
        <View style={[styles.exampleCard, { backgroundColor: cardBg, borderColor: cardBorder }]}>
          <View style={styles.receiptHeader}>
            <View style={[styles.merchantIcon, { backgroundColor: BlueprintColors.azure }]}>
              <Text style={styles.merchantInitial}>C</Text>
            </View>
            <View style={{ flex: 1 }}>
              <Text style={[styles.merchantName, { color: primaryTextColor }]}>Coffee Shop</Text>
              <Text style={[styles.receiptDate, { color: secondaryTextColor }]}>
                Today, 9:45 AM
              </Text>
            </View>
            <View style={[styles.nftBadge, { backgroundColor: BlueprintColors.success }]}>
              <Feather name="check" size={12} color="#FFFFFF" />
            </View>
          </View>
          <View style={[styles.divider, { backgroundColor: cardBorder }]} />
          <View style={styles.receiptAmount}>
            <Text style={[styles.amountLabel, { color: secondaryTextColor }]}>
              Amount
            </Text>
            <Text style={[styles.amountValue, { color: BlueprintColors.azure }]}>$4.50</Text>
          </View>
        </View>
        
        <Text style={[styles.footnote, { color: secondaryTextColor }]}>
          Merchants love it - customers trust it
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
    alignItems: 'center',
    paddingTop: Spacing.xl,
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
  benefitsContainer: {
    width: '100%',
    marginBottom: Spacing['2xl'],
  },
  benefitRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: Spacing.md,
    gap: Spacing.md,
  },
  benefitText: {
    fontSize: 16,
    flex: 1,
    lineHeight: 22,
  },
  exampleCard: {
    width: '100%',
    padding: Spacing.lg,
    borderRadius: BorderRadius.md,
    borderWidth: 1,
    marginBottom: Spacing.lg,
  },
  receiptHeader: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  merchantIcon: {
    width: 40,
    height: 40,
    borderRadius: BorderRadius.full,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: Spacing.md,
  },
  merchantInitial: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: '600',
  },
  merchantName: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 2,
  },
  receiptDate: {
    fontSize: 14,
  },
  nftBadge: {
    width: 24,
    height: 24,
    borderRadius: BorderRadius.full,
    justifyContent: 'center',
    alignItems: 'center',
  },
  divider: {
    height: 1,
    marginVertical: Spacing.md,
  },
  receiptAmount: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  amountLabel: {
    fontSize: 14,
  },
  amountValue: {
    fontSize: 18,
    fontWeight: '700',
  },
  footnote: {
    fontSize: 14,
    fontStyle: 'italic',
    textAlign: 'center',
  },
});
