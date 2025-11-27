import React from "react";
import { View, StyleSheet } from "react-native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { ScreenScrollView } from "@/components/ScreenScrollView";
import { BalanceCard } from "@/components/BalanceCard";
import { QuickActions } from "@/components/QuickActions";
import { DollarBillsWidget } from "@/components/DollarBillsWidget";
import { ThemedText } from "@/components/ThemedText";
import { Spacing } from "@/constants/theme";
import { useTheme } from "@/hooks/useTheme";
import { useApp } from "@/contexts/AppContext";
import {
  MOCK_BALANCE,
  MOCK_BCH_BALANCE,
  MOCK_APY,
} from "@/constants/mockData";
import { HomeStackParamList } from "@/navigation/HomeStackNavigator";

type HomeScreenProps = {
  navigation: NativeStackNavigationProp<HomeStackParamList, "Home">;
};

export default function HomeScreen({ navigation }: HomeScreenProps) {
  const { theme } = useTheme();
  const { viewMode, savingsMode } = useApp();

  return (
    <ScreenScrollView>
      <View style={styles.container}>
        <View style={styles.headerRow}>
          <ThemedText style={styles.walletTitle}>BlueDolla</ThemedText>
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

        <DollarBillsWidget balance={MOCK_BALANCE} />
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
  walletTitle: {
    fontSize: 28,
    fontWeight: '700',
    lineHeight: 36,
    letterSpacing: -0.5,
  },
});
