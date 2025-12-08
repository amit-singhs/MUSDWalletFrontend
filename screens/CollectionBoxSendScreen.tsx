import React, { useState } from "react";
import { View, StyleSheet, TextInput, Text, Pressable, Modal, Platform } from "react-native";
import { Feather } from "@expo/vector-icons";
import * as Clipboard from 'expo-clipboard';
import * as Haptics from 'expo-haptics';
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { ScreenKeyboardAwareScrollView } from "@/components/ScreenKeyboardAwareScrollView";
import { ScreenScrollView } from "@/components/ScreenScrollView";
import { BlueprintBackground } from "@/components/BlueprintBackground";
import { Spacing, BorderRadius, Typography, BlueprintColors } from "@/constants/theme";
import { useTheme } from "@/hooks/useTheme";
import { useApp } from "@/contexts/AppContext";
import { HomeStackParamList } from "@/navigation/HomeStackNavigator";

type CollectionBoxSendScreenProps = {
  navigation: NativeStackNavigationProp<HomeStackParamList, "CollectionBoxSend">;
};

type SendState = 'form' | 'confirming' | 'success' | 'error';

export default function CollectionBoxSendScreen({ navigation }: CollectionBoxSendScreenProps) {
  const { theme, isDark } = useTheme();
  const { roscaBalance, sendFromRosca } = useApp();

  const glassCardBackground = isDark ? 'rgba(26, 92, 149, 0.4)' : 'rgba(248, 251, 253, 0.85)';
  const glassCardBorder = isDark ? 'rgba(126, 200, 227, 0.25)' : 'rgba(74, 144, 217, 0.2)';

  const [address, setAddress] = useState("");
  const [amount, setAmount] = useState("");
  const [sendState, setSendState] = useState<SendState>('form');
  const [error, setError] = useState<string | null>(null);

  const formattedBalance = roscaBalance.toLocaleString('en-US', { 
    minimumFractionDigits: 2, 
    maximumFractionDigits: 2 
  });

  const parsedAmount = parseFloat(amount) || 0;
  const hasInsufficientBalance = parsedAmount > roscaBalance;
  const isValidAmount = parsedAmount > 0 && !hasInsufficientBalance;
  const isValidAddress = address.trim().length > 10;
  const canSend = isValidAmount && isValidAddress;

  const truncateAddress = (addr: string) => {
    if (addr.length <= 30) return addr;
    return `${addr.slice(0, 20)}...${addr.slice(-3)}`;
  };

  const handlePaste = async () => {
    const text = await Clipboard.getStringAsync();
    if (text) {
      if (text.includes('?amount=')) {
        const parts = text.split('?');
        const addressPart = parts[0].replace('bitcoincash:', '');
        setAddress(parts[0].startsWith('bitcoincash:') ? parts[0] : `bitcoincash:${addressPart}`);
        
        const amountMatch = text.match(/amount=([0-9.]+)/);
        if (amountMatch) {
          setAmount(amountMatch[1]);
        }
      } else {
        setAddress(text);
      }
    }
  };

  const handleMax = () => {
    setAmount(roscaBalance.toString());
  };

  const handleScanQR = () => {
    navigation.navigate("Scan");
  };

  const handleSend = () => {
    setError(null);
    if (!canSend) return;
    setSendState('confirming');
  };

  const handleConfirmSend = () => {
    const success = sendFromRosca(parsedAmount, address);
    if (success) {
      if (Platform.OS !== 'web') {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
      }
      setSendState('success');
    } else {
      setSendState('error');
    }
  };

  const handleCancelConfirm = () => {
    setSendState('form');
  };

  const handleDone = () => {
    navigation.goBack();
  };

  const handleTryAgain = () => {
    setSendState('form');
  };

  if (sendState === 'success') {
    return (
      <BlueprintBackground intensity="subtle">
        <ScreenScrollView>
          <View style={styles.stateContainer}>
            <View style={[styles.stateIcon, { backgroundColor: isDark ? 'rgba(45, 157, 120, 0.2)' : 'rgba(45, 157, 120, 0.15)' }]}>
              <Feather name="check" size={48} color={BlueprintColors.success} />
            </View>
            <Text style={[styles.stateTitle, { color: isDark ? BlueprintColors.paper : BlueprintColors.ink }]}>
              Sent
            </Text>
            <Text style={[styles.stateAmount, { color: BlueprintColors.success }]}>
              ${parsedAmount.toFixed(2)}
            </Text>
            <Pressable
              onPress={handleDone}
              style={[styles.doneButton, { backgroundColor: BlueprintColors.azure }]}
            >
              <Text style={styles.doneButtonText}>DONE</Text>
            </Pressable>
          </View>
        </ScreenScrollView>
      </BlueprintBackground>
    );
  }

  if (sendState === 'error') {
    return (
      <BlueprintBackground intensity="subtle">
        <ScreenScrollView>
          <View style={styles.stateContainer}>
            <View style={[styles.stateIcon, { backgroundColor: isDark ? 'rgba(199, 91, 91, 0.2)' : 'rgba(199, 91, 91, 0.15)' }]}>
              <Feather name="x" size={48} color={BlueprintColors.error} />
            </View>
            <Text style={[styles.stateTitle, { color: isDark ? BlueprintColors.paper : BlueprintColors.ink }]}>
              Send Failed
            </Text>
            <Text style={[styles.stateSubtitle, { color: isDark ? BlueprintColors.frost : BlueprintColors.graphite }]}>
              Something went wrong.{'\n'}Please try again.
            </Text>
            <Pressable
              onPress={handleTryAgain}
              style={[styles.doneButton, { backgroundColor: BlueprintColors.azure }]}
            >
              <Text style={styles.doneButtonText}>TRY AGAIN</Text>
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
          <View style={[styles.availableBalance, { backgroundColor: glassCardBackground, borderColor: glassCardBorder }]}>
            <View style={styles.availableBalanceContent}>
              <View style={styles.availableRow}>
                <Text style={[styles.availableLabel, { color: isDark ? BlueprintColors.frost : BlueprintColors.graphite }]}>
                  Available:
                </Text>
                <Text style={[styles.availableAmount, { color: isDark ? BlueprintColors.paper : BlueprintColors.ink }]}>
                  ${formattedBalance}
                </Text>
              </View>
              <Text style={[styles.fromLabel, { color: isDark ? BlueprintColors.frost : BlueprintColors.graphite }]}>
                From Collection Box
              </Text>
            </View>
          </View>

          <View style={styles.form}>
            <View style={styles.inputGroup}>
              <Text style={[styles.label, { color: isDark ? BlueprintColors.frost : BlueprintColors.graphite }]}>
                To
              </Text>
              <View
                style={[
                  styles.inputContainer,
                  { backgroundColor: glassCardBackground, borderColor: glassCardBorder },
                ]}
              >
                <TextInput
                  style={[styles.input, { color: isDark ? BlueprintColors.paper : BlueprintColors.ink }]}
                  placeholder="Scan QR or paste address"
                  placeholderTextColor={isDark ? BlueprintColors.frost : BlueprintColors.graphite}
                  value={address}
                  onChangeText={setAddress}
                  autoCapitalize="none"
                  autoCorrect={false}
                />
                <Pressable onPress={handlePaste}>
                  <Feather name="clipboard" size={20} color={BlueprintColors.azure} />
                </Pressable>
              </View>
              <Pressable
                onPress={handleScanQR}
                style={({ pressed }) => [
                  styles.scanButton,
                  { 
                    backgroundColor: isDark ? 'rgba(126, 200, 227, 0.15)' : 'rgba(74, 144, 217, 0.1)',
                    borderColor: BlueprintColors.azure,
                    opacity: pressed ? 0.8 : 1,
                  },
                ]}
              >
                <Feather name="camera" size={18} color={BlueprintColors.azure} />
                <Text style={[styles.scanButtonText, { color: BlueprintColors.azure }]}>
                  SCAN QR CODE
                </Text>
              </Pressable>
            </View>

            <View style={styles.inputGroup}>
              <Text style={[styles.label, { color: isDark ? BlueprintColors.frost : BlueprintColors.graphite }]}>
                Amount
              </Text>
              <View
                style={[
                  styles.amountContainer,
                  { backgroundColor: glassCardBackground, borderColor: glassCardBorder },
                ]}
              >
                <Text style={[styles.currencySymbol, { color: isDark ? BlueprintColors.paper : BlueprintColors.ink }]}>
                  $
                </Text>
                <TextInput
                  style={[styles.amountInput, { color: isDark ? BlueprintColors.paper : BlueprintColors.ink }]}
                  placeholder="0.00"
                  placeholderTextColor={isDark ? BlueprintColors.frost : BlueprintColors.graphite}
                  value={amount}
                  onChangeText={setAmount}
                  keyboardType="decimal-pad"
                />
                <Pressable
                  onPress={handleMax}
                  style={[styles.maxButton, { backgroundColor: `${BlueprintColors.azure}20` }]}
                >
                  <Text style={[styles.maxButtonText, { color: BlueprintColors.azure }]}>
                    MAX
                  </Text>
                </Pressable>
              </View>
            </View>
          </View>

          {hasInsufficientBalance && parsedAmount > 0 ? (
            <View style={[styles.errorContainer, { backgroundColor: `${BlueprintColors.error}15` }]}>
              <Feather name="alert-circle" size={16} color={BlueprintColors.error} />
              <Text style={[styles.errorText, { color: BlueprintColors.error }]}>
                Insufficient balance
              </Text>
            </View>
          ) : null}

          <Pressable
            onPress={handleSend}
            disabled={!canSend}
            style={({ pressed }) => [
              styles.sendButton,
              { 
                backgroundColor: canSend 
                  ? BlueprintColors.azure 
                  : (isDark ? 'rgba(126, 200, 227, 0.2)' : 'rgba(74, 144, 217, 0.3)'),
                opacity: pressed && canSend ? 0.9 : 1,
              },
            ]}
          >
            <Text style={[styles.sendButtonText, { opacity: canSend ? 1 : 0.5 }]}>
              SEND
            </Text>
            <Feather 
              name="arrow-right" 
              size={20} 
              color="#FFFFFF" 
              style={{ opacity: canSend ? 1 : 0.5 }}
            />
          </Pressable>
        </View>

        <Modal
          visible={sendState === 'confirming'}
          transparent
          animationType="fade"
        >
          <View style={styles.modalOverlay}>
            <View style={[styles.modalContent, { backgroundColor: isDark ? BlueprintColors.midnight : BlueprintColors.paper }]}>
              <Text style={[styles.modalTitle, { color: isDark ? BlueprintColors.paper : BlueprintColors.ink }]}>
                Confirm Send
              </Text>
              
              <View style={styles.modalRow}>
                <Text style={[styles.modalLabel, { color: isDark ? BlueprintColors.frost : BlueprintColors.graphite }]}>
                  Amount:
                </Text>
                <Text style={[styles.modalValue, { color: isDark ? BlueprintColors.paper : BlueprintColors.ink }]}>
                  ${parsedAmount.toFixed(2)}
                </Text>
              </View>
              
              <View style={styles.modalRow}>
                <Text style={[styles.modalLabel, { color: isDark ? BlueprintColors.frost : BlueprintColors.graphite }]}>
                  To:
                </Text>
                <Text 
                  style={[styles.modalValue, styles.modalAddress, { color: isDark ? BlueprintColors.paper : BlueprintColors.ink }]}
                  numberOfLines={1}
                >
                  {truncateAddress(address)}
                </Text>
              </View>
              
              <View style={styles.modalRow}>
                <Text style={[styles.modalLabel, { color: isDark ? BlueprintColors.frost : BlueprintColors.graphite }]}>
                  From:
                </Text>
                <Text style={[styles.modalValue, { color: BlueprintColors.azure }]}>
                  Collection Box
                </Text>
              </View>

              <View style={styles.modalButtons}>
                <Pressable
                  onPress={handleCancelConfirm}
                  style={({ pressed }) => [
                    styles.modalButton,
                    styles.modalCancelButton,
                    { borderColor: glassCardBorder, opacity: pressed ? 0.8 : 1 },
                  ]}
                >
                  <Text style={[styles.modalButtonText, { color: isDark ? BlueprintColors.frost : BlueprintColors.graphite }]}>
                    CANCEL
                  </Text>
                </Pressable>
                <Pressable
                  onPress={handleConfirmSend}
                  style={({ pressed }) => [
                    styles.modalButton,
                    { backgroundColor: BlueprintColors.azure, opacity: pressed ? 0.9 : 1 },
                  ]}
                >
                  <Text style={[styles.modalButtonText, { color: '#FFFFFF' }]}>
                    CONFIRM SEND
                  </Text>
                </Pressable>
              </View>
            </View>
          </View>
        </Modal>
      </ScreenKeyboardAwareScrollView>
    </BlueprintBackground>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: Spacing.lg,
    flex: 1,
    gap: Spacing.xl,
  },
  availableBalance: {
    padding: Spacing.md,
    borderRadius: BorderRadius.sm,
    borderWidth: 1,
  },
  availableBalanceContent: {
    gap: Spacing.xs,
  },
  availableRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  availableLabel: {
    fontSize: Typography.body.fontSize,
    fontWeight: '500',
  },
  availableAmount: {
    fontSize: Typography.bodyLarge.fontSize,
    fontWeight: '700',
  },
  fromLabel: {
    fontSize: Typography.caption.fontSize,
    fontWeight: '500',
  },
  form: {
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
    fontSize: Typography.body.fontSize,
    fontWeight: "400",
  },
  scanButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.sm,
    paddingVertical: Spacing.md,
    borderRadius: BorderRadius.sm,
    borderWidth: 1,
  },
  scanButtonText: {
    fontSize: Typography.button.fontSize,
    fontWeight: '600',
    letterSpacing: 0.3,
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
  maxButton: {
    paddingVertical: Spacing.xs,
    paddingHorizontal: Spacing.md,
    borderRadius: BorderRadius.xs,
  },
  maxButtonText: {
    fontSize: Typography.caption.fontSize,
    fontWeight: '700',
  },
  errorContainer: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.sm,
    padding: Spacing.md,
    borderRadius: BorderRadius.xs,
  },
  errorText: {
    fontSize: Typography.body.fontSize,
    fontWeight: "500",
    flex: 1,
  },
  sendButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.sm,
    padding: Spacing.lg,
    borderRadius: BorderRadius.sm,
    marginTop: 'auto',
  },
  sendButtonText: {
    fontSize: Typography.button.fontSize,
    fontWeight: '600',
    color: '#FFFFFF',
    letterSpacing: 0.5,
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
  stateAmount: {
    fontSize: 40,
    fontWeight: '300',
    letterSpacing: 0,
  },
  stateSubtitle: {
    fontSize: Typography.body.fontSize,
    textAlign: 'center',
    lineHeight: 22,
  },
  doneButton: {
    paddingVertical: Spacing.lg,
    paddingHorizontal: Spacing['3xl'],
    borderRadius: BorderRadius.sm,
    marginTop: Spacing.xl,
  },
  doneButtonText: {
    color: '#FFFFFF',
    fontSize: Typography.button.fontSize,
    fontWeight: '600',
    letterSpacing: 0.5,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: Spacing.xl,
  },
  modalContent: {
    width: '100%',
    maxWidth: 340,
    padding: Spacing.xl,
    borderRadius: BorderRadius.lg,
    gap: Spacing.lg,
  },
  modalTitle: {
    fontSize: Typography.titleMedium.fontSize,
    fontWeight: '600',
    textAlign: 'center',
    marginBottom: Spacing.sm,
  },
  modalRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  modalLabel: {
    fontSize: Typography.body.fontSize,
    fontWeight: '500',
  },
  modalValue: {
    fontSize: Typography.body.fontSize,
    fontWeight: '600',
    flex: 1,
    textAlign: 'right',
  },
  modalAddress: {
    fontFamily: Platform.select({ ios: 'Menlo', android: 'monospace', default: 'monospace' }),
    fontSize: Typography.caption.fontSize,
  },
  modalButtons: {
    flexDirection: 'row',
    gap: Spacing.md,
    marginTop: Spacing.md,
  },
  modalButton: {
    flex: 1,
    paddingVertical: Spacing.md,
    borderRadius: BorderRadius.sm,
    alignItems: 'center',
  },
  modalCancelButton: {
    borderWidth: 1,
  },
  modalButtonText: {
    fontSize: Typography.buttonSmall.fontSize,
    fontWeight: '600',
  },
});
