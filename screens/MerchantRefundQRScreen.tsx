import React, { useState } from 'react';
import { View, StyleSheet, ScrollView, Dimensions } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import QRCode from 'react-native-qrcode-svg';
import { ThemedText } from '@/components/ThemedText';
import { ThemedView } from '@/components/ThemedView';
import { Card } from '@/components/Card';
import { Button } from '@/components/Button';
import { Spacing, BorderRadius } from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Feather } from '@expo/vector-icons';
import { useApp } from '@/contexts/AppContext';

const { width } = Dimensions.get('window');

interface RefundTransaction {
  type: 'REFUND_TRANSACTION';
  merchantId: string;
  merchantName: string;
  receiptId: string;
  refundAmount: number;
  timestamp: number;
  transactionId: string;
}

export const MerchantRefundQRScreen = () => {
  const { theme } = useTheme();
  const navigation = useNavigation();
  const insets = useSafeAreaInsets();
  const { receipts } = useApp();
  
  const [selectedReceipt, setSelectedReceipt] = useState<string | null>(null);
  const [refundAmount, setRefundAmount] = useState<number>(0);
  const [qrData, setQrData] = useState<RefundTransaction | null>(null);

  const generateRefundQR = () => {
    if (!selectedReceipt) return;
    
    const receipt = receipts.find(r => r.id === selectedReceipt);
    if (!receipt) return;
    
    const refundData: RefundTransaction = {
      type: 'REFUND_TRANSACTION',
      merchantId: 'merchant_001',
      merchantName: receipt.merchantName,
      receiptId: receipt.id,
      refundAmount: refundAmount || receipt.amount,
      timestamp: Date.now(),
      transactionId: `TXN${Date.now()}`
    };
    
    setQrData(refundData);
  };

  const eligibleReceipts = receipts.filter(r => {
    // Only show receipts that are eligible for refund (not already refunded)
    return r.refundStatus !== 'refunded';
  });

  return (
    <ScrollView 
      style={[styles.container, { backgroundColor: theme.background }]}
      contentContainerStyle={{ paddingTop: insets.top + Spacing.xl, paddingBottom: insets.bottom + Spacing.xl }}
    >
      <ThemedView style={styles.header}>
        <Feather name="shopping-bag" size={32} color={theme.primary} />
        <ThemedText style={styles.title}>Generate Refund QR Code</ThemedText>
        <ThemedText style={styles.subtitle}>
          Create a QR code for customer to scan and process their refund
        </ThemedText>
      </ThemedView>

      {!qrData ? (
        <>
          <Card elevation="small" style={styles.card}>
            <ThemedText style={styles.sectionTitle}>Select Receipt</ThemedText>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.receiptList}>
              {eligibleReceipts.map(receipt => (
                <Button
                  key={receipt.id}
                  onPress={() => {
                    setSelectedReceipt(receipt.id);
                    setRefundAmount(receipt.amount);
                  }}
                  style={[
                    styles.receiptItem,
                    { 
                      borderColor: selectedReceipt === receipt.id ? theme.primary : theme.border,
                      borderWidth: selectedReceipt === receipt.id ? 2 : 1,
                    }
                  ]}
                >
                  <ThemedText style={styles.receiptId}>#{receipt.id.slice(0, 8)}</ThemedText>
                  <ThemedText style={styles.receiptMerchant}>{receipt.merchantName}</ThemedText>
                  <ThemedText style={styles.receiptAmount}>${receipt.amount.toFixed(2)}</ThemedText>
                  <ThemedText style={[
                    styles.receiptDate,
                    { color: theme.textSecondary }
                  ]}>
                    {receipt.date.toLocaleDateString()}
                  </ThemedText>
                </Button>
              ))}
            </ScrollView>
          </Card>

          {selectedReceipt && (
            <Card elevation="small" style={styles.card}>
              <ThemedText style={styles.sectionTitle}>Refund Details</ThemedText>
              <View style={styles.refundDetails}>
                <View style={styles.detailRow}>
                  <ThemedText style={styles.detailLabel}>Receipt ID</ThemedText>
                  <ThemedText style={styles.detailValue}>
                    #{selectedReceipt.slice(0, 8)}
                  </ThemedText>
                </View>
                <View style={styles.detailRow}>
                  <ThemedText style={styles.detailLabel}>Refund Amount</ThemedText>
                  <ThemedText style={[styles.detailValue, styles.refundAmountText]}>
                    ${refundAmount.toFixed(2)}
                  </ThemedText>
                </View>
              </View>

              <Button
                onPress={generateRefundQR}
                style={[styles.generateButton, { backgroundColor: theme.primary }]}
              >
                <Feather name="zap" size={20} color="#FFFFFF" />
                <ThemedText style={styles.generateButtonText}>Generate Refund QR Code</ThemedText>
              </Button>
            </Card>
          )}
        </>
      ) : (
        <Card elevation="medium" style={styles.qrCard}>
          <ThemedText style={styles.qrTitle}>Refund QR Code</ThemedText>
          <ThemedText style={styles.qrInstruction}>
            Ask customer to scan this code with their MUSD Wallet app
          </ThemedText>
          
          <View style={[styles.qrCodeContainer, { backgroundColor: '#FFFFFF' }]}>
            <QRCode
              value={JSON.stringify(qrData)}
              size={width * 0.6}
              backgroundColor="#FFFFFF"
              color="#000000"
            />
          </View>

          <View style={styles.qrDetails}>
            <View style={styles.detailRow}>
              <ThemedText style={styles.detailLabel}>Transaction ID</ThemedText>
              <ThemedText style={styles.detailValue}>{qrData.transactionId}</ThemedText>
            </View>
            <View style={styles.detailRow}>
              <ThemedText style={styles.detailLabel}>Refund Amount</ThemedText>
              <ThemedText style={[styles.detailValue, styles.refundAmountText]}>
                ${qrData.refundAmount.toFixed(2)}
              </ThemedText>
            </View>
            <View style={styles.detailRow}>
              <ThemedText style={styles.detailLabel}>Status</ThemedText>
              <View style={[styles.statusBadge, { backgroundColor: theme.warning + '20' }]}>
                <ThemedText style={[styles.statusText, { color: theme.warning }]}>
                  Awaiting Scan
                </ThemedText>
              </View>
            </View>
          </View>

          <Button
            onPress={() => {
              setQrData(null);
              setSelectedReceipt(null);
              setRefundAmount(0);
            }}
            style={[styles.newQRButton, { borderColor: theme.border }]}
          >
            <ThemedText style={[styles.newQRButtonText, { color: theme.text }]}>
              Generate New QR Code
            </ThemedText>
          </Button>
        </Card>
      )}
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    alignItems: 'center',
    paddingHorizontal: Spacing.xl,
    marginBottom: Spacing['2xl'],
  },
  title: {
    fontSize: 24,
    fontWeight: '700',
    marginTop: Spacing.md,
    marginBottom: Spacing.sm,
  },
  subtitle: {
    fontSize: 14,
    textAlign: 'center',
    opacity: 0.7,
  },
  card: {
    marginHorizontal: Spacing.xl,
    marginBottom: Spacing.lg,
    padding: Spacing.xl,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: Spacing.md,
  },
  receiptList: {
    marginHorizontal: -Spacing.sm,
  },
  receiptItem: {
    padding: Spacing.md,
    marginHorizontal: Spacing.sm,
    borderRadius: BorderRadius.md,
    width: 140,
  },
  receiptId: {
    fontSize: 12,
    fontWeight: '600',
    marginBottom: Spacing.xs,
  },
  receiptMerchant: {
    fontSize: 14,
    marginBottom: Spacing.xs,
  },
  receiptAmount: {
    fontSize: 16,
    fontWeight: '700',
    marginBottom: Spacing.xs,
  },
  receiptDate: {
    fontSize: 11,
  },
  refundDetails: {
    marginBottom: Spacing.lg,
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
  refundAmountText: {
    fontSize: 18,
    color: '#22C55E',
  },
  generateButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: Spacing.lg,
    borderRadius: BorderRadius.lg,
    gap: Spacing.sm,
  },
  generateButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
  qrCard: {
    marginHorizontal: Spacing.xl,
    padding: Spacing['2xl'],
    alignItems: 'center',
  },
  qrTitle: {
    fontSize: 20,
    fontWeight: '700',
    marginBottom: Spacing.sm,
  },
  qrInstruction: {
    fontSize: 14,
    textAlign: 'center',
    opacity: 0.7,
    marginBottom: Spacing['2xl'],
  },
  qrCodeContainer: {
    padding: Spacing.xl,
    borderRadius: BorderRadius.lg,
    marginBottom: Spacing['2xl'],
  },
  qrDetails: {
    width: '100%',
    marginBottom: Spacing.xl,
  },
  statusBadge: {
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.xs,
    borderRadius: BorderRadius.full,
  },
  statusText: {
    fontSize: 12,
    fontWeight: '600',
  },
  newQRButton: {
    width: '100%',
    paddingVertical: Spacing.lg,
    borderRadius: BorderRadius.lg,
    borderWidth: 1,
    alignItems: 'center',
  },
  newQRButtonText: {
    fontSize: 16,
    fontWeight: '500',
  },
});