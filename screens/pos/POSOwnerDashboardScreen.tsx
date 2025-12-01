import React, { useState } from 'react';
import { View, StyleSheet, Pressable, Modal, TextInput, Text } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { ThemedText } from '@/components/ThemedText';
import { Card } from '@/components/Card';
import { useConfirmationDialog } from '@/components/ConfirmationDialog';
import { Spacing, BorderRadius, Colors, BlueprintColors } from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';
import { useRefund } from '@/contexts/RefundContext';
import { Feather } from '@expo/vector-icons';
import { ScreenScrollView } from '@/components/ScreenScrollView';

export default function POSOwnerDashboardScreen() {
  const { theme, isDark } = useTheme();
  const navigation = useNavigation<any>();
  const colors = isDark ? Colors.dark : Colors.light;
  const { DialogComponent, showSuccess, showError, showInfo, showWarning } = useConfirmationDialog();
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
      showInfo('No Funds', 'There are no funds in the cash register to sweep.');
      return;
    }
    
    if (!isPinSet) {
      showWarning('PIN Required', 'Please set up a manager PIN first.', () => setShowSetPinModal(true));
      return;
    }
    
    if (isLockedOut) {
      showWarning('Account Locked', `Too many failed PIN attempts. Please wait ${formatLockoutTime(lockoutTimeRemaining)}.`);
      return;
    }
    
    setPendingAction('sweep');
    setShowPinModal(true);
  };

  const handleResetAllowance = () => {
    if (!isPinSet) {
      showWarning('PIN Required', 'Please set up a manager PIN first.', () => setShowSetPinModal(true));
      return;
    }
    
    if (isLockedOut) {
      showWarning('Account Locked', `Too many failed PIN attempts. Please wait ${formatLockoutTime(lockoutTimeRemaining)}.`);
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
          showSuccess(
            'Sweep Complete',
            `$${amountSwept.toFixed(2)} has been moved to Secure Storage. Note: The daily refund allowance remains unchanged.`
          );
        } else {
          showError('Sweep Failed', 'Authorization expired. Please try again.');
        }
      } else if (pendingAction === 'reset') {
        const success = resetDailyAllowance(result.authToken);
        if (success) {
          showSuccess(
            'Allowance Reset',
            `Daily refund allowance has been reset. Available: $${vault.dailyRefundAllowance.toFixed(2)}`
          );
        } else {
          showError('Reset Failed', 'Authorization expired. Please try again.');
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
      showSuccess('PIN Set', 'Your manager PIN has been set successfully.');
    } else {
      setPinError('Failed to set PIN. Please choose a different PIN.');
    }
  };

  return (
    <ScreenScrollView>
      <View style={styles.container}>
        <Card elevation="level2" style={[styles.headerCard, { backgroundColor: isDark ? 'rgba(26, 92, 149, 0.4)' : 'rgba(248, 251, 253, 0.85)', borderWidth: 1, borderColor: isDark ? 'rgba(126, 200, 227, 0.25)' : 'rgba(74, 144, 217, 0.2)' }]}>
          <View style={styles.headerContent}>
            <View style={[styles.ownerBadge, { backgroundColor: isDark ? 'rgba(74, 144, 217, 0.2)' : 'rgba(74, 144, 217, 0.15)' }]}>
              <Feather name="shield" size={20} color={BlueprintColors.azure} />
              <Text style={[styles.ownerBadgeText, { color: BlueprintColors.azure }]}>
                Owner Access
              </Text>
            </View>
            <Text style={[styles.totalLabel, { color: isDark ? BlueprintColors.frost : BlueprintColors.graphite }]}>
              Total Store Balance
            </Text>
            <Text style={[styles.totalValue, { color: isDark ? BlueprintColors.paper : BlueprintColors.ink }]}>
              ${totalBalance.toLocaleString('en-US', { minimumFractionDigits: 2 })}
            </Text>
          </View>
        </Card>

        {requiresPinSetup ? (
          <Card elevation="level1" style={[styles.criticalWarningCard, { backgroundColor: isDark ? 'rgba(199, 91, 91, 0.2)' : 'rgba(199, 91, 91, 0.1)' }]}>
            <View style={styles.warningContent}>
              <Feather name="alert-octagon" size={28} color={BlueprintColors.error} />
              <View style={styles.warningTextContainer}>
                <Text style={[styles.warningTitle, { color: BlueprintColors.error }]}>
                  Security Setup Required
                </Text>
                <Text style={[styles.warningDescription, { color: isDark ? BlueprintColors.paper : BlueprintColors.ink }]}>
                  You must set a manager PIN before you can use refund features. This protects your store from unauthorized refunds.
                </Text>
              </View>
            </View>
            <Pressable
              onPress={() => setShowSetPinModal(true)}
              style={[styles.setNowButton, { backgroundColor: BlueprintColors.error }]}
            >
              <Feather name="lock" size={18} color={BlueprintColors.paper} />
              <Text style={styles.setNowButtonText}>Set PIN Now</Text>
            </Pressable>
          </Card>
        ) : null}

        <Text style={[styles.sectionTitle, { color: isDark ? BlueprintColors.paper : BlueprintColors.ink }]}>
          Cash Register Distribution
        </Text>

        <View style={styles.vaultCards}>
          <Card elevation="level1" style={[styles.vaultCard, { backgroundColor: isDark ? 'rgba(26, 92, 149, 0.4)' : 'rgba(248, 251, 253, 0.85)', borderWidth: 1, borderColor: isDark ? 'rgba(126, 200, 227, 0.25)' : 'rgba(74, 144, 217, 0.2)' }]}>
            <View style={[styles.vaultIcon, { backgroundColor: isDark ? 'rgba(212, 168, 83, 0.2)' : 'rgba(212, 168, 83, 0.15)' }]}>
              <Feather name="zap" size={24} color={BlueprintColors.warning} />
            </View>
            <Text style={[styles.vaultLabel, { color: isDark ? BlueprintColors.frost : BlueprintColors.graphite }]}>
              Cash Register
            </Text>
            <Text style={[styles.vaultSubLabel, { color: isDark ? BlueprintColors.frost : BlueprintColors.graphite }]}>
              (Hot Wallet)
            </Text>
            <Text style={[styles.vaultValue, { color: BlueprintColors.warning }]}>
              ${vault.hotWalletBalance.toFixed(2)}
            </Text>
            <View style={styles.vaultMeta}>
              <Text style={[styles.vaultPercent, { color: isDark ? BlueprintColors.frost : BlueprintColors.graphite }]}>
                {hotWalletPercent.toFixed(1)}% of total
              </Text>
            </View>
          </Card>

          <Card elevation="level1" style={[styles.vaultCard, { backgroundColor: isDark ? 'rgba(26, 92, 149, 0.4)' : 'rgba(248, 251, 253, 0.85)', borderWidth: 1, borderColor: isDark ? 'rgba(126, 200, 227, 0.25)' : 'rgba(74, 144, 217, 0.2)' }]}>
            <View style={[styles.vaultIcon, { backgroundColor: isDark ? 'rgba(45, 157, 120, 0.2)' : 'rgba(45, 157, 120, 0.15)' }]}>
              <Feather name="lock" size={24} color={BlueprintColors.success} />
            </View>
            <Text style={[styles.vaultLabel, { color: isDark ? BlueprintColors.frost : BlueprintColors.graphite }]}>
              Secure Storage
            </Text>
            <Text style={[styles.vaultSubLabel, { color: isDark ? BlueprintColors.frost : BlueprintColors.graphite }]}>
              (Cold Wallet)
            </Text>
            <Text style={[styles.vaultValue, { color: BlueprintColors.success }]}>
              ${vault.coldWalletBalance.toLocaleString('en-US', { minimumFractionDigits: 2 })}
            </Text>
            <View style={styles.vaultMeta}>
              <Text style={[styles.vaultPercent, { color: isDark ? BlueprintColors.frost : BlueprintColors.graphite }]}>
                {(100 - hotWalletPercent).toFixed(1)}% of total
              </Text>
            </View>
          </Card>
        </View>

        <View style={[styles.distributionBar, { backgroundColor: isDark ? 'rgba(126, 200, 227, 0.15)' : 'rgba(74, 144, 217, 0.1)' }]}>
          <View 
            style={[
              styles.hotWalletBar, 
              { backgroundColor: BlueprintColors.warning, width: `${hotWalletPercent}%` }
            ]} 
          />
        </View>
        <View style={styles.distributionLegend}>
          <View style={styles.legendItem}>
            <View style={[styles.legendDot, { backgroundColor: BlueprintColors.warning }]} />
            <Text style={[styles.legendText, { color: isDark ? BlueprintColors.frost : BlueprintColors.graphite }]}>
              Cash Register
            </Text>
          </View>
          <View style={styles.legendItem}>
            <View style={[styles.legendDot, { backgroundColor: BlueprintColors.success }]} />
            <Text style={[styles.legendText, { color: isDark ? BlueprintColors.frost : BlueprintColors.graphite }]}>
              Secure Storage
            </Text>
          </View>
        </View>

        <Text style={[styles.sectionTitle, { color: isDark ? BlueprintColors.paper : BlueprintColors.ink }]}>
          Daily Allowance Status
        </Text>

        <Card elevation="level1" style={[styles.allowanceCard, { backgroundColor: isDark ? 'rgba(26, 92, 149, 0.4)' : 'rgba(248, 251, 253, 0.85)', borderWidth: 1, borderColor: isDark ? 'rgba(126, 200, 227, 0.25)' : 'rgba(74, 144, 217, 0.2)' }]}>
          <View style={styles.allowanceRow}>
            <View style={styles.allowanceItem}>
              <Text style={[styles.allowanceLabel, { color: isDark ? BlueprintColors.frost : BlueprintColors.graphite }]}>
                Daily Limit
              </Text>
              <Text style={[styles.allowanceValue, { color: isDark ? BlueprintColors.paper : BlueprintColors.ink }]}>
                ${vault.dailyRefundAllowance.toFixed(2)}
              </Text>
            </View>
            <View style={[styles.allowanceDivider, { backgroundColor: isDark ? 'rgba(126, 200, 227, 0.25)' : 'rgba(74, 144, 217, 0.2)' }]} />
            <View style={styles.allowanceItem}>
              <Text style={[styles.allowanceLabel, { color: isDark ? BlueprintColors.frost : BlueprintColors.graphite }]}>
                Used Today
              </Text>
              <Text style={[styles.allowanceValue, { color: BlueprintColors.warning }]}>
                ${vault.todaysRefundsTotal.toFixed(2)}
              </Text>
            </View>
            <View style={[styles.allowanceDivider, { backgroundColor: isDark ? 'rgba(126, 200, 227, 0.25)' : 'rgba(74, 144, 217, 0.2)' }]} />
            <View style={styles.allowanceItem}>
              <Text style={[styles.allowanceLabel, { color: isDark ? BlueprintColors.frost : BlueprintColors.graphite }]}>
                Remaining
              </Text>
              <Text style={[styles.allowanceValue, { color: remainingAllowance > 0 ? BlueprintColors.success : BlueprintColors.error }]}>
                ${remainingAllowance.toFixed(2)}
              </Text>
            </View>
          </View>
          <View style={[styles.progressBar, { backgroundColor: isDark ? 'rgba(126, 200, 227, 0.15)' : 'rgba(74, 144, 217, 0.1)' }]}>
            <View 
              style={[
                styles.progressFill, 
                { 
                  backgroundColor: remainingAllowance > 100 ? BlueprintColors.success : remainingAllowance > 0 ? BlueprintColors.warning : BlueprintColors.error,
                  width: `${(remainingAllowance / vault.dailyRefundAllowance) * 100}%` 
                }
              ]} 
            />
          </View>
        </Card>

        <Text style={[styles.sectionTitle, { color: isDark ? BlueprintColors.paper : BlueprintColors.ink }]}>
          Vault Actions
        </Text>

        <Pressable
          onPress={handleSweep}
          disabled={vault.hotWalletBalance <= 0 || isLockedOut || !isPinSet}
          style={({ pressed }) => [
            styles.actionButton,
            { backgroundColor: BlueprintColors.azure },
            (vault.hotWalletBalance <= 0 || isLockedOut || !isPinSet) && styles.buttonDisabled,
            pressed && styles.buttonPressed,
          ]}
        >
          <View style={styles.actionButtonContent}>
            <View style={[styles.actionIcon, { backgroundColor: 'rgba(255,255,255,0.2)' }]}>
              <Feather name="download" size={22} color={BlueprintColors.paper} />
            </View>
            <View style={styles.actionTextContainer}>
              <Text style={styles.actionButtonTitle}>
                Sweep to Secure Storage
              </Text>
              <Text style={styles.actionButtonSubtitle}>
                Move ${vault.hotWalletBalance.toFixed(2)} to cold wallet
              </Text>
            </View>
          </View>
          <Feather name="chevron-right" size={20} color="rgba(255,255,255,0.7)" />
        </Pressable>

        <Pressable
          onPress={handleResetAllowance}
          disabled={isLockedOut || !isPinSet}
          style={({ pressed }) => [
            styles.actionButton,
            { backgroundColor: BlueprintColors.success },
            (isLockedOut || !isPinSet) && styles.buttonDisabled,
            pressed && styles.buttonPressed,
          ]}
        >
          <View style={styles.actionButtonContent}>
            <View style={[styles.actionIcon, { backgroundColor: 'rgba(255,255,255,0.2)' }]}>
              <Feather name="refresh-cw" size={22} color={BlueprintColors.paper} />
            </View>
            <View style={styles.actionTextContainer}>
              <Text style={styles.actionButtonTitle}>
                Reset Daily Allowance
              </Text>
              <Text style={styles.actionButtonSubtitle}>
                Restore to ${vault.dailyRefundAllowance.toFixed(2)}
              </Text>
            </View>
          </View>
          <Feather name="chevron-right" size={20} color="rgba(255,255,255,0.7)" />
        </Pressable>

        <Card elevation="level1" style={[styles.settingsCard, { backgroundColor: isDark ? 'rgba(26, 92, 149, 0.4)' : 'rgba(248, 251, 253, 0.85)', borderWidth: 1, borderColor: isDark ? 'rgba(126, 200, 227, 0.25)' : 'rgba(74, 144, 217, 0.2)' }]}>
          <View style={styles.settingRow}>
            <View style={styles.settingInfo}>
              <Feather name="user" size={20} color={BlueprintColors.azure} />
              <Text style={[styles.settingLabel, { color: isDark ? BlueprintColors.paper : BlueprintColors.ink }]}>
                Employee Limit
              </Text>
            </View>
            <Text style={[styles.settingValue, { color: isDark ? BlueprintColors.frost : BlueprintColors.graphite }]}>
              ${vault.employeeLimit.toFixed(2)}
            </Text>
          </View>
          <View style={[styles.divider, { backgroundColor: isDark ? 'rgba(126, 200, 227, 0.25)' : 'rgba(74, 144, 217, 0.2)' }]} />
          <Pressable 
            style={styles.settingRow}
            onPress={() => setShowSetPinModal(true)}
          >
            <View style={styles.settingInfo}>
              <Feather name="key" size={20} color={isPinSet ? BlueprintColors.azure : BlueprintColors.error} />
              <Text style={[styles.settingLabel, { color: isDark ? BlueprintColors.paper : BlueprintColors.ink }]}>
                Manager PIN
              </Text>
            </View>
            <View style={styles.settingAction}>
              <Text style={[styles.settingValue, { color: isPinSet ? (isDark ? BlueprintColors.frost : BlueprintColors.graphite) : BlueprintColors.error }]}>
                {isPinSet ? 'Change' : 'Not Set'}
              </Text>
              <Feather name="chevron-right" size={16} color={isPinSet ? (isDark ? BlueprintColors.frost : BlueprintColors.graphite) : BlueprintColors.error} />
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
            <View style={[styles.modalContent, { backgroundColor: isDark ? 'rgba(26, 92, 149, 0.95)' : 'rgba(248, 251, 253, 0.98)', borderWidth: 1, borderColor: isDark ? 'rgba(126, 200, 227, 0.25)' : 'rgba(74, 144, 217, 0.2)' }]}>
              <View style={styles.modalHeader}>
                <View style={[styles.modalIcon, { backgroundColor: isDark ? 'rgba(74, 144, 217, 0.2)' : 'rgba(74, 144, 217, 0.15)' }]}>
                  <Feather name="lock" size={28} color={BlueprintColors.azure} />
                </View>
                <Text style={[styles.modalTitle, { color: isDark ? BlueprintColors.paper : BlueprintColors.ink }]}>
                  Owner Authorization
                </Text>
                <Text style={[styles.modalSubtitle, { color: isDark ? BlueprintColors.frost : BlueprintColors.graphite }]}>
                  Enter PIN to confirm {pendingAction === 'sweep' ? `sweep of $${vault.hotWalletBalance.toFixed(2)}` : 'allowance reset'}
                </Text>
              </View>

              <View style={[
                styles.pinInputContainer, 
                { backgroundColor: isDark ? 'rgba(10, 22, 40, 0.5)' : 'rgba(248, 251, 253, 0.8)', borderColor: pinError ? BlueprintColors.error : (isDark ? 'rgba(126, 200, 227, 0.25)' : 'rgba(74, 144, 217, 0.2)') }
              ]}>
                <TextInput
                  style={[styles.pinInput, { color: isDark ? BlueprintColors.paper : BlueprintColors.ink }]}
                  placeholder="Enter PIN"
                  placeholderTextColor={isDark ? BlueprintColors.frost : BlueprintColors.graphite}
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
                <Text style={[styles.pinErrorText, { color: BlueprintColors.error }]}>
                  {pinError}
                </Text>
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
                  style={[styles.modalButton, styles.cancelButton, { borderColor: isDark ? 'rgba(126, 200, 227, 0.25)' : 'rgba(74, 144, 217, 0.2)' }]}
                >
                  <Text style={[styles.cancelButtonText, { color: isDark ? BlueprintColors.paper : BlueprintColors.ink }]}>
                    Cancel
                  </Text>
                </Pressable>
                <Pressable
                  onPress={handlePinSubmit}
                  disabled={pin.length < 4}
                  style={[
                    styles.modalButton, 
                    styles.confirmButton, 
                    { backgroundColor: BlueprintColors.azure },
                    pin.length < 4 && { opacity: 0.5 }
                  ]}
                >
                  <Text style={styles.confirmButtonText}>
                    Confirm
                  </Text>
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
            <View style={[styles.modalContent, { backgroundColor: isDark ? 'rgba(26, 92, 149, 0.95)' : 'rgba(248, 251, 253, 0.98)', borderWidth: 1, borderColor: isDark ? 'rgba(126, 200, 227, 0.25)' : 'rgba(74, 144, 217, 0.2)' }]}>
              <View style={styles.modalHeader}>
                <View style={[styles.modalIcon, { backgroundColor: requiresPinSetup ? (isDark ? 'rgba(199, 91, 91, 0.2)' : 'rgba(199, 91, 91, 0.1)') : (isDark ? 'rgba(74, 144, 217, 0.2)' : 'rgba(74, 144, 217, 0.15)') }]}>
                  <Feather name="key" size={28} color={requiresPinSetup ? BlueprintColors.error : BlueprintColors.azure} />
                </View>
                <Text style={[styles.modalTitle, { color: isDark ? BlueprintColors.paper : BlueprintColors.ink }]}>
                  {isPinSet ? 'Change Manager PIN' : 'Set Manager PIN'}
                </Text>
                <Text style={[styles.modalSubtitle, { color: isDark ? BlueprintColors.frost : BlueprintColors.graphite }]}>
                  {requiresPinSetup 
                    ? 'A secure PIN is required before using refund features' 
                    : 'Enter a 4-6 digit PIN to secure refund operations'}
                </Text>
              </View>

              <View style={styles.pinInputGroup}>
                <Text style={[styles.pinLabel, { color: isDark ? BlueprintColors.frost : BlueprintColors.graphite }]}>
                  New PIN
                </Text>
                <View style={[
                  styles.pinInputContainer, 
                  { backgroundColor: isDark ? 'rgba(10, 22, 40, 0.5)' : 'rgba(248, 251, 253, 0.8)', borderColor: isDark ? 'rgba(126, 200, 227, 0.25)' : 'rgba(74, 144, 217, 0.2)' }
                ]}>
                  <TextInput
                    style={[styles.pinInput, { color: isDark ? BlueprintColors.paper : BlueprintColors.ink }]}
                    placeholder="Enter new PIN"
                    placeholderTextColor={isDark ? BlueprintColors.frost : BlueprintColors.graphite}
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
                <Text style={[styles.pinLabel, { color: isDark ? BlueprintColors.frost : BlueprintColors.graphite }]}>
                  Confirm PIN
                </Text>
                <View style={[
                  styles.pinInputContainer, 
                  { backgroundColor: isDark ? 'rgba(10, 22, 40, 0.5)' : 'rgba(248, 251, 253, 0.8)', borderColor: pinError ? BlueprintColors.error : (isDark ? 'rgba(126, 200, 227, 0.25)' : 'rgba(74, 144, 217, 0.2)') }
                ]}>
                  <TextInput
                    style={[styles.pinInput, { color: isDark ? BlueprintColors.paper : BlueprintColors.ink }]}
                    placeholder="Confirm PIN"
                    placeholderTextColor={isDark ? BlueprintColors.frost : BlueprintColors.graphite}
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

              <View style={[styles.pinHintContainer, { backgroundColor: isDark ? 'rgba(126, 200, 227, 0.1)' : 'rgba(74, 144, 217, 0.08)' }]}>
                <Feather name="info" size={14} color={isDark ? BlueprintColors.frost : BlueprintColors.graphite} />
                <Text style={[styles.pinHint, { color: isDark ? BlueprintColors.frost : BlueprintColors.graphite }]}>
                  Avoid simple PINs like 0000, 1234, or repeated digits
                </Text>
              </View>

              {pinError ? (
                <Text style={[styles.pinErrorText, { color: BlueprintColors.error }]}>
                  {pinError}
                </Text>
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
                    style={[styles.modalButton, styles.cancelButton, { borderColor: isDark ? 'rgba(126, 200, 227, 0.25)' : 'rgba(74, 144, 217, 0.2)' }]}
                  >
                    <Text style={[styles.cancelButtonText, { color: isDark ? BlueprintColors.paper : BlueprintColors.ink }]}>
                      Cancel
                    </Text>
                  </Pressable>
                ) : null}
                <Pressable
                  onPress={handleSetNewPin}
                  disabled={newPin.length < 4 || confirmPin.length < 4}
                  style={[
                    styles.modalButton, 
                    styles.confirmButton, 
                    { backgroundColor: BlueprintColors.azure, flex: requiresPinSetup ? 1 : undefined },
                    (newPin.length < 4 || confirmPin.length < 4) && { opacity: 0.5 }
                  ]}
                >
                  <Text style={styles.confirmButtonText}>
                    Save PIN
                  </Text>
                </Pressable>
              </View>
            </View>
          </View>
        </Modal>
        <DialogComponent />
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
