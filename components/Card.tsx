import React from "react";
import { StyleSheet, Pressable, View, Platform } from "react-native";
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  WithSpringConfig,
} from "react-native-reanimated";
import * as Haptics from 'expo-haptics';

import { ThemedText } from "@/components/ThemedText";
import { useTheme } from "@/hooks/useTheme";
import { Spacing, BorderRadius, Elevation, Colors, GlassEffect, Animation } from "@/constants/theme";

interface CardProps {
  elevation?: 'level0' | 'level1' | 'level2' | 'level3' | 'level4' | 'small' | 'medium' | 'large';
  variant?: 'elevated' | 'outlined' | 'glass';
  onPress?: () => void;
  children?: React.ReactNode;
  style?: any;
}

const springConfig: WithSpringConfig = {
  damping: Animation.spring.damping,
  mass: 0.3,
  stiffness: Animation.spring.stiffness,
  overshootClamping: true,
};

const getElevationStyle = (elevation: CardProps['elevation']) => {
  switch (elevation) {
    case 'level0':
      return Elevation.level0;
    case 'level1':
    case 'small':
      return Elevation.level1;
    case 'level2':
    case 'medium':
      return Elevation.level2;
    case 'level3':
    case 'large':
      return Elevation.level3;
    case 'level4':
      return Elevation.level4;
    default:
      return Elevation.level1;
  }
};

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

export function Card({ elevation = 'level1', variant = 'elevated', onPress, children, style }: CardProps) {
  const { theme, isDark } = useTheme();
  const colors = isDark ? Colors.dark : Colors.light;
  const scale = useSharedValue(1);

  const glassStyle = isDark ? GlassEffect.dark : GlassEffect.light;

  const getVariantStyle = () => {
    switch (variant) {
      case 'glass':
        return {
          backgroundColor: glassStyle.backgroundColor,
          borderColor: glassStyle.borderColor,
          borderWidth: glassStyle.borderWidth,
        };
      case 'outlined':
        return {
          backgroundColor: 'transparent',
          borderWidth: 1,
          borderColor: colors.border,
        };
      case 'elevated':
      default:
        return {
          backgroundColor: theme.surface,
          ...getElevationStyle(elevation),
        };
    }
  };

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const handlePressIn = () => {
    scale.value = withSpring(0.98, springConfig);
  };

  const handlePressOut = () => {
    scale.value = withSpring(1, springConfig);
  };

  const handlePress = () => {
    if (onPress) {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      onPress();
    }
  };

  const cardContent = children || (
    <>
      <ThemedText type="h4" style={styles.cardTitle}>
        Card
      </ThemedText>
      <ThemedText type="small" style={styles.cardDescription}>
        Card content
      </ThemedText>
    </>
  );

  const variantStyles = getVariantStyle();

  if (onPress) {
    return (
      <AnimatedPressable
        onPress={handlePress}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        style={[
          styles.cardOuter,
          variantStyles,
          animatedStyle,
        ]}
      >
        <View style={[styles.cardInner, style]}>
          {cardContent}
        </View>
      </AnimatedPressable>
    );
  }

  return (
    <View style={[styles.cardOuter, variantStyles]}>
      <View style={[styles.cardInner, style]}>
        {cardContent}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  cardOuter: {
    borderRadius: BorderRadius.md,
    overflow: 'hidden',
  },
  cardInner: {
    borderRadius: BorderRadius.md,
    overflow: 'hidden',
  },
  cardTitle: {
    marginBottom: Spacing.sm,
  },
  cardDescription: {
    opacity: 0.7,
  },
});
