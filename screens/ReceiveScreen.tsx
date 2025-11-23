import React, { useState } from "react";
import { View, StyleSheet, Text, Pressable, TextInput } from "react-native";
import { Feather } from "@expo/vector-icons";
import { ScreenScrollView } from "@/components/ScreenScrollView";
import { Spacing, BorderRadius, Typography, Shadow } from "@/constants/theme";
import { useTheme } from "@/hooks/useTheme";

export default function ReceiveScreen() {
  const { theme } = useTheme();
  const [requestAmount, setRequestAmount] = useState("");

  const mockAddress = "bitcoincash:qp...h8x9";

  return (
    <ScreenScrollView>
      <View style={styles.container}>
        <View
          style={[
            styles.qrContainer,
            { backgroundColor: theme.surface },
            Shadow.medium,
          ]}
        >
          <View style={[styles.qrPlaceholder, { borderColor: theme.border }]}>
            <Feather name="maximize" size={64} color={theme.textSecondary} />
          </View>
        </View>

        <View style={styles.addressSection}>
          <Text style={[styles.label, { color: theme.textSecondary }]}>
            Your Address
          </Text>
          <Pressable
            style={({ pressed }) => [
              styles.addressContainer,
              { backgroundColor: theme.surface, borderColor: theme.border },
              pressed && styles.pressed,
            ]}
            onPress={() => {}}
          >
            <Text style={[styles.address, { color: theme.text }]}>
              {mockAddress}
            </Text>
            <Feather name="copy" size={20} color={theme.primary} />
          </Pressable>

          <View style={styles.privacyBadge}>
            <Feather name="shield" size={16} color={theme.success} />
            <Text style={[styles.privacyText, { color: theme.success }]}>
              Enhanced privacy enabled
            </Text>
          </View>
        </View>

        <View style={styles.inputGroup}>
          <Text style={[styles.label, { color: theme.textSecondary }]}>
            Request Amount (Optional)
          </Text>
          <View
            style={[
              styles.amountContainer,
              { backgroundColor: theme.surface, borderColor: theme.border },
            ]}
          >
            <Text style={[styles.currencySymbol, { color: theme.text }]}>
              $
            </Text>
            <TextInput
              style={[styles.amountInput, { color: theme.text }]}
              placeholder="0.00"
              placeholderTextColor={theme.textSecondary}
              value={requestAmount}
              onChangeText={setRequestAmount}
              keyboardType="decimal-pad"
            />
          </View>
        </View>

        <Pressable
          style={({ pressed }) => [
            styles.shareButton,
            { backgroundColor: theme.primary },
            pressed && styles.pressed,
          ]}
          onPress={() => {}}
        >
          <Feather name="share-2" size={20} color="#FFFFFF" />
          <Text style={styles.shareButtonText}>Share Address</Text>
        </Pressable>
      </View>
    </ScreenScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: Spacing.lg,
    gap: Spacing.xl,
  },
  qrContainer: {
    padding: Spacing.lg,
    borderRadius: BorderRadius.md,
    alignItems: "center",
  },
  qrPlaceholder: {
    width: 240,
    height: 240,
    borderWidth: 2,
    borderStyle: "dashed",
    borderRadius: BorderRadius.sm,
    alignItems: "center",
    justifyContent: "center",
  },
  addressSection: {
    gap: Spacing.sm,
  },
  label: {
    fontSize: Typography.body.fontSize,
    fontWeight: "600",
  },
  addressContainer: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.md,
    borderRadius: BorderRadius.xs,
    borderWidth: 1,
  },
  address: {
    fontSize: Typography.bodyLarge.fontSize,
    fontWeight: "500",
    fontFamily: "monospace",
  },
  privacyBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.xs,
  },
  privacyText: {
    fontSize: Typography.caption.fontSize,
    fontWeight: "600",
  },
  inputGroup: {
    gap: Spacing.sm,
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
    fontSize: Typography.h1.fontSize,
    fontWeight: "700",
    marginRight: Spacing.sm,
  },
  amountInput: {
    flex: 1,
    fontSize: Typography.h1.fontSize,
    fontWeight: "700",
  },
  shareButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    padding: Spacing.lg,
    borderRadius: BorderRadius.sm,
    gap: Spacing.sm,
  },
  shareButtonText: {
    fontSize: Typography.button.fontSize,
    fontWeight: Typography.button.fontWeight,
    color: "#FFFFFF",
  },
  pressed: {
    opacity: 0.8,
  },
});
