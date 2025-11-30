import React from "react";
import { View, StyleSheet, Text, Pressable } from "react-native";
import { Feather } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { ScreenScrollView } from "@/components/ScreenScrollView";
import { Spacing, BorderRadius, Typography, BlueprintColors } from "@/constants/theme";
import { useTheme } from "@/hooks/useTheme";
import { MOCK_RECEIPTS } from "@/constants/mockData";

export default function ReceiptDetailScreen() {
  const { theme, isDark } = useTheme();
  const receipt = MOCK_RECEIPTS[0];

  const cardBackground = isDark ? 'rgba(26, 92, 149, 0.4)' : 'rgba(248, 251, 253, 0.85)';
  const cardBorder = isDark ? 'rgba(126, 200, 227, 0.25)' : 'rgba(74, 144, 217, 0.2)';
  const primaryTextColor = isDark ? BlueprintColors.paper : BlueprintColors.ink;
  const secondaryTextColor = isDark ? BlueprintColors.frost : BlueprintColors.graphite;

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
          style={styles.nftCard}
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
            { backgroundColor: cardBackground, borderWidth: 1, borderColor: cardBorder },
          ]}
        >
          <DetailRow
            label="Merchant"
            value={receipt.merchantName}
            primaryTextColor={primaryTextColor}
            secondaryTextColor={secondaryTextColor}
          />
          <DetailRow
            label="Amount"
            value={`$${receipt.amount.toFixed(2)}`}
            primaryTextColor={primaryTextColor}
            secondaryTextColor={secondaryTextColor}
            valueStyle={{ fontWeight: "700" }}
          />
          <DetailRow 
            label="Date" 
            value={formattedDate} 
            primaryTextColor={primaryTextColor}
            secondaryTextColor={secondaryTextColor}
          />
          <DetailRow
            label="Transaction ID"
            value={truncatedHash}
            primaryTextColor={primaryTextColor}
            secondaryTextColor={secondaryTextColor}
            copyable
          />
        </View>

        <View style={styles.actions}>
          <Pressable
            style={({ pressed }) => [
              styles.actionButton,
              { backgroundColor: cardBackground, borderColor: cardBorder },
              pressed && styles.pressed,
            ]}
          >
            <Feather name="download" size={20} color={BlueprintColors.azure} />
            <Text style={[styles.actionText, { color: BlueprintColors.azure }]}>
              Export
            </Text>
          </Pressable>

          <Pressable
            style={({ pressed }) => [
              styles.actionButton,
              { backgroundColor: cardBackground, borderColor: cardBorder },
              pressed && styles.pressed,
            ]}
          >
            <Feather name="mail" size={20} color={BlueprintColors.azure} />
            <Text style={[styles.actionText, { color: BlueprintColors.azure }]}>
              Contact
            </Text>
          </Pressable>

          <Pressable
            style={({ pressed }) => [
              styles.actionButton,
              { backgroundColor: cardBackground, borderColor: cardBorder },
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
  primaryTextColor,
  secondaryTextColor,
  copyable = false,
  valueStyle = {},
}: {
  label: string;
  value: string;
  primaryTextColor: string;
  secondaryTextColor: string;
  copyable?: boolean;
  valueStyle?: object;
}) {
  return (
    <View style={styles.detailRow}>
      <Text style={[styles.detailLabel, { color: secondaryTextColor }]}>
        {label}
      </Text>
      <View style={styles.detailValueContainer}>
        <Text
          style={[
            styles.detailValue,
            { color: primaryTextColor },
            valueStyle,
          ]}
        >
          {value}
        </Text>
        {copyable && (
          <Pressable onPress={() => {}}>
            <Feather name="copy" size={16} color={BlueprintColors.azure} />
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
    backgroundColor: "rgba(255, 255, 255, 0.95)",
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
