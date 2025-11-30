import React, { useState } from 'react';
import { View, StyleSheet, Alert, Dimensions, Pressable, Text } from 'react-native';
import { useNavigation, useRoute } from '@react-navigation/native';
import { ThemedText } from '@/components/ThemedText';
import { Button } from '@/components/Button';
import { Spacing, BorderRadius, BlueprintColors } from '@/constants/theme';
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
  const { theme, isDark } = useTheme();
  const navigation = useNavigation();
  const route = useRoute<any>();
  const { processRefundTransaction, completeRefund, receipts, refundSession } = useApp();
  const insets = useSafeAreaInsets();
  
  const cardBackground = isDark ? 'rgba(26, 92, 149, 0.4)' : 'rgba(248, 251, 253, 0.85)';
  const cardBorder = isDark ? 'rgba(126, 200, 227, 0.25)' : 'rgba(74, 144, 217, 0.2)';
  const primaryTextColor = isDark ? BlueprintColors.paper : BlueprintColors.ink;
  const secondaryTextColor = isDark ? BlueprintColors.frost : BlueprintColors.graphite;
  const dividerColor = isDark ? 'rgba(126, 200, 227, 0.2)' : 'rgba(74, 144, 217, 0.15)';
  const screenBackground = isDark ? BlueprintColors.navy : BlueprintColors.vellum;
  
  const isMerchantConfirmationMode = (route.params as RefundScanParams)?.mode === 'merchant_confirmation';

  const simulateScan = () => {
    setIsScanning(true);
    
    setTimeout(() => {
      let mockData: RefundQRData;
      
      if (isMerchantConfirmationMode) {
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
              completeRefund();
              
              Alert.alert(
                'Refund Complete',
                `Your receipt has been transferred and $${refundData.refundAmount.toFixed(2)} has been refunded to your wallet.\n\nIf you need a receipt for this refund, please ask the merchant.`,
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
            } else {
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
    <View style={[styles.container, { backgroundColor: screenBackground }]}>
      {!refundData ? (
        <View style={[styles.overlay, { paddingTop: insets.top + Spacing.xl }]}>
          <View style={styles.mockCameraView}>
            <View style={styles.cameraBackground}>
              <Feather name="camera" size={64} color="rgba(255, 255, 255, 0.3)" />
            </View>
          </View>
          
          <View style={styles.scannerContent}>
            <View style={styles.header}>
              <Text style={styles.title}>Scan Refund QR Code</Text>
              <Text style={styles.instructions}>
                Ask the merchant to generate a refund QR code at the point of sale
              </Text>
            </View>

            <View style={styles.scanArea}>
              <View style={[styles.corner, styles.topLeft, { borderColor: BlueprintColors.azure }]} />
              <View style={[styles.corner, styles.topRight, { borderColor: BlueprintColors.azure }]} />
              <View style={[styles.corner, styles.bottomLeft, { borderColor: BlueprintColors.azure }]} />
              <View style={[styles.corner, styles.bottomRight, { borderColor: BlueprintColors.azure }]} />
              
              {isScanning && (
                <View style={[styles.scanningIndicator, { backgroundColor: `${BlueprintColors.azure}E6` }]}>
                  <Text style={styles.scanningText}>Scanning...</Text>
                </View>
              )}
            </View>

            <View style={styles.actionContainer}>
              {!isScanning ? (
                <Pressable
                  style={({ pressed }) => [
                    styles.scanButton,
                    { 
                      backgroundColor: BlueprintColors.azure,
                      opacity: pressed ? 0.8 : 1 
                    }
                  ]}
                  onPress={simulateScan}
                >
                  <Feather name="camera" size={20} color="#FFFFFF" />
                  <Text style={styles.scanButtonText}>Tap to Simulate Scan</Text>
                </Pressable>
              ) : (
                <Text style={styles.waitText}>Point at QR code...</Text>
              )}
            </View>
          </View>
        </View>
      ) : (
        <View style={[styles.confirmContainer, { paddingTop: insets.top + Spacing.xl }]}>
          <View style={[styles.refundCard, { backgroundColor: cardBackground, borderWidth: 1, borderColor: cardBorder }]}>
            <View style={styles.refundDetails}>
              <View style={styles.merchantInfo}>
                <Feather name="shopping-bag" size={32} color={BlueprintColors.azure} />
                <Text style={[styles.merchantName, { color: primaryTextColor }]}>{refundData.merchantName}</Text>
              </View>

              <View style={[styles.divider, { backgroundColor: dividerColor }]} />

              <View style={styles.detailRow}>
                <Text style={[styles.detailLabel, { color: secondaryTextColor }]}>Receipt ID</Text>
                <Text style={[styles.detailValue, { color: primaryTextColor }]}>#{refundData.receiptId.slice(0, 8)}</Text>
              </View>

              <View style={styles.detailRow}>
                <Text style={[styles.detailLabel, { color: secondaryTextColor }]}>Refund Amount</Text>
                <Text style={[styles.refundAmount, { color: theme.success }]}>
                  ${refundData.refundAmount.toFixed(2)}
                </Text>
              </View>

              <View style={styles.detailRow}>
                <Text style={[styles.detailLabel, { color: secondaryTextColor }]}>Transaction ID</Text>
                <Text style={[styles.detailValue, { color: primaryTextColor }]}>
                  {refundData.transactionId.slice(0, 12)}...
                </Text>
              </View>
            </View>
          </View>

          <View style={styles.actionButtons}>
            <Pressable
              onPress={handleConfirmRefund}
              style={({ pressed }) => [
                styles.confirmButton,
                { backgroundColor: theme.success, opacity: pressed ? 0.8 : 1 }
              ]}
            >
              <Feather name="check-circle" size={20} color="#FFFFFF" />
              <Text style={styles.confirmButtonText}>Transfer NFT & Complete Refund</Text>
            </Pressable>

            <Pressable
              onPress={() => {
                setIsScanning(false);
                setRefundData(null);
              }}
              style={({ pressed }) => [
                styles.cancelButton,
                { borderColor: cardBorder, opacity: pressed ? 0.7 : 1 }
              ]}
            >
              <Text style={[styles.cancelButtonText, { color: primaryTextColor }]}>Cancel</Text>
            </Pressable>
          </View>
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: 'transparent',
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
  confirmContainer: {
    flex: 1,
    paddingHorizontal: Spacing.xl,
    justifyContent: 'center',
  },
  refundCard: {
    borderRadius: BorderRadius.lg,
    overflow: 'hidden',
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
  },
  detailValue: {
    fontSize: 14,
    fontWeight: '600',
  },
  refundAmount: {
    fontSize: 18,
    fontWeight: '700',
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
