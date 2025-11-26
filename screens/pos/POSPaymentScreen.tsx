import React, { useState } from 'react';
import { View, StyleSheet, Pressable, TextInput } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import * as Haptics from 'expo-haptics';
import { ThemedText } from '@/components/ThemedText';
import { Card } from '@/components/Card';
import { Button } from '@/components/Button';
import { PaymentSuccess } from '@/components/PaymentSuccess';
import { AnimatedQRCode } from '@/components/AnimatedQRCode';
import { Spacing, BorderRadius } from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';
import { Feather } from '@expo/vector-icons';
import { ScreenKeyboardAwareScrollView } from '@/components/ScreenKeyboardAwareScrollView';
import { ScreenScrollView } from '@/components/ScreenScrollView';

export default function POSPaymentScreen() {
  const { theme } = useTheme();
  const navigation = useNavigation<any>();
  const [amount, setAmount] = useState('');
  const [description, setDescription] = useState('');
  const [qrGenerated, setQrGenerated] = useState(false);
  const [paymentComplete, setPaymentComplete] = useState(false);
  const [transactionId] = useState(`TXN_${Date.now()}`);

  const handleGenerateQR = () => {
    if (!amount || parseFloat(amount) <= 0) {
      return;
    }
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    setQrGenerated(true);
  };

  const handleCompletePayment = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
    setPaymentComplete(true);
  };

  const handleIssueNFTReceipt = () => {
    navigation.navigate('ReceiptDetails', {
      transactionId,
      amount: parseFloat(amount),
      description,
    });
  };

  const handleReset = () => {
    setAmount('');
    setDescription('');
    setQrGenerated(false);
    setPaymentComplete(false);
  };

  const qrData = {
    type: 'PAYMENT_REQUEST',
    merchantId: 'merchant_001',
    merchantName: 'Coffee House',
    amount: parseFloat(amount || '0'),
    description,
    transactionId,
    timestamp: Date.now(),
  };

  if (paymentComplete) {
    return (
      <ScreenScrollView>
        <PaymentSuccess
          amount={parseFloat(amount)}
          merchantName="Coffee House"
          transactionId={transactionId}
          description={description}
          variant="merchant"
          onViewReceipt={handleIssueNFTReceipt}
          onNewPayment={handleReset}
        />
      </ScreenScrollView>
    );
  }

  return (
    <ScreenKeyboardAwareScrollView>
      <View style={styles.container}>
        {!qrGenerated ? (
          <>
            <View style={styles.header}>
              <Feather name="dollar-sign" size={32} color={theme.primary} />
              <ThemedText style={styles.title}>New Payment</ThemedText>
              <ThemedText style={[styles.subtitle, { color: theme.textSecondary }]}>
                Enter amount and generate payment QR
              </ThemedText>
            </View>

            <Card elevation="small">
              <View style={styles.inputCard}>
                <ThemedText style={styles.inputLabel}>Amount (USD)</ThemedText>
                <View style={styles.amountInputWrapper}>
                  <ThemedText style={styles.currencySymbol}>$</ThemedText>
                  <TextInput
                    style={[styles.amountInput, { color: theme.text }]}
                    value={amount}
                    onChangeText={setAmount}
                    placeholder="0.00"
                    placeholderTextColor={theme.textSecondary}
                    keyboardType="decimal-pad"
                  />
                </View>
              </View>
            </Card>

            <Card elevation="small">
              <View style={styles.inputCard}>
                <ThemedText style={styles.inputLabel}>Description (Optional)</ThemedText>
                <TextInput
                  style={[styles.descriptionInput, { 
                    color: theme.text, 
                    borderColor: theme.border 
                  }]}
                  value={description}
                  onChangeText={setDescription}
                  placeholder="e.g., Coffee and Pastry"
                  placeholderTextColor={theme.textSecondary}
                  multiline
                />
              </View>
            </Card>

            <View style={styles.quickAmounts}>
              <ThemedText style={styles.quickAmountsLabel}>Quick Add:</ThemedText>
              <View style={styles.quickAmountButtons}>
                {['5', '10', '20', '50'].map((quickAmount) => (
                  <Pressable
                    key={quickAmount}
                    onPress={() => setAmount((prev) => {
                      const current = parseFloat(prev || '0');
                      return (current + parseFloat(quickAmount)).toFixed(2);
                    })}
                    style={({ pressed }) => [
                      styles.quickAmountButton,
                      { 
                        backgroundColor: theme.surface,
                        opacity: pressed ? 0.8 : 1 
                      }
                    ]}
                  >
                    <ThemedText style={styles.quickAmountText}>+${quickAmount}</ThemedText>
                  </Pressable>
                ))}
              </View>
            </View>

            <Button
              onPress={handleGenerateQR}
              style={{ backgroundColor: theme.success }}
            >
              <Feather name="smartphone" size={20} color="#FFFFFF" />
              <ThemedText style={styles.generateButtonText}>
                Generate Payment QR
              </ThemedText>
            </Button>
          </>
        ) : !paymentComplete ? (
          <>
            <View style={styles.header}>
              <Feather name="check-circle" size={32} color={theme.success} />
              <ThemedText style={styles.title}>Payment QR Ready</ThemedText>
              <ThemedText style={[styles.subtitle, { color: theme.textSecondary }]}>
                Show to customer for payment
              </ThemedText>
            </View>

            <Card elevation="medium">
              <View style={styles.qrCard}>
                <View style={styles.amountDisplay}>
                  <ThemedText style={styles.amountLabel}>Amount Due</ThemedText>
                  <ThemedText style={[styles.amountValue, { color: theme.success }]}>
                    ${parseFloat(amount).toFixed(2)}
                  </ThemedText>
                  {description && (
                    <ThemedText style={[styles.descriptionDisplay, { color: theme.textSecondary }]}>
                      {description}
                    </ThemedText>
                  )}
                </View>

                <AnimatedQRCode
                  value={JSON.stringify(qrData)}
                  size={200}
                  label="Scan to Pay"
                  showScanPulse={true}
                />

                <ThemedText style={[styles.transactionIdText, { color: theme.textSecondary }]}>
                  Transaction ID: {transactionId.slice(0, 16)}...
                </ThemedText>
              </View>
            </Card>

            <View style={styles.paymentActions}>
              <View style={[styles.demoBadgeContainer]}>
                <Pressable
                  onPress={handleCompletePayment}
                  style={({ pressed }) => [
                    styles.demoButton,
                    { 
                      backgroundColor: '#FFA500',
                      opacity: pressed ? 0.8 : 1,
                    }
                  ]}
                >
                  <Feather name="alert-circle" size={18} color="#FFFFFF" />
                  <ThemedText style={styles.demoButtonText}>
                    DEMO: Mark Paid
                  </ThemedText>
                </Pressable>
                <ThemedText style={[styles.demoBadgeLabel, { color: theme.textSecondary }]}>
                  Demo only - in real app, payment comes from customer QR scan
                </ThemedText>
              </View>

              <Button
                onPress={handleReset}
                style={{ 
                  backgroundColor: 'transparent',
                  borderWidth: 1,
                  borderColor: theme.border 
                }}
              >
                <Feather name="x" size={20} color={theme.text} />
                <ThemedText style={{ color: theme.text, fontWeight: '600' }}>
                  Cancel Payment
                </ThemedText>
              </Button>
            </View>
          </>
        ) : null}
      </View>
    </ScreenKeyboardAwareScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: Spacing.lg,
    gap: Spacing.xl,
  },
  header: {
    alignItems: 'center',
  },
  title: {
    fontSize: 24,
    fontWeight: '700',
    marginTop: Spacing.sm,
    lineHeight: 32,
  },
  subtitle: {
    fontSize: 14,
    marginTop: Spacing.xs,
    textAlign: 'center',
  },
  inputCard: {
    padding: Spacing.lg,
  },
  inputLabel: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: Spacing.sm,
  },
  amountInputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  currencySymbol: {
    fontSize: 32,
    fontWeight: '600',
    color: '#22C55E',
    lineHeight: 42,
  },
  amountInput: {
    flex: 1,
    fontSize: 32,
    fontWeight: '700',
    padding: 0,
    lineHeight: 42,
  },
  descriptionInput: {
    borderWidth: 1,
    borderRadius: BorderRadius.sm,
    padding: Spacing.md,
    fontSize: 14,
    minHeight: 80,
    textAlignVertical: 'top',
  },
  quickAmounts: {
    gap: Spacing.sm,
  },
  quickAmountsLabel: {
    fontSize: 13,
    fontWeight: '500',
  },
  quickAmountButtons: {
    flexDirection: 'row',
    gap: Spacing.sm,
  },
  quickAmountButton: {
    flex: 1,
    padding: Spacing.md,
    borderRadius: BorderRadius.sm,
    alignItems: 'center',
  },
  quickAmountText: {
    fontSize: 14,
    fontWeight: '600',
  },
  generateButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
  qrCard: {
    padding: Spacing.xl,
    alignItems: 'center',
    gap: Spacing.xl,
  },
  amountDisplay: {
    alignItems: 'center',
    gap: Spacing.xs,
  },
  amountLabel: {
    fontSize: 14,
    fontWeight: '500',
  },
  amountValue: {
    fontSize: 36,
    fontWeight: '700',
    lineHeight: 48,
  },
  descriptionDisplay: {
    fontSize: 14,
    marginTop: Spacing.xs,
    textAlign: 'center',
  },
  qrContainer: {
    padding: Spacing.lg,
    backgroundColor: 'white',
    borderRadius: BorderRadius.md,
  },
  transactionIdText: {
    fontSize: 12,
  },
  paymentActions: {
    gap: Spacing.md,
  },
  actionButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
  demoBadgeContainer: {
    gap: Spacing.sm,
  },
  demoButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.sm,
    paddingVertical: Spacing.md,
    paddingHorizontal: Spacing.lg,
    borderRadius: BorderRadius.md,
    borderWidth: 2,
    borderStyle: 'dashed',
    borderColor: '#FFA500',
  },
  demoButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '700',
    letterSpacing: 0.5,
  },
  demoBadgeLabel: {
    fontSize: 12,
    textAlign: 'center',
    fontStyle: 'italic',
    marginHorizontal: Spacing.md,
  },
  receiptCard: {
    padding: Spacing.lg,
    gap: Spacing.lg,
  },
  receiptHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
  },
  receiptTitle: {
    fontSize: 18,
    fontWeight: '700',
  },
  receiptDivider: {
    height: 1,
  },
  receiptDetails: {
    gap: Spacing.md,
  },
  receiptRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  receiptLabel: {
    fontSize: 13,
    fontWeight: '500',
  },
  receiptValue: {
    fontSize: 14,
    fontWeight: '600',
  },
  receiptActions: {
    gap: Spacing.md,
  },
  receiptOptionsLabel: {
    fontSize: 13,
    fontWeight: '600',
    marginTop: Spacing.sm,
  },
});