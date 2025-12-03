import React from 'react';
import { View, Text, StyleSheet, Pressable, Platform } from 'react-native';
import Animated, { FadeInUp, FadeInDown } from 'react-native-reanimated';
import { Feather } from '@expo/vector-icons';
import { useTheme } from '@/hooks/useTheme';
import { Colors, BlueprintColors, Spacing, BorderRadius, Typography } from '@/constants/theme';
import { SUPPORTED_CURRENCIES, LocalCurrency, CurrencyInfo } from '@/utils/onboardingData';

interface Props {
  onSelect: (currency: LocalCurrency) => void;
}

export default function CurrencySelectionScreen({ onSelect }: Props) {
  const { isDark } = useTheme();
  const colors = isDark ? Colors.dark : Colors.light;
  const primaryTextColor = isDark ? BlueprintColors.paper : BlueprintColors.ink;
  const secondaryTextColor = isDark ? BlueprintColors.frost : BlueprintColors.graphite;
  const cardBg = isDark ? `${BlueprintColors.midnight}CC` : `${BlueprintColors.paper}F0`;
  const cardBorder = isDark ? `${BlueprintColors.cyan}30` : `${BlueprintColors.azure}20`;

  const handleSelect = (currency: CurrencyInfo) => {
    onSelect(currency.code);
  };

  const handleOther = () => {
    onSelect('OTHER');
  };

  return (
    <View style={styles.container}>
      <Animated.View 
        entering={FadeInDown.delay(100).springify()}
        style={styles.questionContainer}
      >
        <Text style={[styles.question, { color: primaryTextColor }]}>
          What currency do you earn in?
        </Text>
      </Animated.View>

      <View style={styles.optionsContainer}>
        {SUPPORTED_CURRENCIES.map((currency, index) => (
          <Animated.View
            key={currency.code}
            entering={FadeInUp.delay(200 + index * 80).springify()}
          >
            <Pressable
              style={({ pressed }) => [
                styles.optionButton,
                { 
                  backgroundColor: pressed ? `${colors.primary}15` : cardBg,
                  borderColor: pressed ? colors.primary : cardBorder,
                },
              ]}
              onPress={() => handleSelect(currency)}
            >
              <Text style={styles.flag}>{currency.flag}</Text>
              <Text style={[styles.currencyName, { color: primaryTextColor }]}>
                {currency.name}
              </Text>
              <Feather name="chevron-right" size={20} color={secondaryTextColor} />
            </Pressable>
          </Animated.View>
        ))}

        <Animated.View
          entering={FadeInUp.delay(200 + SUPPORTED_CURRENCIES.length * 80).springify()}
        >
          <Pressable
            style={({ pressed }) => [
              styles.optionButton,
              { 
                backgroundColor: pressed ? `${colors.primary}15` : cardBg,
                borderColor: pressed ? colors.primary : cardBorder,
              },
            ]}
            onPress={handleOther}
          >
            <View style={[styles.otherIcon, { backgroundColor: `${colors.primary}20` }]}>
              <Feather name="globe" size={18} color={colors.primary} />
            </View>
            <Text style={[styles.currencyName, { color: primaryTextColor }]}>
              Other
            </Text>
            <Feather name="chevron-right" size={20} color={secondaryTextColor} />
          </Pressable>
        </Animated.View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: Spacing.xl,
    paddingTop: Spacing['3xl'],
    justifyContent: 'flex-start',
  },
  questionContainer: {
    marginBottom: Spacing['3xl'],
  },
  question: {
    ...Typography.displayMedium,
    fontSize: 28,
    lineHeight: 36,
    textAlign: 'left',
  },
  optionsContainer: {
    gap: Spacing.md,
  },
  optionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: Spacing.lg,
    paddingHorizontal: Spacing.lg,
    borderRadius: BorderRadius.lg,
    borderWidth: 1,
    gap: Spacing.md,
  },
  flag: {
    fontSize: 28,
  },
  otherIcon: {
    width: 36,
    height: 36,
    borderRadius: BorderRadius.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
  currencyName: {
    flex: 1,
    ...Typography.bodyLarge,
    fontWeight: '500',
  },
});
