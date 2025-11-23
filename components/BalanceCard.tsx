import React from "react";
import { View, StyleSheet, Text } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { Spacing, BorderRadius, Shadow, Typography } from "@/constants/theme";
import { useTheme } from "@/hooks/useTheme";

interface BalanceCardProps {
  balance: number;
  showBCH?: boolean;
  bchBalance?: number;
  showAPY?: boolean;
  apy?: number;
}

export function BalanceCard({
  balance,
  showBCH = false,
  bchBalance = 0,
  showAPY = false,
  apy = 0,
}: BalanceCardProps) {
  const { theme } = useTheme();

  return (
    <LinearGradient
      colors={["#4F92FD", "#0000EE"]}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={[styles.card, {
        shadowColor: "#0000EE",
        shadowOffset: { width: 0, height: 6 },
        shadowOpacity: 0.25,
        shadowRadius: 16,
        elevation: 10,
      }]}
    >
      <Text style={styles.label}>Total Balance</Text>
      <Text style={styles.balance}>${balance.toFixed(2)}</Text>
      <Text style={styles.subtitle}>≈ ${balance.toFixed(2)} USD</Text>

      {showBCH && (
        <Text style={styles.bchBalance}>{bchBalance.toFixed(4)} BCH</Text>
      )}

      {showAPY && (
        <View style={styles.apyBadge}>
          <Text style={styles.apyText}>+{apy}% APY</Text>
        </View>
      )}
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  card: {
    padding: Spacing.xl,
    borderRadius: BorderRadius.md,
  },
  label: {
    fontSize: Typography.body.fontSize,
    fontWeight: "400",
    color: "#FFFFFF",
    opacity: 0.9,
    marginBottom: Spacing.xs,
  },
  balance: {
    fontSize: Typography.displayLarge.fontSize,
    fontWeight: Typography.displayLarge.fontWeight,
    color: "#FFFFFF",
    marginBottom: Spacing.xs,
  },
  subtitle: {
    fontSize: Typography.body.fontSize,
    fontWeight: "400",
    color: "#FFFFFF",
    opacity: 0.8,
  },
  bchBalance: {
    fontSize: Typography.caption.fontSize,
    fontWeight: "400",
    color: "#FFFFFF",
    opacity: 0.7,
    marginTop: Spacing.sm,
  },
  apyBadge: {
    position: "absolute",
    top: Spacing.xl,
    right: Spacing.xl,
    backgroundColor: "#10B981",
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.xs,
    borderRadius: BorderRadius.full,
  },
  apyText: {
    fontSize: Typography.caption.fontSize,
    fontWeight: "600",
    color: "#FFFFFF",
  },
});
