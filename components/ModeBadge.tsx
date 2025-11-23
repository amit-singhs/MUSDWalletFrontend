import React from "react";
import { View, StyleSheet, Text } from "react-native";
import { useTheme } from "@/hooks/useTheme";
import { Spacing, BorderRadius, Typography } from "@/constants/theme";

interface ModeBadgeProps {
  mode: "beginner" | "advanced";
}

export function ModeBadge({ mode }: ModeBadgeProps) {
  const { theme } = useTheme();

  return (
    <View
      style={[
        styles.badge,
        {
          backgroundColor:
            mode === "beginner" ? theme.primary : theme.textSecondary,
        },
      ]}
    >
      <Text style={styles.text}>
        {mode === "beginner" ? "Digital Dollars" : "BCH View"}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.xs,
    borderRadius: BorderRadius.full,
  },
  text: {
    fontSize: Typography.caption.fontSize,
    fontWeight: "600",
    color: "#FFFFFF",
  },
});
