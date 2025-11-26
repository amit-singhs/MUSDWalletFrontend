import React, { useState, useEffect, useCallback, useRef } from 'react';
import { View, StyleSheet, Pressable, TextInput, Alert, Modal } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { ThemedText } from '@/components/ThemedText';
import { Card } from '@/components/Card';
import { Spacing, BorderRadius, Colors } from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';
import { useRefund } from '@/contexts/RefundContext';
import { Feather } from '@expo/vector-icons';
import { ScreenKeyboardAwareScrollView } from '@/components/ScreenKeyboardAwareScrollView';

type RefundPath = 'standard' | 'manager_override' | 'blocked' | null;

export default function POSRefundScreen() {
  const { theme, isDark } = useTheme();
  const navigation = useNavigation<any>();
  const colors = isDark ? Colors.dark : Colors.light;
  const { 
    vault, 
    remainingAllowance,
    canEmployeeRefund, 
    canManagerRefund, 
    processRefund, 
    verifyManagerPin, 
    isLockedOut,
    lockoutTimeRemaining,
    isPinSet,
    requiresPinSetup,
    setPendingRefund,
    clearAuthToken
  } = useRefund();

  const [amount, setAmount] = useState('');
  const [refundPath, setRefundPath] = useState<RefundPath>(null);
  const [showManagerAuth, setShowManagerAuth] = useState(false);
  const [managerPin, setManagerPin] = useState('');
  const [pinError, setPinError] = useState<string | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [receiptId, setReceiptId] = useState('');
  const [authToken, setAuthToken] = useState<string | null>(null);
  const [authorizedAmount, setAuthorizedAmount] = useState<number | null>(null);

  const parsedAmount = parseFloat(amount) || 0;

  useEffect(() => {
    if (authToken && authorizedAmount !== parsedAmount) {
      setAuthToken(null);
      setAuthorizedAmount(null);
      clearAuthToken();
    }
    
    if (parsedAmount <= 0) {
      setRefundPath(null);
      return;
    }

    if (parsedAmount > remainingAllowance) {
      setRefundPath('blocked');
    } else if (parsedAmount > vault.employeeLimit) {
      setRefundPath('manager_override');
    } else {
      setRefundPath('standard');
    }
  }, [parsedAmount, vault.employeeLimit, remainingAllowance, authToken, authorizedAmount, clearAuthToken]);

  const handleAmountChange = (text: string) => {
    const cleaned = text.replace(/[^0-9.]/g, '');
    const parts = cleaned.split('.');
    if (parts.length > 2) return;
    if (parts[1] && parts[1].length > 2) return;
    setAmount(cleaned);
  };

  const formatLockoutTime = (ms: number): string => {
    const minutes = Math.floor(ms / 60000);
    const seconds = Math.floor((ms % 60000) / 1000);
    return `${minutes}:${seconds.toString().padStart(2, '0')}`;
  };

  const handleConfirmRefund = () => {
    if (refundPath === 'blocked') {
      return;
    }

    if (refundPath === 'standard' && canEmployeeRefund(parsedAmount)) {
      processStandardRefund();
    } else if (refundPath === 'manager_override') {
      if (authToken && authorizedAmount === parsedAmount) {
        processManagerRefund();
      } else {
        if (!isPinSet) {
          Alert.alert(
            'PIN Required',
            'A manager PIN must be set before processing overrides. Please set up a PIN in the Owner Dashboard.',
            [{ text: 'OK' }]
          );
          return;
        }
        
        if (isLockedOut) {
          Alert.alert(
            'Account Locked',
            `Too many failed PIN attempts. Please wait ${formatLockoutTime(lockoutTimeRemaining)} before trying again.`
          );
          return;
        }
        setShowManagerAuth(true);
      }
    }
  };

  const processStandardRefund = () => {
    if (!canEmployeeRefund(parsedAmount)) {
      Alert.alert('Refund Failed', 'This refund exceeds your employee limit. Manager authorization required.');
      return;
    }

    setIsProcessing(true);
    
    setPendingRefund({
      amount: parsedAmount,
      customerAddress: 'bitcoincash:qp3wjpa3tjlj042z2wv7hahsldgwhwy0rq9sywjpyy',
      receiptId: receiptId || `REF-${Date.now()}`,
      timestamp: Date.now(),
      status: 'processing',
    });

    setTimeout(() => {
      const success = processRefund(parsedAmount, false);
      
      if (success) {
        setPendingRefund({
          amount: parsedAmount,
          customerAddress: 'bitcoincash:qp3wjpa3tjlj042z2wv7hahsldgwhwy0rq9sywjpyy',
          receiptId: receiptId || `REF-${Date.now()}`,
          timestamp: Date.now(),
          status: 'completed',
        });

        Alert.alert(
          'Refund Processed',
          `$${parsedAmount.toFixed(2)} has been refunded successfully.`,
          [{ text: 'Done', onPress: () => navigation.goBack() }]
        );
      } else {
        setPendingRefund(null);
        Alert.alert('Refund Failed', 'Unable to process refund. Please check vault balance and try again.');
      }
      
      setIsProcessing(false);
    }, 1500);
  };

  const processManagerRefund = () => {
    if (!canManagerRefund(parsedAmount)) {
      Alert.alert('Refund Failed', 'Amount exceeds available vault funds.');
      setAuthToken(null);
      setAuthorizedAmount(null);
      return;
    }

    if (!authToken || authorizedAmount !== parsedAmount) {
      Alert.alert('Authorization Required', 'Manager authorization is required for this refund.');
      return;
    }

    setIsProcessing(true);
    
    setPendingRefund({
      amount: parsedAmount,
      customerAddress: 'bitcoincash:qp3wjpa3tjlj042z2wv7hahsldgwhwy0rq9sywjpyy',
      receiptId: receiptId || `REF-${Date.now()}`,
      timestamp: Date.now(),
      status: 'processing',
    });

    setTimeout(() => {
      const success = processRefund(parsedAmount, true, authToken);
      
      if (success) {
        setPendingRefund({
          amount: parsedAmount,
          customerAddress: 'bitcoincash:qp3wjpa3tjlj042z2wv7hahsldgwhwy0rq9sywjpyy',
          receiptId: receiptId || `REF-${Date.now()}`,
          timestamp: Date.now(),
          status: 'completed',
        });

        Alert.alert(
          'Refund Processed',
          `$${parsedAmount.toFixed(2)} has been refunded with manager authorization.`,
          [{ text: 'Done', onPress: () => navigation.goBack() }]
        );
      } else {
        setPendingRefund(null);
        Alert.alert('Refund Failed', 'Unable to process refund. Authorization may have expired.');
      }
      
      setIsProcessing(false);
      setAuthToken(null);
      setAuthorizedAmount(null);
    }, 1500);
  };

  const handleManagerPinSubmit = async () => {
    if (isLockedOut) {
      setPinError(`Account locked. Wait ${formatLockoutTime(lockoutTimeRemaining)}`);
      return;
    }

    const result = await verifyManagerPin(managerPin, parsedAmount, 'refund');
    
    if (result.success && result.authToken) {
      setShowManagerAuth(false);
      setManagerPin('');
      setPinError(null);
      setAuthToken(result.authToken);
      setAuthorizedAmount(parsedAmount);
    } else {
      if (result.lockedUntil) {
        setPinError(`Too many attempts. Account locked for ${formatLockoutTime(result.lockedUntil - Date.now())}`);
      } else if (result.attemptsRemaining !== undefined) {
        setPinError(`Incorrect PIN. ${result.attemptsRemaining} attempts remaining.`);
      } else {
        setPinError('Incorrect PIN. Please try again.');
      }
      setManagerPin('');
    }
  };

  const getButtonState = () => {
    if (isProcessing) {
      return { disabled: true, label: 'Processing...', color: theme.border };
    }
    
    if (parsedAmount <= 0) {
      return { disabled: true, label: 'Enter Amount', color: theme.border };
    }
    
    switch (refundPath) {
      case 'standard':
        return { 
          disabled: !canEmployeeRefund(parsedAmount), 
          label: 'Confirm Refund', 
          color: colors.success 
        };
      case 'manager_override':
        if (authToken && authorizedAmount === parsedAmount) {
          return { disabled: false, label: 'Process Authorized Refund', color: colors.success };
        }
        if (!isPinSet) {
          return { disabled: true, label: 'PIN Setup Required', color: colors.error };
        }
        return { 
          disabled: isLockedOut || !canManagerRefund(parsedAmount), 
          label: isLockedOut ? `Locked (${formatLockoutTime(lockoutTimeRemaining)})` : 'Request Authorization', 
          color: isLockedOut ? colors.error : colors.warning 
        };
      case 'blocked':
        return { disabled: true, label: 'Insufficient Vault Funds', color: colors.error };
      default:
        return { disabled: true, label: 'Enter Amount', color: theme.border };
    }
  };

  const buttonState = getButtonState();

  return (
    <ScreenKeyboardAwareScrollView>
      <View style={styles.container}>
        {requiresPinSetup ? (
          <Card elevation="level1" style={[styles.warningCard, { backgroundColor: colors.warningContainer }]}>
            <View style={styles.warningContent}>
              <Feather name="alert-triangle" size={20} color={colors.warning} />
              <View style={styles.warningTextContainer}>
                <ThemedText style={[styles.warningTitle, { color: colors.warning }]}>
                  Manager PIN Required
                </ThemedText>
                <ThemedText style={[styles.warningDescription, { color: theme.text }]}>
                  Set up a manager PIN in the Owner Dashboard before processing overrides.
                </ThemedText>
              </View>
            </View>
          </Card>
        ) : null}

        <Card elevation="level1" style={styles.allowanceCard}>
          <View style={styles.allowanceHeader}>
            <View style={styles.allowanceInfo}>
              <ThemedText style={[styles.allowanceLabel, { color: theme.textSecondary }]}>
                Daily Refund Allowance
              </ThemedText>
              <ThemedText style={[styles.allowanceValue, { color: remainingAllowance > 0 ? colors.success : colors.error }]}>
                ${remainingAllowance.toFixed(2)}
              </ThemedText>
            </View>
            <View style={[
              styles.allowanceIndicator,
              { backgroundColor: remainingAllowance > 100 ? colors.successContainer : remainingAllowance > 0 ? colors.warningContainer : colors.errorContainer }
            ]}>
              <Feather 
                name={remainingAllowance > 100 ? 'check-circle' : remainingAllowance > 0 ? 'alert-circle' : 'x-circle'} 
                size={16} 
                color={remainingAllowance > 100 ? colors.success : remainingAllowance > 0 ? colors.warning : colors.error} 
              />
              <ThemedText style={[
                styles.indicatorText, 
                { color: remainingAllowance > 100 ? colors.success : remainingAllowance > 0 ? colors.warning : colors.error }
              ]}>
                {remainingAllowance > 100 ? 'Available' : remainingAllowance > 0 ? 'Low' : 'Depleted'}
              </ThemedText>
            </View>
          </View>
          <View style={styles.limitInfo}>
            <ThemedText style={[styles.limitText, { color: theme.textSecondary }]}>
              Employee Limit: ${vault.employeeLimit.toFixed(2)} per transaction
            </ThemedText>
          </View>
        </Card>

        <View style={styles.inputSection}>
          <ThemedText style={[styles.label, { color: theme.textSecondary }]}>
            Receipt ID (Optional)
          </ThemedText>
          <View style={[styles.inputContainer, { backgroundColor: theme.surface, borderColor: theme.border }]}>
            <Feather name="file-text" size={20} color={theme.textSecondary} />
            <TextInput
              style={[styles.textInput, { color: theme.text }]}
              placeholder="Enter receipt ID"
              placeholderTextColor={theme.textSecondary}
              value={receiptId}
              onChangeText={setReceiptId}
            />
          </View>
        </View>

        <View style={styles.inputSection}>
          <ThemedText style={[styles.label, { color: theme.textSecondary }]}>
            Refund Amount
          </ThemedText>
          <View style={[styles.amountContainer, { backgroundColor: theme.surface, borderColor: refundPath === 'blocked' ? colors.error : theme.border }]}>
            <ThemedText style={[styles.currencySymbol, { color: theme.text }]}>$</ThemedText>
            <TextInput
              style={[styles.amountInput, { color: theme.text }]}
              placeholder="0.00"
              placeholderTextColor={theme.textSecondary}
              value={amount}
              onChangeText={handleAmountChange}
              keyboardType="decimal-pad"
              autoFocus
            />
          </View>

          {refundPath === 'blocked' ? (
            <View style={[styles.errorBanner, { backgroundColor: colors.errorContainer }]}>
              <Feather name="alert-triangle" size={16} color={colors.error} />
              <ThemedText style={[styles.errorText, { color: colors.error }]}>
                Amount exceeds total funds in the cash register (${remainingAllowance.toFixed(2)} available)
              </ThemedText>
            </View>
          ) : null}

          {refundPath === 'manager_override' && !(authToken && authorizedAmount === parsedAmount) ? (
            <View style={[styles.warningBanner, { backgroundColor: colors.warningContainer }]}>
              <Feather name="shield" size={16} color={colors.warning} />
              <ThemedText style={[styles.warningText, { color: colors.warning }]}>
                Amount exceeds employee limit. Manager authorization required.
              </ThemedText>
            </View>
          ) : null}

          {refundPath === 'manager_override' && authToken && authorizedAmount === parsedAmount ? (
            <View style={[styles.successBanner, { backgroundColor: colors.successContainer }]}>
              <Feather name="shield" size={16} color={colors.success} />
              <ThemedText style={[styles.successText, { color: colors.success }]}>
                Manager authorization confirmed. Ready to process.
              </ThemedText>
            </View>
          ) : null}

          {refundPath === 'standard' && parsedAmount > 0 ? (
            <View style={[styles.successBanner, { backgroundColor: colors.successContainer }]}>
              <Feather name="check-circle" size={16} color={colors.success} />
              <ThemedText style={[styles.successText, { color: colors.success }]}>
                Within employee refund limit. Ready to process.
              </ThemedText>
            </View>
          ) : null}
        </View>

        <View style={styles.summarySection}>
          <Card elevation="level1" style={styles.summaryCard}>
            <View style={styles.summaryRow}>
              <ThemedText style={[styles.summaryLabel, { color: theme.textSecondary }]}>
                Refund Amount
              </ThemedText>
              <ThemedText style={[styles.summaryValue, { color: theme.text }]}>
                ${parsedAmount.toFixed(2)}
              </ThemedText>
            </View>
            <View style={[styles.divider, { backgroundColor: theme.border }]} />
            <View style={styles.summaryRow}>
              <ThemedText style={[styles.summaryLabel, { color: theme.textSecondary }]}>
                Remaining After Refund
              </ThemedText>
              <ThemedText style={[styles.summaryValue, { color: (remainingAllowance - parsedAmount) >= 0 ? colors.success : colors.error }]}>
                ${Math.max(0, remainingAllowance - parsedAmount).toFixed(2)}
              </ThemedText>
            </View>
          </Card>
        </View>

        <Pressable
          onPress={handleConfirmRefund}
          disabled={buttonState.disabled}
          style={({ pressed }) => [
            styles.confirmButton,
            { backgroundColor: buttonState.color },
            buttonState.disabled && styles.buttonDisabled,
            pressed && !buttonState.disabled && styles.buttonPressed,
          ]}
        >
          <Feather 
            name={refundPath === 'manager_override' && !(authToken && authorizedAmount === parsedAmount) ? 'shield' : refundPath === 'blocked' ? 'x-circle' : 'check'} 
            size={20} 
            color="#FFFFFF" 
          />
          <ThemedText style={styles.buttonText}>{buttonState.label}</ThemedText>
        </Pressable>

        <Modal
          visible={showManagerAuth}
          transparent
          animationType="fade"
          onRequestClose={() => {
            setShowManagerAuth(false);
            setManagerPin('');
            setPinError(null);
          }}
        >
          <View style={styles.modalOverlay}>
            <View style={[styles.modalContent, { backgroundColor: theme.surface }]}>
              <View style={styles.modalHeader}>
                <View style={[styles.modalIcon, { backgroundColor: colors.warningContainer }]}>
                  <Feather name="shield" size={28} color={colors.warning} />
                </View>
                <ThemedText style={[styles.modalTitle, { color: theme.text }]}>
                  Manager Authorization
                </ThemedText>
                <ThemedText style={[styles.modalSubtitle, { color: theme.textSecondary }]}>
                  Enter manager PIN to authorize refund of ${parsedAmount.toFixed(2)}
                </ThemedText>
              </View>

              <View style={[
                styles.pinInputContainer, 
                { backgroundColor: theme.backgroundRoot, borderColor: pinError ? colors.error : theme.border }
              ]}>
                <TextInput
                  style={[styles.pinInput, { color: theme.text }]}
                  placeholder="Enter PIN"
                  placeholderTextColor={theme.textSecondary}
                  value={managerPin}
                  onChangeText={(text) => {
                    setManagerPin(text);
                    setPinError(null);
                  }}
                  keyboardType="number-pad"
                  secureTextEntry
                  maxLength={6}
                  autoFocus
                />
              </View>

              {pinError ? (
                <ThemedText style={[styles.pinErrorText, { color: colors.error }]}>
                  {pinError}
                </ThemedText>
              ) : null}

              <View style={styles.modalButtons}>
                <Pressable
                  onPress={() => {
                    setShowManagerAuth(false);
                    setManagerPin('');
                    setPinError(null);
                  }}
                  style={[styles.modalButton, styles.cancelButton, { borderColor: theme.border }]}
                >
                  <ThemedText style={[styles.cancelButtonText, { color: theme.text }]}>
                    Cancel
                  </ThemedText>
                </Pressable>
                <Pressable
                  onPress={handleManagerPinSubmit}
                  disabled={managerPin.length < 4}
                  style={[
                    styles.modalButton, 
                    styles.authorizeButton, 
                    { backgroundColor: colors.warning },
                    managerPin.length < 4 && { opacity: 0.5 }
                  ]}
                >
                  <ThemedText style={styles.authorizeButtonText}>
                    Authorize
                  </ThemedText>
                </Pressable>
              </View>
            </View>
          </View>
        </Modal>
      </View>
    </ScreenKeyboardAwareScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: Spacing.lg,
    gap: Spacing.lg,
  },
  warningCard: {
    padding: Spacing.md,
  },
  warningContent: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: Spacing.sm,
  },
  warningTextContainer: {
    flex: 1,
    gap: 2,
  },
  warningTitle: {
    fontSize: 14,
    fontWeight: '600',
  },
  warningDescription: {
    fontSize: 12,
  },
  allowanceCard: {
    padding: Spacing.lg,
  },
  allowanceHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  allowanceInfo: {
    flex: 1,
    gap: Spacing.xs,
    marginRight: Spacing.md,
  },
  allowanceLabel: {
    fontSize: 13,
    fontWeight: '500',
  },
  allowanceValue: {
    fontSize: 26,
    fontWeight: '700',
    includeFontPadding: false,
  },
  allowanceIndicator: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
    paddingHorizontal: Spacing.sm,
    paddingVertical: Spacing.xs,
    borderRadius: BorderRadius.xs,
  },
  indicatorText: {
    fontSize: 12,
    fontWeight: '600',
  },
  limitInfo: {
    marginTop: Spacing.sm,
  },
  limitText: {
    fontSize: 12,
  },
  inputSection: {
    gap: Spacing.sm,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.md,
    borderRadius: BorderRadius.sm,
    borderWidth: 1,
    gap: Spacing.sm,
  },
  textInput: {
    flex: 1,
    fontSize: 16,
  },
  amountContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingLeft: Spacing.lg,
    paddingRight: Spacing.lg,
    paddingVertical: Spacing.lg,
    borderRadius: BorderRadius.sm,
    borderWidth: 2,
    minHeight: 72,
  },
  currencySymbol: {
    fontSize: 28,
    fontWeight: '700',
    marginRight: Spacing.sm,
    includeFontPadding: false,
    lineHeight: 36,
  },
  amountInput: {
    flex: 1,
    fontSize: 28,
    fontWeight: '700',
    includeFontPadding: false,
    lineHeight: 36,
    paddingVertical: 0,
  },
  errorBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: Spacing.md,
    borderRadius: BorderRadius.sm,
    gap: Spacing.sm,
  },
  errorText: {
    flex: 1,
    fontSize: 13,
    fontWeight: '500',
  },
  warningBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: Spacing.md,
    borderRadius: BorderRadius.sm,
    gap: Spacing.sm,
  },
  warningText: {
    flex: 1,
    fontSize: 13,
    fontWeight: '500',
  },
  successBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: Spacing.md,
    borderRadius: BorderRadius.sm,
    gap: Spacing.sm,
  },
  successText: {
    flex: 1,
    fontSize: 13,
    fontWeight: '500',
  },
  summarySection: {
    marginTop: Spacing.sm,
  },
  summaryCard: {
    padding: Spacing.lg,
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  summaryLabel: {
    fontSize: 14,
  },
  summaryValue: {
    fontSize: 16,
    fontWeight: '600',
  },
  divider: {
    height: 1,
    marginVertical: Spacing.md,
  },
  confirmButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: Spacing.lg,
    borderRadius: BorderRadius.sm,
    gap: Spacing.sm,
    marginTop: Spacing.md,
  },
  buttonDisabled: {
    opacity: 0.5,
  },
  buttonPressed: {
    opacity: 0.9,
    transform: [{ scale: 0.98 }],
  },
  buttonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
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
    borderRadius: BorderRadius.lg,
    padding: Spacing.xl,
  },
  modalHeader: {
    alignItems: 'center',
    gap: Spacing.sm,
    marginBottom: Spacing.xl,
  },
  modalIcon: {
    width: 64,
    height: 64,
    borderRadius: 32,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: Spacing.sm,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: '700',
  },
  modalSubtitle: {
    fontSize: 14,
    textAlign: 'center',
  },
  pinInputContainer: {
    borderRadius: BorderRadius.sm,
    borderWidth: 2,
    marginBottom: Spacing.md,
  },
  pinInput: {
    fontSize: 24,
    fontWeight: '600',
    textAlign: 'center',
    padding: Spacing.lg,
    letterSpacing: 8,
  },
  pinErrorText: {
    fontSize: 13,
    textAlign: 'center',
    marginBottom: Spacing.md,
  },
  modalButtons: {
    flexDirection: 'row',
    gap: Spacing.md,
    marginTop: Spacing.md,
  },
  modalButton: {
    flex: 1,
    padding: Spacing.lg,
    borderRadius: BorderRadius.sm,
    alignItems: 'center',
  },
  cancelButton: {
    borderWidth: 1,
  },
  cancelButtonText: {
    fontSize: 16,
    fontWeight: '600',
  },
  authorizeButton: {},
  authorizeButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
});
