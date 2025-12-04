import React, { useState } from 'react';
import { View, Text, StyleSheet, Pressable, ScrollView } from 'react-native';
import Animated, { FadeInUp, FadeInDown } from 'react-native-reanimated';
import { Feather } from '@expo/vector-icons';
import { Colors, BlueprintColors, Spacing, BorderRadius, Typography } from '@/constants/theme';
import { PainPoint } from '@/utils/onboardingData';

interface Props {
  onContinue: (painPoints: PainPoint[]) => void;
}

interface OptionItem {
  label: string;
  value: PainPoint;
}

const OPTIONS: OptionItem[] = [
  { label: 'Saved money, then watched it buy less over time', value: 'inflation_loss' },
  { label: "Needed dollars but couldn't get them easily", value: 'access_difficulty' },
  { label: 'Lost money to a bad exchange or scam', value: 'scam_victim' },
  { label: 'Sent money and it took days to arrive', value: 'slow_transfers' },
  { label: 'Worried about money sitting in a bank', value: 'bank_distrust' },
];

export default function PainPointsScreen({ onContinue }: Props) {
  const colors = Colors.dark;
  const primaryTextColor = BlueprintColors.paper;
  const secondaryTextColor = BlueprintColors.frost;
  const cardBg = `${BlueprintColors.midnight}CC`;
  const cardBorder = `${BlueprintColors.cyan}30`;

  const [selected, setSelected] = useState<Set<PainPoint>>(new Set());
  const [noneSelected, setNoneSelected] = useState(false);

  const hasSelection = selected.size > 0 || noneSelected;

  const toggleOption = (value: PainPoint) => {
    const newSelected = new Set(selected);
    if (newSelected.has(value)) {
      newSelected.delete(value);
    } else {
      newSelected.add(value);
    }
    setSelected(newSelected);
    setNoneSelected(false);
  };

  const toggleNone = () => {
    if (noneSelected) {
      setNoneSelected(false);
    } else {
      setNoneSelected(true);
      setSelected(new Set());
    }
  };

  const handleContinue = () => {
    if (noneSelected) {
      onContinue(['none']);
    } else {
      onContinue(Array.from(selected));
    }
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
          Have any of these happened to you?
        </Text>
        <Text style={[styles.subtitle, { color: secondaryTextColor }]}>
          Select all that apply.
        </Text>
      </Animated.View>

      <View style={styles.optionsContainer}>
        {OPTIONS.map((option, index) => {
          const isChecked = selected.has(option.value);
          return (
            <Animated.View
              key={option.value}
              entering={FadeInUp.delay(200 + index * 60).springify()}
            >
              <Pressable
                style={({ pressed }) => [
                  styles.optionButton,
                  { 
                    backgroundColor: isChecked ? `${colors.primary}15` : (pressed ? `${colors.primary}08` : cardBg),
                    borderColor: isChecked ? colors.primary : cardBorder,
                  },
                ]}
                onPress={() => toggleOption(option.value)}
              >
                <View style={[
                  styles.checkbox,
                  { 
                    borderColor: isChecked ? colors.primary : secondaryTextColor,
                    backgroundColor: isChecked ? colors.primary : 'transparent',
                  }
                ]}>
                  {isChecked ? (
                    <Feather name="check" size={14} color="#FFFFFF" />
                  ) : null}
                </View>
                <Text style={[styles.optionText, { color: primaryTextColor }]}>
                  {option.label}
                </Text>
              </Pressable>
            </Animated.View>
          );
        })}

        <Animated.View
          entering={FadeInUp.delay(200 + OPTIONS.length * 60).springify()}
        >
          <Pressable
            style={({ pressed }) => [
              styles.optionButton,
              styles.noneOption,
              { 
                backgroundColor: noneSelected ? `${secondaryTextColor}20` : (pressed ? `${secondaryTextColor}10` : cardBg),
                borderColor: noneSelected ? secondaryTextColor : cardBorder,
              },
            ]}
            onPress={toggleNone}
          >
            <View style={[
              styles.checkbox,
              { 
                borderColor: noneSelected ? secondaryTextColor : secondaryTextColor,
                backgroundColor: noneSelected ? secondaryTextColor : 'transparent',
              }
            ]}>
              {noneSelected ? (
                <Feather name="check" size={14} color="#FFFFFF" />
              ) : null}
            </View>
            <Text style={[styles.optionText, { color: secondaryTextColor }]}>
              None of these
            </Text>
          </Pressable>
        </Animated.View>
      </View>

      {hasSelection ? (
        <Animated.View
          entering={FadeInUp.springify()}
          style={styles.continueContainer}
        >
          <Pressable
            style={[styles.continueButton, { backgroundColor: colors.primary }]}
            onPress={handleContinue}
          >
            <Text style={styles.continueText}>Continue</Text>
            <Feather name="arrow-right" size={20} color="#FFFFFF" />
          </Pressable>
        </Animated.View>
      ) : null}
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
    fontSize: 26,
    lineHeight: 34,
    textAlign: 'left',
  },
  subtitle: {
    ...Typography.body,
    marginTop: Spacing.sm,
  },
  optionsContainer: {
    gap: Spacing.sm,
  },
  optionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: Spacing.md,
    paddingHorizontal: Spacing.md,
    borderRadius: BorderRadius.lg,
    borderWidth: 1,
    gap: Spacing.md,
  },
  noneOption: {
    marginTop: Spacing.md,
  },
  checkbox: {
    width: 22,
    height: 22,
    borderRadius: BorderRadius.xs,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  optionText: {
    ...Typography.body,
    flex: 1,
    lineHeight: 22,
  },
  continueContainer: {
    marginTop: Spacing['2xl'],
    paddingTop: Spacing.md,
  },
  continueButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: Spacing.lg,
    borderRadius: BorderRadius.lg,
    gap: Spacing.sm,
  },
  continueText: {
    ...Typography.button,
    color: '#FFFFFF',
  },
});
