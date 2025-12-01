import React, { useState, useMemo } from 'react';
import { View, StyleSheet, Pressable, TextInput, Text } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { ThemedText } from '@/components/ThemedText';
import { ScreenScrollView } from '@/components/ScreenScrollView';
import { BlueprintBackground } from '@/components/BlueprintBackground';
import { useConfirmationDialog } from '@/components/ConfirmationDialog';
import { useTheme } from '@/hooks/useTheme';
import { useApp } from '@/contexts/AppContext';
import { Spacing, BorderRadius, Typography, BlueprintColors } from '@/constants/theme';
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
  const { theme, isDark } = useTheme();
  const { viewMode } = useApp();
  const { qrData } = route.params;
  const { DialogComponent, showSuccess, showInfo } = useConfirmationDialog();
  
  const [amount, setAmount] = useState(qrData.amount.toFixed(2));
  const [selectedCouponId, setSelectedCouponId] = useState<string | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);

  const cardBackground = isDark ? 'rgba(26, 92, 149, 0.4)' : 'rgba(248, 251, 253, 0.85)';
  const cardBorder = isDark ? 'rgba(126, 200, 227, 0.25)' : 'rgba(74, 144, 217, 0.2)';
  const primaryTextColor = isDark ? BlueprintColors.paper : BlueprintColors.ink;
  const secondaryTextColor = isDark ? BlueprintColors.frost : BlueprintColors.graphite;
  const dividerColor = isDark ? 'rgba(126, 200, 227, 0.2)' : 'rgba(74, 144, 217, 0.15)';
  const screenBackground = isDark ? BlueprintColors.navy : BlueprintColors.vellum;

  const merchantCoupons = useMemo(() => {
    return MOCK_COUPONS.filter(
      coupon => coupon.merchantName.toLowerCase() === qrData.merchantName.toLowerCase()
    );
  }, [qrData.merchantName]);

  const discountAmount = useMemo(() => {
    if (!selectedCouponId) return 0;
    
    const selectedCoupon = merchantCoupons.find(c => c.id === selectedCouponId);
    if (!selectedCoupon) return 0;
    
    const baseAmount = parseFloat(amount) || 0;
    const discountText = selectedCoupon.discount.toLowerCase();
    
    if (discountText.includes('free')) {
      return baseAmount;
    }
    else if (discountText.includes('%')) {
      const percentage = parseFloat(discountText.replace(/[^0-9.]/g, ''));
      return (baseAmount * percentage) / 100;
    }
    else if (discountText.includes('$')) {
      const dollarAmount = parseFloat(discountText.replace(/[^0-9.]/g, ''));
      return Math.min(dollarAmount, baseAmount);
    }
    
    return 0;
  }, [selectedCouponId, merchantCoupons, amount]);

  const finalAmount = Math.max(0, (parseFloat(amount) || 0) - discountAmount);
  const bchAmount = (finalAmount / 500).toFixed(8);

  const handlePayment = async () => {
    setIsProcessing(true);
    
    setTimeout(() => {
      setIsProcessing(false);
      showSuccess(
        'Payment Successful!',
        `Payment of $${finalAmount.toFixed(2)} to ${qrData.merchantName} completed.\n\nPlease request the NFT receipt from the vendor.`,
        () => {
          navigation.reset({
            index: 0,
            routes: [{ name: 'Home' }],
          });
        }
      );
    }, 2000);
  };

  const getMerchantColor = () => {
    const colors = [BlueprintColors.azure, theme.success, BlueprintColors.cyan, BlueprintColors.midnight, BlueprintColors.steel];
    const index = qrData.merchantName.charCodeAt(0) % colors.length;
    return colors[index];
  };

  return (
    <BlueprintBackground intensity="subtle">
      <ScreenScrollView>
        <View style={styles.container}>
        <View style={styles.merchantHeader}>
          <View style={[styles.merchantIcon, { backgroundColor: getMerchantColor() }]}>
            <Text style={styles.merchantInitial}>
              {qrData.merchantName.charAt(0)}
            </Text>
          </View>
          <Text style={[styles.merchantName, { color: primaryTextColor }]}>{qrData.merchantName}</Text>
        </View>

        <View style={[styles.amountCard, { backgroundColor: cardBackground, borderWidth: 1, borderColor: cardBorder }]}>
          <Text style={[styles.label, { color: secondaryTextColor }]}>
            Amount to Pay
          </Text>
          <View style={styles.amountInputContainer}>
            <Text style={[styles.currencySymbol, { color: primaryTextColor }]}>$</Text>
            <TextInput
              style={[styles.amountInput, { color: primaryTextColor }]}
              value={amount}
              onChangeText={setAmount}
              keyboardType="decimal-pad"
              placeholder="0.00"
              placeholderTextColor={secondaryTextColor}
            />
          </View>
          {viewMode === 'advanced' && (
            <Text style={[styles.bchAmount, { color: secondaryTextColor }]}>
              ≈ {(parseFloat(amount) / 500).toFixed(8)} BCH
            </Text>
          )}
        </View>

        {qrData.supportsNFT && (
          <View style={[styles.banner, { backgroundColor: isDark ? 'rgba(45, 157, 120, 0.15)' : 'rgba(45, 157, 120, 0.1)', borderColor: theme.success }]}>
            <Feather name="award" size={16} color={theme.success} />
            <Text style={[styles.bannerText, { color: theme.success }]}>
              This merchant supports NFT receipts and rewards
            </Text>
          </View>
        )}

        {merchantCoupons.length > 0 && (
          <View style={[styles.discountSection, { backgroundColor: cardBackground, borderWidth: 1, borderColor: cardBorder }]}>
            <Text style={[styles.sectionTitle, { color: primaryTextColor }]}>Apply Discount NFT</Text>
            
            {merchantCoupons.map((coupon) => (
              <Pressable
                key={coupon.id}
                onPress={() => setSelectedCouponId(
                  selectedCouponId === coupon.id ? null : coupon.id
                )}
                style={[
                  styles.couponOption,
                  { 
                    backgroundColor: isDark ? 'rgba(10, 74, 125, 0.3)' : 'rgba(237, 244, 248, 0.9)',
                    borderColor: selectedCouponId === coupon.id ? BlueprintColors.azure : cardBorder
                  }
                ]}
              >
                <View style={styles.radioContainer}>
                  <View style={[
                    styles.radio,
                    { borderColor: selectedCouponId === coupon.id ? BlueprintColors.azure : cardBorder }
                  ]}>
                    {selectedCouponId === coupon.id && (
                      <View style={[styles.radioSelected, { backgroundColor: BlueprintColors.azure }]} />
                    )}
                  </View>
                  <View style={styles.couponInfo}>
                    <Text style={[styles.couponDiscount, { color: primaryTextColor }]}>{coupon.discount} OFF</Text>
                    <Text style={[styles.couponExpiry, { color: secondaryTextColor }]}>
                      Expires {coupon.expiresAt.toLocaleDateString()}
                    </Text>
                  </View>
                </View>
                <View style={[styles.rarityBadge, { backgroundColor: isDark ? 'rgba(126, 200, 227, 0.2)' : 'rgba(74, 144, 217, 0.15)' }]}>
                  <Text style={[styles.rarityText, { color: BlueprintColors.cyan }]}>
                    {coupon.rarity.toUpperCase()}
                  </Text>
                </View>
              </Pressable>
            ))}
          </View>
        )}

        <View style={[styles.summaryCard, { backgroundColor: cardBackground, borderWidth: 1, borderColor: cardBorder }]}>
          <View style={styles.summaryRow}>
            <Text style={[styles.summaryLabel, { color: secondaryTextColor }]}>
              Subtotal
            </Text>
            <Text style={[styles.summaryValue, { color: primaryTextColor }]}>
              ${parseFloat(amount).toFixed(2)}
            </Text>
          </View>
          
          {discountAmount > 0 && (
            <View style={styles.summaryRow}>
              <Text style={[styles.summaryLabel, { color: theme.success }]}>
                Discount Applied
              </Text>
              <Text style={[styles.summaryValue, { color: theme.success }]}>
                -${discountAmount.toFixed(2)}
              </Text>
            </View>
          )}
          
          <View style={[styles.summaryDivider, { backgroundColor: dividerColor }]} />
          
          <View style={styles.summaryRow}>
            <Text style={[styles.totalLabel, { color: primaryTextColor }]}>Total</Text>
            <View style={styles.totalAmountContainer}>
              <Text style={[styles.totalAmount, { color: BlueprintColors.azure }]}>
                ${finalAmount.toFixed(2)}
              </Text>
              {viewMode === 'advanced' && (
                <Text style={[styles.bchTotal, { color: secondaryTextColor }]}>
                  ≈ {bchAmount} BCH
                </Text>
              )}
            </View>
          </View>
        </View>

        <View style={styles.buttonContainer}>
          <Pressable
            onPress={handlePayment}
            disabled={isProcessing}
            style={({ pressed }) => [
              styles.primaryButton,
              { 
                backgroundColor: BlueprintColors.azure,
                opacity: pressed || isProcessing ? 0.7 : 1
              }
            ]}
          >
            {isProcessing ? (
              <>
                <Feather name="loader" size={20} color="#FFFFFF" />
                <Text style={styles.primaryButtonText}>Processing...</Text>
              </>
            ) : (
              <>
                <Feather name="dollar-sign" size={20} color="#FFFFFF" />
                <Text style={styles.primaryButtonText}>
                  Pay ${finalAmount.toFixed(2)} with MUSD
                </Text>
              </>
            )}
          </Pressable>

          {viewMode === 'advanced' && (
            <Pressable
              onPress={() => {
                showInfo(
                  'BCH Payment',
                  'BCH payment functionality coming soon.'
                );
              }}
              style={({ pressed }) => [
                styles.secondaryButton,
                { 
                  borderColor: BlueprintColors.azure,
                  opacity: pressed ? 0.7 : 1
                }
              ]}
            >
              <Text style={[styles.secondaryButtonText, { color: BlueprintColors.azure }]}>
                Pay with BCH
              </Text>
            </Pressable>
          )}
          </View>
        </View>
        <DialogComponent />
      </ScreenScrollView>
    </BlueprintBackground>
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
