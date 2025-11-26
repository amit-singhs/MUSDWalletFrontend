import React from "react";
import { View, StyleSheet, Pressable } from "react-native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { Feather } from "@expo/vector-icons";
import { ScreenScrollView } from "@/components/ScreenScrollView";
import { BalanceCard } from "@/components/BalanceCard";
import { QuickActions } from "@/components/QuickActions";
import { TransactionItem } from "@/components/TransactionItem";
import { Card } from "@/components/Card";
import { ThemedText } from "@/components/ThemedText";
import { Spacing, Colors } from "@/constants/theme";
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
  const { theme, isDark } = useTheme();
  const colors = isDark ? Colors.dark : Colors.light;
  const { viewMode, savingsMode } = useApp();

  const recentTransactions = MOCK_TRANSACTIONS.slice(0, 4);

  return (
    <ScreenScrollView>
      <View style={styles.container}>
        <View style={styles.headerRow}>
          <View style={styles.welcomeSection}>
            <View style={[styles.statusDot, { backgroundColor: colors.success }]} />
            <ThemedText style={[styles.statusText, { color: theme.textSecondary }]}>
              Wallet Active
            </ThemedText>
          </View>
          <ThemedText style={styles.walletTitle}>MUSD Wallet</ThemedText>
        </View>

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

        <Card variant="outlined" style={styles.statsCard}>
          <View style={styles.statsRow}>
            <View style={styles.statItem}>
              <ThemedText style={[styles.statValue, { color: colors.success }]}>
                +${(MOCK_BALANCE * 0.02).toFixed(2)}
              </ThemedText>
              <ThemedText style={[styles.statLabel, { color: theme.textSecondary }]}>
                This Month
              </ThemedText>
            </View>
            <View style={[styles.statDivider, { backgroundColor: theme.border }]} />
            <View style={styles.statItem}>
              <ThemedText style={[styles.statValue, { color: theme.text }]}>
                {MOCK_TRANSACTIONS.length}
              </ThemedText>
              <ThemedText style={[styles.statLabel, { color: theme.textSecondary }]}>
                Transactions
              </ThemedText>
            </View>
            <View style={[styles.statDivider, { backgroundColor: theme.border }]} />
            <View style={styles.statItem}>
              <ThemedText style={[styles.statValue, { color: theme.text }]}>
                3
              </ThemedText>
              <ThemedText style={[styles.statLabel, { color: theme.textSecondary }]}>
                NFT Receipts
              </ThemedText>
            </View>
          </View>
        </Card>

        <Card variant="outlined" style={styles.activityCard}>
          <View style={styles.sectionHeader}>
            <ThemedText style={styles.sectionTitle}>Recent Activity</ThemedText>
            {viewMode === "advanced" && (
              <View style={[styles.advancedBadge, { backgroundColor: colors.primaryContainer }]}>
                <Feather name="activity" size={12} color={colors.primary} />
                <ThemedText style={[styles.advancedText, { color: colors.primary }]}>
                  On-Chain
                </ThemedText>
              </View>
            )}
          </View>

          <View style={styles.transactionsList}>
            {recentTransactions.map((tx, index) => (
              <React.Fragment key={tx.id}>
                <TransactionItem
                  transaction={tx}
                  advancedMode={viewMode === "advanced"}
                />
                {index < recentTransactions.length - 1 && (
                  <View style={[styles.transactionDivider, { backgroundColor: theme.border }]} />
                )}
              </React.Fragment>
            ))}
          </View>

          <View style={[styles.viewAllDivider, { backgroundColor: theme.border }]} />
          
          <Pressable
            onPress={() => {}}
            style={({ pressed }) => [
              styles.viewAllButton,
              { opacity: pressed ? 0.7 : 1 }
            ]}
          >
            <ThemedText style={[styles.viewAllText, { color: colors.primary }]}>
              View all transactions
            </ThemedText>
            <Feather name="arrow-right" size={16} color={colors.primary} />
          </Pressable>
        </Card>
      </View>
    </ScreenScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: Spacing.lg,
    paddingTop: Spacing.lg,
    paddingBottom: Spacing.lg,
    gap: Spacing.lg,
  },
  headerRow: {
    alignItems: 'center',
    gap: Spacing.xs,
  },
  welcomeSection: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
  },
  statusDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  statusText: {
    fontSize: 12,
    fontWeight: '500',
  },
  walletTitle: {
    fontSize: 22,
    fontWeight: '600',
    lineHeight: 30,
  },
  statsCard: {
    padding: Spacing.lg,
  },
  statsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
  },
  statItem: {
    flex: 1,
    alignItems: 'center',
    gap: Spacing.xs,
  },
  statDivider: {
    width: 1,
    height: 40,
  },
  statValue: {
    fontSize: 18,
    fontWeight: '600',
    lineHeight: 26,
  },
  statLabel: {
    fontSize: 11,
    fontWeight: '500',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: Spacing.sm,
  },
  sectionTitle: {
    fontSize: 17,
    fontWeight: '600',
  },
  advancedBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: Spacing.sm,
    paddingVertical: 4,
    borderRadius: 12,
  },
  advancedText: {
    fontSize: 11,
    fontWeight: '600',
  },
  activityCard: {
    padding: Spacing.lg,
  },
  transactionsList: {
    marginTop: Spacing.md,
  },
  transactionDivider: {
    height: 1,
    marginVertical: Spacing.sm,
  },
  viewAllDivider: {
    height: 1,
    marginTop: Spacing.md,
    marginBottom: Spacing.sm,
  },
  viewAllButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: Spacing.sm,
    gap: Spacing.xs,
  },
  viewAllText: {
    fontSize: 14,
    fontWeight: '600',
  },
});
