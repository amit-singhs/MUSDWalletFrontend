import React from 'react';
import { View, Text, StyleSheet, Pressable } from 'react-native';
import Animated, { FadeInUp, FadeInDown } from 'react-native-reanimated';
import { Feather } from '@expo/vector-icons';
import { useTheme } from '@/hooks/useTheme';
import { Colors, BlueprintColors, Spacing, BorderRadius, Typography } from '@/constants/theme';
import { DollarNeedFrequency } from '@/utils/onboardingData';

interface Props {
  onSelect: (frequency: DollarNeedFrequency) => void;
}

interface OptionItem {
  label: string;
  description: string;
  value: DollarNeedFrequency;
}

const OPTIONS: OptionItem[] = [
  { 
    label: 'Often', 
    description: 'for work, suppliers, or regular expenses',
    value: 'frequent' 
  },
  { 
    label: 'Sometimes', 
    description: 'for occasional purchases or travel',
    value: 'occasional' 
  },
  { 
    label: 'Rarely', 
    description: 'just want to save in something stable',
    value: 'savings_only' 
  },
  { 
    label: 'Never needed them before', 
    description: '',
    value: 'new_to_dollars' 
  },
];

export default function DollarFrequencyScreen({ onSelect }: Props) {
  const { isDark } = useTheme();
  const colors = isDark ? Colors.dark : Colors.light;
  const primaryTextColor = isDark ? BlueprintColors.paper : BlueprintColors.ink;
  const secondaryTextColor = isDark ? BlueprintColors.frost : BlueprintColors.graphite;
  const cardBg = isDark ? `${BlueprintColors.midnight}CC` : `${BlueprintColors.paper}F0`;
  const cardBorder = isDark ? `${BlueprintColors.cyan}30` : `${BlueprintColors.azure}20`;

  return (
    <View style={styles.container}>
      <Animated.View 
        entering={FadeInDown.delay(100).springify()}
        style={styles.questionContainer}
      >
        <Text style={[styles.question, { color: primaryTextColor }]}>
          How often do you need dollars?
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
              <View style={styles.optionContent}>
                <Text style={[styles.optionLabel, { color: primaryTextColor }]}>
                  {option.label}
                </Text>
                {option.description ? (
                  <Text style={[styles.optionDescription, { color: secondaryTextColor }]}>
                    {option.description}
                  </Text>
                ) : null}
              </View>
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
  optionContent: {
    flex: 1,
    marginRight: Spacing.md,
  },
  optionLabel: {
    ...Typography.bodyLarge,
    fontWeight: '600',
  },
  optionDescription: {
    ...Typography.bodySmall,
    marginTop: 2,
  },
});
