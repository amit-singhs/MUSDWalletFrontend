import React from "react";
import { View, StyleSheet, Pressable, Text } from "react-native";
import { Feather } from "@expo/vector-icons";
import { useTheme } from "@/hooks/useTheme";
import { Spacing, BorderRadius, Typography } from "@/constants/theme";
import { Transaction } from "@/constants/mockData";

interface TransactionItemProps {
  transaction: Transaction;
  onPress?: () => void;
  advancedMode?: boolean;
}

export function TransactionItem({ transaction, onPress, advancedMode = false }: TransactionItemProps) {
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
        advancedMode && styles.advancedContainer,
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
        
        {advancedMode && (
          <>
            <View style={styles.techDetails}>
              <Text style={[styles.techText, { color: theme.textSecondary }]}>
                <Text style={styles.techLabel}>TX: </Text>
                {transaction.txHash || "0x...pending"}
              </Text>
            </View>
            <View style={styles.techRow}>
              <View style={styles.confirmationBadge}>
                <Feather
                  name="check-circle"
                  size={12}
                  color={transaction.confirmations && transaction.confirmations >= 6 ? theme.success : theme.warning}
                />
                <Text style={[styles.confirmationText, { 
                  color: transaction.confirmations && transaction.confirmations >= 6 ? theme.success : theme.warning 
                }]}>
                  {transaction.confirmations || 0} confs
                </Text>
              </View>
              <Text style={[styles.feeText, { color: theme.textSecondary }]}>
                Fee: {transaction.networkFee?.toFixed(6) || "0.000021"} BCH
              </Text>
            </View>
          </>
        )}
      </View>

      <View style={styles.amountColumn}>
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
        {advancedMode && (
          <Text style={[styles.bchAmount, { color: theme.textSecondary }]}>
            {transaction.bchAmount 
              ? `${transaction.bchAmount > 0 ? "+" : ""}${Math.abs(transaction.bchAmount).toFixed(6)} BCH`
              : "-- BCH"}
          </Text>
        )}
      </View>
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
  advancedContainer: {
    paddingVertical: Spacing.xl,
  },
  amountColumn: {
    alignItems: "flex-end",
  },
  bchAmount: {
    fontSize: Typography.caption.fontSize,
    fontWeight: "500",
    marginTop: 2,
  },
  techDetails: {
    marginTop: Spacing.xs,
  },
  techText: {
    fontSize: Typography.caption.fontSize,
    fontFamily: "monospace",
  },
  techLabel: {
    fontWeight: "600",
  },
  techRow: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: Spacing.xs,
    gap: Spacing.md,
  },
  confirmationBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  confirmationText: {
    fontSize: Typography.caption.fontSize,
    fontWeight: "600",
  },
  feeText: {
    fontSize: Typography.caption.fontSize,
    fontWeight: "400",
  },
});
