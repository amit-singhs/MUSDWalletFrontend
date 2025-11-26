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
import { Spacing, BorderRadius, Elevation } from "@/constants/theme";

interface CardProps {
  elevation?: 'level1' | 'level2' | 'level3' | 'level4' | 'small' | 'medium' | 'large';
  variant?: 'elevated' | 'outlined';
  onPress?: () => void;
  children?: React.ReactNode;
  style?: any;
}

const springConfig: WithSpringConfig = {
  damping: 15,
  mass: 0.3,
  stiffness: 150,
  overshootClamping: true,
  energyThreshold: 0.001,
};

const getElevationStyle = (elevation: CardProps['elevation']) => {
  switch (elevation) {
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
  const { theme } = useTheme();
  const scale = useSharedValue(1);

  const elevationStyle = variant === 'elevated' ? getElevationStyle(elevation) : {};
  const outlinedStyle = variant === 'outlined' ? {
    borderWidth: 1,
    borderColor: theme.border,
  } : {};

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
        Elevated card content
      </ThemedText>
    </>
  );

  if (onPress) {
    return (
      <AnimatedPressable
        onPress={handlePress}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        style={[
          styles.cardOuter,
          elevationStyle,
          outlinedStyle,
          animatedStyle,
        ]}
      >
        <View
          style={[
            styles.cardInner,
            { backgroundColor: theme.surface },
            style,
          ]}
        >
          {cardContent}
        </View>
      </AnimatedPressable>
    );
  }

  return (
    <View
      style={[
        styles.cardOuter,
        elevationStyle,
        outlinedStyle,
      ]}
    >
      <View
        style={[
          styles.cardInner,
          { backgroundColor: theme.surface },
          style,
        ]}
      >
        {cardContent}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  cardOuter: {
    borderRadius: BorderRadius.sm,
    backgroundColor: 'transparent',
  },
  cardInner: {
    borderRadius: BorderRadius.sm,
    overflow: 'hidden',
  },
  cardTitle: {
    marginBottom: Spacing.sm,
  },
  cardDescription: {
    opacity: 0.7,
  },
});
