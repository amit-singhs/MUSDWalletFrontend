import React from 'react';
import { View, StyleSheet, Dimensions } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useTheme } from '@/hooks/useTheme';
import { BlueprintColors } from '@/constants/theme';

const { width, height } = Dimensions.get('window');
const GRID_SIZE = 24;

interface BlueprintBackgroundProps {
  children?: React.ReactNode;
  style?: object;
  intensity?: 'subtle' | 'medium' | 'strong';
  variant?: 'default' | 'surface';
}

export function BlueprintBackground({
  children,
  style,
  intensity = 'subtle',
  variant = 'default',
}: BlueprintBackgroundProps) {
  const { isDark } = useTheme();

  const opacityMap = {
    subtle: isDark ? 0.02 : 0.04,
    medium: isDark ? 0.04 : 0.08,
    strong: isDark ? 0.06 : 0.12,
  };

  const gridOpacity = opacityMap[intensity];
  const gridColor = isDark ? BlueprintColors.cyan : BlueprintColors.azure;

  const horizontalLines = Math.ceil(height / GRID_SIZE) + 1;
  const verticalLines = Math.ceil(width / GRID_SIZE) + 1;

  const gradientColors: readonly [string, string, string] = isDark
    ? variant === 'surface'
      ? [BlueprintColors.navy, BlueprintColors.midnight, BlueprintColors.navy]
      : [BlueprintColors.ink, BlueprintColors.navy, BlueprintColors.midnight]
    : variant === 'surface'
      ? [BlueprintColors.paper, BlueprintColors.vellum, BlueprintColors.paper]
      : [BlueprintColors.vellum, BlueprintColors.paper, '#E8F0F8'];

  return (
    <View style={[styles.container, style]}>
      <LinearGradient
        colors={gradientColors as readonly [string, string, ...string[]]}
        style={StyleSheet.absoluteFill}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
      />

      <View style={StyleSheet.absoluteFill} pointerEvents="none">
        {[...Array(horizontalLines)].map((_, i) => (
          <View
            key={`h-${i}`}
            style={[
              styles.horizontalLine,
              {
                top: i * GRID_SIZE,
                backgroundColor: gridColor,
                opacity: gridOpacity,
              },
            ]}
          />
        ))}
        {[...Array(verticalLines)].map((_, i) => (
          <View
            key={`v-${i}`}
            style={[
              styles.verticalLine,
              {
                left: i * GRID_SIZE,
                backgroundColor: gridColor,
                opacity: gridOpacity,
              },
            ]}
          />
        ))}
      </View>

      {children}
    </View>
  );
}

export function BlueprintGradientOnly({ children, style }: { children?: React.ReactNode; style?: object }) {
  const { isDark } = useTheme();

  const gradientColors: readonly [string, string, string] = isDark
    ? [BlueprintColors.ink, BlueprintColors.navy, BlueprintColors.midnight]
    : [BlueprintColors.vellum, BlueprintColors.paper, '#E8F0F8'];

  return (
    <View style={[styles.container, style]}>
      <LinearGradient
        colors={gradientColors as readonly [string, string, ...string[]]}
        style={StyleSheet.absoluteFill}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
      />
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  horizontalLine: {
    position: 'absolute',
    left: 0,
    right: 0,
    height: 1,
  },
  verticalLine: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    width: 1,
  },
});
