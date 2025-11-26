import React, { useState } from 'react';
import { View, StyleSheet, Pressable, Alert, Modal, TextInput } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { ThemedText } from '@/components/ThemedText';
import { Card } from '@/components/Card';
import { Spacing, BorderRadius, Colors } from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';
import { useRefund } from '@/contexts/RefundContext';
import { Feather } from '@expo/vector-icons';
import { ScreenScrollView } from '@/components/ScreenScrollView';

export default function POSOwnerDashboardScreen() {
  const { theme, isDark } = useTheme();
  const navigation = useNavigation<any>();
  const colors = isDark ? Colors.dark : Colors.light;
  const { 
    vault, 
    remainingAllowance,
    sweepToColdstorage, 
    resetDailyAllowance, 
    verifyManagerPin,
    isLockedOut,
    lockoutTimeRemaining,
    setManagerPin,
    isPinSet,
    requiresPinSetup,
    clearAuthToken
  } = useRefund();

  const [showPinModal, setShowPinModal] = useState(false);
  const [showSetPinModal, setShowSetPinModal] = useState(requiresPinSetup);
  const [pin, setPin] = useState('');
  const [newPin, setNewPin] = useState('');
  const [confirmPin, setConfirmPin] = useState('');
  const [pinError, setPinError] = useState<string | null>(null);
  const [pendingAction, setPendingAction] = useState<'sweep' | 'reset' | null>(null);
  const [pendingAuthToken, setPendingAuthToken] = useState<string | null>(null);

  const totalBalance = vault.hotWalletBalance + vault.coldWalletBalance;
  const hotWalletPercent = totalBalance > 0 ? (vault.hotWalletBalance / totalBalance) * 100 : 0;

  const formatLockoutTime = (ms: number): string => {
    const minutes = Math.floor(ms / 60000);
    const seconds = Math.floor((ms % 60000) / 1000);
    return `${minutes}:${seconds.toString().padStart(2, '0')}`;
  };

  const handleSweep = () => {
    if (vault.hotWalletBalance <= 0) {
      Alert.alert('No Funds', 'There are no funds in the cash register to sweep.');
      return;
    }
    
    if (!isPinSet) {
      Alert.alert('PIN Required', 'Please set up a manager PIN first.');
      setShowSetPinModal(true);
      return;
    }
    
    if (isLockedOut) {
      Alert.alert('Account Locked', `Too many failed PIN attempts. Please wait ${formatLockoutTime(lockoutTimeRemaining)}.`);
      return;
    }
    
    setPendingAction('sweep');
    setShowPinModal(true);
  };

  const handleResetAllowance = () => {
    if (!isPinSet) {
      Alert.alert('PIN Required', 'Please set up a manager PIN first.');
      setShowSetPinModal(true);
      return;
    }
    
    if (isLockedOut) {
      Alert.alert('Account Locked', `Too many failed PIN attempts. Please wait ${formatLockoutTime(lockoutTimeRemaining)}.`);
      return;
    }
    
    setPendingAction('reset');
    setShowPinModal(true);
  };

  const handlePinSubmit = async () => {
    const actionType = pendingAction === 'sweep' ? 'sweep' : 'reset';
    const forAmount = pendingAction === 'sweep' ? vault.hotWalletBalance : 0;
    
    const result = await verifyManagerPin(pin, forAmount, actionType);
    
    if (result.success && result.authToken) {
      setShowPinModal(false);
      setPin('');
      setPinError(null);

      if (pendingAction === 'sweep') {
        const { success, amountSwept } = sweepToColdstorage(result.authToken);
        if (success) {
          Alert.alert(
            'Sweep Complete',
            `$${amountSwept.toFixed(2)} has been moved to Secure Storage. Note: The daily refund allowance remains unchanged.`
          );
        } else {
          Alert.alert('Sweep Failed', 'Authorization expired. Please try again.');
        }
      } else if (pendingAction === 'reset') {
        const success = resetDailyAllowance(result.authToken);
        if (success) {
          Alert.alert(
            'Allowance Reset',
            `Daily refund allowance has been reset. Available: $${vault.dailyRefundAllowance.toFixed(2)}`
          );
        } else {
          Alert.alert('Reset Failed', 'Authorization expired. Please try again.');
        }
      }
      setPendingAction(null);
      setPendingAuthToken(null);
    } else {
      if (result.lockedUntil) {
        setPinError(`Too many attempts. Account locked for ${formatLockoutTime(result.lockedUntil - Date.now())}`);
      } else if (result.attemptsRemaining !== undefined) {
        setPinError(`Incorrect PIN. ${result.attemptsRemaining} attempts remaining.`);
      } else {
        setPinError('Incorrect PIN. Please try again.');
      }
      setPin('');
    }
  };

  const handleSetNewPin = async () => {
    if (newPin.length < 4) {
      setPinError('PIN must be at least 4 digits.');
      return;
    }

    if (/^(.)\1*$/.test(newPin)) {
      setPinError('PIN cannot be all the same digit.');
      return;
    }

    if (newPin === '1234' || newPin === '0000' || newPin === '4321') {
      setPinError('Please choose a more secure PIN.');
      return;
    }
    
    if (newPin !== confirmPin) {
      setPinError('PINs do not match. Please try again.');
      setConfirmPin('');
      return;
    }

    const success = await setManagerPin(newPin);
    if (success) {
      setShowSetPinModal(false);
      setNewPin('');
      setConfirmPin('');
      setPinError(null);
      Alert.alert('PIN Set', 'Your manager PIN has been set successfully.');
    } else {
      setPinError('Failed to set PIN. Please choose a different PIN.');
    }
  };

  return (
    <ScreenScrollView>
      <View style={styles.container}>
        <Card elevation="level2" style={styles.headerCard}>
          <View style={styles.headerContent}>
            <View style={[styles.ownerBadge, { backgroundColor: colors.primaryContainer }]}>
              <Feather name="shield" size={20} color={colors.primary} />
              <ThemedText style={[styles.ownerBadgeText, { color: colors.primary }]}>
                Owner Access
              </ThemedText>
            </View>
            <ThemedText style={[styles.totalLabel, { color: theme.textSecondary }]}>
              Total Store Balance
            </ThemedText>
            <ThemedText style={[styles.totalValue, { color: theme.text }]}>
              ${totalBalance.toLocaleString('en-US', { minimumFractionDigits: 2 })}
            </ThemedText>
          </View>
        </Card>

        {requiresPinSetup ? (
          <Card elevation="level1" style={[styles.criticalWarningCard, { backgroundColor: colors.errorContainer }]}>
            <View style={styles.warningContent}>
              <Feather name="alert-octagon" size={28} color={colors.error} />
              <View style={styles.warningTextContainer}>
                <ThemedText style={[styles.warningTitle, { color: colors.error }]}>
                  Security Setup Required
                </ThemedText>
                <ThemedText style={[styles.warningDescription, { color: theme.text }]}>
                  You must set a manager PIN before you can use refund features. This protects your store from unauthorized refunds.
                </ThemedText>
              </View>
            </View>
            <Pressable
              onPress={() => setShowSetPinModal(true)}
              style={[styles.setNowButton, { backgroundColor: colors.error }]}
            >
              <Feather name="lock" size={18} color="#FFFFFF" />
              <ThemedText style={styles.setNowButtonText}>Set PIN Now</ThemedText>
            </Pressable>
          </Card>
        ) : null}

        <ThemedText style={[styles.sectionTitle, { color: theme.text }]}>
          Cash Register Distribution
        </ThemedText>

        <View style={styles.vaultCards}>
          <Card elevation="level1" style={styles.vaultCard}>
            <View style={[styles.vaultIcon, { backgroundColor: colors.warningContainer }]}>
              <Feather name="zap" size={24} color={colors.warning} />
            </View>
            <ThemedText style={[styles.vaultLabel, { color: theme.textSecondary }]}>
              Cash Register
            </ThemedText>
            <ThemedText style={[styles.vaultSubLabel, { color: theme.textSecondary }]}>
              (Hot Wallet)
            </ThemedText>
            <ThemedText style={[styles.vaultValue, { color: colors.warning }]}>
              ${vault.hotWalletBalance.toFixed(2)}
            </ThemedText>
            <View style={styles.vaultMeta}>
              <ThemedText style={[styles.vaultPercent, { color: theme.textSecondary }]}>
                {hotWalletPercent.toFixed(1)}% of total
              </ThemedText>
            </View>
          </Card>

          <Card elevation="level1" style={styles.vaultCard}>
            <View style={[styles.vaultIcon, { backgroundColor: colors.successContainer }]}>
              <Feather name="lock" size={24} color={colors.success} />
            </View>
            <ThemedText style={[styles.vaultLabel, { color: theme.textSecondary }]}>
              Secure Storage
            </ThemedText>
            <ThemedText style={[styles.vaultSubLabel, { color: theme.textSecondary }]}>
              (Cold Wallet)
            </ThemedText>
            <ThemedText style={[styles.vaultValue, { color: colors.success }]}>
              ${vault.coldWalletBalance.toLocaleString('en-US', { minimumFractionDigits: 2 })}
            </ThemedText>
            <View style={styles.vaultMeta}>
              <ThemedText style={[styles.vaultPercent, { color: theme.textSecondary }]}>
                {(100 - hotWalletPercent).toFixed(1)}% of total
              </ThemedText>
            </View>
          </Card>
        </View>

        <View style={[styles.distributionBar, { backgroundColor: theme.surfaceVariant }]}>
          <View 
            style={[
              styles.hotWalletBar, 
              { backgroundColor: colors.warning, width: `${hotWalletPercent}%` }
            ]} 
          />
        </View>
        <View style={styles.distributionLegend}>
          <View style={styles.legendItem}>
            <View style={[styles.legendDot, { backgroundColor: colors.warning }]} />
            <ThemedText style={[styles.legendText, { color: theme.textSecondary }]}>
              Cash Register
            </ThemedText>
          </View>
          <View style={styles.legendItem}>
            <View style={[styles.legendDot, { backgroundColor: colors.success }]} />
            <ThemedText style={[styles.legendText, { color: theme.textSecondary }]}>
              Secure Storage
            </ThemedText>
          </View>
        </View>

        <ThemedText style={[styles.sectionTitle, { color: theme.text }]}>
          Daily Allowance Status
        </ThemedText>

        <Card elevation="level1" style={styles.allowanceCard}>
          <View style={styles.allowanceRow}>
            <View style={styles.allowanceItem}>
              <ThemedText style={[styles.allowanceLabel, { color: theme.textSecondary }]}>
                Daily Limit
              </ThemedText>
              <ThemedText style={[styles.allowanceValue, { color: theme.text }]}>
                ${vault.dailyRefundAllowance.toFixed(2)}
              </ThemedText>
            </View>
            <View style={[styles.allowanceDivider, { backgroundColor: theme.border }]} />
            <View style={styles.allowanceItem}>
              <ThemedText style={[styles.allowanceLabel, { color: theme.textSecondary }]}>
                Used Today
              </ThemedText>
              <ThemedText style={[styles.allowanceValue, { color: colors.warning }]}>
                ${vault.todaysRefundsTotal.toFixed(2)}
              </ThemedText>
            </View>
            <View style={[styles.allowanceDivider, { backgroundColor: theme.border }]} />
            <View style={styles.allowanceItem}>
              <ThemedText style={[styles.allowanceLabel, { color: theme.textSecondary }]}>
                Remaining
              </ThemedText>
              <ThemedText style={[styles.allowanceValue, { color: remainingAllowance > 0 ? colors.success : colors.error }]}>
                ${remainingAllowance.toFixed(2)}
              </ThemedText>
            </View>
          </View>
          <View style={[styles.progressBar, { backgroundColor: theme.surfaceVariant }]}>
            <View 
              style={[
                styles.progressFill, 
                { 
                  backgroundColor: remainingAllowance > 100 ? colors.success : remainingAllowance > 0 ? colors.warning : colors.error,
                  width: `${(remainingAllowance / vault.dailyRefundAllowance) * 100}%` 
                }
              ]} 
            />
          </View>
        </Card>

        <ThemedText style={[styles.sectionTitle, { color: theme.text }]}>
          Vault Actions
        </ThemedText>

        <Pressable
          onPress={handleSweep}
          disabled={vault.hotWalletBalance <= 0 || isLockedOut || !isPinSet}
          style={({ pressed }) => [
            styles.actionButton,
            { backgroundColor: colors.primary },
            (vault.hotWalletBalance <= 0 || isLockedOut || !isPinSet) && styles.buttonDisabled,
            pressed && styles.buttonPressed,
          ]}
        >
          <View style={styles.actionButtonContent}>
            <View style={[styles.actionIcon, { backgroundColor: 'rgba(255,255,255,0.2)' }]}>
              <Feather name="download" size={22} color="#FFFFFF" />
            </View>
            <View style={styles.actionTextContainer}>
              <ThemedText style={styles.actionButtonTitle}>
                Sweep to Secure Storage
              </ThemedText>
              <ThemedText style={styles.actionButtonSubtitle}>
                Move ${vault.hotWalletBalance.toFixed(2)} to cold wallet
              </ThemedText>
            </View>
          </View>
          <Feather name="chevron-right" size={20} color="rgba(255,255,255,0.7)" />
        </Pressable>

        <Pressable
          onPress={handleResetAllowance}
          disabled={isLockedOut || !isPinSet}
          style={({ pressed }) => [
            styles.actionButton,
            { backgroundColor: colors.success },
            (isLockedOut || !isPinSet) && styles.buttonDisabled,
            pressed && styles.buttonPressed,
          ]}
        >
          <View style={styles.actionButtonContent}>
            <View style={[styles.actionIcon, { backgroundColor: 'rgba(255,255,255,0.2)' }]}>
              <Feather name="refresh-cw" size={22} color="#FFFFFF" />
            </View>
            <View style={styles.actionTextContainer}>
              <ThemedText style={styles.actionButtonTitle}>
                Reset Daily Allowance
              </ThemedText>
              <ThemedText style={styles.actionButtonSubtitle}>
                Restore to ${vault.dailyRefundAllowance.toFixed(2)}
              </ThemedText>
            </View>
          </View>
          <Feather name="chevron-right" size={20} color="rgba(255,255,255,0.7)" />
        </Pressable>

        <Card elevation="level1" style={styles.settingsCard}>
          <View style={styles.settingRow}>
            <View style={styles.settingInfo}>
              <Feather name="user" size={20} color={theme.primary} />
              <ThemedText style={[styles.settingLabel, { color: theme.text }]}>
                Employee Limit
              </ThemedText>
            </View>
            <ThemedText style={[styles.settingValue, { color: theme.textSecondary }]}>
              ${vault.employeeLimit.toFixed(2)}
            </ThemedText>
          </View>
          <View style={[styles.divider, { backgroundColor: theme.border }]} />
          <Pressable 
            style={styles.settingRow}
            onPress={() => setShowSetPinModal(true)}
          >
            <View style={styles.settingInfo}>
              <Feather name="key" size={20} color={isPinSet ? theme.primary : colors.error} />
              <ThemedText style={[styles.settingLabel, { color: theme.text }]}>
                Manager PIN
              </ThemedText>
            </View>
            <View style={styles.settingAction}>
              <ThemedText style={[styles.settingValue, { color: isPinSet ? theme.textSecondary : colors.error }]}>
                {isPinSet ? 'Change' : 'Not Set'}
              </ThemedText>
              <Feather name="chevron-right" size={16} color={isPinSet ? theme.textSecondary : colors.error} />
            </View>
          </Pressable>
        </Card>

        <Modal
          visible={showPinModal}
          transparent
          animationType="fade"
          onRequestClose={() => {
            setShowPinModal(false);
            setPin('');
            setPinError(null);
            setPendingAction(null);
            setPendingAuthToken(null);
            clearAuthToken();
          }}
        >
          <View style={styles.modalOverlay}>
            <View style={[styles.modalContent, { backgroundColor: theme.surface }]}>
              <View style={styles.modalHeader}>
                <View style={[styles.modalIcon, { backgroundColor: colors.primaryContainer }]}>
                  <Feather name="lock" size={28} color={colors.primary} />
                </View>
                <ThemedText style={[styles.modalTitle, { color: theme.text }]}>
                  Owner Authorization
                </ThemedText>
                <ThemedText style={[styles.modalSubtitle, { color: theme.textSecondary }]}>
                  Enter PIN to confirm {pendingAction === 'sweep' ? `sweep of $${vault.hotWalletBalance.toFixed(2)}` : 'allowance reset'}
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
                  value={pin}
                  onChangeText={(text) => {
                    setPin(text);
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
                    setShowPinModal(false);
                    setPin('');
                    setPinError(null);
                    setPendingAction(null);
                    setPendingAuthToken(null);
                    clearAuthToken();
                  }}
                  style={[styles.modalButton, styles.cancelButton, { borderColor: theme.border }]}
                >
                  <ThemedText style={[styles.cancelButtonText, { color: theme.text }]}>
                    Cancel
                  </ThemedText>
                </Pressable>
                <Pressable
                  onPress={handlePinSubmit}
                  disabled={pin.length < 4}
                  style={[
                    styles.modalButton, 
                    styles.confirmButton, 
                    { backgroundColor: colors.primary },
                    pin.length < 4 && { opacity: 0.5 }
                  ]}
                >
                  <ThemedText style={styles.confirmButtonText}>
                    Confirm
                  </ThemedText>
                </Pressable>
              </View>
            </View>
          </View>
        </Modal>

        <Modal
          visible={showSetPinModal}
          transparent
          animationType="fade"
          onRequestClose={() => {
            if (!requiresPinSetup) {
              setShowSetPinModal(false);
              setNewPin('');
              setConfirmPin('');
              setPinError(null);
            }
          }}
        >
          <View style={styles.modalOverlay}>
            <View style={[styles.modalContent, { backgroundColor: theme.surface }]}>
              <View style={styles.modalHeader}>
                <View style={[styles.modalIcon, { backgroundColor: requiresPinSetup ? colors.errorContainer : colors.primaryContainer }]}>
                  <Feather name="key" size={28} color={requiresPinSetup ? colors.error : colors.primary} />
                </View>
                <ThemedText style={[styles.modalTitle, { color: theme.text }]}>
                  {isPinSet ? 'Change Manager PIN' : 'Set Manager PIN'}
                </ThemedText>
                <ThemedText style={[styles.modalSubtitle, { color: theme.textSecondary }]}>
                  {requiresPinSetup 
                    ? 'A secure PIN is required before using refund features' 
                    : 'Enter a 4-6 digit PIN to secure refund operations'}
                </ThemedText>
              </View>

              <View style={styles.pinInputGroup}>
                <ThemedText style={[styles.pinLabel, { color: theme.textSecondary }]}>
                  New PIN
                </ThemedText>
                <View style={[
                  styles.pinInputContainer, 
                  { backgroundColor: theme.backgroundRoot, borderColor: theme.border }
                ]}>
                  <TextInput
                    style={[styles.pinInput, { color: theme.text }]}
                    placeholder="Enter new PIN"
                    placeholderTextColor={theme.textSecondary}
                    value={newPin}
                    onChangeText={setNewPin}
                    keyboardType="number-pad"
                    secureTextEntry
                    maxLength={6}
                    autoFocus
                  />
                </View>
              </View>

              <View style={styles.pinInputGroup}>
                <ThemedText style={[styles.pinLabel, { color: theme.textSecondary }]}>
                  Confirm PIN
                </ThemedText>
                <View style={[
                  styles.pinInputContainer, 
                  { backgroundColor: theme.backgroundRoot, borderColor: pinError ? colors.error : theme.border }
                ]}>
                  <TextInput
                    style={[styles.pinInput, { color: theme.text }]}
                    placeholder="Confirm PIN"
                    placeholderTextColor={theme.textSecondary}
                    value={confirmPin}
                    onChangeText={(text) => {
                      setConfirmPin(text);
                      setPinError(null);
                    }}
                    keyboardType="number-pad"
                    secureTextEntry
                    maxLength={6}
                  />
                </View>
              </View>

              <View style={[styles.pinHintContainer, { backgroundColor: theme.surfaceVariant }]}>
                <Feather name="info" size={14} color={theme.textSecondary} />
                <ThemedText style={[styles.pinHint, { color: theme.textSecondary }]}>
                  Avoid simple PINs like 0000, 1234, or repeated digits
                </ThemedText>
              </View>

              {pinError ? (
                <ThemedText style={[styles.pinErrorText, { color: colors.error }]}>
                  {pinError}
                </ThemedText>
              ) : null}

              <View style={styles.modalButtons}>
                {!requiresPinSetup ? (
                  <Pressable
                    onPress={() => {
                      setShowSetPinModal(false);
                      setNewPin('');
                      setConfirmPin('');
                      setPinError(null);
                    }}
                    style={[styles.modalButton, styles.cancelButton, { borderColor: theme.border }]}
                  >
                    <ThemedText style={[styles.cancelButtonText, { color: theme.text }]}>
                      Cancel
                    </ThemedText>
                  </Pressable>
                ) : null}
                <Pressable
                  onPress={handleSetNewPin}
                  disabled={newPin.length < 4 || confirmPin.length < 4}
                  style={[
                    styles.modalButton, 
                    styles.confirmButton, 
                    { backgroundColor: colors.primary, flex: requiresPinSetup ? 1 : undefined },
                    (newPin.length < 4 || confirmPin.length < 4) && { opacity: 0.5 }
                  ]}
                >
                  <ThemedText style={styles.confirmButtonText}>
                    Save PIN
                  </ThemedText>
                </Pressable>
              </View>
            </View>
          </View>
        </Modal>
      </View>
    </ScreenScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: Spacing.lg,
    gap: Spacing.lg,
  },
  headerCard: {
    padding: Spacing.xl,
  },
  headerContent: {
    alignItems: 'center',
    gap: Spacing.sm,
  },
  ownerBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.xs,
    borderRadius: BorderRadius.xs,
    marginBottom: Spacing.sm,
  },
  ownerBadgeText: {
    fontSize: 12,
    fontWeight: '600',
  },
  totalLabel: {
    fontSize: 14,
  },
  totalValue: {
    fontSize: 36,
    fontWeight: '700',
  },
  criticalWarningCard: {
    padding: Spacing.lg,
  },
  warningContent: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: Spacing.md,
  },
  warningTextContainer: {
    flex: 1,
    gap: Spacing.xs,
  },
  warningTitle: {
    fontSize: 16,
    fontWeight: '700',
  },
  warningDescription: {
    fontSize: 13,
    lineHeight: 18,
  },
  setNowButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.sm,
    marginTop: Spacing.lg,
    paddingVertical: Spacing.md,
    paddingHorizontal: Spacing.lg,
    borderRadius: BorderRadius.sm,
  },
  setNowButtonText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '600',
  },
  sectionTitle: {
    fontSize: 17,
    fontWeight: '600',
    marginTop: Spacing.sm,
  },
  vaultCards: {
    flexDirection: 'row',
    gap: Spacing.md,
  },
  vaultCard: {
    flex: 1,
    padding: Spacing.lg,
    alignItems: 'center',
  },
  vaultIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: Spacing.sm,
  },
  vaultLabel: {
    fontSize: 13,
    fontWeight: '600',
    textAlign: 'center',
  },
  vaultSubLabel: {
    fontSize: 11,
    marginTop: 2,
  },
  vaultValue: {
    fontSize: 22,
    fontWeight: '700',
    marginTop: Spacing.sm,
  },
  vaultMeta: {
    marginTop: Spacing.xs,
  },
  vaultPercent: {
    fontSize: 11,
  },
  distributionBar: {
    height: 8,
    borderRadius: 4,
    overflow: 'hidden',
  },
  hotWalletBar: {
    height: '100%',
    borderRadius: 4,
  },
  distributionLegend: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: Spacing.xl,
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
  },
  legendDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  legendText: {
    fontSize: 12,
  },
  allowanceCard: {
    padding: Spacing.lg,
  },
  allowanceRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  allowanceItem: {
    flex: 1,
    alignItems: 'center',
  },
  allowanceLabel: {
    fontSize: 11,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  allowanceValue: {
    fontSize: 18,
    fontWeight: '600',
    marginTop: Spacing.xs,
  },
  allowanceDivider: {
    width: 1,
    height: 40,
  },
  progressBar: {
    height: 6,
    borderRadius: 3,
    marginTop: Spacing.lg,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: 3,
  },
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: Spacing.lg,
    borderRadius: BorderRadius.md,
  },
  actionButtonContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
  },
  actionIcon: {
    width: 44,
    height: 44,
    borderRadius: 22,
    justifyContent: 'center',
    alignItems: 'center',
  },
  actionTextContainer: {
    gap: 2,
  },
  actionButtonTitle: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
  actionButtonSubtitle: {
    color: 'rgba(255,255,255,0.8)',
    fontSize: 13,
  },
  buttonDisabled: {
    opacity: 0.5,
  },
  buttonPressed: {
    opacity: 0.9,
    transform: [{ scale: 0.98 }],
  },
  settingsCard: {
    padding: 0,
  },
  settingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: Spacing.lg,
  },
  settingInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
  },
  settingLabel: {
    fontSize: 14,
    fontWeight: '500',
  },
  settingValue: {
    fontSize: 14,
  },
  settingAction: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
  },
  divider: {
    height: 1,
    marginHorizontal: Spacing.lg,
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
  pinInputGroup: {
    marginBottom: Spacing.md,
  },
  pinLabel: {
    fontSize: 13,
    fontWeight: '500',
    marginBottom: Spacing.xs,
  },
  pinInputContainer: {
    borderRadius: BorderRadius.sm,
    borderWidth: 2,
  },
  pinInput: {
    fontSize: 24,
    fontWeight: '600',
    textAlign: 'center',
    padding: Spacing.lg,
    letterSpacing: 8,
  },
  pinHintContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    padding: Spacing.md,
    borderRadius: BorderRadius.sm,
    marginBottom: Spacing.md,
  },
  pinHint: {
    flex: 1,
    fontSize: 12,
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
  confirmButton: {},
  confirmButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
});
