import React from 'react';
import { View, Text, StyleSheet, Pressable, ScrollView } from 'react-native';
import Animated, { FadeInUp, FadeInDown } from 'react-native-reanimated';
import { Feather } from '@expo/vector-icons';
import { Colors, BlueprintColors, Spacing, BorderRadius, Typography } from '@/constants/theme';
import { SUPPORTED_CURRENCIES, LocalCurrency, CurrencyInfo } from '@/utils/onboardingData';

interface Props {
  onSelect: (currency: LocalCurrency) => void;
}

export default function CurrencySelectionScreen({ onSelect }: Props) {
  const colors = Colors.dark;
  const primaryTextColor = BlueprintColors.paper;
  const secondaryTextColor = BlueprintColors.frost;
  const cardBg = `${BlueprintColors.midnight}CC`;
  const cardBorder = `${BlueprintColors.cyan}30`;

  const handleSelect = (currency: CurrencyInfo) => {
    onSelect(currency.code);
  };

  const handleOther = () => {
    onSelect('OTHER');
  };

  return (
    <ScrollView 
      style={styles.container}
      contentContainerStyle={styles.contentContainer}
      showsVerticalScrollIndicator={false}
    >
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
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  contentContainer: {
    paddingHorizontal: Spacing.xl,
    paddingTop: Spacing.xl,
    paddingBottom: Spacing['2xl'],
  },
  questionContainer: {
    marginBottom: Spacing.xl,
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
