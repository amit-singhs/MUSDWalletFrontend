import React from 'react';
import { View, Text, StyleSheet, Pressable } from 'react-native';
import Animated, { FadeIn, FadeInUp } from 'react-native-reanimated';
import { Feather } from '@expo/vector-icons';
import { Colors, BlueprintColors, Spacing, BorderRadius, Typography } from '@/constants/theme';

interface Props {
  onWantThis: () => void;
  onHaveQuestions: () => void;
}

export default function SolutionScreen({ onWantThis, onHaveQuestions }: Props) {
  const colors = Colors.dark;
  const primaryTextColor = BlueprintColors.paper;
  const secondaryTextColor = BlueprintColors.frost;
  const accentColor = BlueprintColors.cyan;

  const benefits = [
    'No middleman banks taking fees',
    'No bad exchange rates eating your money',
    'Dollars arrive in seconds, not days',
  ];

  const steps = [
    'You share your dollar name with family',
    'They send dollars directly to you',
    'You receive 100% of what they send',
  ];

  return (
    <View style={styles.container}>
      <View style={styles.contentContainer}>
        <Animated.View entering={FadeIn.delay(100).duration(600)} style={styles.textContainer}>
          <Text style={[styles.headline, { color: primaryTextColor }]}>
            Your family sends you dollars directly
          </Text>

          <View style={styles.benefitsContainer}>
            {benefits.map((benefit, index) => (
              <Animated.View 
                key={index}
                entering={FadeIn.delay(300 + index * 150).duration(400)}
                style={styles.benefitRow}
              >
                <Feather name="check" size={20} color={accentColor} />
                <Text style={[styles.benefitText, { color: secondaryTextColor }]}>
                  {benefit}
                </Text>
              </Animated.View>
            ))}
          </View>

          <Animated.View 
            entering={FadeIn.delay(800).duration(500)}
            style={styles.howItWorksContainer}
          >
            <Text style={[styles.howItWorksTitle, { color: accentColor }]}>
              How it works
            </Text>
            
            <View style={styles.stepsContainer}>
              {steps.map((step, index) => (
                <Animated.View 
                  key={index}
                  entering={FadeIn.delay(1000 + index * 150).duration(400)}
                  style={styles.stepRow}
                >
                  <View style={[styles.stepNumber, { backgroundColor: colors.surfaceVariant }]}>
                    <Text style={[styles.stepNumberText, { color: accentColor }]}>
                      {index + 1}
                    </Text>
                  </View>
                  <Text style={[styles.stepText, { color: primaryTextColor }]}>
                    {step}
                  </Text>
                </Animated.View>
              ))}
            </View>
          </Animated.View>
        </Animated.View>
      </View>

      <Animated.View 
        entering={FadeInUp.delay(1500).springify()}
        style={styles.buttonContainer}
      >
        <Pressable
          style={[styles.primaryButton, { backgroundColor: colors.primary }]}
          onPress={onWantThis}
        >
          <Text style={styles.primaryButtonText}>I want this</Text>
          <Feather name="arrow-right" size={20} color="#FFFFFF" />
        </Pressable>
        
        <Pressable
          style={[styles.secondaryButton, { borderColor: colors.primary }]}
          onPress={onHaveQuestions}
        >
          <Text style={[styles.secondaryButtonText, { color: colors.primary }]}>
            I have questions
          </Text>
        </Pressable>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: Spacing.xl,
    paddingTop: Spacing.xl,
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
  benefitsContainer: {
    gap: Spacing.md,
  },
  benefitRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
  },
  benefitText: {
    ...Typography.bodyLarge,
    flex: 1,
  },
  howItWorksContainer: {
    gap: Spacing.lg,
    marginTop: Spacing.md,
  },
  howItWorksTitle: {
    ...Typography.titleMedium,
    fontWeight: '500',
  },
  stepsContainer: {
    gap: Spacing.md,
  },
  stepRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
  },
  stepNumber: {
    width: 28,
    height: 28,
    borderRadius: BorderRadius.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepNumberText: {
    ...Typography.body,
    fontWeight: '600',
  },
  stepText: {
    ...Typography.body,
    flex: 1,
  },
  buttonContainer: {
    paddingTop: Spacing.xl,
    gap: Spacing.md,
  },
  primaryButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: Spacing.lg,
    borderRadius: BorderRadius.lg,
    gap: Spacing.sm,
  },
  primaryButtonText: {
    ...Typography.button,
    color: '#FFFFFF',
  },
  secondaryButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: Spacing.lg,
    borderRadius: BorderRadius.lg,
    borderWidth: 1.5,
  },
  secondaryButtonText: {
    ...Typography.button,
  },
});
