import React, { useState } from "react";
import {
  View,
  StyleSheet,
  Modal,
  Pressable,
  TextInput,
  Alert,
  KeyboardAvoidingView,
  Platform,
} from "react-native";
import { Feather } from "@expo/vector-icons";
import { ThemedText } from "@/components/ThemedText";
import { ThemedView } from "@/components/ThemedView";
import { Button } from "@/components/Button";
import { useTheme } from "@/hooks/useTheme";
import { useApp } from "@/contexts/AppContext";
import {
  Spacing,
  BorderRadius,
  Typography,
  Shadow,
} from "@/constants/theme";
import { Receipt } from "@/constants/mockData";
import { BlurView } from "expo-blur";

interface RefundRequestModalProps {
  visible: boolean;
  receipt: Receipt;
  onClose: () => void;
  onSubmit: (reason: string, amount: number) => void;
}

const REFUND_REASONS = [
  "Wrong item received",
  "Item defective/damaged",
  "Item not as described",
  "Changed my mind",
  "Other",
];

export function RefundRequestModal({
  visible,
  receipt,
  onClose,
  onSubmit,
}: RefundRequestModalProps) {
  const { theme, isDark } = useTheme();
  const { viewMode, submitRefundRequest } = useApp();
  const [selectedReason, setSelectedReason] = useState("");
  const [customReason, setCustomReason] = useState("");
  const [refundAmount, setRefundAmount] = useState(receipt.amount.toString());
  const [isPartialRefund, setIsPartialRefund] = useState(false);

  const handleSubmit = () => {
    const reason = selectedReason === "Other" ? customReason : selectedReason;
    const amount = parseFloat(refundAmount);

    if (!reason) {
      Alert.alert("Required", "Please select or enter a reason for the refund");
      return;
    }

    if (isNaN(amount) || amount <= 0 || amount > receipt.amount) {
      Alert.alert("Invalid Amount", "Please enter a valid refund amount");
      return;
    }

    Alert.alert(
      "Confirm Refund Request",
      viewMode === "beginner"
        ? `Request a refund of $${amount.toFixed(2)} from ${receipt.merchantName}?`
        : `This will send your NFT receipt back to ${receipt.merchantName} as proof of purchase. Request refund of $${amount.toFixed(2)} MUSD?`,
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Request Refund",
          style: "default",
          onPress: () => {
            // Update the shared state
            submitRefundRequest(receipt.id, reason, amount);
            // Call the original callback if provided (for backward compatibility)
            if (onSubmit) {
              onSubmit(reason, amount);
            }
            onClose();
            Alert.alert(
              "Request Sent",
              `Your refund request has been sent to ${receipt.merchantName}. You'll be notified when they respond.`,
              [{ text: "OK" }]
            );
          },
        },
      ]
    );
  };

  const daysSincePurchase = Math.floor(
    (new Date().getTime() - receipt.date.getTime()) / (1000 * 60 * 60 * 24)
  );
  const daysRemaining = 30 - daysSincePurchase;

  return (
    <Modal
      visible={visible}
      animationType="slide"
      presentationStyle="pageSheet"
      onRequestClose={onClose}
    >
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        style={{ flex: 1 }}
      >
        <ThemedView style={styles.container}>
          {/* Header */}
          <View style={styles.header}>
            <Pressable onPress={onClose} style={styles.closeButton}>
              <Feather name="x" size={24} color={theme.text} />
            </Pressable>
            <ThemedText style={styles.title}>Request Refund</ThemedText>
            <View style={{ width: 24 }} />
          </View>

          {/* Content */}
          <View style={styles.content}>
            {/* Receipt Info */}
            <ThemedView
              style={[
                styles.receiptInfo,
                { backgroundColor: theme.surface, borderColor: theme.border },
              ]}
            >
              <View style={styles.receiptHeader}>
                <View
                  style={[
                    styles.merchantIcon,
                    { backgroundColor: receipt.merchantColor },
                  ]}
                >
                  <ThemedText style={styles.merchantInitial}>
                    {receipt.merchantName.charAt(0)}
                  </ThemedText>
                </View>
                <View style={styles.receiptDetails}>
                  <ThemedText style={styles.merchantName}>
                    {receipt.merchantName}
                  </ThemedText>
                  <ThemedText
                    style={[styles.purchaseDate, { color: theme.textSecondary }]}
                  >
                    {receipt.date.toLocaleDateString()}
                  </ThemedText>
                </View>
                <View style={styles.amountSection}>
                  <ThemedText
                    style={[styles.amountLabel, { color: theme.textSecondary }]}
                  >
                    Amount
                  </ThemedText>
                  <ThemedText style={styles.amountValue}>
                    ${receipt.amount.toFixed(2)}
                  </ThemedText>
                </View>
              </View>
            </ThemedView>

            {/* Eligibility Notice */}
            {daysRemaining > 0 ? (
              <View
                style={[
                  styles.eligibilityNotice,
                  { backgroundColor: theme.success + "20" },
                ]}
              >
                <Feather name="check-circle" size={16} color={theme.success} />
                <ThemedText
                  style={[styles.eligibilityText, { color: theme.success }]}
                >
                  Eligible for refund ({daysRemaining} days remaining)
                </ThemedText>
              </View>
            ) : (
              <View
                style={[
                  styles.eligibilityNotice,
                  { backgroundColor: theme.error + "20" },
                ]}
              >
                <Feather name="x-circle" size={16} color={theme.error} />
                <ThemedText
                  style={[styles.eligibilityText, { color: theme.error }]}
                >
                  Refund period expired (30 days limit)
                </ThemedText>
              </View>
            )}

            {/* Refund Amount */}
            <View style={styles.section}>
              <ThemedText style={styles.sectionTitle}>Refund Amount</ThemedText>
              <View style={styles.refundAmountContainer}>
                <Pressable
                  style={[
                    styles.refundOption,
                    !isPartialRefund && styles.refundOptionSelected,
                    {
                      borderColor: !isPartialRefund
                        ? theme.primary
                        : theme.border,
                      backgroundColor: !isPartialRefund
                        ? theme.primary + "10"
                        : theme.surface,
                    },
                  ]}
                  onPress={() => {
                    setIsPartialRefund(false);
                    setRefundAmount(receipt.amount.toString());
                  }}
                >
                  <ThemedText
                    style={[
                      styles.refundOptionText,
                      !isPartialRefund && { color: theme.primary },
                    ]}
                  >
                    Full Refund
                  </ThemedText>
                  <ThemedText
                    style={[
                      styles.refundOptionAmount,
                      !isPartialRefund && { color: theme.primary },
                    ]}
                  >
                    ${receipt.amount.toFixed(2)}
                  </ThemedText>
                </Pressable>
                <Pressable
                  style={[
                    styles.refundOption,
                    isPartialRefund && styles.refundOptionSelected,
                    {
                      borderColor: isPartialRefund
                        ? theme.primary
                        : theme.border,
                      backgroundColor: isPartialRefund
                        ? theme.primary + "10"
                        : theme.surface,
                    },
                  ]}
                  onPress={() => setIsPartialRefund(true)}
                >
                  <ThemedText
                    style={[
                      styles.refundOptionText,
                      isPartialRefund && { color: theme.primary },
                    ]}
                  >
                    Partial
                  </ThemedText>
                </Pressable>
              </View>
              {isPartialRefund && (
                <View
                  style={[
                    styles.amountInput,
                    { backgroundColor: theme.surface, borderColor: theme.border },
                  ]}
                >
                  <ThemedText style={styles.currencySymbol}>$</ThemedText>
                  <TextInput
                    style={[styles.amountInputField, { color: theme.text }]}
                    value={refundAmount}
                    onChangeText={setRefundAmount}
                    keyboardType="decimal-pad"
                    placeholder="0.00"
                    placeholderTextColor={theme.textSecondary}
                  />
                </View>
              )}
            </View>

            {/* Reason Selection */}
            <View style={styles.section}>
              <ThemedText style={styles.sectionTitle}>
                Reason for Refund
              </ThemedText>
              {REFUND_REASONS.map((reason) => (
                <Pressable
                  key={reason}
                  style={[
                    styles.reasonOption,
                    selectedReason === reason && styles.reasonOptionSelected,
                    {
                      borderColor:
                        selectedReason === reason
                          ? theme.primary
                          : theme.border,
                      backgroundColor:
                        selectedReason === reason
                          ? theme.primary + "10"
                          : theme.surface,
                    },
                  ]}
                  onPress={() => setSelectedReason(reason)}
                >
                  <View
                    style={[
                      styles.radioOuter,
                      { borderColor: theme.primary },
                    ]}
                  >
                    {selectedReason === reason && (
                      <View
                        style={[
                          styles.radioInner,
                          { backgroundColor: theme.primary },
                        ]}
                      />
                    )}
                  </View>
                  <ThemedText style={styles.reasonText}>{reason}</ThemedText>
                </Pressable>
              ))}
              {selectedReason === "Other" && (
                <TextInput
                  style={[
                    styles.customReasonInput,
                    {
                      backgroundColor: theme.surface,
                      borderColor: theme.border,
                      color: theme.text,
                    },
                  ]}
                  value={customReason}
                  onChangeText={setCustomReason}
                  placeholder="Please describe..."
                  placeholderTextColor={theme.textSecondary}
                  multiline
                  numberOfLines={3}
                />
              )}
            </View>

            {/* Info Notice */}
            {viewMode === "advanced" && (
              <View
                style={[
                  styles.infoNotice,
                  { backgroundColor: theme.primary + "10" },
                ]}
              >
                <Feather name="info" size={14} color={theme.primary} />
                <ThemedText
                  style={[styles.infoText, { color: theme.primary }]}
                  type="caption"
                >
                  Your NFT receipt will be sent to the merchant as proof of
                  purchase. Once approved, the refund will be issued in MUSD.
                </ThemedText>
              </View>
            )}
          </View>

          {/* Bottom Actions */}
          <View style={[styles.bottomActions, { borderTopColor: theme.border }]}>
            <Pressable
              onPress={onClose}
              style={[
                styles.actionButton,
                styles.secondaryButton,
                { backgroundColor: theme.surface, borderColor: theme.border }
              ]}
            >
              <ThemedText style={[styles.buttonText, { color: theme.text }]}>
                Cancel
              </ThemedText>
            </Pressable>
            <Pressable
              onPress={handleSubmit}
              disabled={daysRemaining <= 0}
              style={[
                styles.actionButton,
                styles.primaryButton,
                { 
                  backgroundColor: daysRemaining <= 0 ? theme.border : "#4F92FD",
                  opacity: daysRemaining <= 0 ? 0.5 : 1
                }
              ]}
            >
              <ThemedText style={[styles.buttonText, { color: "#FFFFFF" }]}>
                Submit Request
              </ThemedText>
            </Pressable>
          </View>
        </ThemedView>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    padding: Spacing.lg,
    borderBottomWidth: 1,
    borderBottomColor: "#E5E7EB",
  },
  closeButton: {
    padding: Spacing.xs,
  },
  title: {
    fontSize: Typography.h2.fontSize,
    fontWeight: Typography.h2.fontWeight,
  },
  content: {
    flex: 1,
    padding: Spacing.lg,
  },
  receiptInfo: {
    borderWidth: 1,
    borderRadius: BorderRadius.sm,
    padding: Spacing.lg,
    marginBottom: Spacing.lg,
  },
  receiptHeader: {
    flexDirection: "row",
    alignItems: "center",
  },
  merchantIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: "center",
    alignItems: "center",
  },
  merchantInitial: {
    color: "#FFFFFF",
    fontSize: 20,
    fontWeight: "700",
  },
  receiptDetails: {
    flex: 1,
    marginLeft: Spacing.md,
  },
  merchantName: {
    fontSize: Typography.body.fontSize,
    fontWeight: "600",
  },
  purchaseDate: {
    fontSize: Typography.caption.fontSize,
    marginTop: 2,
  },
  amountSection: {
    alignItems: "flex-end",
  },
  amountLabel: {
    fontSize: Typography.caption.fontSize,
  },
  amountValue: {
    fontSize: Typography.h2.fontSize,
    fontWeight: "700",
  },
  eligibilityNotice: {
    flexDirection: "row",
    alignItems: "center",
    padding: Spacing.md,
    borderRadius: BorderRadius.xs,
    marginBottom: Spacing.lg,
    gap: Spacing.sm,
  },
  eligibilityText: {
    fontSize: Typography.caption.fontSize,
    fontWeight: "500",
  },
  section: {
    marginBottom: Spacing.xl,
  },
  sectionTitle: {
    fontSize: Typography.body.fontSize,
    fontWeight: "600",
    marginBottom: Spacing.md,
  },
  refundAmountContainer: {
    flexDirection: "row",
    gap: Spacing.md,
  },
  refundOption: {
    flex: 1,
    padding: Spacing.md,
    borderWidth: 1,
    borderRadius: BorderRadius.sm,
    alignItems: "center",
  },
  refundOptionSelected: {
    borderWidth: 2,
  },
  refundOptionText: {
    fontSize: Typography.body.fontSize,
    fontWeight: "500",
  },
  refundOptionAmount: {
    fontSize: Typography.caption.fontSize,
    marginTop: 2,
  },
  amountInput: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    borderRadius: BorderRadius.sm,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.md,
    marginTop: Spacing.md,
  },
  currencySymbol: {
    fontSize: Typography.bodyLarge.fontSize,
    fontWeight: "500",
    marginRight: Spacing.xs,
  },
  amountInputField: {
    flex: 1,
    fontSize: Typography.bodyLarge.fontSize,
    fontWeight: "500",
  },
  reasonOption: {
    flexDirection: "row",
    alignItems: "center",
    padding: Spacing.md,
    borderWidth: 1,
    borderRadius: BorderRadius.sm,
    marginBottom: Spacing.sm,
  },
  reasonOptionSelected: {
    borderWidth: 2,
  },
  radioOuter: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 2,
    alignItems: "center",
    justifyContent: "center",
    marginRight: Spacing.md,
  },
  radioInner: {
    width: 10,
    height: 10,
    borderRadius: 5,
  },
  reasonText: {
    fontSize: Typography.body.fontSize,
    flex: 1,
  },
  customReasonInput: {
    borderWidth: 1,
    borderRadius: BorderRadius.sm,
    padding: Spacing.md,
    fontSize: Typography.body.fontSize,
    marginTop: Spacing.sm,
    minHeight: 80,
    textAlignVertical: "top",
  },
  infoNotice: {
    flexDirection: "row",
    padding: Spacing.md,
    borderRadius: BorderRadius.xs,
    gap: Spacing.sm,
  },
  infoText: {
    flex: 1,
  },
  bottomActions: {
    flexDirection: "row",
    gap: Spacing.md,
    padding: Spacing.lg,
    borderTopWidth: 1,
    borderTopColor: "#E5E7EB",
  },
  actionButton: {
    flex: 1,
    paddingHorizontal: Spacing.xl,
    paddingVertical: Spacing.md,
    borderRadius: BorderRadius.full,
    alignItems: "center",
    justifyContent: "center",
  },
  primaryButton: {
    elevation: 2,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  secondaryButton: {
    borderWidth: 1,
  },
  buttonText: {
    fontSize: 16,
    fontWeight: "600",
  },
});