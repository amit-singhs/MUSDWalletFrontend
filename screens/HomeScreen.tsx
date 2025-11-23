import React from "react";
import { View, StyleSheet, Text, Pressable } from "react-native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { Feather } from "@expo/vector-icons";
import { ScreenScrollView } from "@/components/ScreenScrollView";
import { BalanceCard } from "@/components/BalanceCard";
import { QuickActions } from "@/components/QuickActions";
import { TransactionItem } from "@/components/TransactionItem";
import { ModeBadge } from "@/components/ModeBadge";
import { Spacing, Typography } from "@/constants/theme";
import { useTheme } from "@/hooks/useTheme";
import { useApp } from "@/contexts/AppContext";
import {
  MOCK_BALANCE,
  MOCK_BCH_BALANCE,
  MOCK_APY,
  MOCK_TRANSACTIONS,
} from "@/constants/mockData";
import { HomeStackParamList } from "@/navigation/HomeStackNavigator";

type HomeScreenProps = {
  navigation: NativeStackNavigationProp<HomeStackParamList, "Home">;
};

export default function HomeScreen({ navigation }: HomeScreenProps) {
  const { theme } = useTheme();
  const { viewMode, savingsMode, showBCH } = useApp();

  const recentTransactions = MOCK_TRANSACTIONS.slice(0, 5);

  return (
    <ScreenScrollView>
      <View style={styles.container}>
        <BalanceCard
          balance={MOCK_BALANCE}
          showBCH={viewMode === "advanced"}
          bchBalance={MOCK_BCH_BALANCE}
          showAPY={savingsMode}
          apy={MOCK_APY}
        />

        <QuickActions
          onReceive={() => navigation.navigate("Receive")}
          onSend={() => navigation.navigate("Send")}
          onScan={() => navigation.navigate("Scan")}
        />

        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={[styles.sectionTitle, { color: theme.text }]}>
              Recent Transactions
            </Text>
            {viewMode === "advanced" && (
              <View style={styles.advancedBadge}>
                <Feather name="activity" size={12} color={theme.primary} />
                <Text style={[styles.advancedText, { color: theme.primary }]}>
                  On-Chain
                </Text>
              </View>
            )}
          </View>
          {recentTransactions.map((tx) => (
            <TransactionItem
              key={tx.id}
              transaction={tx}
              advancedMode={viewMode === "advanced"}
            />
          ))}

          <Pressable
            style={({ pressed }) => [
              styles.viewAllButton,
              pressed && styles.pressed,
            ]}
            onPress={() => {}}
          >
            <Text style={[styles.viewAllText, { color: theme.primary }]}>
              View All Transactions
            </Text>
            <Feather name="arrow-right" size={16} color={theme.primary} />
          </Pressable>
        </View>
      </View>
    </ScreenScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: Spacing.lg,
    gap: Spacing.xl,
  },
  section: {
    gap: Spacing.xs,
  },
  sectionTitle: {
    fontSize: Typography.h2.fontSize,
    fontWeight: "600",
    marginBottom: Spacing.sm,
  },
  viewAllButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: Spacing.md,
    gap: Spacing.xs,
  },
  viewAllText: {
    fontSize: Typography.bodyLarge.fontSize,
    fontWeight: "600",
  },
  pressed: {
    opacity: 0.7,
  },
  sectionHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: Spacing.sm,
  },
  advancedBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: Spacing.sm,
    paddingVertical: 4,
    backgroundColor: "#049FCE20",
    borderRadius: 12,
  },
  advancedText: {
    fontSize: Typography.caption.fontSize,
    fontWeight: "600",
  },
});
