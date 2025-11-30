import React, { useState, useEffect } from 'react';
import { View, StyleSheet, Pressable, Alert, Text, TextInput, Modal } from 'react-native';
import { useNavigation, useRoute, RouteProp } from '@react-navigation/native';
import { Card } from '@/components/Card';
import { Spacing, BorderRadius, Colors, BlueprintColors } from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';
import { useRefund } from '@/contexts/RefundContext';
import { useApp, BADGE_CONFIG } from '@/contexts/AppContext';
import { Feather } from '@expo/vector-icons';
import { ScreenScrollView } from '@/components/ScreenScrollView';
import QRCode from 'react-native-qrcode-svg';
import * as Crypto from 'expo-crypto';

type RefundData = {
  receiptId: string;
  amount: number;
  customerAddress: string;
  originalAmount: number;
  merchantName: string;
  items: string[];
};

type RouteParams = {
  POSManagerApproval: {
    refundData: RefundData;
  };
};

export default function POSManagerApprovalScreen() {
  const { isDark } = useTheme();
  const navigation = useNavigation<any>();
  const route = useRoute<RouteProp<RouteParams, 'POSManagerApproval'>>();
  const colors = isDark ? Colors.dark : Colors.light;
  
  const { refundData } = route.params;
  const { processRefund, setPendingRefund, verifyManagerPin } = useRefund();
  const { badgeConfig, posViewMode } = useApp();
  
  const managerBadgeConfig = BADGE_CONFIG['manager'];

  const primaryTextColor = isDark ? BlueprintColors.paper : BlueprintColors.ink;
  const secondaryTextColor = isDark ? BlueprintColors.frost : BlueprintColors.graphite;
  const cardBackground = isDark ? 'rgba(26, 92, 149, 0.4)' : 'rgba(248, 251, 253, 0.85)';
  const cardBorder = isDark ? 'rgba(126, 200, 227, 0.25)' : 'rgba(74, 144, 217, 0.2)';
  const surfaceVariant = isDark ? 'rgba(26, 92, 149, 0.3)' : 'rgba(237, 244, 248, 0.9)';

  const [approvalId, setApprovalId] = useState('');
  const [isWaiting, setIsWaiting] = useState(true);
  const [countdown, setCountdown] = useState(300);
  const [isApproved, setIsApproved] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [showPinModal, setShowPinModal] = useState(false);
  const [pin, setPin] = useState('');
  const [pinError, setPinError] = useState('');
  const [authToken, setAuthToken] = useState<string>('');

  useEffect(() => {
    const generateApprovalId = async () => {
      const randomBytes = await Crypto.getRandomBytesAsync(16);
      const hex = Array.from(randomBytes).map(b => b.toString(16).padStart(2, '0')).join('');
      setApprovalId(`APPROVAL-${hex.slice(0, 12).toUpperCase()}`);
    };
    generateApprovalId();
  }, []);

  useEffect(() => {
    if (!isWaiting || countdown <= 0) return;

    const timer = setInterval(() => {
      setCountdown(prev => {
        if (prev <= 1) {
          setIsWaiting(false);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [isWaiting, countdown]);

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const qrData = JSON.stringify({
    type: 'REFUND_APPROVAL',
    approvalId,
    receiptId: refundData.receiptId,
    amount: refundData.amount,
    customerAddress: refundData.customerAddress,
    merchantName: refundData.merchantName,
    timestamp: Date.now(),
    expiresAt: Date.now() + (countdown * 1000),
  });

  const handleSimulateApproval = () => {
    setShowPinModal(true);
    setPinError('');
    setPin('');
  };

  const handleVerifyPin = async () => {
    if (!pin) {
      setPinError('Please enter a PIN');
      return;
    }

    const result = await verifyManagerPin(pin, refundData.amount, 'refund');
    
    if (result.success && result.authToken) {
      setAuthToken(result.authToken);
      setIsApproved(true);
      setIsWaiting(false);
      setShowPinModal(false);
      setPin('');
      setPinError('');
      
      Alert.alert(
        'Manager Approval Confirmed',
        'PIN verified. Ready to process refund.',
        [{ text: 'OK' }]
      );
    } else {
      setPinError(result.attemptsRemaining ? `Invalid PIN. ${result.attemptsRemaining} attempts remaining` : 'PIN verification failed');
    }
  };

  const handleProcessRefund = () => {
    if (!isApproved || !authToken) {
      Alert.alert('Not Authorized', 'Please verify manager PIN before processing.');
      return;
    }

    setIsProcessing(true);
    
    setPendingRefund({
      amount: refundData.amount,
      customerAddress: refundData.customerAddress,
      receiptId: refundData.receiptId,
      timestamp: Date.now(),
      status: 'processing',
    });

    setTimeout(() => {
      const success = processRefund(refundData.amount, true, authToken);
      
      if (success) {
        setPendingRefund({
          amount: refundData.amount,
          customerAddress: refundData.customerAddress,
          receiptId: refundData.receiptId,
          timestamp: Date.now(),
          status: 'completed',
        });

        Alert.alert(
          'Refund Processed',
          `$${refundData.amount.toFixed(2)} has been refunded with manager approval.`,
          [{ text: 'Done', onPress: () => navigation.popToTop() }]
        );
      } else {
        setPendingRefund(null);
        Alert.alert('Refund Failed', 'Unable to process refund. Please try again.');
      }
      
      setIsProcessing(false);
    }, 1500);
  };

  const handleCancel = () => {
    Alert.alert(
      'Cancel Refund',
      'Are you sure you want to cancel this refund request?',
      [
        { text: 'No, Keep Waiting', style: 'cancel' },
        { text: 'Yes, Cancel', style: 'destructive', onPress: () => navigation.goBack() },
      ]
    );
  };

  return (
    <ScreenScrollView>
      <View style={styles.container}>
        <Card elevation="level1" style={[styles.instructionCard, { backgroundColor: cardBackground, borderColor: cardBorder, borderWidth: 1 }]}>
          <View style={styles.instructionHeader}>
            <View style={[styles.instructionIcon, { backgroundColor: managerBadgeConfig.color + '20' }]}>
              <Feather name="shield" size={24} color={managerBadgeConfig.color} />
            </View>
            <View style={styles.instructionText}>
              <Text style={[styles.instructionTitle, { color: primaryTextColor }]}>
                {posViewMode === 'beginner' ? 'Manager Approval Required' : 'Manager Badge Required'}
              </Text>
              <Text style={[styles.instructionSubtitle, { color: secondaryTextColor }]}>
                {posViewMode === 'beginner' 
                  ? 'A manager must approve this refund request' 
                  : 'Manager must contribute their Auth UTXO to authorize'}
              </Text>
            </View>
          </View>
          
          {posViewMode === 'advanced' ? (
            <View style={[styles.utxoExplainer, { backgroundColor: surfaceVariant }]}>
              <View style={styles.utxoRow}>
                <View style={[styles.utxoBadge, { backgroundColor: badgeConfig.color }]}>
                  <Feather name={badgeConfig.icon as any} size={12} color="#FFFFFF" />
                </View>
                <Text style={[styles.utxoLabel, { color: secondaryTextColor }]}>
                  Your Badge: {badgeConfig.label}
                </Text>
              </View>
              <View style={styles.utxoArrow}>
                <Feather name="plus" size={16} color={secondaryTextColor} />
              </View>
              <View style={styles.utxoRow}>
                <View style={[styles.utxoBadge, { backgroundColor: managerBadgeConfig.color }]}>
                  <Feather name={managerBadgeConfig.icon as any} size={12} color="#FFFFFF" />
                </View>
                <Text style={[styles.utxoLabel, { color: secondaryTextColor }]}>
                  Required: {managerBadgeConfig.label}
                </Text>
              </View>
            </View>
          ) : (
            <View style={[styles.simpleExplainer, { backgroundColor: surfaceVariant }]}>
              <View style={[styles.pendingIcon, { backgroundColor: colors.warning + '20' }]}>
                <Feather name="clock" size={16} color={colors.warning} />
              </View>
              <Text style={[styles.pendingText, { color: secondaryTextColor }]}>
                Waiting for manager to scan the QR code below
              </Text>
            </View>
          )}
        </Card>

        <Card elevation="level2" style={[styles.qrCard, { backgroundColor: cardBackground, borderColor: cardBorder, borderWidth: 1 }]}>
          <View style={styles.qrContainer}>
            {approvalId ? (
              <View style={[styles.qrWrapper, { backgroundColor: '#FFFFFF' }]}>
                <QRCode
                  value={qrData}
                  size={200}
                  backgroundColor="#FFFFFF"
                  color="#000000"
                />
              </View>
            ) : (
              <View style={[styles.qrPlaceholder, { backgroundColor: surfaceVariant }]}>
                <Feather name="loader" size={32} color={secondaryTextColor} />
              </View>
            )}

            {isApproved ? (
              <View style={[styles.statusBadge, { backgroundColor: colors.successContainer }]}>
                <Feather name="check-circle" size={16} color={colors.success} />
                <Text style={[styles.statusText, { color: colors.success }]}>
                  Approved
                </Text>
              </View>
            ) : countdown > 0 ? (
              <View style={[styles.statusBadge, { backgroundColor: colors.warningContainer }]}>
                <Feather name="clock" size={16} color={colors.warning} />
                <Text style={[styles.statusText, { color: colors.warning }]}>
                  Expires in {formatTime(countdown)}
                </Text>
              </View>
            ) : (
              <View style={[styles.statusBadge, { backgroundColor: colors.errorContainer }]}>
                <Feather name="x-circle" size={16} color={colors.error} />
                <Text style={[styles.statusText, { color: colors.error }]}>
                  Expired
                </Text>
              </View>
            )}
          </View>

          <View style={[styles.refundSummary, { borderTopColor: cardBorder }]}>
            <View style={styles.summaryRow}>
              <Text style={[styles.summaryLabel, { color: secondaryTextColor }]}>
                Refund Amount
              </Text>
              <Text style={[styles.summaryValue, { color: primaryTextColor }]}>
                ${refundData.amount.toFixed(2)}
              </Text>
            </View>
            <View style={styles.summaryRow}>
              <Text style={[styles.summaryLabel, { color: secondaryTextColor }]}>
                Receipt ID
              </Text>
              <Text style={[styles.summaryValue, { color: primaryTextColor }]}>
                {refundData.receiptId}
              </Text>
            </View>
            <View style={styles.summaryRow}>
              <Text style={[styles.summaryLabel, { color: secondaryTextColor }]}>
                Approval ID
              </Text>
              <Text style={[styles.summaryValue, { color: BlueprintColors.azure, fontFamily: 'monospace' }]}>
                {approvalId || '...'}
              </Text>
            </View>
          </View>
        </Card>

        <Card elevation="level1" style={[styles.howItWorks, { backgroundColor: surfaceVariant, borderColor: cardBorder, borderWidth: 1 }]}>
          <Text style={[styles.howItWorksTitle, { color: primaryTextColor }]}>
            How it works
          </Text>
          <View style={styles.stepsList}>
            <View style={styles.step}>
              <View style={[styles.stepNumber, { backgroundColor: BlueprintColors.azure }]}>
                <Text style={[styles.stepNumberText, { color: '#FFFFFF' }]}>1</Text>
              </View>
              <Text style={[styles.stepText, { color: secondaryTextColor }]}>
                {posViewMode === 'beginner' ? 'Show the QR code to a manager' : 'Manager opens their wallet app'}
              </Text>
            </View>
            <View style={styles.step}>
              <View style={[styles.stepNumber, { backgroundColor: BlueprintColors.azure }]}>
                <Text style={[styles.stepNumberText, { color: '#FFFFFF' }]}>2</Text>
              </View>
              <Text style={[styles.stepText, { color: secondaryTextColor }]}>
                {posViewMode === 'beginner' ? 'Manager scans to approve' : 'Scans this QR with their private key'}
              </Text>
            </View>
            <View style={styles.step}>
              <View style={[styles.stepNumber, { backgroundColor: BlueprintColors.azure }]}>
                <Text style={[styles.stepNumberText, { color: '#FFFFFF' }]}>3</Text>
              </View>
              <Text style={[styles.stepText, { color: secondaryTextColor }]}>
                {posViewMode === 'beginner' ? 'Refund is processed automatically' : 'Authorization signature is broadcast'}
              </Text>
            </View>
          </View>
        </Card>

        <View style={styles.buttonRow}>
          {isApproved ? (
            <Pressable
              onPress={handleProcessRefund}
              disabled={isProcessing}
              style={({ pressed }) => [
                styles.processButton,
                { backgroundColor: colors.success },
                isProcessing && { opacity: 0.5 },
                pressed && !isProcessing && { opacity: 0.8 },
              ]}
            >
              <Feather name="check" size={20} color="#FFFFFF" />
              <Text style={styles.buttonText}>
                {isProcessing ? 'Processing...' : 'Process Refund'}
              </Text>
            </Pressable>
          ) : (
            <Pressable
              onPress={handleSimulateApproval}
              disabled={countdown <= 0}
              style={({ pressed }) => [
                styles.simulateButton,
                { backgroundColor: colors.warning },
                countdown <= 0 && { opacity: 0.5 },
                pressed && countdown > 0 && { opacity: 0.8 },
              ]}
            >
              <Feather name="zap" size={20} color="#FFFFFF" />
              <Text style={styles.buttonText}>
                Simulate Manager Scan
              </Text>
            </Pressable>
          )}
        </View>

        <Pressable
          onPress={handleCancel}
          style={({ pressed }) => [
            styles.cancelButton,
            { borderColor: cardBorder },
            pressed && { opacity: 0.8 },
          ]}
        >
          <Text style={[styles.cancelButtonText, { color: primaryTextColor }]}>
            Cancel Request
          </Text>
        </Pressable>

        <Modal
          visible={showPinModal}
          transparent
          animationType="fade"
          onRequestClose={() => setShowPinModal(false)}
        >
          <View style={styles.modalOverlay}>
            <View style={[styles.modalContent, { backgroundColor: cardBackground, borderColor: cardBorder }]}>
              <Text style={[styles.modalTitle, { color: primaryTextColor }]}>
                Verify Manager PIN
              </Text>
              <Text style={[styles.modalDescription, { color: secondaryTextColor }]}>
                Enter your PIN to authorize this ${refundData.amount.toFixed(2)} refund
              </Text>

              <TextInput
                placeholder="Enter PIN"
                placeholderTextColor={secondaryTextColor}
                secureTextEntry
                value={pin}
                onChangeText={(text) => {
                  setPin(text);
                  setPinError('');
                }}
                keyboardType="number-pad"
                maxLength={6}
                style={[
                  styles.pinInput,
                  {
                    backgroundColor: isDark ? 'rgba(10, 22, 40, 0.6)' : 'rgba(248, 251, 253, 0.6)',
                    color: primaryTextColor,
                    borderColor: pinError ? colors.error : cardBorder,
                  },
                ]}
              />

              {pinError && (
                <Text style={[styles.errorText, { color: colors.error }]}>
                  {pinError}
                </Text>
              )}

              <View style={styles.modalButtons}>
                <Pressable
                  onPress={() => {
                    setShowPinModal(false);
                    setPin('');
                    setPinError('');
                  }}
                  style={({ pressed }) => [
                    styles.modalButton,
                    { backgroundColor: cardBorder },
                    pressed && { opacity: 0.8 },
                  ]}
                >
                  <Text style={[styles.modalButtonText, { color: primaryTextColor }]}>
                    Cancel
                  </Text>
                </Pressable>

                <Pressable
                  onPress={handleVerifyPin}
                  style={({ pressed }) => [
                    styles.modalButton,
                    { backgroundColor: colors.success },
                    pressed && { opacity: 0.8 },
                  ]}
                >
                  <Text style={[styles.modalButtonText, { color: '#FFFFFF' }]}>
                    Verify
                  </Text>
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
    backgroundColor: 'transparent',
  },
  instructionCard: {
    padding: Spacing.lg,
  },
  instructionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
  },
  instructionIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
  },
  instructionText: {
    flex: 1,
    gap: 2,
  },
  instructionTitle: {
    fontSize: 16,
    fontWeight: '600',
  },
  instructionSubtitle: {
    fontSize: 14,
  },
  utxoExplainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.sm,
    padding: Spacing.md,
    borderRadius: BorderRadius.sm,
    marginTop: Spacing.md,
  },
  utxoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
  },
  utxoBadge: {
    width: 24,
    height: 24,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  utxoLabel: {
    fontSize: 12,
    fontWeight: '500',
  },
  utxoArrow: {
    marginHorizontal: Spacing.xs,
  },
  simpleExplainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    padding: Spacing.md,
    borderRadius: BorderRadius.sm,
    marginTop: Spacing.md,
  },
  pendingIcon: {
    width: 32,
    height: 32,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
  },
  pendingText: {
    flex: 1,
    fontSize: 13,
    fontWeight: '500',
  },
  qrCard: {
    padding: Spacing.lg,
    alignItems: 'center',
  },
  qrContainer: {
    alignItems: 'center',
    gap: Spacing.md,
  },
  qrWrapper: {
    padding: Spacing.lg,
    borderRadius: BorderRadius.md,
  },
  qrPlaceholder: {
    width: 232,
    height: 232,
    borderRadius: BorderRadius.md,
    justifyContent: 'center',
    alignItems: 'center',
  },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    borderRadius: BorderRadius.sm,
  },
  statusText: {
    fontSize: 14,
    fontWeight: '600',
  },
  refundSummary: {
    width: '100%',
    marginTop: Spacing.lg,
    paddingTop: Spacing.lg,
    borderTopWidth: 1,
    gap: Spacing.sm,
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
    fontSize: 14,
    fontWeight: '500',
  },
  howItWorks: {
    padding: Spacing.lg,
  },
  howItWorksTitle: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: Spacing.md,
  },
  stepsList: {
    gap: Spacing.md,
  },
  step: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  stepNumber: {
    width: 24,
    height: 24,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  stepNumberText: {
    fontSize: 12,
    fontWeight: '700',
  },
  stepText: {
    flex: 1,
    fontSize: 14,
  },
  buttonRow: {
    gap: Spacing.md,
  },
  processButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.sm,
    paddingVertical: Spacing.lg,
    borderRadius: BorderRadius.sm,
  },
  simulateButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.sm,
    paddingVertical: Spacing.lg,
    borderRadius: BorderRadius.sm,
  },
  buttonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  cancelButton: {
    alignItems: 'center',
    paddingVertical: Spacing.md,
    borderRadius: BorderRadius.sm,
    borderWidth: 1,
  },
  cancelButtonText: {
    fontSize: 14,
    fontWeight: '500',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContent: {
    width: '85%',
    borderRadius: BorderRadius.md,
    borderWidth: 1,
    padding: Spacing.lg,
    gap: Spacing.md,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '600',
    textAlign: 'center',
  },
  modalDescription: {
    fontSize: 14,
    textAlign: 'center',
    lineHeight: 20,
  },
  pinInput: {
    fontSize: 18,
    fontWeight: '600',
    textAlign: 'center',
    paddingVertical: Spacing.md,
    paddingHorizontal: Spacing.lg,
    borderRadius: BorderRadius.sm,
    borderWidth: 1,
    marginVertical: Spacing.md,
  },
  errorText: {
    fontSize: 12,
    fontWeight: '500',
    textAlign: 'center',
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
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalButtonText: {
    fontSize: 14,
    fontWeight: '600',
  },
});
