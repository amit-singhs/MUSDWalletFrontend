import React from "react";
import { View, StyleSheet, Dimensions } from "react-native";
import { useTheme } from "@/hooks/useTheme";
import { Colors } from "@/constants/theme";

interface BlueprintGridProps {
  children?: React.ReactNode;
  style?: object;
  intensity?: "subtle" | "medium" | "strong";
}

export function BlueprintGrid({
  children,
  style,
  intensity = "subtle",
}: BlueprintGridProps) {
  const { isDark } = useTheme();
  const colors = isDark ? Colors.dark : Colors.light;
  const { width, height } = Dimensions.get("window");

  const opacityMap = {
    subtle: isDark ? 0.08 : 0.12,
    medium: isDark ? 0.12 : 0.18,
    strong: isDark ? 0.18 : 0.25,
  };

  const gridOpacity = opacityMap[intensity];
  const gridColor = isDark ? "#7EC8E3" : "#4A90D9";
  const gridSize = 24;

  const horizontalLines = Math.ceil(height / gridSize) + 1;
  const verticalLines = Math.ceil(width / gridSize) + 1;

  return (
    <View style={[styles.container, { backgroundColor: colors.backgroundRoot }, style]}>
      <View style={StyleSheet.absoluteFill} pointerEvents="none">
        {[...Array(horizontalLines)].map((_, i) => (
          <View
            key={`h-${i}`}
            style={[
              styles.horizontalLine,
              {
                top: i * gridSize,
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
                left: i * gridSize,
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

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  horizontalLine: {
    position: "absolute",
    left: 0,
    right: 0,
    height: 1,
  },
  verticalLine: {
    position: "absolute",
    top: 0,
    bottom: 0,
    width: 1,
  },
});
