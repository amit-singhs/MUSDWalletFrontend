import React from 'react';
import { View, StyleSheet, Dimensions } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ThemedText } from '@/components/ThemedText';
import { useTheme } from '@/hooks/useTheme';
import { Spacing, BorderRadius } from '@/constants/theme';
import { Feather } from '@expo/vector-icons';

const { width } = Dimensions.get('window');

type FeatherIconName = 'check-circle' | 'clock' | 'gift' | 'shield' | 'check';

export default function NFTReceiptsScreen() {
  const { theme } = useTheme();
  const insets = useSafeAreaInsets();

  const benefits: { icon: FeatherIconName; text: string }[] = [
    { icon: 'check-circle', text: 'Digital proof of purchase' },
    { icon: 'clock', text: 'Permanent transaction history' },
    { icon: 'gift', text: 'Unlock loyalty rewards' },
    { icon: 'shield', text: 'Blockchain verified' },
  ];

  return (
    <View style={[styles.container, { backgroundColor: theme.background, paddingTop: insets.top + Spacing['3xl'] }]}>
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
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  content: {
    flex: 1,
    width: '100%',
    paddingHorizontal: Spacing.xl,
    alignItems: 'center',
    justifyContent: 'center',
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