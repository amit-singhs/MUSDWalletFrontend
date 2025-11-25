import React from "react";
import { View, StyleSheet, Pressable } from "react-native";
import { Feather } from "@expo/vector-icons";
import { useTheme } from "@/hooks/useTheme";
import { Card } from "@/components/Card";
import { ThemedText } from "@/components/ThemedText";
import { Spacing, BorderRadius, Colors } from "@/constants/theme";
import { Transaction } from "@/constants/mockData";

interface TransactionItemProps {
  transaction: Transaction;
  onPress?: () => void;
  advancedMode?: boolean;
}

export function TransactionItem({ transaction, onPress, advancedMode = false }: TransactionItemProps) {
  const { theme, isDark } = useTheme();
  const colors = isDark ? Colors.dark : Colors.light;

  const formattedDate = new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  }).format(transaction.date);

  const content = (
    <Card elevation="level1" style={styles.card}>
      <View style={[styles.container, advancedMode && styles.advancedContainer]}>
        <View
          style={[
            styles.iconContainer,
            { backgroundColor: transaction.merchantColor },
          ]}
        >
          <ThemedText style={styles.iconText}>
            {transaction.merchantName.charAt(0)}
          </ThemedText>
          {transaction.hasNFT && (
            <View style={[styles.nftBadge, { backgroundColor: theme.surface }]}>
              <View style={[styles.nftDot, { backgroundColor: colors.success }]} />
            </View>
          )}
        </View>

        <View style={styles.details}>
          <ThemedText style={styles.merchantName}>
            {transaction.merchantName}
          </ThemedText>
          <ThemedText style={[styles.date, { color: theme.textSecondary }]}>
            {formattedDate}
          </ThemedText>
          
          {advancedMode && (
            <>
              <View style={styles.techDetails}>
                <ThemedText style={[styles.techText, { color: theme.textSecondary }]}>
                  TX: {transaction.txHash || "0x...pending"}
                </ThemedText>
              </View>
              <View style={styles.techRow}>
                <View style={[styles.confirmationBadge, { 
                  backgroundColor: transaction.confirmations && transaction.confirmations >= 6 
                    ? colors.successContainer 
                    : colors.warningContainer 
                }]}>
                  <Feather
                    name="check-circle"
                    size={10}
                    color={transaction.confirmations && transaction.confirmations >= 6 ? colors.success : colors.warning}
                  />
                  <ThemedText style={[styles.confirmationText, { 
                    color: transaction.confirmations && transaction.confirmations >= 6 ? colors.success : colors.warning 
                  }]}>
                    {transaction.confirmations || 0} confs
                  </ThemedText>
                </View>
                <ThemedText style={[styles.feeText, { color: theme.textSecondary }]}>
                  Fee: {transaction.networkFee?.toFixed(6) || "0.000021"} BCH
                </ThemedText>
              </View>
            </>
          )}
        </View>

        <View style={styles.amountColumn}>
          <ThemedText
            style={[
              styles.amount,
              { color: transaction.type === "received" ? colors.success : theme.text },
            ]}
          >
            {transaction.type === "received" ? "+" : ""}${Math.abs(transaction.amount).toFixed(2)}
          </ThemedText>
          {advancedMode && (
            <ThemedText style={[styles.bchAmount, { color: theme.textSecondary }]}>
              {transaction.bchAmount 
                ? `${transaction.bchAmount > 0 ? "+" : ""}${Math.abs(transaction.bchAmount).toFixed(6)} BCH`
                : "-- BCH"}
            </ThemedText>
          )}
        </View>
      </View>
    </Card>
  );

  if (onPress) {
    return (
      <Pressable
        onPress={onPress}
        style={({ pressed }) => [
          { opacity: pressed ? 0.85 : 1, transform: [{ scale: pressed ? 0.99 : 1 }] }
        ]}
      >
        {content}
      </Pressable>
    );
  }

  return content;
}

const styles = StyleSheet.create({
  card: {
    padding: 0,
    marginBottom: Spacing.sm,
  },
  container: {
    flexDirection: "row",
    alignItems: "center",
    padding: Spacing.md,
  },
  advancedContainer: {
    paddingVertical: Spacing.lg,
  },
  iconContainer: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: "center",
    justifyContent: "center",
    marginRight: Spacing.md,
    position: "relative",
  },
  iconText: {
    fontSize: 18,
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
    alignItems: "center",
    justifyContent: "center",
  },
  nftDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  details: {
    flex: 1,
  },
  merchantName: {
    fontSize: 15,
    fontWeight: "600",
    marginBottom: 2,
  },
  date: {
    fontSize: 12,
    fontWeight: "400",
  },
  amountColumn: {
    alignItems: "flex-end",
  },
  amount: {
    fontSize: 15,
    fontWeight: "700",
  },
  bchAmount: {
    fontSize: 11,
    fontWeight: "500",
    marginTop: 2,
  },
  techDetails: {
    marginTop: Spacing.xs,
  },
  techText: {
    fontSize: 11,
    fontFamily: "monospace",
  },
  techRow: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: Spacing.xs,
    gap: Spacing.sm,
  },
  confirmationBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 3,
    paddingHorizontal: Spacing.xs,
    paddingVertical: 2,
    borderRadius: BorderRadius.xs,
  },
  confirmationText: {
    fontSize: 10,
    fontWeight: "600",
  },
  feeText: {
    fontSize: 11,
    fontWeight: "400",
  },
});
