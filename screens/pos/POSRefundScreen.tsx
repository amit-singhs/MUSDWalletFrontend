import React, { useState, useEffect, useCallback, useRef } from 'react';
import { View, StyleSheet, Pressable, TextInput, Modal, Text } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { ThemedText } from '@/components/ThemedText';
import { Card } from '@/components/Card';
import { Spacing, BorderRadius, Colors, BlueprintColors } from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';
import { useRefund } from '@/contexts/RefundContext';
import { Feather } from '@expo/vector-icons';
import { ScreenKeyboardAwareScrollView } from '@/components/ScreenKeyboardAwareScrollView';
import { useConfirmationDialog } from '@/components/ConfirmationDialog';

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
  const { DialogComponent, showSuccess, showError, showInfo, showWarning } = useConfirmationDialog();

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

  const glassBackground = isDark ? 'rgba(26, 92, 149, 0.4)' : 'rgba(248, 251, 253, 0.85)';
  const glassBorder = isDark ? 'rgba(126, 200, 227, 0.25)' : 'rgba(74, 144, 217, 0.2)';
  const primaryText = isDark ? BlueprintColors.paper : BlueprintColors.ink;
  const secondaryText = isDark ? BlueprintColors.frost : BlueprintColors.graphite;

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
          showInfo(
            'PIN Required',
            'A manager PIN must be set before processing overrides. Please set up a PIN in the Owner Dashboard.'
          );
          return;
        }
        
        if (isLockedOut) {
          showWarning(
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
      showError('Refund Failed', 'This refund exceeds your employee limit. Manager authorization required.');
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

        showSuccess(
          'Refund Processed',
          `$${parsedAmount.toFixed(2)} has been refunded successfully.`,
          () => navigation.goBack()
        );
      } else {
        setPendingRefund(null);
        showError('Refund Failed', 'Unable to process refund. Please check vault balance and try again.');
      }
      
      setIsProcessing(false);
    }, 1500);
  };

  const processManagerRefund = () => {
    if (!canManagerRefund(parsedAmount)) {
      showError('Refund Failed', 'Amount exceeds available vault funds.');
      setAuthToken(null);
      setAuthorizedAmount(null);
      return;
    }

    if (!authToken || authorizedAmount !== parsedAmount) {
      showInfo('Authorization Required', 'Manager authorization is required for this refund.');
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

        showSuccess(
          'Refund Processed',
          `$${parsedAmount.toFixed(2)} has been refunded with manager authorization.`,
          () => navigation.goBack()
        );
      } else {
        setPendingRefund(null);
        showError('Refund Failed', 'Unable to process refund. Authorization may have expired.');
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
      return { disabled: true, label: 'Processing...', color: glassBorder };
    }
    
    if (parsedAmount <= 0) {
      return { disabled: true, label: 'Enter Amount', color: glassBorder };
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
        return { disabled: true, label: 'Enter Amount', color: glassBorder };
    }
  };

  const buttonState = getButtonState();

  return (
    <ScreenKeyboardAwareScrollView>
      <View style={styles.container}>
        {requiresPinSetup ? (
          <View style={[styles.warningCard, { backgroundColor: colors.warningContainer, borderRadius: BorderRadius.sm }]}>
            <View style={styles.warningContent}>
              <Feather name="alert-triangle" size={20} color={colors.warning} />
              <View style={styles.warningTextContainer}>
                <Text style={[styles.warningTitle, { color: colors.warning }]}>
                  Manager PIN Required
                </Text>
                <Text style={[styles.warningDescription, { color: primaryText }]}>
                  Set up a manager PIN in the Owner Dashboard before processing overrides.
                </Text>
              </View>
            </View>
          </View>
        ) : null}

        <View style={[styles.allowanceCard, { backgroundColor: glassBackground, borderColor: glassBorder, borderWidth: 1, borderRadius: BorderRadius.sm }]}>
          <View style={styles.allowanceHeader}>
            <View style={styles.allowanceInfo}>
              <Text style={[styles.allowanceLabel, { color: secondaryText }]}>
                Daily Refund Allowance
              </Text>
              <Text style={[styles.allowanceValue, { color: remainingAllowance > 0 ? colors.success : colors.error }]}>
                ${remainingAllowance.toFixed(2)}
              </Text>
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
              <Text style={[
                styles.indicatorText, 
                { color: remainingAllowance > 100 ? colors.success : remainingAllowance > 0 ? colors.warning : colors.error }
              ]}>
                {remainingAllowance > 100 ? 'Available' : remainingAllowance > 0 ? 'Low' : 'Depleted'}
              </Text>
            </View>
          </View>
          <View style={styles.limitInfo}>
            <Text style={[styles.limitText, { color: secondaryText }]}>
              Employee Limit: ${vault.employeeLimit.toFixed(2)} per transaction
            </Text>
          </View>
        </View>

        <View style={styles.inputSection}>
          <Text style={[styles.label, { color: secondaryText }]}>
            Receipt ID (Optional)
          </Text>
          <View style={[styles.inputContainer, { backgroundColor: glassBackground, borderColor: glassBorder }]}>
            <Feather name="file-text" size={20} color={secondaryText} />
            <TextInput
              style={[styles.textInput, { color: primaryText }]}
              placeholder="Enter receipt ID"
              placeholderTextColor={secondaryText}
              value={receiptId}
              onChangeText={setReceiptId}
            />
          </View>
        </View>

        <View style={styles.inputSection}>
          <Text style={[styles.label, { color: secondaryText }]}>
            Refund Amount
          </Text>
          <View style={[styles.amountContainer, { backgroundColor: glassBackground, borderColor: refundPath === 'blocked' ? colors.error : glassBorder }]}>
            <Text style={[styles.currencySymbol, { color: primaryText }]}>$</Text>
            <TextInput
              style={[styles.amountInput, { color: primaryText }]}
              placeholder="0.00"
              placeholderTextColor={secondaryText}
              value={amount}
              onChangeText={handleAmountChange}
              keyboardType="decimal-pad"
              autoFocus
            />
          </View>

          {refundPath === 'blocked' ? (
            <View style={[styles.errorBanner, { backgroundColor: colors.errorContainer }]}>
              <Feather name="alert-triangle" size={16} color={colors.error} />
              <Text style={[styles.errorText, { color: colors.error }]}>
                Amount exceeds total funds in the cash register (${remainingAllowance.toFixed(2)} available)
              </Text>
            </View>
          ) : null}

          {refundPath === 'manager_override' && !(authToken && authorizedAmount === parsedAmount) ? (
            <View style={[styles.warningBanner, { backgroundColor: colors.warningContainer }]}>
              <Feather name="shield" size={16} color={colors.warning} />
              <Text style={[styles.warningText, { color: colors.warning }]}>
                Amount exceeds employee limit. Manager authorization required.
              </Text>
            </View>
          ) : null}

          {refundPath === 'manager_override' && authToken && authorizedAmount === parsedAmount ? (
            <View style={[styles.successBanner, { backgroundColor: colors.successContainer }]}>
              <Feather name="shield" size={16} color={colors.success} />
              <Text style={[styles.successText, { color: colors.success }]}>
                Manager authorization confirmed. Ready to process.
              </Text>
            </View>
          ) : null}

          {refundPath === 'standard' && parsedAmount > 0 ? (
            <View style={[styles.successBanner, { backgroundColor: colors.successContainer }]}>
              <Feather name="check-circle" size={16} color={colors.success} />
              <Text style={[styles.successText, { color: colors.success }]}>
                Within employee refund limit. Ready to process.
              </Text>
            </View>
          ) : null}
        </View>

        <View style={styles.summarySection}>
          <View style={[styles.summaryCard, { backgroundColor: glassBackground, borderColor: glassBorder, borderWidth: 1, borderRadius: BorderRadius.sm }]}>
            <View style={styles.summaryRow}>
              <Text style={[styles.summaryLabel, { color: secondaryText }]}>
                Refund Amount
              </Text>
              <Text style={[styles.summaryValue, { color: primaryText }]}>
                ${parsedAmount.toFixed(2)}
              </Text>
            </View>
            <View style={[styles.divider, { backgroundColor: glassBorder }]} />
            <View style={styles.summaryRow}>
              <Text style={[styles.summaryLabel, { color: secondaryText }]}>
                Remaining After Refund
              </Text>
              <Text style={[styles.summaryValue, { color: (remainingAllowance - parsedAmount) >= 0 ? colors.success : colors.error }]}>
                ${Math.max(0, remainingAllowance - parsedAmount).toFixed(2)}
              </Text>
            </View>
          </View>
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
          <Text style={styles.buttonText}>{buttonState.label}</Text>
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
            <View style={[styles.modalContent, { backgroundColor: glassBackground, borderColor: glassBorder, borderWidth: 1 }]}>
              <View style={styles.modalHeader}>
                <View style={[styles.modalIcon, { backgroundColor: colors.warningContainer }]}>
                  <Feather name="shield" size={28} color={colors.warning} />
                </View>
                <Text style={[styles.modalTitle, { color: primaryText }]}>
                  Manager Authorization
                </Text>
                <Text style={[styles.modalSubtitle, { color: secondaryText }]}>
                  Enter manager PIN to authorize refund of ${parsedAmount.toFixed(2)}
                </Text>
              </View>

              <View style={[
                styles.pinInputContainer, 
                { backgroundColor: isDark ? 'rgba(10, 22, 40, 0.6)' : 'rgba(237, 244, 248, 0.9)', borderColor: pinError ? colors.error : glassBorder }
              ]}>
                <TextInput
                  style={[styles.pinInput, { color: primaryText }]}
                  placeholder="Enter PIN"
                  placeholderTextColor={secondaryText}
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
                <Text style={[styles.pinErrorText, { color: colors.error }]}>
                  {pinError}
                </Text>
              ) : null}

              <View style={styles.modalButtons}>
                <Pressable
                  onPress={() => {
                    setShowManagerAuth(false);
                    setManagerPin('');
                    setPinError(null);
                  }}
                  style={[styles.modalButton, styles.cancelButton, { borderColor: glassBorder }]}
                >
                  <Text style={[styles.cancelButtonText, { color: primaryText }]}>
                    Cancel
                  </Text>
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
                  <Text style={styles.authorizeButtonText}>
                    Authorize
                  </Text>
                </Pressable>
              </View>
            </View>
          </View>
        </Modal>
        <DialogComponent />
      </View>
    </ScreenKeyboardAwareScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: Spacing.lg,
    gap: Spacing.lg,
    backgroundColor: 'transparent',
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
  summarySection: {},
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
    gap: Spacing.sm,
    paddingVertical: Spacing.lg,
    borderRadius: BorderRadius.sm,
    marginTop: Spacing.md,
  },
  buttonDisabled: {
    opacity: 0.5,
  },
  buttonPressed: {
    opacity: 0.8,
  },
  buttonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FFFFFF',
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
    borderRadius: BorderRadius.md,
    padding: Spacing.xl,
  },
  modalHeader: {
    alignItems: 'center',
    marginBottom: Spacing.xl,
  },
  modalIcon: {
    width: 56,
    height: 56,
    borderRadius: 28,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.md,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: '600',
    marginBottom: Spacing.xs,
  },
  modalSubtitle: {
    fontSize: 14,
    textAlign: 'center',
  },
  pinInputContainer: {
    borderRadius: BorderRadius.sm,
    borderWidth: 1,
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.md,
  },
  pinInput: {
    fontSize: 20,
    textAlign: 'center',
    letterSpacing: 8,
  },
  pinErrorText: {
    fontSize: 13,
    textAlign: 'center',
    marginTop: Spacing.sm,
  },
  modalButtons: {
    flexDirection: 'row',
    gap: Spacing.md,
    marginTop: Spacing.xl,
  },
  modalButton: {
    flex: 1,
    paddingVertical: Spacing.md,
    borderRadius: BorderRadius.sm,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cancelButton: {
    borderWidth: 1,
  },
  cancelButtonText: {
    fontSize: 16,
    fontWeight: '500',
  },
  authorizeButton: {},
  authorizeButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FFFFFF',
  },
});
