import React from "react";
import { View, StyleSheet, Pressable, Text } from "react-native";
import { Feather } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { useTheme } from "@/hooks/useTheme";
import { Spacing, BorderRadius, Typography } from "@/constants/theme";
import { Receipt } from "@/constants/mockData";

interface ReceiptCardProps {
  receipt: Receipt;
  onPress?: () => void;
}

export function ReceiptCard({ receipt, onPress }: ReceiptCardProps) {
  const { theme } = useTheme();

  const formattedDate = new Intl.DateTimeFormat("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
  }).format(receipt.date);

  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.container,
        { backgroundColor: theme.surface },
        pressed && styles.pressed,
      ]}
    >
      <LinearGradient
        colors={[receipt.merchantColor + "40", receipt.merchantColor + "20"]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.nftPreview}
      >
        <Text style={styles.nftText}>{receipt.merchantName.charAt(0)}</Text>
      </LinearGradient>

      <View style={styles.details}>
        <View style={styles.header}>
          <Text style={[styles.merchantName, { color: theme.text }]}>
            {receipt.merchantName}
          </Text>
          <Feather name="check-circle" size={16} color={theme.success} />
        </View>
        <Text style={[styles.amount, { color: theme.text }]}>
          ${receipt.amount.toFixed(2)}
        </Text>
        <Text style={[styles.date, { color: theme.textSecondary }]}>
          {formattedDate}
        </Text>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    padding: Spacing.lg,
    borderRadius: BorderRadius.sm,
    marginBottom: Spacing.sm,
  },
  pressed: {
    opacity: 0.7,
  },
  nftPreview: {
    width: 64,
    height: 64,
    borderRadius: BorderRadius.xs,
    alignItems: "center",
    justifyContent: "center",
    marginRight: Spacing.md,
  },
  nftText: {
    fontSize: 28,
    fontWeight: "700",
    color: "#FFFFFF",
  },
  details: {
    flex: 1,
    justifyContent: "center",
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: Spacing.xs,
  },
  merchantName: {
    fontSize: Typography.bodyLarge.fontSize,
    fontWeight: "600",
    marginRight: Spacing.xs,
  },
  amount: {
    fontSize: Typography.h2.fontSize,
    fontWeight: "700",
    marginBottom: 2,
  },
  date: {
    fontSize: Typography.caption.fontSize,
    fontWeight: "400",
  },
});
