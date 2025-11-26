import React from "react";
import { View, StyleSheet, Pressable } from "react-native";
import { Feather } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { Card } from "@/components/Card";
import { ThemedText } from "@/components/ThemedText";
import { Spacing, BorderRadius, Colors, Elevation } from "@/constants/theme";
import { useTheme } from "@/hooks/useTheme";

interface BalanceCardProps {
  balance: number;
  showBCH?: boolean;
  bchBalance?: number;
  showAPY?: boolean;
  apy?: number;
  onSend?: () => void;
  onReceive?: () => void;
}

export function BalanceCard({
  balance,
  showBCH = false,
  bchBalance = 0,
  showAPY = false,
  apy = 0,
  onSend,
  onReceive,
}: BalanceCardProps) {
  const { theme, isDark } = useTheme();
  const colors = isDark ? Colors.dark : Colors.light;

  return (
    <View style={styles.container}>
      <LinearGradient
        colors={['#1D6FFF', '#5BA9FF']}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={[
          styles.balanceHeader,
          Elevation.level3,
        ]}
      >
        <View style={styles.headerContent}>
          <View style={styles.labelRow}>
            <View style={[styles.statusDot, { backgroundColor: '#4ADE80' }]} />
            <ThemedText style={styles.label}>Available Balance</ThemedText>
          </View>
          
          {showBCH ? (
            <View style={styles.dualBalanceContainer}>
              <View style={styles.balanceColumn}>
                <ThemedText style={styles.balance}>
                  ${balance.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                </ThemedText>
                <ThemedText style={styles.currencyLabel}>MUSD</ThemedText>
              </View>
              <View style={styles.divider} />
              <View style={styles.balanceColumn}>
                <ThemedText style={styles.balance}>
                  {bchBalance.toFixed(4)}
                </ThemedText>
                <ThemedText style={styles.currencyLabel}>BCH</ThemedText>
              </View>
            </View>
          ) : (
            <View style={styles.singleBalance}>
              <ThemedText style={styles.balance}>
                ${balance.toLocaleString('en-US', { minimumFractionDigits: 2 })}
              </ThemedText>
              <ThemedText style={styles.subtitle}>MUSD Digital Dollars</ThemedText>
            </View>
          )}
        </View>

        {showAPY && (
          <View style={[styles.apyBadge, { backgroundColor: '#4ADE80' }]}>
            <Feather name="trending-up" size={12} color="#FFFFFF" />
            <ThemedText style={styles.apyText}>+{apy}% APY</ThemedText>
          </View>
        )}
      </LinearGradient>

      {(onSend || onReceive) && (
        <Card elevation="level1" style={styles.actionsCard}>
          <View style={styles.quickActionsRow}>
            {onReceive && (
              <Pressable
                onPress={onReceive}
                style={({ pressed }) => [
                  styles.actionButton,
                  { opacity: pressed ? 0.8 : 1 }
                ]}
              >
                <View style={[styles.actionIcon, { backgroundColor: colors.successContainer }]}>
                  <Feather name="arrow-down-left" size={20} color={colors.success} />
                </View>
                <ThemedText style={styles.actionLabel}>Receive</ThemedText>
              </Pressable>
            )}
            {onSend && (
              <Pressable
                onPress={onSend}
                style={({ pressed }) => [
                  styles.actionButton,
                  { opacity: pressed ? 0.8 : 1 }
                ]}
              >
                <View style={[styles.actionIcon, { backgroundColor: colors.primaryContainer }]}>
                  <Feather name="arrow-up-right" size={20} color={colors.primary} />
                </View>
                <ThemedText style={styles.actionLabel}>Send</ThemedText>
              </Pressable>
            )}
          </View>
        </Card>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: Spacing.md,
  },
  balanceHeader: {
    padding: Spacing.xl,
    borderRadius: BorderRadius.md,
    overflow: 'visible',
  },
  headerContent: {
    gap: Spacing.sm,
  },
  labelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
  },
  statusDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  label: {
    fontSize: 13,
    fontWeight: "500",
    color: "rgba(255,255,255,0.9)",
  },
  singleBalance: {
    marginTop: Spacing.sm,
  },
  balance: {
    fontSize: 32,
    fontWeight: "700",
    color: "#FFFFFF",
    lineHeight: 42,
  },
  subtitle: {
    fontSize: 14,
    fontWeight: "400",
    color: "rgba(255,255,255,0.8)",
    marginTop: Spacing.xs,
  },
  apyBadge: {
    position: "absolute",
    top: Spacing.lg,
    right: Spacing.lg,
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
    paddingHorizontal: Spacing.sm,
    paddingVertical: Spacing.xs,
    borderRadius: BorderRadius.full,
  },
  apyText: {
    fontSize: 12,
    fontWeight: "600",
    color: "#FFFFFF",
  },
  dualBalanceContainer: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-around",
    marginTop: Spacing.md,
  },
  balanceColumn: {
    flex: 1,
    alignItems: "center",
  },
  currencyLabel: {
    fontSize: 12,
    fontWeight: "600",
    color: "rgba(255,255,255,0.9)",
    marginTop: Spacing.xs,
  },
  divider: {
    width: 1,
    height: 50,
    backgroundColor: "rgba(255,255,255,0.3)",
    marginHorizontal: Spacing.lg,
  },
  actionsCard: {
    padding: Spacing.md,
  },
  quickActionsRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  actionButton: {
    alignItems: 'center',
    gap: Spacing.xs,
    paddingVertical: Spacing.sm,
    paddingHorizontal: Spacing.xl,
  },
  actionIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
  },
  actionLabel: {
    fontSize: 14,
    fontWeight: '500',
  },
});
