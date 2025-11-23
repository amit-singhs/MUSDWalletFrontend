import React, { useState, useEffect } from 'react';
import { View, StyleSheet, Alert, Dimensions } from 'react-native';
import { BarCodeScanner } from 'expo-barcode-scanner';
import { useNavigation } from '@react-navigation/native';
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

export const RefundScanScreen = () => {
  const [hasPermission, setHasPermission] = useState<boolean | null>(null);
  const [scanned, setScanned] = useState(false);
  const [refundData, setRefundData] = useState<RefundQRData | null>(null);
  const { theme } = useTheme();
  const navigation = useNavigation();
  const { processRefundTransaction, receipts } = useApp();
  const insets = useSafeAreaInsets();

  useEffect(() => {
    (async () => {
      const { status } = await BarCodeScanner.requestPermissionsAsync();
      setHasPermission(status === 'granted');
    })();
  }, []);

  const handleBarCodeScanned = ({ type, data }: { type: string; data: string }) => {
    setScanned(true);
    
    try {
      const parsedData = JSON.parse(data) as RefundQRData;
      
      if (parsedData.type !== 'REFUND_TRANSACTION') {
        Alert.alert('Invalid QR Code', 'This is not a valid refund QR code.');
        setScanned(false);
        return;
      }

      // Find the matching receipt
      const receipt = receipts.find(r => r.id === parsedData.receiptId);
      
      if (!receipt) {
        Alert.alert('Receipt Not Found', 'You do not have this receipt in your wallet.');
        setScanned(false);
        return;
      }

      if (receipt.refundStatus === 'refunded') {
        Alert.alert('Already Refunded', 'This receipt has already been refunded.');
        setScanned(false);
        return;
      }

      setRefundData(parsedData);
    } catch (error) {
      Alert.alert('Invalid QR Code', 'Could not read the refund information.');
      setScanned(false);
    }
  };

  const handleConfirmRefund = () => {
    if (!refundData) return;

    Alert.alert(
      'Confirm NFT Transfer',
      `Transfer your receipt NFT back to ${refundData.merchantName} to complete the refund of $${refundData.refundAmount.toFixed(2)}?`,
      [
        {
          text: 'Cancel',
          style: 'cancel',
          onPress: () => {
            setScanned(false);
            setRefundData(null);
          }
        },
        {
          text: 'Transfer & Refund',
          style: 'default',
          onPress: () => {
            // Process the refund transaction
            processRefundTransaction(refundData.receiptId, refundData.refundAmount);
            
            Alert.alert(
              'Refund Complete',
              `Your receipt has been transferred and $${refundData.refundAmount.toFixed(2)} has been refunded to your wallet.`,
              [
                {
                  text: 'OK',
                  onPress: () => navigation.goBack()
                }
              ]
            );
          }
        }
      ]
    );
  };

  if (hasPermission === null) {
    return (
      <ThemedView style={styles.container}>
        <ThemedText>Requesting camera permission...</ThemedText>
      </ThemedView>
    );
  }

  if (hasPermission === false) {
    return (
      <ThemedView style={styles.container}>
        <Card elevation="small">
          <View style={styles.errorContainer}>
            <Feather name="camera-off" size={48} color={theme.error} />
            <ThemedText style={styles.errorTitle}>Camera Permission Required</ThemedText>
            <ThemedText style={styles.errorText}>
              Please enable camera access in your device settings to scan refund QR codes.
            </ThemedText>
          </View>
        </Card>
      </ThemedView>
    );
  }

  return (
    <View style={[styles.container, { backgroundColor: theme.background }]}>
      {!refundData ? (
        <>
          <BarCodeScanner
            onBarCodeScanned={scanned ? undefined : handleBarCodeScanned}
            style={StyleSheet.absoluteFillObject}
          />
          
          <View style={[styles.overlay, { paddingTop: insets.top + Spacing.xl }]}>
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
            </View>

            {scanned && (
              <View style={styles.rescanContainer}>
                <Button onPress={() => setScanned(false)}>
                  <ThemedText style={styles.rescanText}>Tap to Scan Again</ThemedText>
                </Button>
              </View>
            )}
          </View>
        </>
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
                setScanned(false);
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