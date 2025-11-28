import React from "react";
import { View, StyleSheet, Dimensions } from "react-native";
import Svg, { Line, Defs, Pattern, Rect } from "react-native-svg";
import { useTheme } from "@/hooks/useTheme";
import { Colors } from "@/constants/theme";

interface BlueprintGridProps {
  children?: React.ReactNode;
  style?: object;
  intensity?: "subtle" | "medium" | "strong";
  showMeasurements?: boolean;
}

export function BlueprintGrid({
  children,
  style,
  intensity = "subtle",
  showMeasurements = false,
}: BlueprintGridProps) {
  const { isDark } = useTheme();
  const colors = isDark ? Colors.dark : Colors.light;
  const { width, height } = Dimensions.get("window");

  const opacityMap = {
    subtle: isDark ? 0.06 : 0.15,
    medium: isDark ? 0.10 : 0.22,
    strong: isDark ? 0.15 : 0.30,
  };

  const gridOpacity = opacityMap[intensity];
  const gridColor = isDark ? "#7EC8E3" : "#2B6CB0";
  const gridSize = 24;

  return (
    <View style={[styles.container, { backgroundColor: colors.backgroundRoot }, style]}>
      <View style={StyleSheet.absoluteFill} pointerEvents="none">
        <Svg width={width} height={height} style={StyleSheet.absoluteFill}>
          <Defs>
            <Pattern
              id="blueprintGrid"
              width={gridSize}
              height={gridSize}
              patternUnits="userSpaceOnUse"
            >
              <Line
                x1={gridSize}
                y1={0}
                x2={gridSize}
                y2={gridSize}
                stroke={gridColor}
                strokeWidth={0.5}
                opacity={gridOpacity}
              />
              <Line
                x1={0}
                y1={gridSize}
                x2={gridSize}
                y2={gridSize}
                stroke={gridColor}
                strokeWidth={0.5}
                opacity={gridOpacity}
              />
            </Pattern>
          </Defs>
          <Rect
            x={0}
            y={0}
            width="100%"
            height="100%"
            fill="url(#blueprintGrid)"
          />
        </Svg>

        {showMeasurements ? (
          <View style={styles.measurementMarks}>
            {[...Array(Math.ceil(height / (gridSize * 4)))].map((_, i) => (
              <View
                key={i}
                style={[
                  styles.tick,
                  {
                    top: i * gridSize * 4,
                    backgroundColor: gridColor,
                    opacity: gridOpacity * 2,
                  },
                ]}
              />
            ))}
          </View>
        ) : null}
      </View>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  measurementMarks: {
    position: "absolute",
    left: 0,
    top: 0,
    bottom: 0,
    width: 4,
  },
  tick: {
    position: "absolute",
    left: 0,
    width: 4,
    height: 1,
  },
});
