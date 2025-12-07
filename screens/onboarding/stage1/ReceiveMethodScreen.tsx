import React from 'react';
import { View, Text, StyleSheet, Pressable, ScrollView } from 'react-native';
import Animated, { FadeInUp, FadeInDown } from 'react-native-reanimated';
import { Feather } from '@expo/vector-icons';
import { Colors, BlueprintColors, Spacing, BorderRadius, Typography } from '@/constants/theme';
import { ReceiveMethod } from '@/utils/onboardingData';

interface Props {
  onSelect: (method: ReceiveMethod) => void;
}

interface MethodOption {
  value: ReceiveMethod;
  label: string;
  icon: keyof typeof Feather.glyphMap;
}

const METHOD_OPTIONS: MethodOption[] = [
  { value: 'western_union', label: 'Western Union or MoneyGram', icon: 'dollar-sign' },
  { value: 'bank_transfer', label: 'Bank transfer', icon: 'credit-card' },
  { value: 'mobile_money', label: 'Mobile money (M-Pesa, etc.)', icon: 'smartphone' },
  { value: 'cash_carry', label: 'Someone brings me cash', icon: 'users' },
  { value: 'other_apps', label: 'Other apps', icon: 'layers' },
];

export default function ReceiveMethodScreen({ onSelect }: Props) {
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
          How do you usually receive money?
        </Text>
      </Animated.View>

      <View style={styles.optionsContainer}>
        {METHOD_OPTIONS.map((option, index) => (
          <Animated.View
            key={option.value}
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
              onPress={() => onSelect(option.value)}
            >
              <View style={[styles.iconContainer, { backgroundColor: `${colors.primary}20` }]}>
                <Feather name={option.icon} size={20} color={colors.primary} />
              </View>
              <Text style={[styles.optionLabel, { color: primaryTextColor }]}>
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
    paddingVertical: Spacing.lg,
    paddingHorizontal: Spacing.lg,
    borderRadius: BorderRadius.lg,
    borderWidth: 1,
    gap: Spacing.md,
  },
  iconContainer: {
    width: 40,
    height: 40,
    borderRadius: BorderRadius.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
  optionLabel: {
    flex: 1,
    ...Typography.bodyLarge,
    fontWeight: '500',
  },
});
