import React from 'react';
import { View, StyleSheet, Pressable, Text } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { ThemedText } from '@/components/ThemedText';
import { ScreenScrollView } from '@/components/ScreenScrollView';
import { useTheme } from '@/hooks/useTheme';
import { useApp } from '@/contexts/AppContext';
import { useConfirmationDialog } from '@/components/ConfirmationDialog';
import { Spacing, BorderRadius, Typography, BlueprintColors } from '@/constants/theme';
import { LinearGradient } from 'expo-linear-gradient';
import { Receipt, MembershipNFT, Coupon, RefundStatus } from '@/constants/mockData';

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
  const { theme, isDark } = useTheme();
  const { viewMode, receipts } = useApp();
  const { DialogComponent, showConfirm, showInfo } = useConfirmationDialog();
  const { type, data } = route.params;
  
  const currentData = type === 'receipt' 
    ? receipts.find(r => r.id === (data as Receipt).id) || data
    : data;

  const cardBackground = isDark ? 'rgba(26, 92, 149, 0.4)' : 'rgba(248, 251, 253, 0.85)';
  const cardBorder = isDark ? 'rgba(126, 200, 227, 0.25)' : 'rgba(74, 144, 217, 0.2)';
  const primaryTextColor = isDark ? BlueprintColors.paper : BlueprintColors.ink;
  const secondaryTextColor = isDark ? BlueprintColors.frost : BlueprintColors.graphite;
  const dividerColor = isDark ? 'rgba(126, 200, 227, 0.2)' : 'rgba(74, 144, 217, 0.15)';

  const handleViewOnBlockchain = () => {
    showInfo(
      'View on Blockchain',
      'This would open the blockchain explorer to view this NFT. (Mock functionality)'
    );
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
        return BlueprintColors.azure;
      default:
        return secondaryTextColor;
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
        <View style={[styles.receiptCard, { backgroundColor: cardBackground, borderWidth: 1, borderColor: cardBorder }]}>
          <View style={styles.receiptHeader}>
            <View style={[styles.merchantIcon, { backgroundColor: receipt.merchantColor }]}>
              <Text style={styles.merchantInitial}>
                {receipt.merchantName.charAt(0)}
              </Text>
            </View>
            <View style={styles.receiptInfo}>
              <Text style={[styles.merchantName, { color: primaryTextColor }]}>
                {receipt.merchantName}
              </Text>
              <Text style={[styles.receiptDate, { color: secondaryTextColor }]}>
                {formattedDate}
              </Text>
            </View>
            <View style={styles.amountContainer}>
              <Text style={[styles.amountLabel, { color: secondaryTextColor }]}>Amount</Text>
              <Text style={[styles.amountValue, { color: BlueprintColors.azure }]}>
                ${receipt.amount.toFixed(2)}
              </Text>
            </View>
          </View>

          <View style={[styles.receiptDivider, { backgroundColor: dividerColor }]} />

          <View style={styles.receiptDetails}>
            <View style={styles.detailRow}>
              <Text style={[styles.detailLabel, { color: secondaryTextColor }]}>
                Transaction Type
              </Text>
              <Text style={[styles.detailValue, { color: primaryTextColor }]}>Purchase</Text>
            </View>
            <View style={styles.detailRow}>
              <Text style={[styles.detailLabel, { color: secondaryTextColor }]}>
                Payment Method
              </Text>
              <Text style={[styles.detailValue, { color: primaryTextColor }]}>MUSD Wallet</Text>
            </View>
            <View style={styles.detailRow}>
              <Text style={[styles.detailLabel, { color: secondaryTextColor }]}>
                Receipt Status
              </Text>
              <View style={styles.statusBadge}>
                <Feather name="check-circle" size={14} color={theme.success} />
                <Text style={[styles.statusText, { color: theme.success }]}>
                  Verified
                </Text>
              </View>
            </View>
            {hasRefundStatus && (
              <View style={styles.detailRow}>
                <Text style={[styles.detailLabel, { color: secondaryTextColor }]}>
                  Refund Status
                </Text>
                <View style={styles.statusBadge}>
                  <Feather 
                    name={getRefundStatusIcon(receipt.refundStatus)} 
                    size={14} 
                    color={getRefundStatusColor(receipt.refundStatus)} 
                  />
                  <Text 
                    style={[styles.statusText, { color: getRefundStatusColor(receipt.refundStatus) }]}
                  >
                    {receipt.refundStatus.charAt(0).toUpperCase() + receipt.refundStatus.slice(1)}
                  </Text>
                </View>
              </View>
            )}
          </View>
        </View>

        {receipt.refundRequest && (
          <View style={[styles.refundInfoCard, { backgroundColor: cardBackground, borderWidth: 1, borderColor: cardBorder }]}>
            <Text style={[styles.refundTitle, { color: primaryTextColor }]}>Refund Information</Text>
            <View style={styles.refundDetails}>
              <View style={styles.detailRow}>
                <Text style={[styles.detailLabel, { color: secondaryTextColor }]}>
                  Request Date
                </Text>
                <Text style={[styles.detailValue, { color: primaryTextColor }]}>
                  {receipt.refundRequest.requestDate.toLocaleDateString()}
                </Text>
              </View>
              <View style={styles.detailRow}>
                <Text style={[styles.detailLabel, { color: secondaryTextColor }]}>
                  Reason
                </Text>
                <Text style={[styles.detailValue, { color: primaryTextColor }]}>
                  {receipt.refundRequest.reason}
                </Text>
              </View>
              <View style={styles.detailRow}>
                <Text style={[styles.detailLabel, { color: secondaryTextColor }]}>
                  Refund Amount
                </Text>
                <Text style={[styles.detailValue, { color: primaryTextColor }]}>
                  ${receipt.refundRequest.amount.toFixed(2)}
                </Text>
              </View>
              {receipt.refundRequest.merchantNote && (
                <View style={[styles.merchantNoteCard, { backgroundColor: isDark ? 'rgba(10, 74, 125, 0.3)' : 'rgba(237, 244, 248, 0.9)' }]}>
                  <Text style={[styles.noteTitle, { color: secondaryTextColor }]}>
                    Merchant Response:
                  </Text>
                  <Text style={[styles.noteText, { color: primaryTextColor }]}>
                    {receipt.refundRequest.merchantNote}
                  </Text>
                </View>
              )}
            </View>
          </View>
        )}

        {!hasRefundStatus && isEligibleForRefund && (
          <Pressable
            onPress={() => {
              navigation.navigate('CustomerRefundQR', {
                receiptId: receipt.id,
              });
            }}
            style={({ pressed }) => [
              styles.refundButton,
              { 
                backgroundColor: BlueprintColors.azure,
                opacity: pressed ? 0.8 : 1
              }
            ]}
          >
            <Feather name="rotate-ccw" size={20} color="#FFFFFF" />
            <Text style={styles.refundButtonText}>
              Request Refund
            </Text>
          </Pressable>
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
          colors={[BlueprintColors.azure, BlueprintColors.midnight]}
          style={styles.membershipCard}
        >
          <View style={styles.membershipHeader}>
            <View style={styles.membershipIcon}>
              <Feather name="award" size={40} color="#FFFFFF" />
            </View>
            <View style={styles.membershipInfo}>
              <Text style={styles.membershipMerchant}>
                {membership.merchantName}
              </Text>
              <Text style={styles.membershipLevel}>
                {membership.levelName}
              </Text>
              <Text style={styles.membershipSince}>
                Member since {daysAgoAirdropped} days ago
              </Text>
            </View>
          </View>
        </LinearGradient>

        <View style={[styles.benefitsCard, { backgroundColor: cardBackground, borderWidth: 1, borderColor: cardBorder }]}>
          <Text style={[styles.sectionTitle, { color: primaryTextColor }]}>Member Benefits</Text>
          {membership.benefits.map((benefit, index) => (
            <View key={index} style={styles.benefitRow}>
              <Feather name="star" size={16} color={BlueprintColors.cyan} />
              <Text style={[styles.benefitText, { color: primaryTextColor }]}>{benefit}</Text>
            </View>
          ))}
        </View>

        {membership.expiryDate && (
          <View style={[styles.expiryCard, { borderColor: theme.warning, backgroundColor: isDark ? 'rgba(212, 168, 83, 0.15)' : 'rgba(212, 168, 83, 0.1)' }]}>
            <Feather name="clock" size={16} color={theme.warning} />
            <Text style={[styles.expiryText, { color: theme.warning }]}>
              Expires on {membership.expiryDate.toLocaleDateString()}
            </Text>
          </View>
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
        case "legendary": return BlueprintColors.cyan;
        case "rare": return BlueprintColors.azure;
        case "uncommon": return theme.success;
        default: return secondaryTextColor;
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
              <Text style={styles.couponDiscount}>{coupon.discount}</Text>
              <Text style={styles.couponMerchant}>{coupon.merchantName}</Text>
            </View>
          </View>
          
          <View style={styles.couponRarity}>
            <View style={[styles.rarityDot, { backgroundColor: getRarityColor() }]} />
            <Text style={styles.rarityText}>
              {coupon.rarity.toUpperCase()} COUPON
            </Text>
          </View>
        </LinearGradient>

        <View style={[styles.couponDetailsCard, { backgroundColor: cardBackground, borderWidth: 1, borderColor: cardBorder }]}>
          <View style={styles.detailRow}>
            <Text style={[styles.detailLabel, { color: secondaryTextColor }]}>
              Valid Until
            </Text>
            <Text style={[styles.detailValue, { color: primaryTextColor }]}>
              {coupon.expiresAt.toLocaleDateString()} ({daysUntilExpiry} days)
            </Text>
          </View>
          <View style={styles.detailRow}>
            <Text style={[styles.detailLabel, { color: secondaryTextColor }]}>
              Airdropped
            </Text>
            <Text style={[styles.detailValue, { color: primaryTextColor }]}>
              {coupon.airdropDate.toLocaleDateString()}
            </Text>
          </View>
          <View style={styles.detailRow}>
            <Text style={[styles.detailLabel, { color: secondaryTextColor }]}>
              Status
            </Text>
            <Text style={[styles.detailValue, { color: theme.success }]}>
              Active
            </Text>
          </View>
        </View>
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
      <View style={[styles.metadataCard, { backgroundColor: cardBackground, borderWidth: 1, borderColor: cardBorder }]}>
        <Text style={[styles.sectionTitle, { color: primaryTextColor }]}>NFT Metadata</Text>
        
        <View style={styles.metadataRow}>
          <Text style={[styles.metadataLabel, { color: secondaryTextColor }]}>
            Token ID
          </Text>
          <Text style={[styles.metadataValue, { color: primaryTextColor }]} numberOfLines={1}>
            {tokenId}
          </Text>
        </View>

        <View style={styles.metadataRow}>
          <Text style={[styles.metadataLabel, { color: secondaryTextColor }]}>
            Contract
          </Text>
          <Text style={[styles.metadataValue, { color: primaryTextColor }]} numberOfLines={1}>
            {contractAddress}
          </Text>
        </View>

        <View style={styles.metadataRow}>
          <Text style={[styles.metadataLabel, { color: secondaryTextColor }]}>
            Collection
          </Text>
          <Text style={[styles.metadataValue, { color: primaryTextColor }]} numberOfLines={1}>
            {collectionName}
          </Text>
        </View>

        <View style={styles.metadataRow}>
          <Text style={[styles.metadataLabel, { color: secondaryTextColor }]}>
            Edition
          </Text>
          <Text style={[styles.metadataValue, { color: primaryTextColor }]}>
            #{mintNumber} / {totalSupply}
          </Text>
        </View>

        <View style={styles.metadataRow}>
          <Text style={[styles.metadataLabel, { color: secondaryTextColor }]}>
            Standard
          </Text>
          <Text style={[styles.metadataValue, { color: primaryTextColor }]}>
            {tokenStandard}
          </Text>
        </View>
      </View>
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
              backgroundColor: cardBackground,
              borderColor: cardBorder,
              opacity: pressed ? 0.8 : 1
            }
          ]}
        >
          <Feather name="external-link" size={20} color={BlueprintColors.azure} />
          <Text style={[styles.blockchainButtonText, { color: BlueprintColors.azure }]}>
            View on Blockchain
          </Text>
        </Pressable>
      </View>
      <DialogComponent />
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
    marginBottom: 2,
  },
  amountValue: {
    fontSize: Typography.h2.fontSize,
    fontWeight: '700',
  },
  receiptDivider: {
    height: 1,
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
    borderRadius: BorderRadius.sm,
    padding: Spacing.md,
    marginTop: Spacing.md,
  },
  noteTitle: {
    fontSize: Typography.caption.fontSize,
    marginBottom: Spacing.xs,
  },
  noteText: {
    fontSize: Typography.body.fontSize,
  },
});
