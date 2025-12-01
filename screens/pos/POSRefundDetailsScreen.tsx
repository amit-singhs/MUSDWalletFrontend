import React, { useState, useEffect } from 'react';
import { View, StyleSheet, Pressable, TextInput, Text } from 'react-native';
import { useNavigation, useRoute, RouteProp } from '@react-navigation/native';
import { Spacing, BorderRadius, Colors, BlueprintColors } from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';
import { useRefund } from '@/contexts/RefundContext';
import { useApp, BADGE_CONFIG } from '@/contexts/AppContext';
import { Feather } from '@expo/vector-icons';
import { ScreenKeyboardAwareScrollView } from '@/components/ScreenKeyboardAwareScrollView';
import { useConfirmationDialog } from '@/components/ConfirmationDialog';

type ReceiptData = {
  receiptId: string;
  transactionAmount: number;
  customerAddress: string;
  merchantName: string;
  purchaseDate: string;
  items: string[];
};

type RouteParams = {
  POSRefundDetails: {
    receiptData: ReceiptData;
  };
};

type RefundPath = 'standard' | 'manager_override' | 'blocked' | null;

export default function POSRefundDetailsScreen() {
  const { theme, isDark } = useTheme();
  const navigation = useNavigation<any>();
  const route = useRoute<RouteProp<RouteParams, 'POSRefundDetails'>>();
  const colors = isDark ? Colors.dark : Colors.light;
  const { DialogComponent, showError } = useConfirmationDialog();
  
  const { receiptData } = route.params;
  const { 
    vault, 
    remainingAllowance,
    canEmployeeRefund, 
    canManagerRefund, 
    processRefund,
    setPendingRefund,
  } = useRefund();
  const { badgeType, badgeConfig, isManagerOrAbove, getVelocityCooldown, posViewMode } = useApp();
  
  const velocityCooldown = getVelocityCooldown();

  const glassBackground = isDark ? 'rgba(26, 92, 149, 0.4)' : 'rgba(248, 251, 253, 0.85)';
  const glassBorder = isDark ? 'rgba(126, 200, 227, 0.25)' : 'rgba(74, 144, 217, 0.2)';
  const primaryText = isDark ? BlueprintColors.paper : BlueprintColors.ink;
  const secondaryText = isDark ? BlueprintColors.frost : BlueprintColors.graphite;

  const [amount, setAmount] = useState(receiptData.transactionAmount.toFixed(2));
  const [refundPath, setRefundPath] = useState<RefundPath>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [isPartialRefund, setIsPartialRefund] = useState(false);

  const parsedAmount = parseFloat(amount) || 0;
  const maxRefundAmount = receiptData.transactionAmount;

  useEffect(() => {
    if (parsedAmount <= 0) {
      setRefundPath(null);
      return;
    }

    if (parsedAmount > remainingAllowance) {
      setRefundPath('blocked');
    } else if (parsedAmount > vault.employeeLimit && !isManagerOrAbove) {
      setRefundPath('manager_override');
    } else {
      setRefundPath('standard');
    }

    setIsPartialRefund(parsedAmount < maxRefundAmount && parsedAmount > 0);
  }, [parsedAmount, vault.employeeLimit, remainingAllowance, maxRefundAmount, isManagerOrAbove]);

  const handleAmountChange = (text: string) => {
    const cleaned = text.replace(/[^0-9.]/g, '');
    const parts = cleaned.split('.');
    if (parts.length > 2) return;
    if (parts[1] && parts[1].length > 2) return;
    
    const value = parseFloat(cleaned) || 0;
    if (value > maxRefundAmount) {
      setAmount(maxRefundAmount.toFixed(2));
    } else {
      setAmount(cleaned);
    }
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const handleConfirmRefund = () => {
    if (refundPath === 'blocked') {
      return;
    }

    if (refundPath === 'manager_override') {
      navigation.navigate('POSManagerApproval', {
        refundData: {
          receiptId: receiptData.receiptId,
          amount: parsedAmount,
          customerAddress: receiptData.customerAddress,
          originalAmount: receiptData.transactionAmount,
          merchantName: receiptData.merchantName,
          items: receiptData.items,
        },
      });
      return;
    }

    processStandardRefund();
  };

  const processStandardRefund = () => {
    if (!canEmployeeRefund(parsedAmount) && !isManagerOrAbove) {
      showError('Refund Failed', 'This refund exceeds your employee limit.');
      return;
    }

    setIsProcessing(true);
    
    setPendingRefund({
      amount: parsedAmount,
      customerAddress: receiptData.customerAddress,
      receiptId: receiptData.receiptId,
      timestamp: Date.now(),
      status: 'processing',
    });

    setTimeout(() => {
      const success = processRefund(parsedAmount, isManagerOrAbove);
      
      if (success) {
        setPendingRefund({
          amount: parsedAmount,
          customerAddress: receiptData.customerAddress,
          receiptId: receiptData.receiptId,
          timestamp: Date.now(),
          status: 'completed',
        });

        navigation.replace('POSRefundConfirmation', {
          refundData: {
            receiptId: receiptData.receiptId,
            amount: parsedAmount,
            customerAddress: receiptData.customerAddress,
            merchantName: receiptData.merchantName,
            timestamp: Date.now(),
          },
        });
      } else {
        setPendingRefund(null);
        showError('Refund Failed', 'Unable to process refund. Please try again.');
      }
      
      setIsProcessing(false);
    }, 1500);
  };

  const getButtonState = () => {
    if (isProcessing) {
      return { disabled: true, label: 'Processing...', color: glassBorder };
    }
    
    if (parsedAmount <= 0) {
      return { disabled: true, label: 'Enter Amount', color: glassBorder };
    }
    
    switch (refundPath) {
      case 'standard':
        return { 
          disabled: false, 
          label: 'Process Refund', 
          color: colors.success,
          icon: 'check' as const
        };
      case 'manager_override':
        return { 
          disabled: false, 
          label: 'Request Manager Approval', 
          color: colors.warning,
          icon: 'shield' as const
        };
      case 'blocked':
        return { disabled: true, label: 'Insufficient Vault Funds', color: colors.error, icon: 'x-circle' as const };
      default:
        return { disabled: true, label: 'Enter Amount', color: glassBorder, icon: 'check' as const };
    }
  };

  const buttonState = getButtonState();

  return (
    <ScreenKeyboardAwareScrollView>
      <View style={styles.container}>
        <View style={[styles.receiptCard, { backgroundColor: glassBackground, borderColor: glassBorder, borderWidth: 1, borderLeftColor: BlueprintColors.azure, borderLeftWidth: 4, borderRadius: BorderRadius.sm }]}>
          <View style={[styles.receiptHeader, { flexDirection: 'row', alignItems: 'flex-start', gap: Spacing.md }]}>
            <View style={styles.headerLeft}>
              <View style={[styles.merchantAvatar, { backgroundColor: BlueprintColors.azure }]}>
                <Text style={styles.merchantInitial}>
                  {receiptData.merchantName.charAt(0).toUpperCase()}
                </Text>
              </View>
              <View style={styles.merchantInfo}>
                <Text style={[styles.merchantName, { color: primaryText }]}>
                  {receiptData.merchantName}
                </Text>
                <Text style={[styles.purchaseDate, { color: secondaryText }]}>
                  {formatDate(receiptData.purchaseDate).split(',')[0]}
                </Text>
              </View>
            </View>
            <View style={styles.headerRight}>
              <Text style={[styles.amountLabel, { color: secondaryText }]}>
                Amount
              </Text>
              <Text style={[styles.amountValue, { color: primaryText }]}>
                ${receiptData.transactionAmount.toFixed(2)}
              </Text>
            </View>
          </View>

          <View style={styles.receiptDetails}>
            <View style={styles.detailRow}>
              <Text style={[styles.detailLabel, { color: secondaryText }]}>
                Original Purchase
              </Text>
              <Text style={[styles.detailValue, { color: primaryText }]}>
                ${receiptData.transactionAmount.toFixed(2)}
              </Text>
            </View>
            <View style={styles.detailRow}>
              <Text style={[styles.detailLabel, { color: secondaryText }]}>
                Items
              </Text>
              <Text style={[styles.detailValue, { color: primaryText }]}>
                {receiptData.items.join(', ')}
              </Text>
            </View>
          </View>

          <View style={[styles.customerSection, { borderTopColor: glassBorder }]}>
            <Feather name="user" size={16} color={secondaryText} />
            <View style={styles.customerInfo}>
              <Text style={[styles.customerLabel, { color: secondaryText }]}>
                Refund To
              </Text>
              {posViewMode === 'advanced' ? (
                <Text style={[styles.customerAddress, { color: primaryText }]} numberOfLines={1}>
                  {receiptData.customerAddress.slice(0, 24)}...
                </Text>
              ) : (
                <Text style={[styles.customerName, { color: primaryText }]}>
                  Customer Wallet
                </Text>
              )}
            </View>
          </View>
        </View>

        <View style={styles.inputSection}>
          <View style={styles.labelRow}>
            <Text style={[styles.label, { color: secondaryText }]}>
              Refund Amount
            </Text>
            <Pressable onPress={() => setAmount(maxRefundAmount.toFixed(2))}>
              <Text style={[styles.maxButton, { color: BlueprintColors.azure }]}>
                Max: ${maxRefundAmount.toFixed(2)}
              </Text>
            </Pressable>
          </View>
          <View style={[styles.amountContainer, { backgroundColor: glassBackground, borderColor: refundPath === 'blocked' ? colors.error : glassBorder }]}>
            <Text style={[styles.currencySymbol, { color: primaryText }]}>$</Text>
            <TextInput
              style={[styles.amountInput, { color: primaryText }]}
              placeholder="0.00"
              placeholderTextColor={secondaryText}
              value={amount}
              onChangeText={handleAmountChange}
              keyboardType="decimal-pad"
            />
          </View>

          {isPartialRefund ? (
            <View style={[styles.infoBanner, { backgroundColor: colors.primaryContainer }]}>
              <Feather name="info" size={16} color={BlueprintColors.azure} />
              <Text style={[styles.infoText, { color: BlueprintColors.azure }]}>
                Partial refund: ${(maxRefundAmount - parsedAmount).toFixed(2)} will remain on original receipt
              </Text>
            </View>
          ) : null}

          {refundPath === 'blocked' ? (
            <View style={[styles.errorBanner, { backgroundColor: colors.errorContainer }]}>
              <Feather name="alert-triangle" size={16} color={colors.error} />
              <Text style={[styles.errorText, { color: colors.error }]}>
                Amount exceeds available vault funds (${remainingAllowance.toFixed(2)})
              </Text>
            </View>
          ) : null}

          {refundPath === 'manager_override' ? (
            <View style={[styles.warningBanner, { backgroundColor: colors.warningContainer }]}>
              <Feather name="shield" size={16} color={colors.warning} />
              <Text style={[styles.warningText, { color: colors.warning }]}>
                {posViewMode === 'beginner' 
                  ? `Exceeds your $${badgeConfig.refundLimit} limit. Manager approval required.`
                  : `Exceeds ${badgeConfig.label} limit ($${badgeConfig.refundLimit}). Manager Badge required.`}
              </Text>
            </View>
          ) : null}

          {refundPath === 'standard' && parsedAmount > 0 ? (
            <View style={[styles.successBanner, { backgroundColor: colors.successContainer }]}>
              <Feather name="check-circle" size={16} color={colors.success} />
              <Text style={[styles.successText, { color: colors.success }]}>
                Within {badgeConfig.label} limit. Ready to process.
              </Text>
            </View>
          ) : null}

          {badgeType === 'employee' && velocityCooldown.isLocked ? (
            <View style={[styles.velocityBanner, { backgroundColor: colors.warningContainer }]}>
              <Feather name="clock" size={16} color={colors.warning} />
              <Text style={[styles.velocityText, { color: colors.warning }]}>
                {posViewMode === 'beginner' 
                  ? `Please wait ~${velocityCooldown.estimatedMinutes} minutes before next refund`
                  : `Velocity lock: ${velocityCooldown.blocksRemaining} blocks (~${velocityCooldown.estimatedMinutes}min) until next refund`}
              </Text>
            </View>
          ) : null}
        </View>

        <Pressable
          onPress={handleConfirmRefund}
          disabled={buttonState.disabled}
          style={({ pressed }) => [
            styles.confirmButton,
            { backgroundColor: buttonState.color },
            buttonState.disabled && styles.buttonDisabled,
            pressed && !buttonState.disabled && styles.buttonPressed,
          ]}
        >
          <Feather 
            name={buttonState.icon || 'check'} 
            size={20} 
            color="#FFFFFF" 
          />
          <Text style={styles.buttonText}>{buttonState.label}</Text>
        </Pressable>
      </View>
      <DialogComponent />
    </ScreenKeyboardAwareScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: Spacing.lg,
    gap: Spacing.lg,
    backgroundColor: 'transparent',
  },
  receiptCard: {
    padding: Spacing.lg,
  },
  receiptHeader: {
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.md,
  },
  headerLeft: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
  },
  headerRight: {
    alignItems: 'flex-end',
  },
  merchantAvatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },
  merchantInitial: {
    fontSize: 20,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  merchantInfo: {
    flex: 1,
    gap: Spacing.xs,
  },
  merchantName: {
    fontSize: 16,
    fontWeight: '600',
    lineHeight: 22,
  },
  purchaseDate: {
    fontSize: 13,
    lineHeight: 18,
  },
  amountLabel: {
    fontSize: 12,
    lineHeight: 16,
  },
  amountValue: {
    fontSize: 18,
    fontWeight: '700',
    lineHeight: 24,
  },
  nftBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
    paddingHorizontal: Spacing.sm,
    paddingVertical: Spacing.xs,
    borderRadius: BorderRadius.xs,
  },
  nftBadgeText: {
    fontSize: 12,
    fontWeight: '600',
  },
  receiptId: {
    fontSize: 12,
    fontFamily: 'monospace',
  },
  receiptDetails: {
    gap: Spacing.sm,
  },
  detailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  detailLabel: {
    fontSize: 14,
  },
  detailValue: {
    fontSize: 14,
    fontWeight: '500',
  },
  customerSection: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    marginTop: Spacing.md,
    paddingTop: Spacing.md,
    borderTopWidth: 1,
  },
  customerInfo: {
    flex: 1,
  },
  customerLabel: {
    fontSize: 12,
  },
  customerAddress: {
    fontSize: 13,
    fontFamily: 'monospace',
  },
  customerName: {
    fontSize: 14,
    fontWeight: '500',
  },
  inputSection: {
    gap: Spacing.sm,
  },
  labelRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
  },
  maxButton: {
    fontSize: 13,
    fontWeight: '600',
  },
  amountContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingLeft: Spacing.lg,
    paddingRight: Spacing.lg,
    paddingVertical: Spacing.lg,
    borderRadius: BorderRadius.sm,
    borderWidth: 2,
    minHeight: 72,
  },
  currencySymbol: {
    fontSize: 28,
    fontWeight: '700',
    marginRight: Spacing.sm,
    includeFontPadding: false,
    lineHeight: 36,
  },
  amountInput: {
    flex: 1,
    fontSize: 28,
    fontWeight: '700',
    includeFontPadding: false,
    lineHeight: 36,
    paddingVertical: 0,
  },
  infoBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: Spacing.md,
    borderRadius: BorderRadius.sm,
    gap: Spacing.sm,
  },
  infoText: {
    flex: 1,
    fontSize: 13,
    fontWeight: '500',
  },
  errorBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: Spacing.md,
    borderRadius: BorderRadius.sm,
    gap: Spacing.sm,
  },
  errorText: {
    flex: 1,
    fontSize: 13,
    fontWeight: '500',
  },
  warningBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: Spacing.md,
    borderRadius: BorderRadius.sm,
    gap: Spacing.sm,
  },
  warningText: {
    flex: 1,
    fontSize: 13,
    fontWeight: '500',
  },
  successBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: Spacing.md,
    borderRadius: BorderRadius.sm,
    gap: Spacing.sm,
  },
  successText: {
    flex: 1,
    fontSize: 13,
    fontWeight: '500',
  },
  velocityBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: Spacing.md,
    borderRadius: BorderRadius.sm,
    gap: Spacing.sm,
  },
  velocityText: {
    flex: 1,
    fontSize: 13,
    fontWeight: '500',
  },
  confirmButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.sm,
    paddingVertical: Spacing.lg,
    borderRadius: BorderRadius.sm,
    marginTop: Spacing.md,
  },
  buttonDisabled: {
    opacity: 0.5,
  },
  buttonPressed: {
    opacity: 0.8,
  },
  buttonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FFFFFF',
  },
});
