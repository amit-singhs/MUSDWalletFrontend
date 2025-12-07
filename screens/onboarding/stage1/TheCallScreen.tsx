import React from 'react';
import { View, Text, StyleSheet, Pressable } from 'react-native';
import Animated, { FadeIn, FadeInUp } from 'react-native-reanimated';
import { Feather } from '@expo/vector-icons';
import { Colors, BlueprintColors, Spacing, BorderRadius, Typography } from '@/constants/theme';

interface Props {
  onContinue: () => void;
}

export default function TheCallScreen({ onContinue }: Props) {
  const colors = Colors.dark;
  const primaryTextColor = BlueprintColors.paper;
  const secondaryTextColor = BlueprintColors.frost;
  const accentColor = BlueprintColors.cyan;

  return (
    <View style={styles.container}>
      <View style={styles.contentContainer}>
        <View style={styles.textContainer}>
          <Animated.Text 
            entering={FadeIn.delay(100).duration(800)}
            style={[styles.headline, { color: accentColor }]}
          >
            What if you received the full amount?
          </Animated.Text>
          
          <Animated.View 
            entering={FadeIn.delay(600).duration(600)}
            style={styles.subtextContainer}
          >
            <Text style={[styles.subtext, { color: secondaryTextColor }]}>
              Every dollar your family sends...
            </Text>
          </Animated.View>
          
          <Animated.View 
            entering={FadeIn.delay(1000).duration(600)}
            style={styles.subtextContainer}
          >
            <Text style={[styles.subtextEmphasis, { color: primaryTextColor }]}>
              ...arrives as a dollar you can spend.
            </Text>
          </Animated.View>
        </View>
      </View>

      <Animated.View 
        entering={FadeInUp.delay(1400).springify()}
        style={styles.buttonContainer}
      >
        <Pressable
          style={[styles.button, { backgroundColor: colors.primary }]}
          onPress={onContinue}
        >
          <Text style={styles.buttonText}>How?</Text>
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
    paddingTop: Spacing.xl,
    paddingBottom: Spacing['2xl'],
    justifyContent: 'space-between',
  },
  contentContainer: {
    flex: 1,
    justifyContent: 'center',
  },
  textContainer: {
    gap: Spacing['2xl'],
  },
  headline: {
    ...Typography.displayMedium,
    fontSize: 32,
    lineHeight: 42,
    textAlign: 'left',
    fontWeight: '500',
  },
  subtextContainer: {
    paddingLeft: Spacing.sm,
  },
  subtext: {
    ...Typography.titleLarge,
    fontSize: 20,
    lineHeight: 30,
  },
  subtextEmphasis: {
    ...Typography.titleLarge,
    fontSize: 20,
    lineHeight: 30,
    fontWeight: '600',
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
