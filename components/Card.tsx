import React from "react";
import { StyleSheet, Pressable } from "react-native";
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  WithSpringConfig,
} from "react-native-reanimated";

import { ThemedText } from "@/components/ThemedText";
import { useTheme } from "@/hooks/useTheme";
import { Spacing, BorderRadius } from "@/constants/theme";

interface CardProps {
  elevation: 'small' | 'medium' | 'large';
  onPress?: () => void;
  children?: React.ReactNode;
}

const springConfig: WithSpringConfig = {
  damping: 15,
  mass: 0.3,
  stiffness: 150,
  overshootClamping: true,
  energyThreshold: 0.001,
};

const getBackgroundColorForElevation = (
  elevation: 'small' | 'medium' | 'large',
  theme: any,
): string => {
  switch (elevation) {
    case 'small':
      return theme.backgroundDefault;
    case 'medium':
      return theme.backgroundSecondary;
    case 'large':
      return theme.backgroundTertiary;
    default:
      return theme.backgroundRoot;
  }
};

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

export function Card({ elevation, onPress, children }: CardProps) {
  const { theme } = useTheme();
  const scale = useSharedValue(1);

  const cardBackgroundColor = getBackgroundColorForElevation(elevation, theme);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const handlePressIn = () => {
    console.log('[Card] Press started - animation triggered');
    scale.value = withSpring(0.98, springConfig);
  };

  const handlePressOut = () => {
    console.log('[Card] Press ended - animation reset');
    scale.value = withSpring(1, springConfig);
  };

  const handlePress = () => {
    console.log('[Card] onPress triggered - calling parent handler:', !!onPress);
    if (onPress) {
      console.log('[Card] Executing parent onPress handler');
      onPress();
    } else {
      console.log('[Card] No onPress handler provided');
    }
  };

  return (
    <AnimatedPressable
      onPress={handlePress}
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
      style={[
        styles.card,
        {
          backgroundColor: cardBackgroundColor,
        },
        animatedStyle,
      ]}
    >
      {children || (
        <>
          <ThemedText type="h4" style={styles.cardTitle}>
            Card - Elevation {elevation}
          </ThemedText>
          <ThemedText type="small" style={styles.cardDescription}>
            This card has an elevation of {elevation}
          </ThemedText>
        </>
      )}
    </AnimatedPressable>
  );
}

const styles = StyleSheet.create({
  card: {
    padding: Spacing.xl,
    borderRadius: BorderRadius["2xl"],
  },
  cardTitle: {
    marginBottom: Spacing.sm,
  },
  cardDescription: {
    opacity: 0.7,
  },
});
