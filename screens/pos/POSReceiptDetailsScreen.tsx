import React, { useState } from 'react';
import { View, StyleSheet, Alert, Pressable, Text } from 'react-native';
import { useNavigation, useRoute } from '@react-navigation/native';
import QRCode from 'react-native-qrcode-svg';
import { Card } from '@/components/Card';
import { Spacing, BorderRadius, Colors, BlueprintColors } from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';
import { Feather } from '@expo/vector-icons';
import { ScreenScrollView } from '@/components/ScreenScrollView';

interface ReceiptDetailsParams {
  transactionId: string;
  amount: number;
  description: string;
}

export default function POSReceiptDetailsScreen() {
  const { isDark } = useTheme();
  const navigation = useNavigation<any>();
  const route = useRoute();
  const params = route.params as ReceiptDetailsParams;
  const [nftIssued, setNftIssued] = useState(false);
  const colors = isDark ? Colors.dark : Colors.light;

  const primaryTextColor = isDark ? BlueprintColors.paper : BlueprintColors.ink;
  const secondaryTextColor = isDark ? BlueprintColors.frost : BlueprintColors.graphite;
  const cardBackground = isDark ? 'rgba(26, 92, 149, 0.4)' : 'rgba(248, 251, 253, 0.85)';
  const cardBorder = isDark ? 'rgba(126, 200, 227, 0.25)' : 'rgba(74, 144, 217, 0.2)';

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
        <Card elevation="medium" style={{ backgroundColor: cardBackground, borderColor: cardBorder, borderWidth: 1 }}>
          <View style={styles.receiptContainer}>
            <View style={styles.receiptHeader}>
              <Feather name="file-text" size={32} color={BlueprintColors.azure} />
              <Text style={[styles.receiptTitle, { color: primaryTextColor }]}>Receipt</Text>
            </View>

            <View style={[styles.divider, { borderColor: cardBorder }]} />

            <View style={styles.merchantSection}>
              <Text style={[styles.merchantName, { color: primaryTextColor }]}>{receiptData.merchantName}</Text>
              <Text style={[styles.receiptDate, { color: secondaryTextColor }]}>
                {receiptData.date.toLocaleString()}
              </Text>
              <Text style={[styles.receiptId, { color: secondaryTextColor }]}>
                ID: {receiptData.id}
              </Text>
            </View>

            <View style={[styles.divider, { borderColor: cardBorder }]} />

            <View style={styles.itemsSection}>
              {receiptData.items.map((item, index) => (
                <View key={index} style={styles.itemRow}>
                  <View style={styles.itemDetails}>
                    <Text style={[styles.itemName, { color: primaryTextColor }]}>{item.name}</Text>
                    <Text style={[styles.itemQuantity, { color: secondaryTextColor }]}>
                      Qty: {item.quantity}
                    </Text>
                  </View>
                  <Text style={[styles.itemPrice, { color: primaryTextColor }]}>
                    ${item.price.toFixed(2)}
                  </Text>
                </View>
              ))}
            </View>

            <View style={[styles.divider, { borderColor: cardBorder }]} />

            <View style={styles.totalsSection}>
              <View style={styles.totalRow}>
                <Text style={[styles.totalLabel, { color: secondaryTextColor }]}>
                  Subtotal
                </Text>
                <Text style={[styles.totalValue, { color: primaryTextColor }]}>
                  ${receiptData.amount.toFixed(2)}
                </Text>
              </View>
              <View style={styles.totalRow}>
                <Text style={[styles.totalLabel, { color: secondaryTextColor }]}>
                  Tax (8.5%)
                </Text>
                <Text style={[styles.totalValue, { color: primaryTextColor }]}>
                  ${receiptData.tax.toFixed(2)}
                </Text>
              </View>
              <View style={[styles.divider, { borderColor: cardBorder, marginVertical: Spacing.sm }]} />
              <View style={styles.totalRow}>
                <Text style={[styles.grandTotalLabel, { color: primaryTextColor }]}>Total</Text>
                <Text style={[styles.grandTotalValue, { color: colors.success }]}>
                  ${receiptData.total.toFixed(2)}
                </Text>
              </View>
            </View>

            <View style={[styles.divider, { borderColor: cardBorder }]} />

            <View style={styles.paymentSection}>
              <Text style={[styles.paymentLabel, { color: secondaryTextColor }]}>
                Paid with
              </Text>
              <View style={styles.paymentMethod}>
                <Feather name="dollar-sign" size={16} color={BlueprintColors.azure} />
                <Text style={[styles.paymentText, { color: primaryTextColor }]}>{receiptData.paymentMethod}</Text>
              </View>
            </View>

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
                color={isDark ? BlueprintColors.paper : BlueprintColors.ink}
                backgroundColor="white"
              />
              <Text style={[styles.qrLabel, { color: secondaryTextColor }]}>
                Scan for digital copy
              </Text>
            </View>

            <View style={styles.thankYouSection}>
              <Text style={[styles.thankYouText, { color: primaryTextColor }]}>Thank you for your purchase!</Text>
            </View>
          </View>
        </Card>

        <View style={styles.actions}>
          <View style={styles.secondaryActions}>
            <Pressable
              onPress={handlePrintReceipt}
              style={({ pressed }) => [
                styles.secondaryButton,
                { borderColor: cardBorder, backgroundColor: cardBackground, opacity: pressed ? 0.8 : 1 }
              ]}
            >
              <Feather name="printer" size={20} color={primaryTextColor} />
              <Text style={[styles.secondaryButtonText, { color: primaryTextColor }]}>Print</Text>
            </Pressable>

            <Pressable
              onPress={handleEmailReceipt}
              style={({ pressed }) => [
                styles.secondaryButton,
                { borderColor: cardBorder, backgroundColor: cardBackground, opacity: pressed ? 0.8 : 1 }
              ]}
            >
              <Feather name="mail" size={20} color={primaryTextColor} />
              <Text style={[styles.secondaryButtonText, { color: primaryTextColor }]}>Email</Text>
            </Pressable>
          </View>

          <Pressable
            onPress={() => navigation.navigate('Payment')}
            style={({ pressed }) => [
              styles.newTransactionButton,
              { backgroundColor: colors.success, opacity: pressed ? 0.8 : 1 }
            ]}
          >
            <Feather name="plus" size={20} color="#FFFFFF" />
            <Text style={styles.newTransactionText}>New Transaction</Text>
          </Pressable>
        </View>
      </View>
    </ScreenScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: Spacing.lg,
    backgroundColor: 'transparent',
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
    fontSize: 24,
    fontWeight: '600',
  },
  receiptDate: {
    fontSize: 16,
    marginTop: Spacing.xs,
  },
  receiptId: {
    fontSize: 14,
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
    fontSize: 18,
    fontWeight: '500',
  },
  itemQuantity: {
    fontSize: 16,
    marginTop: 2,
  },
  itemPrice: {
    fontSize: 18,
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
    fontSize: 16,
  },
  totalValue: {
    fontSize: 16,
    fontWeight: '500',
  },
  grandTotalLabel: {
    fontSize: 20,
    fontWeight: '600',
  },
  grandTotalValue: {
    fontSize: 28,
    fontWeight: '700',
    lineHeight: 36,
  },
  paymentSection: {
    alignItems: 'center',
    gap: Spacing.sm,
  },
  paymentLabel: {
    fontSize: 16,
  },
  paymentMethod: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
  },
  paymentText: {
    fontSize: 18,
    fontWeight: '500',
  },
  qrSection: {
    alignItems: 'center',
    marginVertical: Spacing.xl,
    gap: Spacing.sm,
  },
  qrLabel: {
    fontSize: 14,
  },
  thankYouSection: {
    alignItems: 'center',
  },
  thankYouText: {
    fontSize: 18,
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
