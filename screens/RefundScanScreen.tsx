import React, { useState, useEffect } from 'react';
import { View, StyleSheet, Alert, Dimensions, Pressable } from 'react-native';
import { useNavigation, useRoute } from '@react-navigation/native';
import { ThemedText } from '@/components/ThemedText';
import { ThemedView } from '@/components/ThemedView';
import { Button } from '@/components/Button';
import { Card } from '@/components/Card';
import { Spacing, BorderRadius } from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';
import { useApp } from '@/contexts/AppContext';
import { Feather } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

const { width } = Dimensions.get('window');

interface RefundQRData {
  type: 'REFUND_TRANSACTION';
  merchantId: string;
  merchantName: string;
  receiptId: string;
  refundAmount: number;
  timestamp: number;
  transactionId: string;
}

interface RefundScanParams {
  mode?: 'merchant_confirmation';
  receiptId?: string;
}

export const RefundScanScreen = () => {
  const [isScanning, setIsScanning] = useState(false);
  const [refundData, setRefundData] = useState<RefundQRData | null>(null);
  const { theme } = useTheme();
  const navigation = useNavigation();
  const route = useRoute<any>();
  const { processRefundTransaction, completeRefund, receipts, refundSession } = useApp();
  const insets = useSafeAreaInsets();
  
  // Check if we're in merchant confirmation mode
  const isMerchantConfirmationMode = (route.params as RefundScanParams)?.mode === 'merchant_confirmation';

  // Simulate scanning after a delay
  const simulateScan = () => {
    setIsScanning(true);
    
    // Simulate scanning delay
    setTimeout(() => {
      let mockData: RefundQRData;
      
      if (isMerchantConfirmationMode) {
        // Scanning merchant's confirmation QR in customer-initiated flow
        const params = route.params as RefundScanParams;
        mockData = {
          type: 'REFUND_TRANSACTION',
          merchantId: 'merchant_001',
          merchantName: refundSession.merchantName || 'Coffee House',
          receiptId: refundSession.receiptId || params?.receiptId || 'receipt_001',
          refundAmount: refundSession.refundAmount || 10.00,
          timestamp: Date.now(),
          transactionId: `TXN${Date.now()}`
        };
      } else {
        // Regular merchant-initiated refund flow
        mockData = {
          type: 'REFUND_TRANSACTION',
          merchantId: 'merchant_001',
          merchantName: receipts[0]?.merchantName || 'Coffee House',
          receiptId: receipts[0]?.id || 'receipt_001',
          refundAmount: receipts[0]?.amount || 12.50,
          timestamp: Date.now(),
          transactionId: `TXN${Date.now()}`
        };
      }
      
      // Check if we have a valid receipt to refund
      const receipt = receipts.find(r => r.id === mockData.receiptId);
      
      if (!receipt) {
        Alert.alert('No Receipts', 'You need at least one receipt to test the refund flow.');
        setIsScanning(false);
        return;
      }

      if (receipt.refundStatus === 'refunded') {
        Alert.alert('Already Refunded', 'This receipt has already been refunded. Try another one.');
        setIsScanning(false);
        return;
      }

      setRefundData(mockData);
      setIsScanning(false);
    }, 2000);
  };

  const handleConfirmRefund = () => {
    if (!refundData) return;

    Alert.alert(
      'Transfer NFT & Complete Refund',
      `Transfer your receipt NFT back to ${refundData.merchantName} to complete the refund of $${refundData.refundAmount.toFixed(2)}?\n\nNote: If you need a receipt for this refund, please request one from the merchant.`,
      [
        {
          text: 'Cancel',
          style: 'cancel',
          onPress: () => {
            setIsScanning(false);
            setRefundData(null);
          }
        },
        {
          text: 'Transfer & Refund',
          style: 'default',
          onPress: () => {
            if (isMerchantConfirmationMode) {
              // Customer-initiated flow - use completeRefund
              completeRefund();
              
              Alert.alert(
                'Refund Complete',
                `Your receipt has been transferred and $${refundData.refundAmount.toFixed(2)} has been refunded to your wallet.\n\nIf you need a receipt for this refund, please ask the merchant.`,
                [
                  {
                    text: 'OK',
                    onPress: () => {
                      // Close the RefundScanScreen and return to home
                      setRefundData(null);
                      setIsScanning(false);
                      navigation.goBack();
                    }
                  }
                ]
              );
            } else {
              // Regular merchant-initiated flow
              processRefundTransaction(refundData.receiptId, refundData.refundAmount);
              
              Alert.alert(
                'Refund Complete',
                `Your receipt has been transferred and $${refundData.refundAmount.toFixed(2)} has been refunded to your wallet.`,
                [
                  {
                    text: 'OK',
                    onPress: () => {
                      setRefundData(null);
                      setIsScanning(false);
                      navigation.goBack();
                    }
                  }
                ]
              );
            }
          }
        }
      ]
    );
  };

  return (
    <View style={[styles.container, { backgroundColor: theme.background }]}>
      {!refundData ? (
        <View style={[styles.overlay, { paddingTop: insets.top + Spacing.xl }]}>
          {/* Mock camera view */}
          <View style={styles.mockCameraView}>
            <View style={styles.cameraBackground}>
              <Feather name="camera" size={64} color="rgba(255, 255, 255, 0.3)" />
            </View>
          </View>
          
          <View style={styles.scannerContent}>
            <ThemedView style={styles.header}>
              <ThemedText style={styles.title}>Scan Refund QR Code</ThemedText>
              <ThemedText style={styles.instructions}>
                Ask the merchant to generate a refund QR code at the point of sale
              </ThemedText>
            </ThemedView>

            <View style={styles.scanArea}>
              <View style={[styles.corner, styles.topLeft]} />
              <View style={[styles.corner, styles.topRight]} />
              <View style={[styles.corner, styles.bottomLeft]} />
              <View style={[styles.corner, styles.bottomRight]} />
              
              {isScanning && (
                <View style={styles.scanningIndicator}>
                  <ThemedText style={styles.scanningText}>Scanning...</ThemedText>
                </View>
              )}
            </View>

            <View style={styles.actionContainer}>
              {!isScanning ? (
                <Pressable
                  style={({ pressed }) => [
                    styles.scanButton,
                    { 
                      backgroundColor: '#4F92FD',
                      opacity: pressed ? 0.8 : 1 
                    }
                  ]}
                  onPress={simulateScan}
                >
                  <Feather name="camera" size={20} color="#FFFFFF" />
                  <ThemedText style={styles.scanButtonText}>Tap to Simulate Scan</ThemedText>
                </Pressable>
              ) : (
                <ThemedText style={styles.waitText}>Point at QR code...</ThemedText>
              )}
            </View>
          </View>
        </View>
      ) : (
        <View style={[styles.confirmContainer, { paddingTop: insets.top + Spacing.xl }]}>
          <Card elevation="medium">
            <View style={styles.refundDetails}>
              <View style={styles.merchantInfo}>
                <Feather name="shopping-bag" size={32} color={theme.primary} />
                <ThemedText style={styles.merchantName}>{refundData.merchantName}</ThemedText>
              </View>

              <View style={styles.divider} />

              <View style={styles.detailRow}>
                <ThemedText style={styles.detailLabel}>Receipt ID</ThemedText>
                <ThemedText style={styles.detailValue}>#{refundData.receiptId.slice(0, 8)}</ThemedText>
              </View>

              <View style={styles.detailRow}>
                <ThemedText style={styles.detailLabel}>Refund Amount</ThemedText>
                <ThemedText style={[styles.detailValue, styles.refundAmount]}>
                  ${refundData.refundAmount.toFixed(2)}
                </ThemedText>
              </View>

              <View style={styles.detailRow}>
                <ThemedText style={styles.detailLabel}>Transaction ID</ThemedText>
                <ThemedText style={styles.detailValue}>
                  {refundData.transactionId.slice(0, 12)}...
                </ThemedText>
              </View>
            </View>
          </Card>

          <View style={styles.actionButtons}>
            <Button
              onPress={handleConfirmRefund}
              style={[styles.confirmButton, { backgroundColor: theme.success }]}
            >
              <Feather name="check-circle" size={20} color="#FFFFFF" />
              <ThemedText style={styles.confirmButtonText}>Transfer NFT & Complete Refund</ThemedText>
            </Button>

            <Button
              onPress={() => {
                setIsScanning(false);
                setRefundData(null);
              }}
              style={[styles.cancelButton, { borderColor: theme.border }]}
            >
              <ThemedText style={[styles.cancelButtonText, { color: theme.text }]}>Cancel</ThemedText>
            </Button>
          </View>
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  header: {
    alignItems: 'center',
    paddingHorizontal: Spacing.xl,
  },
  title: {
    fontSize: 24,
    fontWeight: '700',
    color: '#FFFFFF',
    marginBottom: Spacing.sm,
  },
  instructions: {
    fontSize: 16,
    color: 'rgba(255, 255, 255, 0.8)',
    textAlign: 'center',
  },
  scanArea: {
    width: width * 0.7,
    height: width * 0.7,
    position: 'relative',
  },
  corner: {
    position: 'absolute',
    width: 40,
    height: 40,
    borderColor: '#4F92FD',
    borderWidth: 3,
  },
  topLeft: {
    top: 0,
    left: 0,
    borderRightWidth: 0,
    borderBottomWidth: 0,
  },
  topRight: {
    top: 0,
    right: 0,
    borderLeftWidth: 0,
    borderBottomWidth: 0,
  },
  bottomLeft: {
    bottom: 0,
    left: 0,
    borderRightWidth: 0,
    borderTopWidth: 0,
  },
  bottomRight: {
    bottom: 0,
    right: 0,
    borderLeftWidth: 0,
    borderTopWidth: 0,
  },
  mockCameraView: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: '#000000',
  },
  cameraBackground: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.8)',
  },
  scannerContent: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  scanningIndicator: {
    position: 'absolute',
    top: '50%',
    left: '50%',
    transform: [{ translateX: -50 }, { translateY: -20 }],
    backgroundColor: 'rgba(79, 146, 253, 0.9)',
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.sm,
    borderRadius: BorderRadius.md,
  },
  scanningText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
  actionContainer: {
    paddingBottom: Spacing['3xl'],
    alignItems: 'center',
  },
  scanButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    paddingHorizontal: Spacing['2xl'],
    paddingVertical: Spacing.lg,
    borderRadius: BorderRadius.full,
  },
  scanButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
  waitText: {
    color: 'rgba(255, 255, 255, 0.8)',
    fontSize: 16,
  },
  rescanContainer: {
    paddingBottom: Spacing['3xl'],
  },
  rescanText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
  errorContainer: {
    padding: Spacing['2xl'],
    alignItems: 'center',
  },
  errorTitle: {
    fontSize: 18,
    fontWeight: '600',
    marginTop: Spacing.lg,
    marginBottom: Spacing.sm,
  },
  errorText: {
    fontSize: 14,
    textAlign: 'center',
    lineHeight: 20,
  },
  confirmContainer: {
    flex: 1,
    paddingHorizontal: Spacing.xl,
    justifyContent: 'center',
  },
  refundDetails: {
    padding: Spacing.xl,
  },
  merchantInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    marginBottom: Spacing.lg,
  },
  merchantName: {
    fontSize: 20,
    fontWeight: '700',
  },
  divider: {
    height: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.1)',
    marginVertical: Spacing.lg,
  },
  detailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.md,
  },
  detailLabel: {
    fontSize: 14,
    opacity: 0.7,
  },
  detailValue: {
    fontSize: 14,
    fontWeight: '600',
  },
  refundAmount: {
    fontSize: 18,
    color: '#22C55E',
  },
  actionButtons: {
    marginTop: Spacing['2xl'],
    gap: Spacing.md,
  },
  confirmButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: Spacing.lg,
    borderRadius: BorderRadius.lg,
    gap: Spacing.sm,
  },
  confirmButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
  cancelButton: {
    paddingVertical: Spacing.lg,
    borderRadius: BorderRadius.lg,
    borderWidth: 1,
    alignItems: 'center',
  },
  cancelButtonText: {
    fontSize: 16,
    fontWeight: '500',
  },
});