import React from 'react';
import { View, Text, StyleSheet, Pressable } from 'react-native';
import Animated, { FadeInUp, FadeInDown } from 'react-native-reanimated';
import { Feather } from '@expo/vector-icons';
import { useTheme } from '@/hooks/useTheme';
import { Colors, BlueprintColors, Spacing, BorderRadius, Typography } from '@/constants/theme';
import { DevaluationAwareness, getCurrencyName, LocalCurrency } from '@/utils/onboardingData';

interface Props {
  currency: LocalCurrency;
  onSelect: (awareness: DevaluationAwareness) => void;
}

interface OptionItem {
  label: string;
  value: DevaluationAwareness;
}

const OPTIONS: OptionItem[] = [
  { label: 'Yes, a lot', value: 'high' },
  { label: 'Yes, some', value: 'moderate' },
  { label: 'Not really', value: 'low' },
  { label: "I don't know", value: 'unaware' },
];

export default function DevaluationScreen({ currency, onSelect }: Props) {
  const { isDark } = useTheme();
  const colors = isDark ? Colors.dark : Colors.light;
  const primaryTextColor = isDark ? BlueprintColors.paper : BlueprintColors.ink;
  const secondaryTextColor = isDark ? BlueprintColors.frost : BlueprintColors.graphite;
  const cardBg = isDark ? `${BlueprintColors.midnight}CC` : `${BlueprintColors.paper}F0`;
  const cardBorder = isDark ? `${BlueprintColors.cyan}30` : `${BlueprintColors.azure}20`;

  const currencyName = getCurrencyName(currency);

  return (
    <View style={styles.container}>
      <Animated.View 
        entering={FadeInDown.delay(100).springify()}
        style={styles.questionContainer}
      >
        <Text style={[styles.question, { color: primaryTextColor }]}>
          In the last year, has the{' '}
          <Text style={{ color: colors.primary }}>{currencyName}</Text>
          {' '}lost value against the dollar?
        </Text>
      </Animated.View>

      <View style={styles.optionsContainer}>
        {OPTIONS.map((option, index) => (
          <Animated.View
            key={option.value}
            entering={FadeInUp.delay(250 + index * 80).springify()}
          >
            <Pressable
              style={({ pressed }) => [
                styles.optionButton,
                { 
                  backgroundColor: pressed ? `${colors.primary}15` : cardBg,
                  borderColor: pressed ? colors.primary : cardBorder,
                },
              ]}
              onPress={() => onSelect(option.value)}
            >
              <Text style={[styles.optionText, { color: primaryTextColor }]}>
                {option.label}
              </Text>
              <Feather name="chevron-right" size={20} color={secondaryTextColor} />
            </Pressable>
          </Animated.View>
        ))}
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
    justifyContent: 'space-between',
    paddingVertical: Spacing.lg,
    paddingHorizontal: Spacing.lg,
    borderRadius: BorderRadius.lg,
    borderWidth: 1,
  },
  optionText: {
    ...Typography.bodyLarge,
    fontWeight: '500',
    flex: 1,
  },
});
