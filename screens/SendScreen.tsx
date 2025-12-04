import React, { useState } from "react";
import { View, StyleSheet, TextInput, Text, Pressable } from "react-native";
import { Feather } from "@expo/vector-icons";
import * as Haptics from 'expo-haptics';
import { ScreenKeyboardAwareScrollView } from "@/components/ScreenKeyboardAwareScrollView";
import { ScreenScrollView } from "@/components/ScreenScrollView";
import { PaymentSuccess } from "@/components/PaymentSuccess";
import { BlueprintBackground } from "@/components/BlueprintBackground";
import { Spacing, BorderRadius, Typography, BlueprintColors } from "@/constants/theme";
import { useTheme } from "@/hooks/useTheme";
import { useApp } from "@/contexts/AppContext";
import { useWalletContext } from "@/contexts/WalletContext";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { HomeStackParamList } from "@/navigation/HomeStackNavigator";

type SendScreenProps = {
  navigation: NativeStackNavigationProp<HomeStackParamList, "Send">;
};

export default function SendScreen({ navigation }: SendScreenProps) {
  const { theme, isDark } = useTheme();
  const { viewMode, walletBalance, incomingFunds, mergeIncomingFunds, sendFunds } = useApp();
  const { balanceMUSD, hasWallet, isNativePlatform } = useWalletContext();

  const glassCardBackground = isDark ? 'rgba(26, 92, 149, 0.4)' : 'rgba(248, 251, 253, 0.85)';
  const glassCardBorder = isDark ? 'rgba(126, 200, 227, 0.25)' : 'rgba(74, 144, 217, 0.2)';
  const [address, setAddress] = useState("");
  const [amount, setAmount] = useState("");
  const [memo, setMemo] = useState("");
  const [useBCH, setUseBCH] = useState(false);
  const [selectedFee, setSelectedFee] = useState<"slow" | "normal" | "fast">("normal");
  const [paymentSent, setPaymentSent] = useState(false);
  const [transactionId] = useState(`TXN_${Date.now()}`);
  const [error, setError] = useState<string | null>(null);

  // Merge any pending incoming funds when Send screen mounts
  React.useEffect(() => {
    if (incomingFunds) {
      mergeIncomingFunds();
    }
  }, [incomingFunds, mergeIncomingFunds]);

  // Use real wallet balance on native platforms with wallet, fallback to AppContext balance
  const displayBalance = isNativePlatform && hasWallet 
    ? parseFloat(balanceMUSD) 
    : walletBalance;
  
  // Include pending incoming funds in available balance calculation
  const effectiveBalance = displayBalance + (incomingFunds?.amount || 0);
  
  const parsedAmount = parseFloat(amount) || 0;
  const hasInsufficientBalance = parsedAmount > effectiveBalance;
  const isValidAmount = parsedAmount > 0 && !hasInsufficientBalance;
  const canSend = isValidAmount && address.trim().length > 0;

  const handleSend = () => {
    setError(null);
    
    // Ensure any pending funds are merged before sending
    if (incomingFunds) {
      mergeIncomingFunds();
    }
    
    if (!address.trim()) {
      setError("Please enter a recipient address");
      return;
    }
    
    if (parsedAmount <= 0) {
      setError("Please enter a valid amount");
      return;
    }
    
    if (parsedAmount > effectiveBalance) {
      setError("Insufficient balance");
      return;
    }

    const success = sendFunds(parsedAmount, address.trim());
    if (success) {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
      setPaymentSent(true);
    } else {
      setError("Failed to send funds. Please try again.");
    }
  };

  const handleDone = () => {
    navigation.goBack();
  };

  if (paymentSent) {
    return (
      <BlueprintBackground intensity="subtle">
        <ScreenScrollView>
          <PaymentSuccess
            amount={parseFloat(amount) || 0}
            transactionId={transactionId}
            description={memo || undefined}
            variant="customer"
            onDone={handleDone}
          />
        </ScreenScrollView>
      </BlueprintBackground>
    );
  }

  if (isNativePlatform && !hasWallet) {
    return (
      <BlueprintBackground intensity="subtle">
        <ScreenScrollView>
          <View style={styles.noWalletContainer}>
            <View style={[styles.noWalletIcon, { backgroundColor: `${BlueprintColors.azure}20` }]}>
              <Feather name="alert-circle" size={32} color={BlueprintColors.azure} />
            </View>
            <Text style={[styles.noWalletTitle, { color: isDark ? BlueprintColors.paper : BlueprintColors.ink }]}>
              No Wallet Connected
            </Text>
            <Text style={[styles.noWalletMessage, { color: isDark ? BlueprintColors.frost : BlueprintColors.graphite }]}>
              Create or connect a wallet first to send funds.
            </Text>
            <Pressable
              onPress={() => navigation.goBack()}
              style={({ pressed }) => [
                styles.noWalletButton,
                { backgroundColor: BlueprintColors.azure, opacity: pressed ? 0.8 : 1 }
              ]}
            >
              <Text style={styles.noWalletButtonText}>Go Back</Text>
            </Pressable>
          </View>
        </ScreenScrollView>
      </BlueprintBackground>
    );
  }

  return (
    <BlueprintBackground intensity="subtle">
      <ScreenKeyboardAwareScrollView>
        <View style={styles.container}>
        <View style={styles.form}>
          <View style={styles.inputGroup}>
            <Text style={[styles.label, { color: isDark ? BlueprintColors.frost : BlueprintColors.graphite }]}>
              Recipient Address
            </Text>
            <View
              style={[
                styles.inputContainer,
                { backgroundColor: glassCardBackground, borderColor: glassCardBorder },
              ]}
            >
              <TextInput
                style={[styles.input, { color: isDark ? BlueprintColors.paper : BlueprintColors.ink }]}
                placeholder="Enter or paste address"
                placeholderTextColor={isDark ? BlueprintColors.frost : BlueprintColors.graphite}
                value={address}
                onChangeText={setAddress}
              />
              <Pressable onPress={() => {}}>
                <Feather name="clipboard" size={20} color={BlueprintColors.azure} />
              </Pressable>
            </View>
          </View>

          <View style={styles.inputGroup}>
            <View style={styles.labelRow}>
              <Text style={[styles.label, { color: isDark ? BlueprintColors.frost : BlueprintColors.graphite }]}>
                Amount
              </Text>
              {viewMode === "advanced" && (
                <Pressable
                  onPress={() => setUseBCH(!useBCH)}
                  style={({ pressed }) => [
                    styles.currencyToggle,
                    { backgroundColor: glassCardBackground, borderColor: BlueprintColors.azure },
                    pressed && styles.pressed,
                  ]}
                >
                  <Text style={[styles.currencyToggleText, { color: BlueprintColors.azure }]}>
                    {useBCH ? "BCH" : "USD"}
                  </Text>
                  <Feather name="refresh-cw" size={14} color={BlueprintColors.azure} />
                </Pressable>
              )}
            </View>
            <View
              style={[
                styles.amountContainer,
                { backgroundColor: glassCardBackground, borderColor: glassCardBorder },
              ]}
            >
              <Text style={[styles.currencySymbol, { color: isDark ? BlueprintColors.paper : BlueprintColors.ink }]}>
                {useBCH ? "BCH" : "$"}
              </Text>
              <TextInput
                style={[styles.amountInput, { color: isDark ? BlueprintColors.paper : BlueprintColors.ink }]}
                placeholder="0.00"
                placeholderTextColor={isDark ? BlueprintColors.frost : BlueprintColors.graphite}
                value={amount}
                onChangeText={setAmount}
                keyboardType="decimal-pad"
              />
            </View>
            <Text style={[styles.subtitle, { color: isDark ? BlueprintColors.frost : BlueprintColors.graphite }]}>
              {useBCH 
                ? `≈ $${amount ? (parseFloat(amount) * 507).toFixed(2) : "0.00"} USD`
                : `≈ ${amount ? (parseFloat(amount) / 507).toFixed(6) : "0.000000"} BCH`}
            </Text>
          </View>

          {viewMode === "advanced" && (
            <View style={styles.inputGroup}>
              <Text style={[styles.label, { color: isDark ? BlueprintColors.frost : BlueprintColors.graphite }]}>
                Network Fee
              </Text>
              <View style={styles.feeOptions}>
                {(["slow", "normal", "fast"] as const).map((fee) => (
                  <Pressable
                    key={fee}
                    onPress={() => setSelectedFee(fee)}
                    style={({ pressed }) => [
                      styles.feeOption,
                      selectedFee === fee && styles.feeOptionSelected,
                      { 
                        backgroundColor: selectedFee === fee ? BlueprintColors.azure : glassCardBackground,
                        borderColor: selectedFee === fee ? BlueprintColors.azure : glassCardBorder,
                      },
                      pressed && styles.pressed,
                    ]}
                  >
                    <Text style={[
                      styles.feeOptionTitle,
                      { color: selectedFee === fee ? "#FFFFFF" : (isDark ? BlueprintColors.paper : BlueprintColors.ink) }
                    ]}>
                      {fee.charAt(0).toUpperCase() + fee.slice(1)}
                    </Text>
                    <Text style={[
                      styles.feeOptionAmount,
                      { color: selectedFee === fee ? "#FFFFFF" : (isDark ? BlueprintColors.frost : BlueprintColors.graphite) }
                    ]}>
                      {fee === "slow" ? "0.000010" : fee === "normal" ? "0.000021" : "0.000042"} BCH
                    </Text>
                    <Text style={[
                      styles.feeOptionTime,
                      { color: selectedFee === fee ? "#FFFFFFCC" : (isDark ? BlueprintColors.frost : BlueprintColors.graphite) }
                    ]}>
                      {fee === "slow" ? "~60 min" : fee === "normal" ? "~10 min" : "~2 min"}
                    </Text>
                  </Pressable>
                ))}
              </View>
            </View>
          )}

          <View style={styles.inputGroup}>
            <Text style={[styles.label, { color: isDark ? BlueprintColors.frost : BlueprintColors.graphite }]}>
              Memo (Optional)
            </Text>
            <View
              style={[
                styles.inputContainer,
                { backgroundColor: glassCardBackground, borderColor: glassCardBorder },
              ]}
            >
              <TextInput
                style={[styles.input, { color: isDark ? BlueprintColors.paper : BlueprintColors.ink }]}
                placeholder="Add a note"
                placeholderTextColor={isDark ? BlueprintColors.frost : BlueprintColors.graphite}
                value={memo}
                onChangeText={setMemo}
              />
            </View>
          </View>
        </View>

        <View style={styles.balanceInfo}>
          <Text style={[styles.balanceLabel, { color: isDark ? BlueprintColors.frost : BlueprintColors.graphite }]}>
            Available Balance
          </Text>
          <Text style={[styles.balanceAmount, { color: isDark ? BlueprintColors.paper : BlueprintColors.ink }]}>
            ${effectiveBalance.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
          </Text>
        </View>

        {error ? (
          <View style={[styles.errorContainer, { backgroundColor: `${BlueprintColors.error}15` }]}>
            <Feather name="alert-circle" size={16} color={BlueprintColors.error} />
            <Text style={[styles.errorText, { color: BlueprintColors.error }]}>{error}</Text>
          </View>
        ) : null}

        {hasInsufficientBalance && parsedAmount > 0 ? (
          <View style={[styles.errorContainer, { backgroundColor: `${BlueprintColors.error}15` }]}>
            <Feather name="alert-circle" size={16} color={BlueprintColors.error} />
            <Text style={[styles.errorText, { color: BlueprintColors.error }]}>
              Insufficient balance (need ${parsedAmount.toFixed(2)})
            </Text>
          </View>
        ) : null}

        <Pressable
          onPress={handleSend}
          disabled={!canSend}
          style={({ pressed }) => [
            styles.sendButton,
            { backgroundColor: canSend ? BlueprintColors.azure : (isDark ? 'rgba(126, 200, 227, 0.2)' : 'rgba(74, 144, 217, 0.3)') },
            pressed && canSend && styles.pressed,
          ]}
        >
          <Text style={[styles.sendButtonText, { opacity: canSend ? 1 : 0.5 }]}>
            Send ${amount || "0.00"}
          </Text>
        </Pressable>
        </View>
      </ScreenKeyboardAwareScrollView>
    </BlueprintBackground>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: Spacing.lg,
    flex: 1,
  },
  form: {
    flex: 1,
    gap: Spacing.xl,
  },
  inputGroup: {
    gap: Spacing.sm,
  },
  label: {
    fontSize: Typography.body.fontSize,
    fontWeight: "600",
  },
  inputContainer: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.md,
    borderRadius: BorderRadius.xs,
    borderWidth: 1,
    gap: Spacing.md,
  },
  input: {
    flex: 1,
    fontSize: Typography.bodyLarge.fontSize,
    fontWeight: "400",
  },
  amountContainer: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.md,
    borderRadius: BorderRadius.xs,
    borderWidth: 1,
  },
  currencySymbol: {
    fontSize: Typography.displayMedium.fontSize,
    fontWeight: "700",
    marginRight: Spacing.sm,
  },
  amountInput: {
    flex: 1,
    fontSize: Typography.displayMedium.fontSize,
    fontWeight: "700",
  },
  subtitle: {
    fontSize: Typography.body.fontSize,
    fontWeight: "400",
  },
  sendButton: {
    padding: Spacing.lg,
    borderRadius: BorderRadius.sm,
    alignItems: "center",
    marginTop: Spacing.xl,
  },
  sendButtonText: {
    fontSize: Typography.button.fontSize,
    fontWeight: Typography.button.fontWeight,
    color: "#FFFFFF",
  },
  pressed: {
    opacity: 0.8,
  },
  labelRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: Spacing.xs,
  },
  currencyToggle: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: Spacing.sm,
    paddingVertical: 4,
    borderRadius: BorderRadius.xs,
    borderWidth: 1,
  },
  currencyToggleText: {
    fontSize: Typography.caption.fontSize,
    fontWeight: "600",
  },
  feeOptions: {
    flexDirection: "row",
    gap: Spacing.sm,
  },
  feeOption: {
    flex: 1,
    padding: Spacing.md,
    borderRadius: BorderRadius.xs,
    borderWidth: 1,
    alignItems: "center",
  },
  feeOptionSelected: {
    borderWidth: 2,
  },
  feeOptionTitle: {
    fontSize: Typography.caption.fontSize,
    fontWeight: "600",
    marginBottom: 2,
  },
  feeOptionAmount: {
    fontSize: Typography.caption.fontSize,
    fontWeight: "500",
    fontFamily: "monospace",
    marginBottom: 2,
  },
  feeOptionTime: {
    fontSize: 10,
    fontWeight: "400",
  },
  balanceInfo: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: Spacing.md,
    paddingHorizontal: Spacing.sm,
    marginTop: Spacing.md,
  },
  balanceLabel: {
    fontSize: Typography.body.fontSize,
    fontWeight: "500",
  },
  balanceAmount: {
    fontSize: Typography.bodyLarge.fontSize,
    fontWeight: "700",
  },
  errorContainer: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.sm,
    padding: Spacing.md,
    borderRadius: BorderRadius.xs,
    marginTop: Spacing.sm,
  },
  errorText: {
    fontSize: Typography.body.fontSize,
    fontWeight: "500",
    flex: 1,
  },
  noWalletContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: Spacing.xl,
    marginTop: Spacing['3xl'],
  },
  noWalletIcon: {
    width: 72,
    height: 72,
    borderRadius: 36,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.lg,
  },
  noWalletTitle: {
    fontSize: Typography.titleMedium.fontSize,
    fontWeight: '600',
    textAlign: 'center',
    marginBottom: Spacing.sm,
  },
  noWalletMessage: {
    fontSize: Typography.body.fontSize,
    textAlign: 'center',
    lineHeight: 22,
    marginBottom: Spacing.xl,
    paddingHorizontal: Spacing.lg,
  },
  noWalletButton: {
    paddingVertical: Spacing.md,
    paddingHorizontal: Spacing['2xl'],
    borderRadius: BorderRadius.sm,
  },
  noWalletButtonText: {
    fontSize: Typography.button.fontSize,
    fontWeight: Typography.button.fontWeight,
    color: '#FFFFFF',
  },
});
