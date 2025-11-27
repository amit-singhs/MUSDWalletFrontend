import React, { useEffect } from "react";
import { View, StyleSheet, Pressable } from "react-native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { useNavigation } from "@react-navigation/native";
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withRepeat,
  withSequence,
  withTiming,
  Easing,
} from "react-native-reanimated";
import { Feather } from "@expo/vector-icons";
import { ScreenScrollView } from "@/components/ScreenScrollView";
import { BalanceCard } from "@/components/BalanceCard";
import { QuickActions } from "@/components/QuickActions";
import { DollarBillsWidget } from "@/components/DollarBillsWidget";
import { ThemedText } from "@/components/ThemedText";
import { Card } from "@/components/Card";
import { Spacing, BorderRadius, Colors } from "@/constants/theme";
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
  const { theme, isDark } = useTheme();
  const colors = isDark ? Colors.dark : Colors.light;
  const { viewMode, savingsMode, walletBalance, hasBackedUpSeedPhrase, setHasBackedUpSeedPhrase } = useApp();
  const rootNavigation = useNavigation();

  const showBackupNudge = walletBalance > 0 && !hasBackedUpSeedPhrase;
  
  const pulseScale = useSharedValue(1);
  
  useEffect(() => {
    if (showBackupNudge) {
      pulseScale.value = withRepeat(
        withSequence(
          withTiming(1.02, { duration: 1500, easing: Easing.inOut(Easing.ease) }),
          withTiming(1, { duration: 1500, easing: Easing.inOut(Easing.ease) })
        ),
        -1,
        true
      );
    } else {
      pulseScale.value = 1;
    }
  }, [showBackupNudge]);
  
  const nudgeAnimatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: pulseScale.value }],
  }));

  return (
    <ScreenScrollView>
      <View style={styles.container}>
        <View style={styles.headerRow}>
          <ThemedText style={styles.walletTitle}>BlueDolla</ThemedText>
        </View>

        <BalanceCard
          balance={walletBalance}
          showBCH={viewMode === "advanced"}
          bchBalance={MOCK_BCH_BALANCE}
          showAPY={savingsMode}
          apy={MOCK_APY}
        />

        <QuickActions
          onReceive={() => navigation.navigate("Receive")}
          onSend={() => navigation.navigate("Send")}
          highlightReceive={walletBalance === 0}
        />

        {showBackupNudge && (
          <Animated.View style={nudgeAnimatedStyle}>
            <Card elevation="level2" style={[styles.backupNudge, { borderColor: colors.warning, borderWidth: 1 }]}>
              <View style={styles.backupNudgeContent}>
                <View style={[styles.backupIcon, { backgroundColor: colors.warningContainer }]}>
                  <Feather name="shield" size={24} color={colors.warning} />
                </View>
                <View style={styles.backupTextContainer}>
                  <ThemedText style={styles.backupTitle}>Protect Your Funds</ThemedText>
                  <ThemedText style={[styles.backupDescription, { color: theme.textSecondary }]}>
                    Back up your seed phrase now to keep your money safe
                  </ThemedText>
                </View>
              </View>
              <View style={styles.backupActions}>
                <Pressable
                  style={({ pressed }) => [
                    styles.backupButton,
                    { backgroundColor: colors.warning },
                    pressed && styles.pressed,
                  ]}
                  onPress={() => {
                    setHasBackedUpSeedPhrase(true);
                    rootNavigation.navigate("SettingsTab" as never);
                  }}
                >
                  <ThemedText style={[styles.backupButtonText, { color: '#000000' }]}>Back Up Now</ThemedText>
                </Pressable>
                <Pressable
                  style={({ pressed }) => [
                    styles.dismissButton,
                    pressed && styles.pressed,
                  ]}
                  onPress={() => setHasBackedUpSeedPhrase(true)}
                >
                  <ThemedText style={[styles.dismissButtonText, { color: theme.textSecondary }]}>Later</ThemedText>
                </Pressable>
              </View>
            </Card>
          </Animated.View>
        )}

        <DollarBillsWidget balance={walletBalance} />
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
  backupNudge: {
    padding: Spacing.lg,
  },
  backupNudgeContent: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: Spacing.md,
    marginBottom: Spacing.lg,
  },
  backupIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },
  backupTextContainer: {
    flex: 1,
    gap: Spacing.xs,
  },
  backupTitle: {
    fontSize: 16,
    fontWeight: '600',
  },
  backupDescription: {
    fontSize: 14,
    lineHeight: 20,
  },
  backupActions: {
    flexDirection: 'row',
    gap: Spacing.md,
  },
  backupButton: {
    flex: 1,
    paddingVertical: Spacing.md,
    borderRadius: BorderRadius.sm,
    alignItems: 'center',
  },
  backupButtonText: {
    fontSize: 14,
    fontWeight: '600',
  },
  dismissButton: {
    paddingVertical: Spacing.md,
    paddingHorizontal: Spacing.lg,
    alignItems: 'center',
  },
  dismissButtonText: {
    fontSize: 14,
    fontWeight: '500',
  },
  pressed: {
    opacity: 0.8,
  },
});
