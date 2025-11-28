import React from "react";
import { View, StyleSheet, Pressable } from "react-native";
import { Feather } from "@expo/vector-icons";
import { ThemedText } from "@/components/ThemedText";
import { useTheme } from "@/hooks/useTheme";
import { Spacing, BorderRadius } from "@/constants/theme";
import { WalletTransaction } from "@/contexts/AppContext";
import { Receipt } from "@/constants/mockData";

interface ActivityRowProps {
  item: WalletTransaction | Receipt;
  onPress?: () => void;
}

function isTransaction(item: WalletTransaction | Receipt): item is WalletTransaction {
  return 'type' in item && (item.type === 'receive' || item.type === 'send');
}

function getRelativeTime(date: Date): string {
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffMins = Math.floor(diffMs / 60000);
  const diffHours = Math.floor(diffMins / 60);
  const diffDays = Math.floor(diffHours / 24);

  if (diffMins < 1) return "Just now";
  if (diffMins < 60) return `${diffMins}m ago`;
  if (diffHours < 24) return `${diffHours}h ago`;
  if (diffDays < 7) return `${diffDays}d ago`;
  
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
  }).format(date);
}

export function ActivityRow({ item, onPress }: ActivityRowProps) {
  const { theme, isDark } = useTheme();
  
  const isTx = isTransaction(item);
  const isReceive = isTx ? item.type === 'receive' : false;
  const merchantName = isTx ? item.merchant : item.merchantName;
  const amount = isTx ? item.amount : item.amount;
  const date = isTx ? item.date : item.date;
  const hasNFT = !isTx;

  const iconName = isReceive ? "arrow-down-left" : "arrow-up-right";
  const iconBgColor = isReceive 
    ? isDark ? "rgba(16, 185, 129, 0.15)" : "rgba(16, 185, 129, 0.1)"
    : isDark ? "rgba(59, 130, 246, 0.15)" : "rgba(59, 130, 246, 0.1)";
  const iconColor = isReceive ? "#10B981" : "#3B82F6";
  const amountPrefix = isReceive ? "+" : "-";
  const amountColor = isReceive ? "#10B981" : theme.text;

  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.container,
        { backgroundColor: theme.surface },
        pressed && styles.pressed,
      ]}
    >
      <View style={[styles.iconContainer, { backgroundColor: iconBgColor }]}>
        <Feather name={iconName} size={18} color={iconColor} />
      </View>
      
      <View style={styles.content}>
        <View style={styles.topRow}>
          <ThemedText type="bodyLarge" style={styles.merchantName}>
            {merchantName}
          </ThemedText>
          <ThemedText 
            type="bodyLarge" 
            style={[styles.amount, { color: amountColor }]}
          >
            {amountPrefix}${amount.toFixed(2)}
          </ThemedText>
        </View>
        
        <View style={styles.bottomRow}>
          <ThemedText 
            type="small" 
            style={{ color: theme.textSecondary }}
          >
            {getRelativeTime(date)}
          </ThemedText>
          
          {hasNFT ? (
            <View style={styles.nftBadge}>
              <Feather name="file-text" size={12} color={theme.primary} />
              <ThemedText 
                type="small" 
                style={{ color: theme.primary, marginLeft: 4 }}
              >
                Receipt
              </ThemedText>
            </View>
          ) : null}
        </View>
      </View>
      
      <Feather name="chevron-right" size={18} color={theme.textSecondary} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.md,
    borderRadius: BorderRadius.md,
    gap: Spacing.md,
  },
  pressed: {
    opacity: 0.7,
  },
  iconContainer: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: "center",
    justifyContent: "center",
  },
  content: {
    flex: 1,
    gap: 2,
  },
  topRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  bottomRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  merchantName: {
    fontWeight: "600",
  },
  amount: {
    fontWeight: "600",
  },
  nftBadge: {
    flexDirection: "row",
    alignItems: "center",
  },
});
