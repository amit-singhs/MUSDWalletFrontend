import React, { useState } from 'react';
import { View, StyleSheet, Pressable, Alert } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { ThemedText } from '@/components/ThemedText';
import { ThemedView } from '@/components/ThemedView';
import { ScreenScrollView } from '@/components/ScreenScrollView';
import { useTheme } from '@/hooks/useTheme';
import { useApp } from '@/contexts/AppContext';
import { Spacing, BorderRadius, Typography } from '@/constants/theme';
import { LinearGradient } from 'expo-linear-gradient';
import { Receipt, MembershipNFT, Coupon, RefundStatus } from '@/constants/mockData';
import { RefundRequestModal } from '@/components/RefundRequestModal';

interface NFTDetailScreenProps {
  route: {
    params: {
      type: 'receipt' | 'membership' | 'coupon';
      data: Receipt | MembershipNFT | Coupon;
    };
  };
  navigation: any;
}

export default function NFTDetailScreen({ route, navigation }: NFTDetailScreenProps) {
  const { theme } = useTheme();
  const { viewMode, receipts } = useApp();
  const { type, data } = route.params;
  const [showRefundModal, setShowRefundModal] = useState(false);
  
  // Get the latest receipt data from shared state if it's a receipt
  const currentData = type === 'receipt' 
    ? receipts.find(r => r.id === (data as Receipt).id) || data
    : data;

  const handleViewOnBlockchain = () => {
    Alert.alert(
      'View on Blockchain',
      'This would open the blockchain explorer to view this NFT. (Mock functionality)',
      [{ text: 'OK', style: 'default' }]
    );
  };

  const handleRefundRequest = (reason: string, amount: number) => {
    // The RefundRequestModal now handles the state update directly
    console.log('Refund requested:', { reason, amount });
  };

  const getRefundStatusColor = (status: RefundStatus) => {
    switch (status) {
      case 'requested':
        return theme.warning;
      case 'approved':
        return theme.success;
      case 'refunded':
        return theme.success;
      case 'rejected':
        return theme.error;
      case 'expired':
        return theme.error;
      case 'processing':
        return theme.primary;
      default:
        return theme.textSecondary;
    }
  };

  const getRefundStatusIcon = (status: RefundStatus) => {
    switch (status) {
      case 'requested':
        return 'clock';
      case 'approved':
        return 'check-circle';
      case 'refunded':
        return 'check-square';
      case 'rejected':
        return 'x-circle';
      case 'processing':
        return 'loader';
      case 'expired':
        return 'alert-circle';
      default:
        return 'help-circle';
    }
  };

  const renderReceiptDetails = (receipt: Receipt) => {
    const formattedDate = new Intl.DateTimeFormat("en-US", {
      month: "long",
      day: "numeric",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    }).format(receipt.date);

    const daysSincePurchase = Math.floor(
      (new Date().getTime() - receipt.date.getTime()) / (1000 * 60 * 60 * 24)
    );
    const isEligibleForRefund = receipt.isEligibleForRefund !== false && daysSincePurchase <= 30;
    const hasRefundStatus = receipt.refundStatus && receipt.refundStatus !== 'none';

    return (
      <>
        <View style={[styles.receiptCard, { backgroundColor: theme.surface }]}>
          <View style={styles.receiptHeader}>
            <View style={[styles.merchantIcon, { backgroundColor: receipt.merchantColor }]}>
              <ThemedText style={styles.merchantInitial}>
                {receipt.merchantName.charAt(0)}
              </ThemedText>
            </View>
            <View style={styles.receiptInfo}>
              <ThemedText style={styles.merchantName}>
                {receipt.merchantName}
              </ThemedText>
              <ThemedText style={[styles.receiptDate, { color: theme.textSecondary }]}>
                {formattedDate}
              </ThemedText>
            </View>
            <View style={styles.amountContainer}>
              <ThemedText style={styles.amountLabel}>Amount</ThemedText>
              <ThemedText style={styles.amountValue}>
                ${receipt.amount.toFixed(2)}
              </ThemedText>
            </View>
          </View>

          <View style={styles.receiptDivider} />

          <View style={styles.receiptDetails}>
            <View style={styles.detailRow}>
              <ThemedText style={[styles.detailLabel, { color: theme.textSecondary }]}>
                Transaction Type
              </ThemedText>
              <ThemedText style={styles.detailValue}>Purchase</ThemedText>
            </View>
            <View style={styles.detailRow}>
              <ThemedText style={[styles.detailLabel, { color: theme.textSecondary }]}>
                Payment Method
              </ThemedText>
              <ThemedText style={styles.detailValue}>MUSD Wallet</ThemedText>
            </View>
            <View style={styles.detailRow}>
              <ThemedText style={[styles.detailLabel, { color: theme.textSecondary }]}>
                Receipt Status
              </ThemedText>
              <View style={styles.statusBadge}>
                <Feather name="check-circle" size={14} color="#10B981" />
                <ThemedText style={[styles.statusText, { color: '#10B981' }]}>
                  Verified
                </ThemedText>
              </View>
            </View>
            {hasRefundStatus && (
              <View style={styles.detailRow}>
                <ThemedText style={[styles.detailLabel, { color: theme.textSecondary }]}>
                  Refund Status
                </ThemedText>
                <View style={styles.statusBadge}>
                  <Feather 
                    name={getRefundStatusIcon(receipt.refundStatus)} 
                    size={14} 
                    color={getRefundStatusColor(receipt.refundStatus)} 
                  />
                  <ThemedText 
                    style={[styles.statusText, { color: getRefundStatusColor(receipt.refundStatus) }]}
                  >
                    {receipt.refundStatus.charAt(0).toUpperCase() + receipt.refundStatus.slice(1)}
                  </ThemedText>
                </View>
              </View>
            )}
          </View>
        </View>

        {/* Refund Information Card */}
        {receipt.refundRequest && (
          <ThemedView style={[styles.refundInfoCard, { backgroundColor: theme.surface }]}>
            <ThemedText style={styles.refundTitle}>Refund Information</ThemedText>
            <View style={styles.refundDetails}>
              <View style={styles.detailRow}>
                <ThemedText style={[styles.detailLabel, { color: theme.textSecondary }]}>
                  Request Date
                </ThemedText>
                <ThemedText style={styles.detailValue}>
                  {receipt.refundRequest.requestDate.toLocaleDateString()}
                </ThemedText>
              </View>
              <View style={styles.detailRow}>
                <ThemedText style={[styles.detailLabel, { color: theme.textSecondary }]}>
                  Reason
                </ThemedText>
                <ThemedText style={styles.detailValue}>
                  {receipt.refundRequest.reason}
                </ThemedText>
              </View>
              <View style={styles.detailRow}>
                <ThemedText style={[styles.detailLabel, { color: theme.textSecondary }]}>
                  Refund Amount
                </ThemedText>
                <ThemedText style={styles.detailValue}>
                  ${receipt.refundRequest.amount.toFixed(2)}
                </ThemedText>
              </View>
              {receipt.refundRequest.merchantNote && (
                <View style={[styles.merchantNoteCard, { backgroundColor: theme.background }]}>
                  <ThemedText style={[styles.noteTitle, { color: theme.textSecondary }]} type="caption">
                    Merchant Response:
                  </ThemedText>
                  <ThemedText style={styles.noteText} type="body">
                    {receipt.refundRequest.merchantNote}
                  </ThemedText>
                </View>
              )}
            </View>
          </ThemedView>
        )}

        {/* Refund Action Button */}
        {!hasRefundStatus && isEligibleForRefund && (
          <Pressable
            onPress={() => setShowRefundModal(true)}
            style={({ pressed }) => [
              styles.refundButton,
              { 
                backgroundColor: theme.warning,
                opacity: pressed ? 0.8 : 1
              }
            ]}
          >
            <Feather name="rotate-ccw" size={20} color="#FFFFFF" />
            <ThemedText style={styles.refundButtonText}>
              Request Refund
            </ThemedText>
          </Pressable>
        )}

        {/* Refund Modal */}
        {type === 'receipt' && (
          <RefundRequestModal
            visible={showRefundModal}
            receipt={receipt}
            onClose={() => setShowRefundModal(false)}
            onSubmit={handleRefundRequest}
          />
        )}
      </>
    );
  };

  const renderMembershipDetails = (membership: MembershipNFT) => {
    const daysAgoAirdropped = Math.floor(
      (new Date().getTime() - membership.airdropDate.getTime()) / (1000 * 60 * 60 * 24)
    );

    return (
      <>
        <LinearGradient
          colors={['#049FCE', '#037FA8']}
          style={styles.membershipCard}
        >
          <View style={styles.membershipHeader}>
            <View style={styles.membershipIcon}>
              <Feather name="award" size={40} color="#FFFFFF" />
            </View>
            <View style={styles.membershipInfo}>
              <ThemedText style={styles.membershipMerchant}>
                {membership.merchantName}
              </ThemedText>
              <ThemedText style={styles.membershipLevel}>
                {membership.levelName}
              </ThemedText>
              <ThemedText style={styles.membershipSince}>
                Member since {daysAgoAirdropped} days ago
              </ThemedText>
            </View>
          </View>
        </LinearGradient>

        <ThemedView style={styles.benefitsCard}>
          <ThemedText style={styles.sectionTitle}>Member Benefits</ThemedText>
          {membership.benefits.map((benefit, index) => (
            <View key={index} style={styles.benefitRow}>
              <Feather name="star" size={16} color="#FFD700" />
              <ThemedText style={styles.benefitText}>{benefit}</ThemedText>
            </View>
          ))}
        </ThemedView>

        {membership.expiryDate && (
          <ThemedView style={[styles.expiryCard, { borderColor: '#F59E0B' }]}>
            <Feather name="clock" size={16} color="#F59E0B" />
            <ThemedText style={[styles.expiryText, { color: '#F59E0B' }]}>
              Expires on {membership.expiryDate.toLocaleDateString()}
            </ThemedText>
          </ThemedView>
        )}
      </>
    );
  };

  const renderCouponDetails = (coupon: Coupon) => {
    const daysUntilExpiry = Math.ceil(
      (coupon.expiresAt.getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24)
    );

    const getRarityColor = () => {
      switch (coupon.rarity) {
        case "legendary": return "#FFD700";
        case "rare": return "#C77DFF";
        case "uncommon": return "#7FB069";
        default: return "#CCCCCC";
      }
    };

    return (
      <>
        <LinearGradient
          colors={[coupon.merchantColor, coupon.merchantColor + 'CC']}
          style={styles.couponCard}
        >
          <View style={styles.couponHeader}>
            <Feather name="tag" size={40} color="#FFFFFF" />
            <View style={styles.couponInfo}>
              <ThemedText style={styles.couponDiscount}>{coupon.discount}</ThemedText>
              <ThemedText style={styles.couponMerchant}>{coupon.merchantName}</ThemedText>
            </View>
          </View>
          
          <View style={styles.couponRarity}>
            <View style={[styles.rarityDot, { backgroundColor: getRarityColor() }]} />
            <ThemedText style={styles.rarityText}>
              {coupon.rarity.toUpperCase()} COUPON
            </ThemedText>
          </View>
        </LinearGradient>

        <ThemedView style={styles.couponDetailsCard}>
          <View style={styles.detailRow}>
            <ThemedText style={[styles.detailLabel, { color: theme.textSecondary }]}>
              Valid Until
            </ThemedText>
            <ThemedText style={styles.detailValue}>
              {coupon.expiresAt.toLocaleDateString()} ({daysUntilExpiry} days)
            </ThemedText>
          </View>
          <View style={styles.detailRow}>
            <ThemedText style={[styles.detailLabel, { color: theme.textSecondary }]}>
              Airdropped
            </ThemedText>
            <ThemedText style={styles.detailValue}>
              {coupon.airdropDate.toLocaleDateString()}
            </ThemedText>
          </View>
          <View style={styles.detailRow}>
            <ThemedText style={[styles.detailLabel, { color: theme.textSecondary }]}>
              Status
            </ThemedText>
            <ThemedText style={[styles.detailValue, { color: '#10B981' }]}>
              Active
            </ThemedText>
          </View>
        </ThemedView>
      </>
    );
  };

  const renderMetadata = () => {
    let tokenId = '';
    let contractAddress = '';
    let collectionName = '';
    let mintNumber = 0;
    let totalSupply = 0;
    let tokenStandard = 'CashTokens';

    if (type === 'receipt') {
      const receipt = currentData as Receipt;
      tokenId = `#${Date.now().toString().slice(-8)}`;
      contractAddress = '0xMUSDD...RECEIPT';
      collectionName = `${receipt.merchantName} Receipts`;
      mintNumber = Math.floor(Math.random() * 1000) + 1;
      totalSupply = 10000;
    } else if (type === 'membership') {
      const membership = currentData as MembershipNFT;
      tokenId = membership.tokenId;
      contractAddress = membership.contractAddress;
      collectionName = membership.collectionName;
      mintNumber = membership.mintNumber;
      totalSupply = membership.totalSupply;
      tokenStandard = membership.tokenStandard;
    } else if (type === 'coupon') {
      const coupon = currentData as Coupon;
      tokenId = coupon.tokenId;
      contractAddress = coupon.contractAddress;
      collectionName = coupon.collectionName;
      mintNumber = coupon.mintNumber;
      totalSupply = coupon.totalSupply;
      tokenStandard = coupon.tokenStandard;
    }

    if (viewMode !== 'advanced') {
      return null;
    }

    return (
      <ThemedView style={styles.metadataCard}>
        <ThemedText style={styles.sectionTitle}>NFT Metadata</ThemedText>
        
        <View style={styles.metadataRow}>
          <ThemedText style={[styles.metadataLabel, { color: theme.textSecondary }]}>
            Token ID
          </ThemedText>
          <ThemedText style={styles.metadataValue} numberOfLines={1}>
            {tokenId}
          </ThemedText>
        </View>

        <View style={styles.metadataRow}>
          <ThemedText style={[styles.metadataLabel, { color: theme.textSecondary }]}>
            Contract
          </ThemedText>
          <ThemedText style={styles.metadataValue} numberOfLines={1}>
            {contractAddress}
          </ThemedText>
        </View>

        <View style={styles.metadataRow}>
          <ThemedText style={[styles.metadataLabel, { color: theme.textSecondary }]}>
            Collection
          </ThemedText>
          <ThemedText style={styles.metadataValue} numberOfLines={1}>
            {collectionName}
          </ThemedText>
        </View>

        <View style={styles.metadataRow}>
          <ThemedText style={[styles.metadataLabel, { color: theme.textSecondary }]}>
            Edition
          </ThemedText>
          <ThemedText style={styles.metadataValue}>
            #{mintNumber} / {totalSupply}
          </ThemedText>
        </View>

        <View style={styles.metadataRow}>
          <ThemedText style={[styles.metadataLabel, { color: theme.textSecondary }]}>
            Standard
          </ThemedText>
          <ThemedText style={styles.metadataValue}>
            {tokenStandard}
          </ThemedText>
        </View>
      </ThemedView>
    );
  };

  return (
    <ScreenScrollView>
      <View style={styles.content}>
        {type === 'receipt' && renderReceiptDetails(currentData as Receipt)}
        {type === 'membership' && renderMembershipDetails(currentData as MembershipNFT)}
        {type === 'coupon' && renderCouponDetails(currentData as Coupon)}

        {renderMetadata()}

        <Pressable
          onPress={handleViewOnBlockchain}
          style={({ pressed }) => [
            styles.blockchainButton,
            { 
              backgroundColor: theme.surface,
              borderColor: theme.border,
              opacity: pressed ? 0.8 : 1
            }
          ]}
        >
          <Feather name="external-link" size={20} color="#049FCE" />
          <ThemedText style={[styles.blockchainButtonText, { color: '#049FCE' }]}>
            View on Blockchain
          </ThemedText>
        </Pressable>
      </View>
    </ScreenScrollView>
  );
}

const styles = StyleSheet.create({
  content: {
    padding: Spacing.lg,
  },
  receiptCard: {
    borderRadius: BorderRadius.md,
    padding: Spacing.lg,
    marginBottom: Spacing.lg,
  },
  receiptHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: Spacing.lg,
  },
  merchantIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: Spacing.md,
  },
  merchantInitial: {
    fontSize: 24,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  receiptInfo: {
    flex: 1,
  },
  merchantName: {
    fontSize: Typography.h2.fontSize,
    fontWeight: '600',
    marginBottom: 2,
  },
  receiptDate: {
    fontSize: Typography.caption.fontSize,
  },
  amountContainer: {
    alignItems: 'flex-end',
  },
  amountLabel: {
    fontSize: Typography.caption.fontSize,
    opacity: 0.7,
    marginBottom: 2,
  },
  amountValue: {
    fontSize: Typography.h2.fontSize,
    fontWeight: '700',
    color: '#049FCE',
  },
  receiptDivider: {
    height: 1,
    backgroundColor: '#E5E7EB',
    marginVertical: Spacing.md,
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
    fontSize: Typography.body.fontSize,
  },
  detailValue: {
    fontSize: Typography.body.fontSize,
    fontWeight: '500',
  },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  statusText: {
    fontSize: Typography.body.fontSize,
    fontWeight: '500',
  },
  membershipCard: {
    borderRadius: BorderRadius.md,
    padding: Spacing.xl,
    marginBottom: Spacing.lg,
  },
  membershipHeader: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  membershipIcon: {
    marginRight: Spacing.lg,
  },
  membershipInfo: {
    flex: 1,
  },
  membershipMerchant: {
    fontSize: Typography.h2.fontSize,
    fontWeight: '700',
    color: '#FFFFFF',
    marginBottom: 4,
  },
  membershipLevel: {
    fontSize: Typography.h1.fontSize,
    fontWeight: '800',
    color: '#FFFFFF',
    marginBottom: 4,
  },
  membershipSince: {
    fontSize: Typography.caption.fontSize,
    color: '#FFFFFF',
    opacity: 0.9,
  },
  benefitsCard: {
    borderRadius: BorderRadius.md,
    padding: Spacing.lg,
    marginBottom: Spacing.lg,
  },
  sectionTitle: {
    fontSize: Typography.h2.fontSize,
    fontWeight: '600',
    marginBottom: Spacing.md,
  },
  benefitRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: Spacing.sm,
  },
  benefitText: {
    fontSize: Typography.body.fontSize,
    marginLeft: Spacing.sm,
    flex: 1,
  },
  expiryCard: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: BorderRadius.md,
    borderWidth: 1,
    padding: Spacing.md,
    marginBottom: Spacing.lg,
  },
  expiryText: {
    fontSize: Typography.body.fontSize,
    fontWeight: '500',
    marginLeft: Spacing.sm,
  },
  couponCard: {
    borderRadius: BorderRadius.md,
    padding: Spacing.xl,
    marginBottom: Spacing.lg,
  },
  couponHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: Spacing.md,
  },
  couponInfo: {
    marginLeft: Spacing.lg,
  },
  couponDiscount: {
    fontSize: 28,
    fontWeight: '800',
    color: '#FFFFFF',
  },
  couponMerchant: {
    fontSize: Typography.h2.fontSize,
    fontWeight: '600',
    color: '#FFFFFF',
    opacity: 0.95,
  },
  couponRarity: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  rarityDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    marginRight: Spacing.sm,
  },
  rarityText: {
    fontSize: Typography.caption.fontSize,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  couponDetailsCard: {
    borderRadius: BorderRadius.md,
    padding: Spacing.lg,
    marginBottom: Spacing.lg,
  },
  metadataCard: {
    borderRadius: BorderRadius.md,
    padding: Spacing.lg,
    marginBottom: Spacing.lg,
  },
  metadataRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: Spacing.sm,
  },
  metadataLabel: {
    fontSize: Typography.body.fontSize,
    flex: 1,
  },
  metadataValue: {
    fontSize: Typography.body.fontSize,
    fontWeight: '500',
    flex: 2,
    textAlign: 'right',
  },
  blockchainButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: BorderRadius.md,
    borderWidth: 1,
    padding: Spacing.md,
    gap: Spacing.sm,
  },
  blockchainButtonText: {
    fontSize: Typography.bodyLarge.fontSize,
    fontWeight: '600',
  },
  refundButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: BorderRadius.md,
    padding: Spacing.md,
    gap: Spacing.sm,
    marginBottom: Spacing.lg,
  },
  refundButtonText: {
    fontSize: Typography.bodyLarge.fontSize,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  refundInfoCard: {
    borderRadius: BorderRadius.md,
    padding: Spacing.lg,
    marginBottom: Spacing.lg,
  },
  refundTitle: {
    fontSize: Typography.h2.fontSize,
    fontWeight: '600',
    marginBottom: Spacing.md,
  },
  refundDetails: {
    gap: Spacing.sm,
  },
  merchantNoteCard: {
    padding: Spacing.md,
    borderRadius: BorderRadius.xs,
    marginTop: Spacing.md,
  },
  noteTitle: {
    marginBottom: Spacing.xs,
  },
  noteText: {
    fontSize: Typography.body.fontSize,
  },
});