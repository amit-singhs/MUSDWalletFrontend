import React, { useState } from "react";
import { View, StyleSheet, Text, Pressable, TextInput } from "react-native";
import { Feather } from "@expo/vector-icons";
import { ScreenScrollView } from "@/components/ScreenScrollView";
import { Spacing, BorderRadius, Typography, Shadow } from "@/constants/theme";
import { useTheme } from "@/hooks/useTheme";
import { useApp } from "@/contexts/AppContext";

export default function ReceiveScreen() {
  const { theme } = useTheme();
  const { viewMode } = useApp();
  const [requestAmount, setRequestAmount] = useState("");
  const [showBCHAmount, setShowBCHAmount] = useState(false);

  const mockAddress = viewMode === "advanced"
    ? "bitcoincash:qp3wjpa3tjlj042z2wv7hahsldgwhwy0rq9sywjpyy"
    : "bitcoincash:qp...h8x9";
  
  const mockLegacyAddress = "1A1zP1eP5QGefi2DMPTfTL5SLmv7DivfNa";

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
          <View style={styles.qrCode}>
            {/* Generate a simple QR code pattern */}
            {[...Array(15)].map((_, row) => (
              <View key={row} style={styles.qrRow}>
                {[...Array(15)].map((_, col) => {
                  // Create a pattern that looks like a QR code
                  const isCorner = 
                    (row < 3 && col < 3) || // Top-left corner
                    (row < 3 && col >= 12) || // Top-right corner
                    (row >= 12 && col < 3); // Bottom-left corner
                  
                  const isPattern = 
                    isCorner ||
                    (row === 7 && col % 2 === 0) ||
                    (col === 7 && row % 2 === 0) ||
                    ((row + col) % 3 === 0 && row >= 5 && row <= 9 && col >= 5 && col <= 9) ||
                    ((row * col) % 5 === 0);
                    
                  return (
                    <View
                      key={`${row}-${col}`}
                      style={[
                        styles.qrPixel,
                        isPattern && styles.qrPixelFilled,
                      ]}
                    />
                  );
                })}
              </View>
            ))}
            {/* Center logo */}
            <View style={styles.qrLogo}>
              <Text style={styles.qrLogoText}>M</Text>
            </View>
          </View>
        </View>

        <View style={styles.addressSection}>
          <Text style={[styles.label, { color: theme.textSecondary }]}>
            {viewMode === "advanced" ? "BCH Address (CashAddr Format)" : "Your Address"}
          </Text>
          <Pressable
            style={({ pressed }) => [
              styles.addressContainer,
              { backgroundColor: theme.surface, borderColor: theme.border },
              pressed && styles.pressed,
            ]}
            onPress={() => {}}
          >
            <Text style={[styles.address, { color: theme.text }]} numberOfLines={viewMode === "advanced" ? 2 : 1}>
              {mockAddress}
            </Text>
            <Feather name="copy" size={20} color={theme.primary} />
          </Pressable>

          {viewMode === "advanced" && (
            <>
              <Text style={[styles.label, { color: theme.textSecondary, marginTop: Spacing.md }]}>
                Legacy Address Format
              </Text>
              <Pressable
                style={({ pressed }) => [
                  styles.addressContainer,
                  { backgroundColor: theme.surface, borderColor: theme.border },
                  pressed && styles.pressed,
                ]}
                onPress={() => {}}
              >
                <Text style={[styles.address, { color: theme.text }]} numberOfLines={1}>
                  {mockLegacyAddress}
                </Text>
                <Feather name="copy" size={20} color={theme.primary} />
              </Pressable>
              
              <View style={styles.techInfoContainer}>
                <View style={styles.techInfoRow}>
                  <Text style={[styles.techInfoLabel, { color: theme.textSecondary }]}>
                    Address Type:
                  </Text>
                  <Text style={[styles.techInfoValue, { color: theme.text }]}>
                    P2PKH (Pay-to-Public-Key-Hash)
                  </Text>
                </View>
                <View style={styles.techInfoRow}>
                  <Text style={[styles.techInfoLabel, { color: theme.textSecondary }]}>
                    Network:
                  </Text>
                  <Text style={[styles.techInfoValue, { color: theme.text }]}>
                    Bitcoin Cash Mainnet
                  </Text>
                </View>
                <View style={styles.techInfoRow}>
                  <Text style={[styles.techInfoLabel, { color: theme.textSecondary }]}>
                    Derivation Path:
                  </Text>
                  <Text style={[styles.techInfoValue, { color: theme.text }]}>
                    m/44'/145'/0'/0/0
                  </Text>
                </View>
              </View>
            </>
          )}

          <View style={styles.privacyBadge}>
            <Feather name="shield" size={16} color={theme.success} />
            <Text style={[styles.privacyText, { color: theme.success }]}>
              {viewMode === "advanced" 
                ? "SRPA Enhanced Privacy Protocol Active" 
                : "Enhanced privacy enabled"}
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
  qrCode: {
    width: 240,
    height: 240,
    backgroundColor: "#FFFFFF",
    padding: 12,
    borderRadius: BorderRadius.sm,
    position: "relative",
  },
  qrRow: {
    flexDirection: "row",
    height: 14,
  },
  qrPixel: {
    width: 14,
    height: 14,
    backgroundColor: "#FFFFFF",
  },
  qrPixelFilled: {
    backgroundColor: "#000000",
  },
  qrLogo: {
    position: "absolute",
    top: "50%",
    left: "50%",
    transform: [{ translateX: -20 }, { translateY: -20 }],
    width: 40,
    height: 40,
    backgroundColor: "#FFFFFF",
    borderRadius: 8,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 2,
    borderColor: "#000000",
  },
  qrLogoText: {
    fontSize: 20,
    fontWeight: "700",
    color: "#000000",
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
  techInfoContainer: {
    marginTop: Spacing.md,
    padding: Spacing.md,
    backgroundColor: "#049FCE10",
    borderRadius: BorderRadius.xs,
  },
  techInfoRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: Spacing.xs,
  },
  techInfoLabel: {
    fontSize: Typography.caption.fontSize,
    fontWeight: "500",
  },
  techInfoValue: {
    fontSize: Typography.caption.fontSize,
    fontWeight: "400",
    fontFamily: "monospace",
    flex: 1,
    textAlign: "right",
  },
});
