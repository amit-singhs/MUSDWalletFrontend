import React, { useState, useEffect } from 'react';
import { View, StyleSheet, Alert, Pressable, Dimensions } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import QRCode from 'react-native-qrcode-svg';
import { ThemedText } from '@/components/ThemedText';
import { ThemedView } from '@/components/ThemedView';
import { Card } from '@/components/Card';
import { Button } from '@/components/Button';
import { Spacing, BorderRadius, Typography } from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';
import { useApp } from '@/contexts/AppContext';
import { Feather } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ScreenScrollView } from '@/components/ScreenScrollView';

const { width } = Dimensions.get('window');

interface CustomerRefundQRScreenProps {
  route: {
    params: {
      receiptId: string;
    };
  };
}

export default function CustomerRefundQRScreen({ route }: CustomerRefundQRScreenProps) {
  const { theme } = useTheme();
  const navigation = useNavigation<any>();
  const insets = useSafeAreaInsets();
  const { 
    refundSession, 
    beginCustomerRefund,
    setMerchantScanned, 
    resetRefundSession,
    receipts,
    viewMode 
  } = useApp();
  
  const [isSimulating, setIsSimulating] = useState(false);
  
  const receipt = receipts.find(r => r.id === route.params.receiptId);

  useEffect(() => {
    // Initialize refund session when screen mounts
    if (route.params.receiptId) {
      beginCustomerRefund(route.params.receiptId);
    }
    
    // Clean up on unmount
    return () => {
      if (refundSession.status !== 'completed') {
        resetRefundSession();
      }
    };
  }, [route.params.receiptId]);

  // Simulate merchant scanning the QR code
  const handleSimulateMerchantScan = () => {
    setIsSimulating(true);
    
    setTimeout(() => {
      // Properly advance the refund session status to merchant_scanned
      setMerchantScanned();
      
      Alert.alert(
        'Merchant Scanned QR',
        'The merchant has scanned your refund request. They are now configuring the refund amount.',
        [
          {
            text: 'OK',
            onPress: () => {
              // Navigate to merchant refund configuration
              navigation.navigate('MerchantRefunds', {
                customerToken: refundSession.customerToken,
                receiptId: refundSession.receiptId,
              });
            }
          }
        ]
      );
      
      setIsSimulating(false);
    }, 2000);
  };

  // Navigate to scan merchant's QR
  const handleScanMerchantQR = () => {
    navigation.navigate('RefundScan', {
      mode: 'merchant_confirmation',
      receiptId: refundSession.receiptId,
    });
  };

  const handleCancel = () => {
    Alert.alert(
      'Cancel Refund Request',
      'Are you sure you want to cancel this refund request?',
      [
        { text: 'No', style: 'cancel' },
        {
          text: 'Yes, Cancel',
          style: 'destructive',
          onPress: () => {
            resetRefundSession();
            navigation.goBack();
          }
        }
      ]
    );
  };

  if (!receipt) {
    return (
      <View style={[styles.container, { backgroundColor: theme.background }]}>
        <ThemedText style={styles.errorText}>Receipt not found</ThemedText>
      </View>
    );
  }

  const qrData = {
    type: 'CUSTOMER_REFUND_REQUEST',
    customerToken: refundSession.customerToken,
    receiptId: receipt.id,
    merchantName: receipt.merchantName,
    originalAmount: receipt.amount,
    timestamp: refundSession.timestamp,
  };

  return (
    <ScreenScrollView>
      <View style={styles.container}>
        {/* Header */}
        <View style={styles.header}>
          <Feather name="refresh-cw" size={32} color={theme.primary} />
          <ThemedText style={styles.title}>Refund Request</ThemedText>
          <ThemedText style={[styles.subtitle, { color: theme.textSecondary }]}>
            {viewMode === 'beginner' 
              ? 'Show this QR code to the merchant'
              : 'Customer-initiated NFT receipt refund'}
          </ThemedText>
        </View>

        {/* Receipt Summary Card */}
        <Card elevation="small" style={styles.receiptCard}>
          <View style={styles.receiptHeader}>
            <View style={[styles.merchantIcon, { backgroundColor: receipt.merchantColor }]}>
              <ThemedText style={styles.merchantInitial}>
                {receipt.merchantName.charAt(0)}
              </ThemedText>
            </View>
            <View style={styles.receiptInfo}>
              <ThemedText style={styles.merchantName}>{receipt.merchantName}</ThemedText>
              <ThemedText style={[styles.receiptDate, { color: theme.textSecondary }]}>
                {receipt.date.toLocaleDateString()}
              </ThemedText>
            </View>
            <View style={styles.amountContainer}>
              <ThemedText style={[styles.amountLabel, { color: theme.textSecondary }]}>
                Original Amount
              </ThemedText>
              <ThemedText style={styles.amountValue}>
                ${receipt.amount.toFixed(2)}
              </ThemedText>
            </View>
          </View>
        </Card>

        {/* QR Code Card */}
        <Card elevation="medium" style={styles.qrCard}>
          <ThemedText style={styles.qrTitle}>Customer Refund QR</ThemedText>
          <ThemedText style={[styles.qrInstruction, { color: theme.textSecondary }]}>
            Have the merchant scan this code
          </ThemedText>
          
          <View style={styles.qrContainer}>
            <QRCode
              value={JSON.stringify(qrData)}
              size={width * 0.6}
              color={theme.text}
              backgroundColor="white"
            />
          </View>

          {viewMode === 'advanced' && (
            <View style={[styles.tokenInfo, { backgroundColor: theme.surface }]}>
              <ThemedText style={[styles.tokenLabel, { color: theme.textSecondary }]}>
                Session Token
              </ThemedText>
              <ThemedText style={styles.tokenValue}>
                {refundSession.customerToken?.slice(0, 20)}...
              </ThemedText>
            </View>
          )}
        </Card>

        {/* Action Buttons */}
        <View style={styles.actionButtons}>
          {/* Scan Merchant QR Button */}
          <Button
            onPress={handleScanMerchantQR}
            style={[styles.scanButton, { backgroundColor: theme.primary }]}
          >
            <Feather name="camera" size={20} color="white" />
            <ThemedText style={styles.scanButtonText}>
              Scan Merchant QR
            </ThemedText>
          </Button>

          {/* Mock Simulation Button (for testing) */}
          <Button
            onPress={handleSimulateMerchantScan}
            disabled={isSimulating}
            style={[styles.simulateButton, { borderColor: theme.primary }]}
          >
            {isSimulating ? (
              <>
                <Feather name="loader" size={16} color={theme.primary} />
                <ThemedText style={[styles.simulateButtonText, { color: theme.primary }]}>
                  Simulating...
                </ThemedText>
              </>
            ) : (
              <>
                <Feather name="zap" size={16} color={theme.primary} />
                <ThemedText style={[styles.simulateButtonText, { color: theme.primary }]}>
                  Simulate Merchant Scan
                </ThemedText>
              </>
            )}
          </Button>

          {/* Cancel Button */}
          <Pressable onPress={handleCancel} style={styles.cancelButton}>
            <ThemedText style={[styles.cancelButtonText, { color: theme.error }]}>
              Cancel Request
            </ThemedText>
          </Pressable>
        </View>

        {/* Status Indicator */}
        {refundSession.status !== 'idle' && refundSession.status !== 'customer_qr_generated' && (
          <Card elevation="small" style={[styles.statusCard, { borderColor: theme.success }]}>
            <Feather name="check-circle" size={20} color={theme.success} />
            <ThemedText style={[styles.statusText, { color: theme.success }]}>
              {refundSession.status === 'merchant_scanned' && 'Merchant has scanned your QR'}
              {refundSession.status === 'merchant_configuring' && 'Merchant is configuring refund'}
              {refundSession.status === 'merchant_qr_generated' && 'Merchant QR ready - Please scan'}
            </ThemedText>
          </Card>
        )}
      </View>
    </ScreenScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: Spacing.lg,
  },
  header: {
    alignItems: 'center',
    marginBottom: Spacing.xl,
  },
  title: {
    fontSize: Typography.sizeLarge,
    fontWeight: '600',
    marginTop: Spacing.sm,
  },
  subtitle: {
    fontSize: Typography.sizeSmall,
    marginTop: Spacing.xs,
    textAlign: 'center',
  },
  receiptCard: {
    marginBottom: Spacing.lg,
    padding: Spacing.lg,
  },
  receiptHeader: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  merchantIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
  merchantInitial: {
    color: 'white',
    fontSize: Typography.sizeMedium,
    fontWeight: '600',
  },
  receiptInfo: {
    flex: 1,
    marginLeft: Spacing.md,
  },
  merchantName: {
    fontSize: Typography.sizeMedium,
    fontWeight: '600',
  },
  receiptDate: {
    fontSize: Typography.sizeSmall,
    marginTop: 2,
  },
  amountContainer: {
    alignItems: 'flex-end',
  },
  amountLabel: {
    fontSize: Typography.sizeSmall,
  },
  amountValue: {
    fontSize: Typography.sizeLarge,
    fontWeight: '600',
    marginTop: 2,
  },
  qrCard: {
    padding: Spacing.xl,
    alignItems: 'center',
    marginBottom: Spacing.xl,
  },
  qrTitle: {
    fontSize: Typography.sizeMedium,
    fontWeight: '600',
    marginBottom: Spacing.xs,
  },
  qrInstruction: {
    fontSize: Typography.sizeSmall,
    marginBottom: Spacing.lg,
  },
  qrContainer: {
    padding: Spacing.lg,
    backgroundColor: 'white',
    borderRadius: BorderRadius.medium,
  },
  tokenInfo: {
    marginTop: Spacing.lg,
    padding: Spacing.md,
    borderRadius: BorderRadius.small,
    width: '100%',
  },
  tokenLabel: {
    fontSize: Typography.sizeSmall,
    marginBottom: Spacing.xs,
  },
  tokenValue: {
    fontSize: Typography.sizeSmall,
    fontFamily: 'monospace',
  },
  actionButtons: {
    gap: Spacing.md,
  },
  scanButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: Spacing.lg,
    borderRadius: BorderRadius.medium,
    gap: Spacing.sm,
  },
  scanButtonText: {
    color: 'white',
    fontSize: Typography.sizeMedium,
    fontWeight: '600',
  },
  simulateButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: Spacing.md,
    borderRadius: BorderRadius.medium,
    borderWidth: 2,
    backgroundColor: 'transparent',
    gap: Spacing.sm,
  },
  simulateButtonText: {
    fontSize: Typography.sizeSmall,
    fontWeight: '500',
  },
  cancelButton: {
    alignItems: 'center',
    padding: Spacing.md,
  },
  cancelButtonText: {
    fontSize: Typography.sizeMedium,
  },
  statusCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: Spacing.md,
    marginTop: Spacing.lg,
    borderWidth: 1,
    gap: Spacing.sm,
  },
  statusText: {
    flex: 1,
    fontSize: Typography.sizeSmall,
  },
  errorText: {
    textAlign: 'center',
    marginTop: Spacing.xl,
  },
});