import React from 'react';
import { View, Text, StyleSheet, Pressable } from 'react-native';
import Animated, { FadeIn, FadeInUp } from 'react-native-reanimated';
import { Feather } from '@expo/vector-icons';
import { useTheme } from '@/hooks/useTheme';
import { Colors, BlueprintColors, Spacing, BorderRadius, Typography } from '@/constants/theme';
import { getCurrencyName, LocalCurrency } from '@/utils/onboardingData';

interface Props {
  currency: LocalCurrency;
  showVersionA: boolean;
  onContinue: () => void;
}

export default function PivotScreen({ currency, showVersionA, onContinue }: Props) {
  const { isDark } = useTheme();
  const colors = isDark ? Colors.dark : Colors.light;
  const primaryTextColor = isDark ? BlueprintColors.paper : BlueprintColors.ink;
  const secondaryTextColor = isDark ? BlueprintColors.frost : BlueprintColors.graphite;
  const accentColor = isDark ? BlueprintColors.cyan : BlueprintColors.azure;

  const currencyName = getCurrencyName(currency);

  return (
    <View style={styles.container}>
      <View style={styles.contentContainer}>
        {showVersionA ? (
          <Animated.View entering={FadeIn.delay(100).duration(600)} style={styles.textContainer}>
            <Text style={[styles.headline, { color: primaryTextColor }]}>
              What if you could hold dollars on your phone?
            </Text>
            
            <View style={styles.taglineContainer}>
              <Text style={[styles.tagline, { color: accentColor }]}>
                Real dollars. Yours. Stable.
              </Text>
            </View>

            <View style={styles.benefitsContainer}>
              <Text style={[styles.benefit, { color: secondaryTextColor }]}>
                Buy them when you want.
              </Text>
              <Text style={[styles.benefit, { color: secondaryTextColor }]}>
                Send them in seconds.
              </Text>
              <Text style={[styles.benefit, { color: secondaryTextColor }]}>
                Sell them when you need{' '}
                <Text style={{ color: colors.primary }}>{currencyName}</Text>.
              </Text>
            </View>
          </Animated.View>
        ) : (
          <Animated.View entering={FadeIn.delay(100).duration(600)} style={styles.textContainer}>
            <Text style={[styles.headline, { color: primaryTextColor }]}>
              This app lets you hold dollars on your phone.
            </Text>
            
            <View style={styles.taglineContainer}>
              <Text style={[styles.tagline, { color: accentColor }]}>
                Real dollars. Yours. Stable.
              </Text>
            </View>

            <View style={styles.benefitsContainer}>
              <Text style={[styles.benefit, { color: secondaryTextColor }]}>
                Buy them from other people.
              </Text>
              <Text style={[styles.benefit, { color: secondaryTextColor }]}>
                Send them in seconds.
              </Text>
              <Text style={[styles.benefit, { color: secondaryTextColor }]}>
                Sell them when you need{' '}
                <Text style={{ color: colors.primary }}>{currencyName}</Text>.
              </Text>
            </View>
          </Animated.View>
        )}
      </View>

      <Animated.View 
        entering={FadeInUp.delay(600).springify()}
        style={styles.buttonContainer}
      >
        <Pressable
          style={[styles.button, { backgroundColor: colors.primary }]}
          onPress={onContinue}
        >
          <Text style={styles.buttonText}>Show me</Text>
          <Feather name="arrow-right" size={20} color="#FFFFFF" />
        </Pressable>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: Spacing.xl,
    paddingTop: Spacing['4xl'],
    paddingBottom: Spacing['2xl'],
    justifyContent: 'space-between',
  },
  contentContainer: {
    flex: 1,
    justifyContent: 'center',
  },
  textContainer: {
    gap: Spacing.xl,
  },
  headline: {
    ...Typography.displayMedium,
    fontSize: 28,
    lineHeight: 38,
    textAlign: 'left',
  },
  taglineContainer: {
    paddingVertical: Spacing.sm,
  },
  tagline: {
    ...Typography.titleLarge,
    fontSize: 20,
    fontWeight: '500',
  },
  benefitsContainer: {
    gap: Spacing.sm,
  },
  benefit: {
    ...Typography.bodyLarge,
    lineHeight: 28,
  },
  buttonContainer: {
    paddingTop: Spacing.xl,
  },
  button: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: Spacing.lg,
    borderRadius: BorderRadius.lg,
    gap: Spacing.sm,
  },
  buttonText: {
    ...Typography.button,
    color: '#FFFFFF',
  },
});
