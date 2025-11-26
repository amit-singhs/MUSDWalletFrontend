import React, { ReactNode } from "react";
import { StyleSheet, Pressable, ViewStyle, StyleProp, View } from "react-native";
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  WithSpringConfig,
} from "react-native-reanimated";
import { Feather } from "@expo/vector-icons";
import * as Haptics from 'expo-haptics';

import { ThemedText } from "@/components/ThemedText";
import { useTheme } from "@/hooks/useTheme";
import { BorderRadius, Spacing, Elevation, Typography } from "@/constants/theme";

interface ButtonProps {
  onPress?: () => void;
  children: ReactNode;
  style?: StyleProp<ViewStyle>;
  disabled?: boolean;
  variant?: 'primary' | 'secondary' | 'outlined' | 'text';
}

const springConfig: WithSpringConfig = {
  damping: 15,
  mass: 0.3,
  stiffness: 150,
  overshootClamping: true,
  energyThreshold: 0.001,
};

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

export function Button({
  onPress,
  children,
  style,
  disabled = false,
  variant = 'primary',
}: ButtonProps) {
  const { theme } = useTheme();
  const scale = useSharedValue(1);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const handlePressIn = () => {
    if (!disabled) {
      scale.value = withSpring(0.98, springConfig);
    }
  };

  const handlePressOut = () => {
    if (!disabled) {
      scale.value = withSpring(1, springConfig);
    }
  };

  const handlePress = () => {
    if (!disabled && onPress) {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      onPress();
    }
  };

  const getButtonStyle = () => {
    switch (variant) {
      case 'primary':
        return {
          backgroundColor: theme.primary,
          borderWidth: 0,
        };
      case 'secondary':
        return {
          backgroundColor: theme.secondaryContainer,
          borderWidth: 0,
        };
      case 'outlined':
        return {
          backgroundColor: 'transparent',
          borderWidth: 1.5,
          borderColor: theme.outline,
        };
      case 'text':
        return {
          backgroundColor: 'transparent',
          borderWidth: 0,
        };
      default:
        return {
          backgroundColor: theme.primary,
          borderWidth: 0,
        };
    }
  };

  const getTextColor = () => {
    switch (variant) {
      case 'primary':
        return theme.onPrimary;
      case 'secondary':
        return theme.onSecondaryContainer;
      case 'outlined':
        return theme.primary;
      case 'text':
        return theme.primary;
      default:
        return theme.onPrimary;
    }
  };

  const buttonStyle = getButtonStyle();
  const textColor = getTextColor();

  const processChildren = (node: ReactNode): ReactNode => {
    return React.Children.map(node, (child) => {
      if (typeof child === 'string' || typeof child === 'number') {
        return (
          <ThemedText colorOverride={textColor} style={Typography.button}>
            {child}
          </ThemedText>
        );
      }
      
      if (!React.isValidElement(child)) {
        return child;
      }

      const childProps = child.props as any;
      const childType = child.type as any;
      
      if (childType === Feather || childType?.displayName === 'Feather' || childType?.name === 'Feather') {
        return React.cloneElement(child as React.ReactElement<any>, {
          color: textColor,
        });
      }
      
      if (childType?.displayName === 'ThemedText' || childType?.name === 'ThemedText') {
        return React.cloneElement(child as React.ReactElement<any>, {
          colorOverride: textColor,
          style: [Typography.button, childProps?.style],
        });
      }

      if (childProps?.children) {
        return React.cloneElement(child as React.ReactElement<any>, {
          children: processChildren(childProps.children),
        });
      }

      return child;
    });
  };

  return (
    <AnimatedPressable
      onPress={handlePress}
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
      disabled={disabled}
      style={[
        styles.button,
        buttonStyle,
        variant === 'primary' ? Elevation.level2 : null,
        {
          opacity: disabled ? 0.5 : 1,
        },
        style,
        animatedStyle,
      ]}
    >
      <View style={styles.contentContainer}>
        {processChildren(children)}
      </View>
    </AnimatedPressable>
  );
}

const styles = StyleSheet.create({
  button: {
    height: Spacing.buttonHeight,
    borderRadius: BorderRadius.sm,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: Spacing.xl,
  },
  contentContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.sm,
  },
});
