import React from "react";
import { View, StyleSheet, Text, Pressable } from "react-native";
import { Feather } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { ScreenScrollView } from "@/components/ScreenScrollView";
import { Spacing, BorderRadius, Typography, Shadow } from "@/constants/theme";
import { useTheme } from "@/hooks/useTheme";
import { MOCK_RECEIPTS } from "@/constants/mockData";

export default function ReceiptDetailScreen() {
  const { theme } = useTheme();
  const receipt = MOCK_RECEIPTS[0];

  const formattedDate = new Intl.DateTimeFormat("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  }).format(receipt.date);

  const truncatedHash = `${receipt.txHash.slice(0, 10)}...${receipt.txHash.slice(-8)}`;

  return (
    <ScreenScrollView>
      <View style={styles.container}>
        <LinearGradient
          colors={[receipt.merchantColor + "60", receipt.merchantColor + "30"]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={[styles.nftCard, Shadow.medium]}
        >
          <Text style={styles.nftText}>{receipt.merchantName.charAt(0)}</Text>
          <View style={styles.verifiedBadge}>
            <Feather name="check-circle" size={20} color={theme.success} />
            <Text style={[styles.verifiedText, { color: theme.success }]}>
              Verified on BCH
            </Text>
          </View>
        </LinearGradient>

        <View
          style={[
            styles.detailsCard,
            { backgroundColor: theme.surface },
          ]}
        >
          <DetailRow
            label="Merchant"
            value={receipt.merchantName}
            theme={theme}
          />
          <DetailRow
            label="Amount"
            value={`$${receipt.amount.toFixed(2)}`}
            theme={theme}
            valueStyle={{ fontWeight: "700" }}
          />
          <DetailRow label="Date" value={formattedDate} theme={theme} />
          <DetailRow
            label="Transaction ID"
            value={truncatedHash}
            theme={theme}
            copyable
          />
        </View>

        <View style={styles.actions}>
          <Pressable
            style={({ pressed }) => [
              styles.actionButton,
              { backgroundColor: theme.surface, borderColor: theme.border },
              pressed && styles.pressed,
            ]}
          >
            <Feather name="download" size={20} color={theme.primary} />
            <Text style={[styles.actionText, { color: theme.primary }]}>
              Export
            </Text>
          </Pressable>

          <Pressable
            style={({ pressed }) => [
              styles.actionButton,
              { backgroundColor: theme.surface, borderColor: theme.border },
              pressed && styles.pressed,
            ]}
          >
            <Feather name="mail" size={20} color={theme.primary} />
            <Text style={[styles.actionText, { color: theme.primary }]}>
              Contact
            </Text>
          </Pressable>

          <Pressable
            style={({ pressed }) => [
              styles.actionButton,
              { backgroundColor: theme.surface, borderColor: theme.border },
              pressed && styles.pressed,
            ]}
          >
            <Feather name="rotate-ccw" size={20} color={theme.warning} />
            <Text style={[styles.actionText, { color: theme.warning }]}>
              Refund
            </Text>
          </Pressable>
        </View>
      </View>
    </ScreenScrollView>
  );
}

function DetailRow({
  label,
  value,
  theme,
  copyable = false,
  valueStyle = {},
}: any) {
  return (
    <View style={styles.detailRow}>
      <Text style={[styles.detailLabel, { color: theme.textSecondary }]}>
        {label}
      </Text>
      <View style={styles.detailValueContainer}>
        <Text
          style={[
            styles.detailValue,
            { color: theme.text },
            valueStyle,
          ]}
        >
          {value}
        </Text>
        {copyable && (
          <Pressable onPress={() => {}}>
            <Feather name="copy" size={16} color={theme.primary} />
          </Pressable>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: Spacing.lg,
    gap: Spacing.xl,
  },
  nftCard: {
    padding: Spacing["2xl"],
    borderRadius: BorderRadius.md,
    alignItems: "center",
    minHeight: 200,
    justifyContent: "center",
  },
  nftText: {
    fontSize: 80,
    fontWeight: "700",
    color: "#FFFFFF",
    marginBottom: Spacing.xl,
  },
  verifiedBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.xs,
    backgroundColor: "#FFFFFF",
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    borderRadius: BorderRadius.full,
  },
  verifiedText: {
    fontSize: Typography.body.fontSize,
    fontWeight: "600",
  },
  detailsCard: {
    padding: Spacing.lg,
    borderRadius: BorderRadius.sm,
    gap: Spacing.lg,
  },
  detailRow: {
    gap: Spacing.xs,
  },
  detailLabel: {
    fontSize: Typography.caption.fontSize,
    fontWeight: "600",
    textTransform: "uppercase",
  },
  detailValueContainer: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.md,
  },
  detailValue: {
    fontSize: Typography.bodyLarge.fontSize,
    fontWeight: "400",
    flex: 1,
  },
  actions: {
    flexDirection: "row",
    gap: Spacing.md,
  },
  actionButton: {
    flex: 1,
    flexDirection: "column",
    alignItems: "center",
    padding: Spacing.lg,
    borderRadius: BorderRadius.sm,
    borderWidth: 1,
    gap: Spacing.sm,
  },
  actionText: {
    fontSize: Typography.body.fontSize,
    fontWeight: "600",
  },
  pressed: {
    opacity: 0.7,
  },
});
