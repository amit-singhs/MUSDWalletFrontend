import React, { useState } from "react";
import { View, StyleSheet, TextInput, Text, Pressable } from "react-native";
import { Feather } from "@expo/vector-icons";
import * as Haptics from 'expo-haptics';
import { ScreenKeyboardAwareScrollView } from "@/components/ScreenKeyboardAwareScrollView";
import { ScreenScrollView } from "@/components/ScreenScrollView";
import { PaymentSuccess } from "@/components/PaymentSuccess";
import { Spacing, BorderRadius, Typography } from "@/constants/theme";
import { useTheme } from "@/hooks/useTheme";
import { useApp } from "@/contexts/AppContext";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { HomeStackParamList } from "@/navigation/HomeStackNavigator";

type SendScreenProps = {
  navigation: NativeStackNavigationProp<HomeStackParamList, "Send">;
};

export default function SendScreen({ navigation }: SendScreenProps) {
  const { theme } = useTheme();
  const { viewMode, walletBalance, incomingFunds, mergeIncomingFunds, sendFunds } = useApp();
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

  // Include pending incoming funds in available balance calculation
  const effectiveBalance = walletBalance + (incomingFunds?.amount || 0);
  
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
      <ScreenScrollView>
        <PaymentSuccess
          amount={parseFloat(amount) || 0}
          transactionId={transactionId}
          description={memo || undefined}
          variant="customer"
          onDone={handleDone}
        />
      </ScreenScrollView>
    );
  }

  return (
    <ScreenKeyboardAwareScrollView>
      <View style={styles.container}>
        <View style={styles.form}>
          <View style={styles.inputGroup}>
            <Text style={[styles.label, { color: theme.textSecondary }]}>
              Recipient Address
            </Text>
            <View
              style={[
                styles.inputContainer,
                { backgroundColor: theme.surface, borderColor: theme.border },
              ]}
            >
              <TextInput
                style={[styles.input, { color: theme.text }]}
                placeholder="Enter or paste address"
                placeholderTextColor={theme.textSecondary}
                value={address}
                onChangeText={setAddress}
              />
              <Pressable onPress={() => {}}>
                <Feather name="clipboard" size={20} color={theme.primary} />
              </Pressable>
            </View>
          </View>

          <View style={styles.inputGroup}>
            <View style={styles.labelRow}>
              <Text style={[styles.label, { color: theme.textSecondary }]}>
                Amount
              </Text>
              {viewMode === "advanced" && (
                <Pressable
                  onPress={() => setUseBCH(!useBCH)}
                  style={({ pressed }) => [
                    styles.currencyToggle,
                    { backgroundColor: theme.surface, borderColor: theme.primary },
                    pressed && styles.pressed,
                  ]}
                >
                  <Text style={[styles.currencyToggleText, { color: theme.primary }]}>
                    {useBCH ? "BCH" : "USD"}
                  </Text>
                  <Feather name="refresh-cw" size={14} color={theme.primary} />
                </Pressable>
              )}
            </View>
            <View
              style={[
                styles.amountContainer,
                { backgroundColor: theme.surface, borderColor: theme.border },
              ]}
            >
              <Text style={[styles.currencySymbol, { color: theme.text }]}>
                {useBCH ? "BCH" : "$"}
              </Text>
              <TextInput
                style={[styles.amountInput, { color: theme.text }]}
                placeholder="0.00"
                placeholderTextColor={theme.textSecondary}
                value={amount}
                onChangeText={setAmount}
                keyboardType="decimal-pad"
              />
            </View>
            <Text style={[styles.subtitle, { color: theme.textSecondary }]}>
              {useBCH 
                ? `≈ $${amount ? (parseFloat(amount) * 507).toFixed(2) : "0.00"} USD`
                : `≈ ${amount ? (parseFloat(amount) / 507).toFixed(6) : "0.000000"} BCH`}
            </Text>
          </View>

          {viewMode === "advanced" && (
            <View style={styles.inputGroup}>
              <Text style={[styles.label, { color: theme.textSecondary }]}>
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
                        backgroundColor: selectedFee === fee ? theme.primary : theme.surface,
                        borderColor: theme.border,
                      },
                      pressed && styles.pressed,
                    ]}
                  >
                    <Text style={[
                      styles.feeOptionTitle,
                      { color: selectedFee === fee ? "#FFFFFF" : theme.text }
                    ]}>
                      {fee.charAt(0).toUpperCase() + fee.slice(1)}
                    </Text>
                    <Text style={[
                      styles.feeOptionAmount,
                      { color: selectedFee === fee ? "#FFFFFF" : theme.textSecondary }
                    ]}>
                      {fee === "slow" ? "0.000010" : fee === "normal" ? "0.000021" : "0.000042"} BCH
                    </Text>
                    <Text style={[
                      styles.feeOptionTime,
                      { color: selectedFee === fee ? "#FFFFFFCC" : theme.textSecondary }
                    ]}>
                      {fee === "slow" ? "~60 min" : fee === "normal" ? "~10 min" : "~2 min"}
                    </Text>
                  </Pressable>
                ))}
              </View>
            </View>
          )}

          <View style={styles.inputGroup}>
            <Text style={[styles.label, { color: theme.textSecondary }]}>
              Memo (Optional)
            </Text>
            <View
              style={[
                styles.inputContainer,
                { backgroundColor: theme.surface, borderColor: theme.border },
              ]}
            >
              <TextInput
                style={[styles.input, { color: theme.text }]}
                placeholder="Add a note"
                placeholderTextColor={theme.textSecondary}
                value={memo}
                onChangeText={setMemo}
              />
            </View>
          </View>
        </View>

        <View style={styles.balanceInfo}>
          <Text style={[styles.balanceLabel, { color: theme.textSecondary }]}>
            Available Balance
          </Text>
          <Text style={[styles.balanceAmount, { color: theme.text }]}>
            ${effectiveBalance.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
          </Text>
        </View>

        {error ? (
          <View style={[styles.errorContainer, { backgroundColor: `${theme.error}15` }]}>
            <Feather name="alert-circle" size={16} color={theme.error} />
            <Text style={[styles.errorText, { color: theme.error }]}>{error}</Text>
          </View>
        ) : null}

        {hasInsufficientBalance && parsedAmount > 0 ? (
          <View style={[styles.errorContainer, { backgroundColor: `${theme.error}15` }]}>
            <Feather name="alert-circle" size={16} color={theme.error} />
            <Text style={[styles.errorText, { color: theme.error }]}>
              Insufficient balance (need ${parsedAmount.toFixed(2)})
            </Text>
          </View>
        ) : null}

        <Pressable
          onPress={handleSend}
          disabled={!canSend}
          style={({ pressed }) => [
            styles.sendButton,
            { backgroundColor: canSend ? theme.primary : theme.border },
            pressed && canSend && styles.pressed,
          ]}
        >
          <Text style={[styles.sendButtonText, { opacity: canSend ? 1 : 0.5 }]}>
            Send ${amount || "0.00"}
          </Text>
        </Pressable>
      </View>
    </ScreenKeyboardAwareScrollView>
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
});
