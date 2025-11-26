import React from 'react';
import { View, StyleSheet, Dimensions } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ThemedText } from '@/components/ThemedText';
import { useTheme } from '@/hooks/useTheme';
import { Spacing, BorderRadius } from '@/constants/theme';
import { Feather } from '@expo/vector-icons';

const { width } = Dimensions.get('window');

type FeatherIconName = 'shield' | 'zap' | 'lock' | 'trending-up';

export default function DigitalDollarsScreen() {
  const { theme } = useTheme();
  const insets = useSafeAreaInsets();

  const features: { icon: FeatherIconName; text: string }[] = [
    { icon: 'shield', text: 'USD-pegged stablecoin' },
    { icon: 'zap', text: 'Instant transactions' },
    { icon: 'lock', text: 'Secured on Bitcoin Cash' },
    { icon: 'trending-up', text: 'Optional savings with APY' },
  ];

  return (
    <View style={[styles.container, { backgroundColor: theme.background, paddingTop: insets.top + Spacing['3xl'] }]}>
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
    width: '100%',
    paddingHorizontal: Spacing.xl,
    paddingVertical: Spacing.xl,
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
  },
  valueDescription: {
    fontSize: 14,
  },
});