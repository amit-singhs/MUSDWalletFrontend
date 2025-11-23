import React from "react";
import { View, StyleSheet, Text } from "react-native";
import { Feather } from "@expo/vector-icons";
import { useTheme } from "@/hooks/useTheme";
import { Spacing, BorderRadius, Typography } from "@/constants/theme";

interface TierCardProps {
  currentTier: "silver" | "gold";
  progress: number;
}

export function TierCard({ currentTier, progress }: TierCardProps) {
  const { theme } = useTheme();

  const tierColor = currentTier === "gold" ? "#FCD34D" : "#E5E7EB";
  const tierTextColor = currentTier === "gold" ? "#92400E" : "#6B7280";

  return (
    <View style={[styles.container, { backgroundColor: theme.surface }]}>
      <View style={styles.header}>
        <View style={styles.tierBadgeContainer}>
          <View
            style={[
              styles.tierBadge,
              { backgroundColor: tierColor },
            ]}
          >
            <Feather
              name="award"
              size={16}
              color={tierTextColor}
              style={{ marginRight: 4 }}
            />
            <Text style={[styles.tierText, { color: tierTextColor }]}>
              {currentTier.toUpperCase()}
            </Text>
          </View>
        </View>
        <Text style={[styles.label, { color: theme.textSecondary }]}>
          {Math.round(progress * 100)}% to {currentTier === "silver" ? "Gold" : "Platinum"}
        </Text>
      </View>

      <View style={styles.progressBarContainer}>
        <View
          style={[
            styles.progressBar,
            { backgroundColor: theme.border },
          ]}
        >
          <View
            style={[
              styles.progressFill,
              {
                backgroundColor: theme.primary,
                width: `${progress * 100}%`,
              },
            ]}
          />
        </View>
      </View>

      <Text style={[styles.benefits, { color: theme.textSecondary }]}>
        Exclusive discounts, early access to flash sales, and more
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: Spacing.lg,
    borderRadius: BorderRadius.sm,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: Spacing.md,
  },
  tierBadgeContainer: {
    flexDirection: "row",
    alignItems: "center",
  },
  tierBadge: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.xs,
    borderRadius: BorderRadius.full,
  },
  tierText: {
    fontSize: Typography.caption.fontSize,
    fontWeight: "700",
  },
  label: {
    fontSize: Typography.caption.fontSize,
    fontWeight: "400",
  },
  progressBarContainer: {
    marginBottom: Spacing.md,
  },
  progressBar: {
    height: 8,
    borderRadius: 4,
    overflow: "hidden",
  },
  progressFill: {
    height: "100%",
    borderRadius: 4,
  },
  benefits: {
    fontSize: Typography.caption.fontSize,
    fontWeight: "400",
  },
});
