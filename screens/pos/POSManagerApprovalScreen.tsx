import React, { useState, useEffect, useRef } from 'react';
import { View, StyleSheet, Pressable, Alert } from 'react-native';
import { useNavigation, useRoute, RouteProp } from '@react-navigation/native';
import { ThemedText } from '@/components/ThemedText';
import { Card } from '@/components/Card';
import { Spacing, BorderRadius, Colors } from '@/constants/theme';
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
  const { theme, isDark } = useTheme();
  const navigation = useNavigation<any>();
  const route = useRoute<RouteProp<RouteParams, 'POSManagerApproval'>>();
  const colors = isDark ? Colors.dark : Colors.light;
  
  const { refundData } = route.params;
  const { processRefund, setPendingRefund } = useRefund();
  const { badgeType, badgeConfig, posViewMode } = useApp();
  
  const managerBadgeConfig = BADGE_CONFIG['manager'];

  const [approvalId, setApprovalId] = useState('');
  const [isWaiting, setIsWaiting] = useState(true);
  const [countdown, setCountdown] = useState(300);
  const [isApproved, setIsApproved] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);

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
    setIsApproved(true);
    setIsWaiting(false);
    
    Alert.alert(
      'Manager Approval Received',
      'The refund has been authorized. Ready to process.',
      [{ text: 'OK' }]
    );
  };

  const handleProcessRefund = () => {
    if (!isApproved) {
      Alert.alert('Not Authorized', 'Please wait for manager approval before processing.');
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
      const success = processRefund(refundData.amount, true);
      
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
        <Card elevation="level1" style={styles.instructionCard}>
          <View style={styles.instructionHeader}>
            <View style={[styles.instructionIcon, { backgroundColor: managerBadgeConfig.color + '20' }]}>
              <Feather name="shield" size={24} color={managerBadgeConfig.color} />
            </View>
            <View style={styles.instructionText}>
              <ThemedText style={[styles.instructionTitle, { color: theme.text }]}>
                {posViewMode === 'beginner' ? 'Manager Approval Required' : 'Manager Badge Required'}
              </ThemedText>
              <ThemedText style={[styles.instructionSubtitle, { color: theme.textSecondary }]}>
                {posViewMode === 'beginner' 
                  ? 'A manager must approve this refund request' 
                  : 'Manager must contribute their Auth UTXO to authorize'}
              </ThemedText>
            </View>
          </View>
          
          {posViewMode === 'advanced' ? (
            <View style={[styles.utxoExplainer, { backgroundColor: theme.surfaceVariant }]}>
              <View style={styles.utxoRow}>
                <View style={[styles.utxoBadge, { backgroundColor: badgeConfig.color }]}>
                  <Feather name={badgeConfig.icon as any} size={12} color="#FFFFFF" />
                </View>
                <ThemedText style={[styles.utxoLabel, { color: theme.textSecondary }]}>
                  Your Badge: {badgeConfig.label}
                </ThemedText>
              </View>
              <View style={styles.utxoArrow}>
                <Feather name="plus" size={16} color={theme.textSecondary} />
              </View>
              <View style={styles.utxoRow}>
                <View style={[styles.utxoBadge, { backgroundColor: managerBadgeConfig.color }]}>
                  <Feather name={managerBadgeConfig.icon as any} size={12} color="#FFFFFF" />
                </View>
                <ThemedText style={[styles.utxoLabel, { color: theme.textSecondary }]}>
                  Required: {managerBadgeConfig.label}
                </ThemedText>
              </View>
            </View>
          ) : (
            <View style={[styles.simpleExplainer, { backgroundColor: theme.surfaceVariant }]}>
              <View style={[styles.pendingIcon, { backgroundColor: colors.warning + '20' }]}>
                <Feather name="clock" size={16} color={colors.warning} />
              </View>
              <ThemedText style={[styles.pendingText, { color: theme.textSecondary }]}>
                Waiting for manager to scan the QR code below
              </ThemedText>
            </View>
          )}
        </Card>

        <Card elevation="level2" style={styles.qrCard}>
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
              <View style={[styles.qrPlaceholder, { backgroundColor: theme.surface }]}>
                <Feather name="loader" size={32} color={theme.textSecondary} />
              </View>
            )}

            {isApproved ? (
              <View style={[styles.statusBadge, { backgroundColor: colors.successContainer }]}>
                <Feather name="check-circle" size={16} color={colors.success} />
                <ThemedText style={[styles.statusText, { color: colors.success }]}>
                  Approved
                </ThemedText>
              </View>
            ) : countdown > 0 ? (
              <View style={[styles.statusBadge, { backgroundColor: colors.warningContainer }]}>
                <Feather name="clock" size={16} color={colors.warning} />
                <ThemedText style={[styles.statusText, { color: colors.warning }]}>
                  Expires in {formatTime(countdown)}
                </ThemedText>
              </View>
            ) : (
              <View style={[styles.statusBadge, { backgroundColor: colors.errorContainer }]}>
                <Feather name="x-circle" size={16} color={colors.error} />
                <ThemedText style={[styles.statusText, { color: colors.error }]}>
                  Expired
                </ThemedText>
              </View>
            )}
          </View>

          <View style={[styles.refundSummary, { borderTopColor: theme.border }]}>
            <View style={styles.summaryRow}>
              <ThemedText style={[styles.summaryLabel, { color: theme.textSecondary }]}>
                Refund Amount
              </ThemedText>
              <ThemedText style={[styles.summaryValue, { color: theme.text }]}>
                ${refundData.amount.toFixed(2)}
              </ThemedText>
            </View>
            <View style={styles.summaryRow}>
              <ThemedText style={[styles.summaryLabel, { color: theme.textSecondary }]}>
                Receipt ID
              </ThemedText>
              <ThemedText style={[styles.summaryValue, { color: theme.text }]}>
                {refundData.receiptId}
              </ThemedText>
            </View>
            <View style={styles.summaryRow}>
              <ThemedText style={[styles.summaryLabel, { color: theme.textSecondary }]}>
                Approval ID
              </ThemedText>
              <ThemedText style={[styles.summaryValue, { color: colors.primary, fontFamily: 'monospace' }]}>
                {approvalId || '...'}
              </ThemedText>
            </View>
          </View>
        </Card>

        <Card elevation="level1" style={[styles.howItWorks, { backgroundColor: theme.surfaceVariant }]}>
          <ThemedText style={[styles.howItWorksTitle, { color: theme.text }]}>
            How it works
          </ThemedText>
          <View style={styles.stepsList}>
            <View style={styles.step}>
              <View style={[styles.stepNumber, { backgroundColor: colors.primary }]}>
                <ThemedText style={[styles.stepNumberText, { color: colors.onPrimary }]}>1</ThemedText>
              </View>
              <ThemedText style={[styles.stepText, { color: theme.textSecondary }]}>
                {posViewMode === 'beginner' ? 'Show the QR code to a manager' : 'Manager opens their wallet app'}
              </ThemedText>
            </View>
            <View style={styles.step}>
              <View style={[styles.stepNumber, { backgroundColor: colors.primary }]}>
                <ThemedText style={[styles.stepNumberText, { color: colors.onPrimary }]}>2</ThemedText>
              </View>
              <ThemedText style={[styles.stepText, { color: theme.textSecondary }]}>
                {posViewMode === 'beginner' ? 'Manager scans to approve' : 'Scans this QR with their private key'}
              </ThemedText>
            </View>
            <View style={styles.step}>
              <View style={[styles.stepNumber, { backgroundColor: colors.primary }]}>
                <ThemedText style={[styles.stepNumberText, { color: colors.onPrimary }]}>3</ThemedText>
              </View>
              <ThemedText style={[styles.stepText, { color: theme.textSecondary }]}>
                {posViewMode === 'beginner' ? 'Refund is processed automatically' : 'Authorization signature is broadcast'}
              </ThemedText>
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
              <ThemedText style={styles.buttonText}>
                {isProcessing ? 'Processing...' : 'Process Refund'}
              </ThemedText>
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
              <ThemedText style={styles.buttonText}>
                Simulate Manager Scan
              </ThemedText>
            </Pressable>
          )}
        </View>

        <Pressable
          onPress={handleCancel}
          style={({ pressed }) => [
            styles.cancelButton,
            { borderColor: theme.border },
            pressed && { opacity: 0.8 },
          ]}
        >
          <ThemedText style={[styles.cancelButtonText, { color: theme.text }]}>
            Cancel Request
          </ThemedText>
        </Pressable>
      </View>
    </ScreenScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: Spacing.lg,
    gap: Spacing.lg,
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
});
