import React from "react";
import { View, StyleSheet, Pressable, Text } from "react-native";
import { Feather } from "@expo/vector-icons";
import { useTheme } from "@/hooks/useTheme";
import { Spacing, BorderRadius, Typography } from "@/constants/theme";
import { Transaction } from "@/constants/mockData";

interface TransactionItemProps {
  transaction: Transaction;
  onPress?: () => void;
}

export function TransactionItem({ transaction, onPress }: TransactionItemProps) {
  const { theme } = useTheme();

  const formattedDate = new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  }).format(transaction.date);

  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.container,
        { backgroundColor: theme.surface },
        pressed && styles.pressed,
      ]}
    >
      <View
        style={[
          styles.iconContainer,
          { backgroundColor: transaction.merchantColor },
        ]}
      >
        <Text style={styles.iconText}>
          {transaction.merchantName.charAt(0)}
        </Text>
        {transaction.hasNFT && (
          <View style={styles.nftBadge}>
            <View style={styles.nftDot} />
          </View>
        )}
      </View>

      <View style={styles.details}>
        <Text style={[styles.merchantName, { color: theme.text }]}>
          {transaction.merchantName}
        </Text>
        <Text style={[styles.date, { color: theme.textSecondary }]}>
          {formattedDate}
        </Text>
      </View>

      <Text
        style={[
          styles.amount,
          {
            color: transaction.type === "received" ? theme.success : theme.text,
          },
        ]}
      >
        {transaction.type === "received" ? "+" : ""}${Math.abs(transaction.amount).toFixed(2)}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    alignItems: "center",
    padding: Spacing.lg,
    borderRadius: BorderRadius.sm,
    marginBottom: Spacing.sm,
  },
  pressed: {
    opacity: 0.7,
  },
  iconContainer: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: "center",
    justifyContent: "center",
    marginRight: Spacing.md,
    position: "relative",
  },
  iconText: {
    fontSize: 20,
    fontWeight: "700",
    color: "#FFFFFF",
  },
  nftBadge: {
    position: "absolute",
    top: -2,
    right: -2,
    width: 16,
    height: 16,
    borderRadius: 8,
    backgroundColor: "#FFFFFF",
    alignItems: "center",
    justifyContent: "center",
  },
  nftDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: "#10B981",
  },
  details: {
    flex: 1,
  },
  merchantName: {
    fontSize: Typography.bodyLarge.fontSize,
    fontWeight: "600",
    marginBottom: 2,
  },
  date: {
    fontSize: Typography.caption.fontSize,
    fontWeight: "400",
  },
  amount: {
    fontSize: Typography.bodyLarge.fontSize,
    fontWeight: "700",
  },
});
