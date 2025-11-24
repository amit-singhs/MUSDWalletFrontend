import React, { useState, useEffect } from 'react';
import { View, StyleSheet, Alert, Pressable, Dimensions } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import QRCode from 'react-native-qrcode-svg';
import { ThemedText } from '@/components/ThemedText';
import { Card } from '@/components/Card';
import { Button } from '@/components/Button';
import { Spacing, BorderRadius } from '@/constants/theme';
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
  const { 
    refundSession, 
    beginCustomerRefund,
    resetRefundSession,
    receipts,
    viewMode 
  } = useApp();
  
  const [isSimulating, setIsSimulating] = useState(false);
  
  const receipt = receipts.find(r => r.id === route.params.receiptId);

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
      Alert.alert(
        'Merchant Scanned QR',
        'The merchant has scanned your refund request. They are now configuring the refund amount.',
        [
          {
            text: 'OK',
            onPress: () => {
              navigation.getParent()?.navigate('SettingsTab', {
                screen: 'MerchantRefunds',
                params: {
                  customerToken: refundSession.customerToken,
                  receiptId: refundSession.receiptId,
                },
              });
            }
          }
        ]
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
      <ScreenScrollView>
        <View style={[styles.container, { backgroundColor: theme.background }]}>
          <ThemedText style={styles.errorText}>Receipt not found</ThemedText>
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
          <Feather name="refresh-cw" size={32} color={theme.primary} />
          <ThemedText style={styles.title}>Refund Request</ThemedText>
          <ThemedText style={[styles.subtitle, { color: theme.textSecondary }]}>
            {viewMode === 'beginner' 
              ? 'Show this QR code to the merchant'
              : 'Customer-initiated refund'}
          </ThemedText>
        </View>

        <Card elevation="small">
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
                Amount
              </ThemedText>
              <ThemedText style={styles.amountValue}>
                ${receipt.amount.toFixed(2)}
              </ThemedText>
            </View>
          </View>
        </Card>

        <Card elevation="medium">
          <View style={styles.qrContent}>
            <ThemedText style={styles.qrTitle}>Your Refund QR</ThemedText>
            <ThemedText style={[styles.qrInstruction, { color: theme.textSecondary }]}>
              Show to merchant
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
                  Token
                </ThemedText>
                <ThemedText style={styles.tokenValue}>
                  {refundSession.customerToken?.slice(0, 20)}...
                </ThemedText>
              </View>
            )}
          </View>
        </Card>

        <View style={styles.actionButtons}>
          <Button
            onPress={handleScanMerchantQR}
            style={{ backgroundColor: theme.primary }}
          >
            <Feather name="camera" size={20} color="white" />
            <ThemedText style={styles.scanButtonText}>
              Scan Merchant QR
            </ThemedText>
          </Button>

          <Button
            onPress={handleSimulateMerchantScan}
            disabled={isSimulating}
            style={{ 
              backgroundColor: 'transparent',
              borderWidth: 2,
              borderColor: theme.primary 
            }}
          >
            {isSimulating ? (
              <>
                <Feather name="loader" size={16} color={theme.primary} />
                <ThemedText style={{ color: theme.primary }}>
                  Simulating...
                </ThemedText>
              </>
            ) : (
              <>
                <Feather name="zap" size={16} color={theme.primary} />
                <ThemedText style={{ color: theme.primary }}>
                  Simulate Scan
                </ThemedText>
              </>
            )}
          </Button>

          <Pressable onPress={handleCancel} style={styles.cancelButton}>
            <ThemedText style={[styles.cancelButtonText, { color: theme.error }]}>
              Cancel
            </ThemedText>
          </Pressable>
        </View>

        {refundSession.status && refundSession.status !== 'customer_qr_generated' && (
          <Card elevation="small">
            <View style={styles.statusContent}>
              <Feather name="check-circle" size={20} color={theme.success} />
              <ThemedText style={[styles.statusText, { color: theme.success }]}>
                {refundSession.status === 'merchant_scanned' && 'Merchant scanned your QR'}
                {refundSession.status === 'merchant_qr_generated' && 'Ready to scan merchant QR'}
              </ThemedText>
            </View>
          </Card>
        )}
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
  scanButtonText: {
    color: 'white',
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
