import React from 'react';
import { View, Text, StyleSheet, Pressable, ScrollView } from 'react-native';
import Animated, { FadeInUp, FadeInDown } from 'react-native-reanimated';
import { Feather } from '@expo/vector-icons';
import { Colors, BlueprintColors, Spacing, BorderRadius, Typography } from '@/constants/theme';
import { CurrentDollarSource } from '@/utils/onboardingData';

interface Props {
  onSelect: (source: CurrentDollarSource) => void;
}

interface OptionItem {
  label: string;
  value: CurrentDollarSource;
}

const OPTIONS: OptionItem[] = [
  { label: 'Bank or forex bureau', value: 'formal_exchange' },
  { label: 'Someone I know who has dollars', value: 'personal_network' },
  { label: 'Online trader or app', value: 'existing_p2p' },
  { label: 'I receive them from abroad', value: 'remittance_recipient' },
  { label: "I don't \u2014 I just deal with not having them", value: 'unmet_need' },
];

export default function CurrentMethodScreen({ onSelect }: Props) {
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
          How do you usually get dollars when you need them?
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
  optionText: {
    ...Typography.body,
    flex: 1,
    lineHeight: 22,
    marginRight: Spacing.sm,
  },
});
