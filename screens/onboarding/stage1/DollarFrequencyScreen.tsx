import React from 'react';
import { View, Text, StyleSheet, Pressable, ScrollView } from 'react-native';
import Animated, { FadeInUp, FadeInDown } from 'react-native-reanimated';
import { Feather } from '@expo/vector-icons';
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
  const colors = Colors.dark;
  const primaryTextColor = BlueprintColors.paper;
  const secondaryTextColor = BlueprintColors.frost;
  const cardBg = `${BlueprintColors.midnight}CC`;
  const cardBorder = `${BlueprintColors.cyan}30`;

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
