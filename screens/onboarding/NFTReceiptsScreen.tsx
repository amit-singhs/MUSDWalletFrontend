import React from 'react';
import { View, StyleSheet, ScrollView } from 'react-native';
import { ThemedText } from '@/components/ThemedText';
import { useTheme } from '@/hooks/useTheme';
import { Spacing, BorderRadius } from '@/constants/theme';
import { Feather } from '@expo/vector-icons';
import type { FooterProps } from '@/navigation/OnboardingNavigator';

type FeatherIconName = 'check-circle' | 'clock' | 'gift' | 'shield' | 'check';

interface NFTReceiptsScreenProps {
  topPadding?: number;
  footerProps?: FooterProps;
}

export default function NFTReceiptsScreen({ topPadding = 0, footerProps }: NFTReceiptsScreenProps) {
  const { theme } = useTheme();

  const benefits: { icon: FeatherIconName; text: string }[] = [
    { icon: 'check-circle', text: 'Digital proof of purchase' },
    { icon: 'clock', text: 'Permanent transaction history' },
    { icon: 'gift', text: 'Unlock loyalty rewards' },
    { icon: 'shield', text: 'Blockchain verified' },
  ];

  return (
    <ScrollView 
      style={[styles.container, { backgroundColor: theme.background }]}
      contentContainerStyle={[styles.scrollContent, { paddingTop: topPadding }]}
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.content}>
        <View style={styles.imageContainer}>
          <View style={[styles.iconCircle, { backgroundColor: '#8B5CF6' }]}>
            <Feather name="file-text" size={48} color="#FFFFFF" />
          </View>
        </View>
        
        <ThemedText style={styles.title}>NFT Receipts</ThemedText>
        
        <ThemedText style={[styles.description, { color: theme.textSecondary }]}>
          Every purchase creates a unique NFT receipt - like thermal paper receipts, but digital and permanent!
        </ThemedText>
        
        <View style={styles.benefitsContainer}>
          {benefits.map((benefit, index) => (
            <View key={index} style={styles.benefitRow}>
              <Feather name={benefit.icon} size={20} color="#4F92FD" />
              <ThemedText style={styles.benefitText}>{benefit.text}</ThemedText>
            </View>
          ))}
        </View>
        
        <View style={[styles.exampleCard, { backgroundColor: theme.surface, borderColor: theme.border }]}>
          <View style={styles.receiptHeader}>
            <View style={[styles.merchantIcon, { backgroundColor: '#4F92FD' }]}>
              <ThemedText style={styles.merchantInitial}>C</ThemedText>
            </View>
            <View style={{ flex: 1 }}>
              <ThemedText style={styles.merchantName}>Coffee Shop</ThemedText>
              <ThemedText style={[styles.receiptDate, { color: theme.textSecondary }]}>
                Today, 9:45 AM
              </ThemedText>
            </View>
            <View style={[styles.nftBadge, { backgroundColor: '#10B981' }]}>
              <Feather name="check" size={12} color="#FFFFFF" />
            </View>
          </View>
          <View style={[styles.divider, { backgroundColor: theme.border }]} />
          <View style={styles.receiptAmount}>
            <ThemedText style={[styles.amountLabel, { color: theme.textSecondary }]}>
              Amount
            </ThemedText>
            <ThemedText style={styles.amountValue}>$4.50</ThemedText>
          </View>
        </View>
        
        <ThemedText style={[styles.footnote, { color: theme.textSecondary }]}>
          Merchants love it - customers trust it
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
    color: '#4F92FD',
  },
  footnote: {
    fontSize: 14,
    fontStyle: 'italic',
    textAlign: 'center',
  },
});