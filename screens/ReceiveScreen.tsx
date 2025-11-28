import React, { useState, useEffect, useRef } from "react";
import { View, StyleSheet, Text, Pressable, TextInput } from "react-native";
import { Feather } from "@expo/vector-icons";
import { useNavigation } from "@react-navigation/native";
import Animated, { 
  useSharedValue, 
  useAnimatedStyle, 
  withSpring, 
  withSequence,
  withRepeat,
  withTiming,
  FadeIn,
} from "react-native-reanimated";
import { ScreenScrollView } from "@/components/ScreenScrollView";
import { Card } from "@/components/Card";
import { Confetti } from "@/components/Confetti";
import { Spacing, BorderRadius, Typography, Shadow, Colors } from "@/constants/theme";
import { useTheme } from "@/hooks/useTheme";
import { useCelebration } from "@/hooks/useCelebration";
import { useApp } from "@/contexts/AppContext";
import { useRefund } from "@/contexts/RefundContext";

type ReceiveState = 'waiting' | 'receiving' | 'received';

export default function ReceiveScreen() {
  const { theme, isDark } = useTheme();
  const { viewMode, addFunds, addTransaction } = useApp();
  const { pendingRefund, setPendingRefund } = useRefund();
  const navigation = useNavigation();
  const { showConfetti, celebrate, hideConfetti, reset: resetCelebration } = useCelebration();
  const colors = isDark ? Colors.dark : Colors.light;
  
  const [requestAmount, setRequestAmount] = useState("");
  const [receiveState, setReceiveState] = useState<ReceiveState>('waiting');
  const [receivedAmount, setReceivedAmount] = useState<number | null>(null);
  const lastProcessedRefundRef = useRef<string | null>(null);
  
  const checkScale = useSharedValue(0);
  const pulseScale = useSharedValue(1);
  const pulseOpacity = useSharedValue(0.5);

  useEffect(() => {
    if (!pendingRefund) {
      return;
    }

    const refundKey = `${pendingRefund.receiptId}-${pendingRefund.timestamp}`;
    
    if (lastProcessedRefundRef.current === refundKey) {
      return;
    }

    if (pendingRefund.status === 'processing') {
      lastProcessedRefundRef.current = refundKey;
      setReceiveState('receiving');
      setReceivedAmount(pendingRefund.amount);
      
      pulseScale.value = withRepeat(
        withSequence(
          withTiming(1.2, { duration: 800 }),
          withTiming(1, { duration: 800 })
        ),
        -1,
        true
      );
      pulseOpacity.value = withRepeat(
        withSequence(
          withTiming(0.8, { duration: 800 }),
          withTiming(0.3, { duration: 800 })
        ),
        -1,
        true
      );
    } else if (pendingRefund.status === 'completed' && receiveState === 'receiving') {
      setReceiveState('received');
      checkScale.value = withSpring(1, { damping: 12 });
      pulseScale.value = 1;
      pulseOpacity.value = 0.5;
      celebrate();
      
      setTimeout(() => {
        setPendingRefund(null);
        lastProcessedRefundRef.current = null;
      }, 5000);
    } else if (pendingRefund.status === 'completed' && receiveState === 'waiting') {
      lastProcessedRefundRef.current = refundKey;
      setReceivedAmount(pendingRefund.amount);
      setReceiveState('received');
      checkScale.value = withSpring(1, { damping: 12 });
      celebrate();
      
      setTimeout(() => {
        setPendingRefund(null);
        lastProcessedRefundRef.current = null;
      }, 5000);
    }
  }, [pendingRefund, receiveState]);

  const checkAnimatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: checkScale.value }],
  }));

  const pulseAnimatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: pulseScale.value }],
    opacity: pulseOpacity.value,
  }));

  const mockAddress = viewMode === "advanced"
    ? "bitcoincash:qp3wjpa3tjlj042z2wv7hahsldgwhwy0rq9sywjpyy"
    : "bitcoincash:qp...h8x9";
  
  const mockLegacyAddress = "1A1zP1eP5QGefi2DMPTfTL5SLmv7DivfNa";

  const handleDone = () => {
    setReceiveState('waiting');
    setReceivedAmount(null);
    checkScale.value = 0;
    lastProcessedRefundRef.current = null;
    resetCelebration();
    navigation.goBack();
  };

  if (receiveState === 'receiving') {
    return (
      <ScreenScrollView>
        <View style={styles.stateContainer}>
          <View style={[styles.stateIcon, { backgroundColor: colors.primaryContainer }]}>
            <View style={styles.pulsingDot}>
              <Animated.View 
                style={[
                  styles.pulseRing, 
                  { borderColor: colors.primary },
                  pulseAnimatedStyle
                ]} 
              />
              <View style={[styles.pulseDot, { backgroundColor: colors.primary }]} />
            </View>
          </View>
          <Text style={[styles.stateTitle, { color: theme.text }]}>
            Receiving Payment...
          </Text>
          <Text style={[styles.stateSubtitle, { color: theme.textSecondary }]}>
            ${receivedAmount?.toFixed(2)} incoming
          </Text>
          <View style={styles.loadingDots}>
            {[0, 1, 2].map((i) => (
              <Animated.View
                key={i}
                entering={FadeIn.delay(i * 200).duration(300)}
                style={[styles.loadingDot, { backgroundColor: colors.primary }]}
              />
            ))}
          </View>
        </View>
      </ScreenScrollView>
    );
  }

  if (receiveState === 'received') {
    return (
      <ScreenScrollView>
        <Confetti visible={showConfetti} onComplete={hideConfetti} />
        <View style={styles.stateContainer}>
          <Animated.View 
            entering={FadeIn.duration(300)}
            style={[styles.stateIcon, { backgroundColor: colors.successContainer }]}
          >
            <Animated.View style={checkAnimatedStyle}>
              <Feather name="check" size={48} color={colors.success} />
            </Animated.View>
          </Animated.View>
          <Text style={[styles.stateTitle, { color: theme.text }]}>
            Payment Received!
          </Text>
          <Card elevation="level1" style={styles.receivedCard}>
            <View style={styles.receivedRow}>
              <Text style={[styles.receivedLabel, { color: theme.textSecondary }]}>
                Amount
              </Text>
              <Text style={[styles.receivedValue, { color: colors.success }]}>
                +${receivedAmount?.toFixed(2)}
              </Text>
            </View>
            <View style={[styles.receivedDivider, { backgroundColor: theme.border }]} />
            <View style={styles.receivedRow}>
              <Text style={[styles.receivedLabel, { color: theme.textSecondary }]}>
                Type
              </Text>
              <View style={styles.refundBadge}>
                <Feather name="rotate-ccw" size={12} color={colors.primary} />
                <Text style={[styles.refundBadgeText, { color: colors.primary }]}>
                  Refund
                </Text>
              </View>
            </View>
            <View style={[styles.receivedDivider, { backgroundColor: theme.border }]} />
            <View style={styles.receivedRow}>
              <Text style={[styles.receivedLabel, { color: theme.textSecondary }]}>
                Status
              </Text>
              <View style={[styles.confirmedBadge, { backgroundColor: colors.successContainer }]}>
                <Feather name="shield" size={12} color={colors.success} />
                <Text style={[styles.confirmedText, { color: colors.success }]}>
                  Confirmed
                </Text>
              </View>
            </View>
          </Card>
          <Text style={[styles.stateSubtitle, { color: theme.textSecondary }]}>
            Your wallet balance has been updated
          </Text>
          <Pressable
            onPress={handleDone}
            style={[styles.doneButton, { backgroundColor: colors.success }]}
          >
            <Text style={styles.doneButtonText}>Done</Text>
          </Pressable>
        </View>
      </ScreenScrollView>
    );
  }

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
            {[...Array(15)].map((_, row) => (
              <View key={row} style={styles.qrRow}>
                {[...Array(15)].map((_, col) => {
                  const isCorner = 
                    (row < 3 && col < 3) ||
                    (row < 3 && col >= 12) ||
                    (row >= 12 && col < 3);
                  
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

          {viewMode === "advanced" ? (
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
          ) : null}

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

        <View style={styles.divider} />

        <View style={styles.simulateSection}>
          <Text style={[styles.simulateLabel, { color: colors.warning }]}>
            Demo: Simulate Receiving Money
          </Text>
          <Pressable
            style={({ pressed }) => [
              styles.receiveMoneyButton,
              { backgroundColor: colors.warning },
              pressed && styles.pressed,
            ]}
            onPress={() => {
              const amount = 17;
              addFunds(amount);
              addTransaction('receive', amount, 'Demo Transfer');
              setReceivedAmount(amount);
              setReceiveState('receiving');
              setTimeout(() => {
                setReceiveState('received');
                celebrate();
              }, 2000);
            }}
          >
            <Feather name="arrow-down" size={20} color="#000000" />
            <Text style={[styles.receiveMoneyButtonText, { color: '#000000' }]}>Receive $17</Text>
          </Pressable>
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
  stateContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: Spacing.xl,
    paddingTop: Spacing['3xl'],
    gap: Spacing.lg,
  },
  stateIcon: {
    width: 120,
    height: 120,
    borderRadius: 60,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.md,
  },
  stateTitle: {
    fontSize: 24,
    fontWeight: '700',
  },
  stateSubtitle: {
    fontSize: 15,
    textAlign: 'center',
  },
  pulsingDot: {
    width: 60,
    height: 60,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pulseRing: {
    position: 'absolute',
    width: 60,
    height: 60,
    borderRadius: 30,
    borderWidth: 3,
  },
  pulseDot: {
    width: 24,
    height: 24,
    borderRadius: 12,
  },
  loadingDots: {
    flexDirection: 'row',
    gap: Spacing.sm,
    marginTop: Spacing.lg,
  },
  loadingDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  receivedCard: {
    width: '100%',
    padding: Spacing.lg,
    marginTop: Spacing.md,
  },
  receivedRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  receivedLabel: {
    fontSize: 14,
  },
  receivedValue: {
    fontSize: 20,
    fontWeight: '700',
  },
  receivedDivider: {
    height: 1,
    marginVertical: Spacing.md,
  },
  refundBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
  },
  refundBadgeText: {
    fontSize: 14,
    fontWeight: '600',
  },
  confirmedBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
    paddingHorizontal: Spacing.sm,
    paddingVertical: Spacing.xs,
    borderRadius: BorderRadius.xs,
  },
  confirmedText: {
    fontSize: 12,
    fontWeight: '600',
  },
  doneButton: {
    paddingVertical: Spacing.lg,
    paddingHorizontal: Spacing['3xl'],
    borderRadius: BorderRadius.sm,
    marginTop: Spacing.xl,
  },
  doneButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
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
  divider: {
    height: 1,
    backgroundColor: "rgba(0,0,0,0.1)",
    marginVertical: Spacing.xl,
  },
  simulateSection: {
    gap: Spacing.md,
    marginBottom: Spacing.lg,
  },
  simulateLabel: {
    fontSize: Typography.caption.fontSize,
    fontWeight: "600",
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  receiveMoneyButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    padding: Spacing.lg,
    borderRadius: BorderRadius.sm,
    gap: Spacing.sm,
  },
  receiveMoneyButtonText: {
    fontSize: Typography.button.fontSize,
    fontWeight: Typography.button.fontWeight,
    color: "#FFFFFF",
  },
});
