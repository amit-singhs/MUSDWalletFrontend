import React, { useState, useEffect } from 'react';
import { View, StyleSheet, Pressable, Dimensions, Text } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import QRCode from 'react-native-qrcode-svg';
import { ThemedText } from '@/components/ThemedText';
import { Card } from '@/components/Card';
import { Button } from '@/components/Button';
import { Spacing, BorderRadius, BlueprintColors } from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';
import { useApp } from '@/contexts/AppContext';
import { Feather } from '@expo/vector-icons';
import { ScreenScrollView } from '@/components/ScreenScrollView';
import { useConfirmationDialog } from '@/components/ConfirmationDialog';

const { width } = Dimensions.get('window');

interface CustomerRefundQRScreenProps {
  route: {
    params: {
      receiptId: string;
    };
  };
}

export default function CustomerRefundQRScreen({ route }: CustomerRefundQRScreenProps) {
  const { theme, isDark } = useTheme();
  const navigation = useNavigation<any>();
  const { 
    refundSession, 
    beginCustomerRefund,
    resetRefundSession,
    receipts,
    viewMode 
  } = useApp();
  const { DialogComponent, showSuccess, showInfo, showConfirm } = useConfirmationDialog();
  
  const [isSimulating, setIsSimulating] = useState(false);
  
  const receipt = receipts.find(r => r.id === route.params.receiptId);

  const cardBackground = isDark ? 'rgba(26, 92, 149, 0.4)' : 'rgba(248, 251, 253, 0.85)';
  const cardBorder = isDark ? 'rgba(126, 200, 227, 0.25)' : 'rgba(74, 144, 217, 0.2)';
  const primaryTextColor = isDark ? BlueprintColors.paper : BlueprintColors.ink;
  const secondaryTextColor = isDark ? BlueprintColors.frost : BlueprintColors.graphite;

  useEffect(() => {
    if (route.params.receiptId) {
      beginCustomerRefund(route.params.receiptId);
    }
    
    return () => {
      if (refundSession.status !== 'completed') {
        resetRefundSession();
      }
    };
  }, [route.params.receiptId]);

  const handleSimulateMerchantScan = () => {
    setIsSimulating(true);
    
    setTimeout(() => {
      showInfo(
        'Merchant Scanned QR',
        'The merchant has scanned your refund request. They are now configuring the refund amount.'
      );
      
      setIsSimulating(false);
    }, 2000);
  };

  const handleScanMerchantQR = () => {
    navigation.getParent()?.navigate('HomeTab', {
      screen: 'RefundScan',
      params: {
        mode: 'merchant_confirmation',
        receiptId: refundSession.receiptId,
      },
    });
  };

  const handleCancel = () => {
    showConfirm(
      'Cancel Refund Request',
      'Are you sure you want to cancel this refund request?',
      () => {
        resetRefundSession();
        navigation.goBack();
      },
      undefined,
      'Yes, Cancel',
      'No',
      true
    );
  };

  if (!receipt) {
    return (
      <ScreenScrollView>
        <View style={styles.container}>
          <Text style={[styles.errorText, { color: primaryTextColor }]}>Receipt not found</Text>
        </View>
      </ScreenScrollView>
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
        <View style={styles.header}>
          <Feather name="refresh-cw" size={32} color={BlueprintColors.azure} />
          <Text style={[styles.title, { color: primaryTextColor }]}>Refund Request</Text>
          <Text style={[styles.subtitle, { color: secondaryTextColor }]}>
            {viewMode === 'beginner' 
              ? 'Show this QR code to the merchant'
              : 'Customer-initiated refund'}
          </Text>
        </View>

        <View style={[styles.receiptCard, { backgroundColor: cardBackground, borderWidth: 1, borderColor: cardBorder }]}>
          <View style={styles.receiptHeader}>
            <View style={[styles.merchantIcon, { backgroundColor: receipt.merchantColor }]}>
              <Text style={styles.merchantInitial}>
                {receipt.merchantName.charAt(0)}
              </Text>
            </View>
            <View style={styles.receiptInfo}>
              <Text style={[styles.merchantName, { color: primaryTextColor }]}>{receipt.merchantName}</Text>
              <Text style={[styles.receiptDate, { color: secondaryTextColor }]}>
                {receipt.date.toLocaleDateString()}
              </Text>
            </View>
            <View style={styles.amountContainer}>
              <Text style={[styles.amountLabel, { color: secondaryTextColor }]}>
                Amount
              </Text>
              <Text style={[styles.amountValue, { color: BlueprintColors.azure }]}>
                ${receipt.amount.toFixed(2)}
              </Text>
            </View>
          </View>
        </View>

        <View style={[styles.qrCard, { backgroundColor: cardBackground, borderWidth: 1, borderColor: cardBorder }]}>
          <View style={styles.qrContent}>
            <Text style={[styles.qrTitle, { color: primaryTextColor }]}>Your Refund QR</Text>
            <Text style={[styles.qrInstruction, { color: secondaryTextColor }]}>
              Show to merchant
            </Text>
            
            <View style={styles.qrContainer}>
              <QRCode
                value={JSON.stringify(qrData)}
                size={width * 0.6}
                color={BlueprintColors.ink}
                backgroundColor="white"
              />
            </View>

            {viewMode === 'advanced' && (
              <View style={[styles.tokenInfo, { backgroundColor: isDark ? 'rgba(10, 74, 125, 0.3)' : 'rgba(237, 244, 248, 0.9)' }]}>
                <Text style={[styles.tokenLabel, { color: secondaryTextColor }]}>
                  Token
                </Text>
                <Text style={[styles.tokenValue, { color: primaryTextColor }]}>
                  {refundSession.customerToken?.slice(0, 20)}...
                </Text>
              </View>
            )}
          </View>
        </View>

        <View style={styles.actionButtons}>
          <Pressable
            onPress={handleScanMerchantQR}
            style={({ pressed }) => [
              styles.primaryButton,
              { backgroundColor: BlueprintColors.azure, opacity: pressed ? 0.8 : 1 }
            ]}
          >
            <Feather name="camera" size={20} color="white" />
            <Text style={styles.scanButtonText}>
              Scan Merchant QR
            </Text>
          </Pressable>

          <Pressable
            onPress={handleSimulateMerchantScan}
            disabled={isSimulating}
            style={({ pressed }) => [
              styles.secondaryButton,
              { 
                borderColor: BlueprintColors.azure,
                opacity: pressed || isSimulating ? 0.7 : 1
              }
            ]}
          >
            {isSimulating ? (
              <>
                <Feather name="loader" size={16} color={BlueprintColors.azure} />
                <Text style={[styles.secondaryButtonText, { color: BlueprintColors.azure }]}>
                  Simulating...
                </Text>
              </>
            ) : (
              <>
                <Feather name="zap" size={16} color={BlueprintColors.azure} />
                <Text style={[styles.secondaryButtonText, { color: BlueprintColors.azure }]}>
                  Simulate Scan
                </Text>
              </>
            )}
          </Pressable>

          <Pressable onPress={handleCancel} style={styles.cancelButton}>
            <Text style={[styles.cancelButtonText, { color: theme.error }]}>
              Cancel
            </Text>
          </Pressable>
        </View>

        {refundSession.status && refundSession.status !== 'customer_qr_generated' && (
          <View style={[styles.statusCard, { backgroundColor: cardBackground, borderWidth: 1, borderColor: cardBorder }]}>
            <View style={styles.statusContent}>
              <Feather name="check-circle" size={20} color={theme.success} />
              <Text style={[styles.statusText, { color: theme.success }]}>
                {refundSession.status === 'merchant_scanned' && 'Merchant scanned your QR'}
                {refundSession.status === 'merchant_qr_generated' && 'Ready to scan merchant QR'}
              </Text>
            </View>
          </View>
        )}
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
  header: {
    alignItems: 'center',
    marginBottom: Spacing.md,
  },
  title: {
    fontSize: 20,
    fontWeight: '600',
    marginTop: Spacing.sm,
  },
  subtitle: {
    fontSize: 14,
    marginTop: Spacing.xs,
    textAlign: 'center',
  },
  receiptCard: {
    borderRadius: BorderRadius.md,
    padding: Spacing.lg,
  },
  receiptHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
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
    fontSize: 16,
    fontWeight: '600',
  },
  receiptInfo: {
    flex: 1,
  },
  merchantName: {
    fontSize: 14,
    fontWeight: '600',
  },
  receiptDate: {
    fontSize: 12,
    marginTop: 2,
  },
  amountContainer: {
    alignItems: 'flex-end',
  },
  amountLabel: {
    fontSize: 12,
  },
  amountValue: {
    fontSize: 16,
    fontWeight: '600',
    marginTop: 2,
  },
  qrCard: {
    borderRadius: BorderRadius.md,
    padding: Spacing.lg,
  },
  qrContent: {
    alignItems: 'center',
    gap: Spacing.md,
  },
  qrTitle: {
    fontSize: 16,
    fontWeight: '600',
  },
  qrInstruction: {
    fontSize: 13,
  },
  qrContainer: {
    padding: Spacing.lg,
    backgroundColor: 'white',
    borderRadius: BorderRadius.md,
  },
  tokenInfo: {
    padding: Spacing.md,
    borderRadius: BorderRadius.sm,
    width: '100%',
  },
  tokenLabel: {
    fontSize: 12,
    marginBottom: Spacing.xs,
  },
  tokenValue: {
    fontSize: 12,
    fontFamily: 'monospace',
  },
  actionButtons: {
    gap: Spacing.md,
  },
  primaryButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: Spacing.md,
    borderRadius: BorderRadius.md,
    gap: Spacing.sm,
  },
  scanButtonText: {
    color: 'white',
    fontSize: 14,
    fontWeight: '600',
  },
  secondaryButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: Spacing.md,
    borderRadius: BorderRadius.md,
    borderWidth: 2,
    gap: Spacing.sm,
  },
  secondaryButtonText: {
    fontSize: 14,
    fontWeight: '600',
  },
  cancelButton: {
    alignItems: 'center',
    padding: Spacing.md,
  },
  cancelButtonText: {
    fontSize: 14,
  },
  statusCard: {
    borderRadius: BorderRadius.md,
    padding: Spacing.lg,
  },
  statusContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  statusText: {
    flex: 1,
    fontSize: 13,
  },
  errorText: {
    textAlign: 'center',
    marginTop: Spacing.xl,
  },
});
