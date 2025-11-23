import React, { useState, useMemo } from 'react';
import { View, StyleSheet, Pressable, Alert, TextInput } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { ThemedText } from '@/components/ThemedText';
import { ThemedView } from '@/components/ThemedView';
import { ScreenScrollView } from '@/components/ScreenScrollView';
import { useTheme } from '@/hooks/useTheme';
import { useApp } from '@/contexts/AppContext';
import { Spacing, BorderRadius, Typography } from '@/constants/theme';
import { MOCK_COUPONS } from '@/constants/mockData';

interface PaymentScreenProps {
  route: {
    params: {
      qrData: {
        type: string;
        merchantId: string;
        merchantName: string;
        amount: number;
        supportsNFT: boolean;
      };
    };
  };
  navigation: any;
}

export default function PaymentScreen({ route, navigation }: PaymentScreenProps) {
  const { theme } = useTheme();
  const { viewMode } = useApp();
  const { qrData } = route.params;
  
  const [amount, setAmount] = useState(qrData.amount.toFixed(2));
  const [selectedCouponId, setSelectedCouponId] = useState<string | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);

  // Filter coupons for this merchant
  const merchantCoupons = useMemo(() => {
    return MOCK_COUPONS.filter(
      coupon => coupon.merchantName.toLowerCase() === qrData.merchantName.toLowerCase()
    );
  }, [qrData.merchantName]);

  // Calculate discount
  const discountAmount = useMemo(() => {
    if (!selectedCouponId) return 0;
    
    const selectedCoupon = merchantCoupons.find(c => c.id === selectedCouponId);
    if (!selectedCoupon) return 0;
    
    const baseAmount = parseFloat(amount) || 0;
    const discountText = selectedCoupon.discount.toLowerCase();
    
    // Handle "Free" items - 100% discount
    if (discountText.includes('free')) {
      return baseAmount;
    }
    // Handle percentage discounts (e.g., "20% off")
    else if (discountText.includes('%')) {
      const percentage = parseFloat(discountText.replace(/[^0-9.]/g, ''));
      return (baseAmount * percentage) / 100;
    }
    // Handle fixed dollar discounts (e.g., "$10 off")
    else if (discountText.includes('$')) {
      const dollarAmount = parseFloat(discountText.replace(/[^0-9.]/g, ''));
      return Math.min(dollarAmount, baseAmount); // Don't exceed the total
    }
    
    return 0;
  }, [selectedCouponId, merchantCoupons, amount]);

  const finalAmount = Math.max(0, (parseFloat(amount) || 0) - discountAmount);
  const bchAmount = (finalAmount / 500).toFixed(8); // Mock BCH conversion rate

  const handlePayment = async () => {
    setIsProcessing(true);
    
    // Simulate payment processing
    setTimeout(() => {
      setIsProcessing(false);
      Alert.alert(
        'Payment Successful!',
        `Payment of $${finalAmount.toFixed(2)} to ${qrData.merchantName} completed.\n\nPlease request the NFT receipt from the vendor.`,
        [
          {
            text: 'OK',
            onPress: () => {
              // Reset navigation stack and go to Home
              navigation.reset({
                index: 0,
                routes: [{ name: 'Home' }],
              });
            }
          }
        ]
      );
    }, 2000);
  };

  const getMerchantColor = () => {
    // Generate a consistent color based on merchant name
    const colors = ['#049FCE', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6'];
    const index = qrData.merchantName.charCodeAt(0) % colors.length;
    return colors[index];
  };

  return (
    <ScreenScrollView>
      <View style={styles.container}>
        {/* Merchant Header */}
        <View style={styles.merchantHeader}>
          <View style={[styles.merchantIcon, { backgroundColor: getMerchantColor() }]}>
            <ThemedText style={styles.merchantInitial}>
              {qrData.merchantName.charAt(0)}
            </ThemedText>
          </View>
          <ThemedText style={styles.merchantName}>{qrData.merchantName}</ThemedText>
        </View>

        {/* Amount Input */}
        <ThemedView style={styles.amountCard}>
          <ThemedText style={[styles.label, { color: theme.textSecondary }]}>
            Amount to Pay
          </ThemedText>
          <View style={styles.amountInputContainer}>
            <ThemedText style={styles.currencySymbol}>$</ThemedText>
            <TextInput
              style={[styles.amountInput, { color: theme.text }]}
              value={amount}
              onChangeText={setAmount}
              keyboardType="decimal-pad"
              placeholder="0.00"
              placeholderTextColor={theme.textSecondary}
            />
          </View>
          {viewMode === 'advanced' && (
            <ThemedText style={[styles.bchAmount, { color: theme.textSecondary }]}>
              ≈ {(parseFloat(amount) / 500).toFixed(8)} BCH
            </ThemedText>
          )}
        </ThemedView>

        {/* NFT Support Banner */}
        {qrData.supportsNFT && (
          <View style={[styles.banner, { backgroundColor: '#10B98120', borderColor: '#10B981' }]}>
            <Feather name="award" size={16} color="#10B981" />
            <ThemedText style={[styles.bannerText, { color: '#10B981' }]}>
              This merchant supports NFT receipts and rewards
            </ThemedText>
          </View>
        )}

        {/* Discount NFT Selection */}
        {merchantCoupons.length > 0 && (
          <ThemedView style={styles.discountSection}>
            <ThemedText style={styles.sectionTitle}>Apply Discount NFT</ThemedText>
            
            {merchantCoupons.map((coupon) => (
              <Pressable
                key={coupon.id}
                onPress={() => setSelectedCouponId(
                  selectedCouponId === coupon.id ? null : coupon.id
                )}
                style={[
                  styles.couponOption,
                  { 
                    backgroundColor: theme.surface,
                    borderColor: selectedCouponId === coupon.id ? '#049FCE' : theme.border
                  }
                ]}
              >
                <View style={styles.radioContainer}>
                  <View style={[
                    styles.radio,
                    { borderColor: selectedCouponId === coupon.id ? '#049FCE' : theme.border }
                  ]}>
                    {selectedCouponId === coupon.id && (
                      <View style={styles.radioSelected} />
                    )}
                  </View>
                  <View style={styles.couponInfo}>
                    <ThemedText style={styles.couponDiscount}>{coupon.discount} OFF</ThemedText>
                    <ThemedText style={[styles.couponExpiry, { color: theme.textSecondary }]}>
                      Expires {coupon.expiresAt.toLocaleDateString()}
                    </ThemedText>
                  </View>
                </View>
                <View style={[styles.rarityBadge, { backgroundColor: '#FFD70020' }]}>
                  <ThemedText style={[styles.rarityText, { color: '#FFD700' }]}>
                    {coupon.rarity.toUpperCase()}
                  </ThemedText>
                </View>
              </Pressable>
            ))}
          </ThemedView>
        )}

        {/* Payment Summary */}
        <ThemedView style={styles.summaryCard}>
          <View style={styles.summaryRow}>
            <ThemedText style={[styles.summaryLabel, { color: theme.textSecondary }]}>
              Subtotal
            </ThemedText>
            <ThemedText style={styles.summaryValue}>
              ${parseFloat(amount).toFixed(2)}
            </ThemedText>
          </View>
          
          {discountAmount > 0 && (
            <View style={styles.summaryRow}>
              <ThemedText style={[styles.summaryLabel, { color: '#10B981' }]}>
                Discount Applied
              </ThemedText>
              <ThemedText style={[styles.summaryValue, { color: '#10B981' }]}>
                -${discountAmount.toFixed(2)}
              </ThemedText>
            </View>
          )}
          
          <View style={[styles.summaryDivider, { backgroundColor: theme.border }]} />
          
          <View style={styles.summaryRow}>
            <ThemedText style={styles.totalLabel}>Total</ThemedText>
            <View style={styles.totalAmountContainer}>
              <ThemedText style={styles.totalAmount}>
                ${finalAmount.toFixed(2)}
              </ThemedText>
              {viewMode === 'advanced' && (
                <ThemedText style={[styles.bchTotal, { color: theme.textSecondary }]}>
                  ≈ {bchAmount} BCH
                </ThemedText>
              )}
            </View>
          </View>
        </ThemedView>

        {/* Payment Buttons */}
        <View style={styles.buttonContainer}>
          <Pressable
            onPress={handlePayment}
            disabled={isProcessing}
            style={({ pressed }) => [
              styles.primaryButton,
              { 
                backgroundColor: '#049FCE',
                opacity: pressed || isProcessing ? 0.7 : 1
              }
            ]}
          >
            {isProcessing ? (
              <>
                <Feather name="loader" size={20} color="#FFFFFF" />
                <ThemedText style={styles.primaryButtonText}>Processing...</ThemedText>
              </>
            ) : (
              <>
                <Feather name="dollar-sign" size={20} color="#FFFFFF" />
                <ThemedText style={styles.primaryButtonText}>
                  Pay ${finalAmount.toFixed(2)} with MUSD
                </ThemedText>
              </>
            )}
          </Pressable>

          {viewMode === 'advanced' && (
            <Pressable
              onPress={() => {
                Alert.alert(
                  'BCH Payment',
                  'BCH payment functionality coming soon.',
                  [{ text: 'OK' }]
                );
              }}
              style={({ pressed }) => [
                styles.secondaryButton,
                { 
                  borderColor: '#049FCE',
                  opacity: pressed ? 0.7 : 1
                }
              ]}
            >
              <ThemedText style={[styles.secondaryButtonText, { color: '#049FCE' }]}>
                Pay with BCH
              </ThemedText>
            </Pressable>
          )}
        </View>
      </View>
    </ScreenScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: Spacing.lg,
  },
  merchantHeader: {
    alignItems: 'center',
    marginBottom: Spacing.xl,
  },
  merchantIcon: {
    width: 80,
    height: 80,
    borderRadius: 40,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.md,
  },
  merchantInitial: {
    fontSize: 36,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  merchantName: {
    fontSize: Typography.h1.fontSize,
    fontWeight: '600',
  },
  amountCard: {
    borderRadius: BorderRadius.md,
    padding: Spacing.lg,
    marginBottom: Spacing.lg,
  },
  label: {
    fontSize: Typography.caption.fontSize,
    marginBottom: Spacing.sm,
  },
  amountInputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  currencySymbol: {
    fontSize: 32,
    fontWeight: '600',
    marginRight: Spacing.xs,
  },
  amountInput: {
    fontSize: 32,
    fontWeight: '600',
    flex: 1,
  },
  bchAmount: {
    fontSize: Typography.caption.fontSize,
    marginTop: Spacing.xs,
  },
  banner: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: Spacing.md,
    borderRadius: BorderRadius.md,
    borderWidth: 1,
    marginBottom: Spacing.lg,
    gap: Spacing.sm,
  },
  bannerText: {
    fontSize: Typography.body.fontSize,
    fontWeight: '500',
    flex: 1,
  },
  discountSection: {
    borderRadius: BorderRadius.md,
    padding: Spacing.lg,
    marginBottom: Spacing.lg,
  },
  sectionTitle: {
    fontSize: Typography.h2.fontSize,
    fontWeight: '600',
    marginBottom: Spacing.md,
  },
  couponOption: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: Spacing.md,
    borderRadius: BorderRadius.md,
    borderWidth: 2,
    marginBottom: Spacing.sm,
  },
  radioContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  radio: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: Spacing.md,
  },
  radioSelected: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: '#049FCE',
  },
  couponInfo: {
    flex: 1,
  },
  couponDiscount: {
    fontSize: Typography.bodyLarge.fontSize,
    fontWeight: '600',
    marginBottom: 2,
  },
  couponExpiry: {
    fontSize: Typography.caption.fontSize,
  },
  rarityBadge: {
    paddingHorizontal: Spacing.sm,
    paddingVertical: 4,
    borderRadius: BorderRadius.sm,
  },
  rarityText: {
    fontSize: Typography.caption.fontSize,
    fontWeight: '700',
  },
  summaryCard: {
    borderRadius: BorderRadius.md,
    padding: Spacing.lg,
    marginBottom: Spacing.xl,
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.sm,
  },
  summaryLabel: {
    fontSize: Typography.body.fontSize,
  },
  summaryValue: {
    fontSize: Typography.body.fontSize,
    fontWeight: '500',
  },
  summaryDivider: {
    height: 1,
    marginVertical: Spacing.md,
  },
  totalLabel: {
    fontSize: Typography.h2.fontSize,
    fontWeight: '600',
  },
  totalAmountContainer: {
    alignItems: 'flex-end',
  },
  totalAmount: {
    fontSize: Typography.h2.fontSize,
    fontWeight: '700',
    color: '#049FCE',
  },
  bchTotal: {
    fontSize: Typography.caption.fontSize,
    marginTop: 2,
  },
  buttonContainer: {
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
  primaryButtonText: {
    color: '#FFFFFF',
    fontSize: Typography.button.fontSize,
    fontWeight: '600',
  },
  secondaryButton: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: Spacing.md,
    borderRadius: BorderRadius.md,
    borderWidth: 2,
  },
  secondaryButtonText: {
    fontSize: Typography.button.fontSize,
    fontWeight: '600',
  },
});