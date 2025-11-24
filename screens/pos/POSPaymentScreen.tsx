import React, { useState } from 'react';
import { View, StyleSheet, Pressable, TextInput, Alert } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import QRCode from 'react-native-qrcode-svg';
import { ThemedText } from '@/components/ThemedText';
import { Card } from '@/components/Card';
import { Button } from '@/components/Button';
import { Spacing, BorderRadius } from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';
import { Feather } from '@expo/vector-icons';
import { ScreenScrollView } from '@/components/ScreenScrollView';

export default function POSPaymentScreen() {
  const { theme } = useTheme();
  const navigation = useNavigation<any>();
  const [amount, setAmount] = useState('');
  const [description, setDescription] = useState('');
  const [qrGenerated, setQrGenerated] = useState(false);
  const [transactionId] = useState(`TXN_${Date.now()}`);

  const handleGenerateQR = () => {
    if (!amount || parseFloat(amount) <= 0) {
      Alert.alert('Invalid Amount', 'Please enter a valid amount');
      return;
    }
    setQrGenerated(true);
  };

  const handleCompletePayment = () => {
    Alert.alert(
      'Payment Successful',
      `Payment of $${parseFloat(amount).toFixed(2)} received`,
      [
        {
          text: 'Issue NFT Receipt',
          onPress: () => {
            // Navigate to receipt details
            navigation.navigate('ReceiptDetails', {
              transactionId,
              amount: parseFloat(amount),
              description,
            });
          }
        }
      ]
    );
  };

  const handleReset = () => {
    setAmount('');
    setDescription('');
    setQrGenerated(false);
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

  return (
    <ScreenScrollView>
      <View style={styles.container}>
        {!qrGenerated ? (
          <>
            <View style={styles.header}>
              <Feather name="dollar-sign" size={32} color={theme.success} />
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
        ) : (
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

                <View style={styles.qrContainer}>
                  <QRCode
                    value={JSON.stringify(qrData)}
                    size={200}
                    color={theme.text}
                    backgroundColor="white"
                  />
                </View>

                <ThemedText style={[styles.transactionIdText, { color: theme.textSecondary }]}>
                  Transaction ID: {transactionId.slice(0, 16)}...
                </ThemedText>
              </View>
            </Card>

            <View style={styles.paymentActions}>
              <Button
                onPress={handleCompletePayment}
                style={{ backgroundColor: theme.success }}
              >
                <Feather name="check" size={20} color="#FFFFFF" />
                <ThemedText style={styles.actionButtonText}>
                  Payment Received
                </ThemedText>
              </Button>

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
        )}
      </View>
    </ScreenScrollView>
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
  },
  amountInput: {
    flex: 1,
    fontSize: 32,
    fontWeight: '700',
    padding: 0,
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
});