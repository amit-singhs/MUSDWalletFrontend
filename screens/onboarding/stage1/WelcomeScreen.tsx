import React, { useEffect } from 'react';
import { View, Text, StyleSheet, Pressable } from 'react-native';
import Animated, { 
  FadeIn, 
  FadeInUp,
  useSharedValue,
  useAnimatedStyle,
  withRepeat,
  withSequence,
  withTiming,
  withDelay,
  withSpring,
  Easing,
} from 'react-native-reanimated';
import { Feather } from '@expo/vector-icons';
import { Colors, BlueprintColors, Spacing, BorderRadius, Typography } from '@/constants/theme';

interface Props {
  dollarName: string;
  onContinue: () => void;
}

export default function WelcomeScreen({ dollarName, onContinue }: Props) {
  const colors = Colors.dark;
  const primaryTextColor = BlueprintColors.paper;
  const secondaryTextColor = BlueprintColors.frost;
  const accentColor = BlueprintColors.cyan;

  const celebrationScale = useSharedValue(0);
  const celebrationOpacity = useSharedValue(0);
  const glowScale = useSharedValue(1);
  const nameScale = useSharedValue(0.8);

  useEffect(() => {
    celebrationScale.value = withDelay(
      200,
      withSpring(1, { damping: 12, stiffness: 100 })
    );
    celebrationOpacity.value = withDelay(
      200,
      withTiming(1, { duration: 400 })
    );
    nameScale.value = withDelay(
      400,
      withSpring(1, { damping: 10, stiffness: 80 })
    );
    
    glowScale.value = withDelay(
      600,
      withRepeat(
        withSequence(
          withTiming(1.1, { duration: 1500, easing: Easing.inOut(Easing.ease) }),
          withTiming(1, { duration: 1500, easing: Easing.inOut(Easing.ease) })
        ),
        -1,
        true
      )
    );
  }, []);

  const celebrationStyle = useAnimatedStyle(() => ({
    transform: [{ scale: celebrationScale.value }],
    opacity: celebrationOpacity.value,
  }));

  const glowStyle = useAnimatedStyle(() => ({
    transform: [{ scale: glowScale.value }],
  }));

  const nameStyle = useAnimatedStyle(() => ({
    transform: [{ scale: nameScale.value }],
  }));

  const formattedName = dollarName.startsWith('$') ? dollarName : `$${dollarName}`;

  return (
    <View style={styles.container}>
      <View style={styles.contentContainer}>
        <Animated.View style={[styles.celebrationContainer, celebrationStyle]}>
          <Animated.View style={[styles.glowCircle, { backgroundColor: `${accentColor}15` }, glowStyle]} />
          <View style={[styles.checkCircle, { backgroundColor: colors.success }]}>
            <Feather name="check" size={32} color="#FFFFFF" />
          </View>
        </Animated.View>

        <Animated.View entering={FadeIn.delay(300).duration(500)} style={styles.textContainer}>
          <Text style={[styles.headline, { color: primaryTextColor }]}>
            Welcome, {formattedName}
          </Text>
          <Text style={[styles.subtext, { color: secondaryTextColor }]}>
            You're ready to receive dollars from family.
          </Text>
        </Animated.View>

        <Animated.View style={[styles.nameCardContainer, nameStyle]}>
          <View style={[styles.nameCard, { borderColor: colors.primary }]}>
            <Text style={[styles.nameLabel, { color: secondaryTextColor }]}>
              Your dollar name
            </Text>
            <Text style={[styles.dollarName, { color: accentColor }]}>
              {formattedName}
            </Text>
          </View>
        </Animated.View>

        <Animated.View entering={FadeIn.delay(600).duration(400)} style={styles.nextStepContainer}>
          <View style={[styles.nextStepBadge, { backgroundColor: `${colors.primary}15` }]}>
            <Feather name="users" size={16} color={colors.primary} />
            <Text style={[styles.nextStepText, { color: secondaryTextColor }]}>
              Next: Add your family members who send you money.
            </Text>
          </View>
        </Animated.View>
      </View>

      <Animated.View 
        entering={FadeInUp.delay(800).springify()}
        style={styles.buttonContainer}
      >
        <Pressable
          style={[styles.button, { backgroundColor: colors.primary }]}
          onPress={onContinue}
        >
          <Text style={styles.buttonText}>Get started</Text>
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
    alignItems: 'center',
    gap: Spacing.xl,
  },
  celebrationContainer: {
    width: 100,
    height: 100,
    alignItems: 'center',
    justifyContent: 'center',
  },
  glowCircle: {
    position: 'absolute',
    width: 120,
    height: 120,
    borderRadius: BorderRadius.full,
  },
  checkCircle: {
    width: 72,
    height: 72,
    borderRadius: BorderRadius.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
  textContainer: {
    alignItems: 'center',
    gap: Spacing.sm,
  },
  headline: {
    ...Typography.displayMedium,
    fontSize: 28,
    lineHeight: 36,
    textAlign: 'center',
  },
  subtext: {
    ...Typography.bodyLarge,
    textAlign: 'center',
    lineHeight: 26,
  },
  nameCardContainer: {
    width: '100%',
  },
  nameCard: {
    alignItems: 'center',
    paddingVertical: Spacing.xl,
    paddingHorizontal: Spacing.xl,
    borderRadius: BorderRadius.xl,
    borderWidth: 2,
    backgroundColor: `${BlueprintColors.midnight}CC`,
    gap: Spacing.sm,
  },
  nameLabel: {
    ...Typography.caption,
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  dollarName: {
    ...Typography.displayLarge,
    fontSize: 40,
    fontWeight: '500',
    letterSpacing: 0, // Fixed: was negative, caused clipping
  },
  nextStepContainer: {
    paddingTop: Spacing.md,
  },
  nextStepBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.md,
    borderRadius: BorderRadius.full,
    gap: Spacing.sm,
  },
  nextStepText: {
    ...Typography.body,
    flex: 1,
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
