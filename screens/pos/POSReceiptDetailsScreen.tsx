import React, { useState } from 'react';
import { View, StyleSheet, Alert, Pressable } from 'react-native';
import { useNavigation, useRoute } from '@react-navigation/native';
import QRCode from 'react-native-qrcode-svg';
import { ThemedText } from '@/components/ThemedText';
import { Card } from '@/components/Card';
import { Button } from '@/components/Button';
import { Spacing, BorderRadius } from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';
import { Feather } from '@expo/vector-icons';
import { ScreenScrollView } from '@/components/ScreenScrollView';

interface ReceiptDetailsParams {
  transactionId: string;
  amount: number;
  description: string;
}

export default function POSReceiptDetailsScreen() {
  const { theme } = useTheme();
  const navigation = useNavigation<any>();
  const route = useRoute();
  const params = route.params as ReceiptDetailsParams;
  const [nftIssued, setNftIssued] = useState(false);

  const receiptData = {
    id: params?.transactionId || `RCPT_${Date.now()}`,
    merchantName: 'Coffee House',
    date: new Date(),
    amount: params?.amount || 0,
    description: params?.description || 'Purchase',
    items: [
      { name: params?.description || 'Item', quantity: 1, price: params?.amount || 0 }
    ],
    tax: (params?.amount || 0) * 0.085,
    total: (params?.amount || 0) * 1.085,
    paymentMethod: 'MUSD',
    nftTokenId: `NFT_${Date.now()}`,
  };

  const handleIssueNFT = () => {
    Alert.alert(
      'Issue NFT Receipt',
      'Generate an NFT receipt for this transaction?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Issue NFT',
          onPress: () => {
            setNftIssued(true);
            Alert.alert(
              'NFT Issued Successfully',
              'The customer can now view this receipt in their wallet',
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

  const handlePrintReceipt = () => {
    Alert.alert('Print Receipt', 'This would send the receipt to the thermal printer');
  };

  const handleEmailReceipt = () => {
    Alert.alert('Email Receipt', 'Enter customer email (prototype feature)');
  };

  return (
    <ScreenScrollView>
      <View style={styles.container}>
        {/* Receipt Header */}
        <Card elevation="medium">
          <View style={styles.receiptContainer}>
            <View style={styles.receiptHeader}>
              <Feather name="file-text" size={32} color={theme.primary} />
              <ThemedText style={styles.receiptTitle}>Receipt</ThemedText>
            </View>

            <View style={[styles.divider, { borderColor: theme.border }]} />

            {/* Merchant Info */}
            <View style={styles.merchantSection}>
              <ThemedText style={styles.merchantName}>{receiptData.merchantName}</ThemedText>
              <ThemedText style={[styles.receiptDate, { color: theme.textSecondary }]}>
                {receiptData.date.toLocaleString()}
              </ThemedText>
              <ThemedText style={[styles.receiptId, { color: theme.textSecondary }]}>
                ID: {receiptData.id}
              </ThemedText>
            </View>

            <View style={[styles.divider, { borderColor: theme.border }]} />

            {/* Items */}
            <View style={styles.itemsSection}>
              {receiptData.items.map((item, index) => (
                <View key={index} style={styles.itemRow}>
                  <View style={styles.itemDetails}>
                    <ThemedText style={styles.itemName}>{item.name}</ThemedText>
                    <ThemedText style={[styles.itemQuantity, { color: theme.textSecondary }]}>
                      Qty: {item.quantity}
                    </ThemedText>
                  </View>
                  <ThemedText style={styles.itemPrice}>
                    ${item.price.toFixed(2)}
                  </ThemedText>
                </View>
              ))}
            </View>

            <View style={[styles.divider, { borderColor: theme.border }]} />

            {/* Totals */}
            <View style={styles.totalsSection}>
              <View style={styles.totalRow}>
                <ThemedText style={[styles.totalLabel, { color: theme.textSecondary }]}>
                  Subtotal
                </ThemedText>
                <ThemedText style={styles.totalValue}>
                  ${receiptData.amount.toFixed(2)}
                </ThemedText>
              </View>
              <View style={styles.totalRow}>
                <ThemedText style={[styles.totalLabel, { color: theme.textSecondary }]}>
                  Tax (8.5%)
                </ThemedText>
                <ThemedText style={styles.totalValue}>
                  ${receiptData.tax.toFixed(2)}
                </ThemedText>
              </View>
              <View style={[styles.divider, { borderColor: theme.border, marginVertical: Spacing.sm }]} />
              <View style={styles.totalRow}>
                <ThemedText style={styles.grandTotalLabel}>Total</ThemedText>
                <ThemedText style={[styles.grandTotalValue, { color: theme.success }]}>
                  ${receiptData.total.toFixed(2)}
                </ThemedText>
              </View>
            </View>

            <View style={[styles.divider, { borderColor: theme.border }]} />

            {/* Payment Method */}
            <View style={styles.paymentSection}>
              <ThemedText style={[styles.paymentLabel, { color: theme.textSecondary }]}>
                Paid with
              </ThemedText>
              <View style={styles.paymentMethod}>
                <Feather name="dollar-sign" size={16} color={theme.primary} />
                <ThemedText style={styles.paymentText}>{receiptData.paymentMethod}</ThemedText>
              </View>
            </View>

            {/* QR Code */}
            <View style={styles.qrSection}>
              <QRCode
                value={JSON.stringify({
                  type: 'RECEIPT',
                  id: receiptData.id,
                  amount: receiptData.total,
                  merchant: receiptData.merchantName,
                  nft: nftIssued ? receiptData.nftTokenId : null,
                })}
                size={120}
                color={theme.text}
                backgroundColor="white"
              />
              <ThemedText style={[styles.qrLabel, { color: theme.textSecondary }]}>
                Scan for digital copy
              </ThemedText>
            </View>

            {/* Thank You Message */}
            <View style={styles.thankYouSection}>
              <ThemedText style={styles.thankYouText}>Thank you for your purchase!</ThemedText>
            </View>
          </View>
        </Card>

        {/* Action Buttons */}
        <View style={styles.actions}>
          {!nftIssued && (
            <Button
              onPress={handleIssueNFT}
              style={{ backgroundColor: theme.primary }}
            >
              <Feather name="award" size={20} color="#FFFFFF" />
              <ThemedText style={styles.actionButtonText}>
                Issue NFT Receipt
              </ThemedText>
            </Button>
          )}

          <View style={styles.secondaryActions}>
            <Pressable
              onPress={handlePrintReceipt}
              style={({ pressed }) => [
                styles.secondaryButton,
                { borderColor: theme.border, opacity: pressed ? 0.8 : 1 }
              ]}
            >
              <Feather name="printer" size={20} color={theme.text} />
              <ThemedText style={styles.secondaryButtonText}>Print</ThemedText>
            </Pressable>

            <Pressable
              onPress={handleEmailReceipt}
              style={({ pressed }) => [
                styles.secondaryButton,
                { borderColor: theme.border, opacity: pressed ? 0.8 : 1 }
              ]}
            >
              <Feather name="mail" size={20} color={theme.text} />
              <ThemedText style={styles.secondaryButtonText}>Email</ThemedText>
            </Pressable>
          </View>

          <Pressable
            onPress={() => navigation.navigate('Payment')}
            style={({ pressed }) => [
              styles.newTransactionButton,
              { backgroundColor: theme.success, opacity: pressed ? 0.8 : 1 }
            ]}
          >
            <Feather name="plus" size={20} color="#FFFFFF" />
            <ThemedText style={styles.newTransactionText}>New Transaction</ThemedText>
          </Pressable>
        </View>
      </View>
    </ScreenScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: Spacing.lg,
  },
  receiptContainer: {
    padding: Spacing.lg,
  },
  receiptHeader: {
    alignItems: 'center',
    marginBottom: Spacing.lg,
  },
  receiptTitle: {
    fontSize: 20,
    fontWeight: '600',
    marginTop: Spacing.sm,
    lineHeight: 28,
  },
  divider: {
    borderTopWidth: 1,
    borderStyle: 'dashed',
    marginVertical: Spacing.md,
  },
  merchantSection: {
    alignItems: 'center',
    marginBottom: Spacing.md,
  },
  merchantName: {
    fontSize: 18,
    fontWeight: '600',
  },
  receiptDate: {
    fontSize: 12,
    marginTop: Spacing.xs,
  },
  receiptId: {
    fontSize: 11,
    marginTop: Spacing.xs,
    fontFamily: 'monospace',
  },
  itemsSection: {
    gap: Spacing.sm,
  },
  itemRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  itemDetails: {
    flex: 1,
  },
  itemName: {
    fontSize: 14,
    fontWeight: '500',
  },
  itemQuantity: {
    fontSize: 12,
    marginTop: 2,
  },
  itemPrice: {
    fontSize: 14,
    fontWeight: '600',
  },
  totalsSection: {
    gap: Spacing.xs,
  },
  totalRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  totalLabel: {
    fontSize: 13,
  },
  totalValue: {
    fontSize: 13,
    fontWeight: '500',
  },
  grandTotalLabel: {
    fontSize: 16,
    fontWeight: '600',
  },
  grandTotalValue: {
    fontSize: 20,
    fontWeight: '700',
    lineHeight: 28,
  },
  paymentSection: {
    alignItems: 'center',
    gap: Spacing.sm,
  },
  paymentLabel: {
    fontSize: 12,
  },
  paymentMethod: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
  },
  paymentText: {
    fontSize: 14,
    fontWeight: '500',
  },
  qrSection: {
    alignItems: 'center',
    marginVertical: Spacing.xl,
    gap: Spacing.sm,
  },
  qrLabel: {
    fontSize: 11,
  },
  thankYouSection: {
    alignItems: 'center',
  },
  thankYouText: {
    fontSize: 14,
    fontWeight: '500',
  },
  actions: {
    marginTop: Spacing.xl,
    gap: Spacing.md,
  },
  actionButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
  secondaryActions: {
    flexDirection: 'row',
    gap: Spacing.md,
  },
  secondaryButton: {
    flex: 1,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: Spacing.sm,
    padding: Spacing.md,
    borderWidth: 1,
    borderRadius: BorderRadius.md,
  },
  secondaryButtonText: {
    fontSize: 14,
    fontWeight: '500',
  },
  newTransactionButton: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: Spacing.sm,
    padding: Spacing.lg,
    borderRadius: BorderRadius.md,
  },
  newTransactionText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
});