import React from "react";
import { View, StyleSheet, Text, ScrollView } from "react-native";
import { Feather } from "@expo/vector-icons";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { ScreenScrollView } from "@/components/ScreenScrollView";
import { MembershipCard } from "@/components/MembershipCard";
import { CouponCard } from "@/components/CouponCard";
import { Spacing, Typography, BorderRadius } from "@/constants/theme";
import { useTheme } from "@/hooks/useTheme";
import { useApp } from "@/contexts/AppContext";
import { MOCK_MERCHANT_LOYALTY } from "@/constants/mockData";
import { LoyaltyStackParamList } from "@/navigation/LoyaltyStackNavigator";

type LoyaltyScreenProps = {
  navigation: NativeStackNavigationProp<LoyaltyStackParamList, "Loyalty">;
};

export default function LoyaltyScreen({ navigation }: LoyaltyScreenProps) {
  const { theme } = useTheme();
  const { viewMode } = useApp();

  const totalMembershipNFTs = MOCK_MERCHANT_LOYALTY.filter(m => m.membershipNFT).length;
  const totalCouponNFTs = MOCK_MERCHANT_LOYALTY.reduce((acc, m) => acc + m.coupons.length, 0);

  return (
    <ScreenScrollView>
      <View style={styles.container}>
        {/* Header Section */}
        <View style={styles.headerSection}>
          <View style={styles.headerTitle}>
            <Feather name="award" size={24} color={theme.primary} />
            <Text style={[styles.mainTitle, { color: theme.text }]}>
              Merchant Loyalty NFTs
            </Text>
          </View>
          <Text style={[styles.description, { color: theme.textSecondary }]}>
            Your decentralized loyalty memberships and rewards. Each merchant independently
            manages their loyalty program through NFT airdrops to your wallet.
          </Text>
          {viewMode === "advanced" && (
            <View style={[styles.technicalInfo, { backgroundColor: theme.surface }]}>
              <Feather name="shield" size={14} color={theme.textSecondary} />
              <Text style={[styles.technicalText, { color: theme.textSecondary }]}>
                Non-custodial • On-chain verified • ERC-721 & ERC-1155
              </Text>
            </View>
          )}
        </View>

        {/* Overview Stats */}
        <View style={[styles.statsContainer, { backgroundColor: theme.surface }]}>
          <View style={styles.statItem}>
            <Text style={[styles.statValue, { color: theme.primary }]}>
              {totalMembershipNFTs}
            </Text>
            <Text style={[styles.statLabel, { color: theme.textSecondary }]}>
              Memberships
            </Text>
          </View>
          <View style={[styles.statDivider, { backgroundColor: theme.border }]} />
          <View style={styles.statItem}>
            <Text style={[styles.statValue, { color: theme.primary }]}>
              {totalCouponNFTs}
            </Text>
            <Text style={[styles.statLabel, { color: theme.textSecondary }]}>
              Active Offers
            </Text>
          </View>
          <View style={[styles.statDivider, { backgroundColor: theme.border }]} />
          <View style={styles.statItem}>
            <Text style={[styles.statValue, { color: theme.primary }]}>
              {MOCK_MERCHANT_LOYALTY.length}
            </Text>
            <Text style={[styles.statLabel, { color: theme.textSecondary }]}>
              Merchants
            </Text>
          </View>
        </View>

        {/* Merchant Collections */}
        {MOCK_MERCHANT_LOYALTY.map((collection) => (
          <View key={collection.merchantId} style={styles.merchantSection}>
            {/* Merchant Header */}
            <View style={styles.merchantHeader}>
              <View
                style={[
                  styles.merchantLogo,
                  { backgroundColor: collection.merchantColor }
                ]}
              >
                <Text style={styles.merchantLogoText}>
                  {collection.merchantName.charAt(0)}
                </Text>
              </View>
              <View style={styles.merchantInfo}>
                <Text style={[styles.merchantName, { color: theme.text }]}>
                  {collection.merchantName}
                </Text>
                <Text style={[styles.merchantStats, { color: theme.textSecondary }]}>
                  {collection.membershipNFT ? "Member" : "No membership"} • {collection.coupons.length} offers
                </Text>
              </View>
              {collection.membershipNFT && (
                <View style={[styles.memberBadge, { backgroundColor: collection.merchantColor + "20" }]}>
                  <Feather name="check-circle" size={16} color={collection.merchantColor} />
                </View>
              )}
            </View>

            {/* Membership NFT Card */}
            {collection.membershipNFT ? (
              <MembershipCard 
                membership={collection.membershipNFT} 
                onPress={() =>
                  navigation.navigate("NFTDetail", {
                    type: 'membership',
                    data: collection.membershipNFT
                  })
                }
              />
            ) : (
              <View style={[styles.noMembershipCard, { backgroundColor: theme.surface, borderColor: theme.border }]}>
                <Feather name="lock" size={20} color={theme.textSecondary} />
                <Text style={[styles.noMembershipText, { color: theme.textSecondary }]}>
                  No membership NFT from this merchant yet
                </Text>
                <Text style={[styles.noMembershipSubtext, { color: theme.textSecondary }]}>
                  Shop to earn membership rewards
                </Text>
              </View>
            )}

            {/* Coupon NFTs */}
            {collection.coupons.length > 0 && (
              <View style={styles.couponsSection}>
                <Text style={[styles.couponsTitle, { color: theme.text }]}>
                  Active Coupon NFTs
                </Text>
                <ScrollView
                  horizontal
                  showsHorizontalScrollIndicator={false}
                  contentContainerStyle={styles.couponsScroll}
                >
                  {collection.coupons.map((coupon) => (
                    <CouponCard 
                      key={coupon.id} 
                      coupon={coupon} 
                      onPress={() =>
                        navigation.navigate("NFTDetail", {
                          type: 'coupon',
                          data: coupon
                        })
                      }
                    />
                  ))}
                </ScrollView>
              </View>
            )}
          </View>
        ))}

        {/* Advanced Mode: Portfolio Overview */}
        {viewMode === "advanced" && (
          <View style={[styles.portfolioCard, { backgroundColor: theme.surface }]}>
            <View style={styles.portfolioHeader}>
              <Feather name="database" size={20} color={theme.primary} />
              <Text style={[styles.portfolioTitle, { color: theme.text }]}>
                On-Chain Portfolio
              </Text>
            </View>
            <View style={styles.portfolioGrid}>
              <View style={styles.portfolioItem}>
                <Text style={[styles.portfolioLabel, { color: theme.textSecondary }]}>
                  Membership Contracts
                </Text>
                <Text style={[styles.portfolioValue, { color: theme.text }]}>
                  {new Set(MOCK_MERCHANT_LOYALTY
                    .filter(m => m.membershipNFT)
                    .map(m => m.membershipNFT?.contractAddress?.split('...')[0])
                  ).size}
                </Text>
              </View>
              <View style={styles.portfolioItem}>
                <Text style={[styles.portfolioLabel, { color: theme.textSecondary }]}>
                  Coupon Contracts
                </Text>
                <Text style={[styles.portfolioValue, { color: theme.text }]}>
                  {new Set(MOCK_MERCHANT_LOYALTY
                    .flatMap(m => m.coupons)
                    .map(c => c.contractAddress?.split('...')[0])
                  ).size}
                </Text>
              </View>
              <View style={styles.portfolioItem}>
                <Text style={[styles.portfolioLabel, { color: theme.textSecondary }]}>
                  Token Standards
                </Text>
                <Text style={[styles.portfolioValue, { color: theme.text }]}>
                  ERC-721, ERC-1155
                </Text>
              </View>
              <View style={styles.portfolioItem}>
                <Text style={[styles.portfolioLabel, { color: theme.textSecondary }]}>
                  Wallet Type
                </Text>
                <Text style={[styles.portfolioValue, { color: theme.text }]}>
                  Non-custodial
                </Text>
              </View>
            </View>
            <Text style={[styles.portfolioNote, { color: theme.textSecondary }]}>
              All NFTs are verifiable on the blockchain and fully owned by your wallet address
            </Text>
          </View>
        )}
      </View>
    </ScreenScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: Spacing.lg,
    gap: Spacing.xl,
  },
  headerSection: {
    marginBottom: Spacing.sm,
  },
  headerTitle: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.sm,
    marginBottom: Spacing.md,
  },
  mainTitle: {
    fontSize: Typography.h1.fontSize,
    fontWeight: "700",
  },
  description: {
    fontSize: Typography.body.fontSize,
    fontWeight: "400",
    lineHeight: 22,
  },
  technicalInfo: {
    flexDirection: "row",
    alignItems: "center",
    padding: Spacing.md,
    borderRadius: BorderRadius.xs,
    marginTop: Spacing.md,
    gap: Spacing.sm,
  },
  technicalText: {
    fontSize: Typography.caption.fontSize,
    fontWeight: "500",
    flex: 1,
  },
  statsContainer: {
    flexDirection: "row",
    padding: Spacing.lg,
    borderRadius: BorderRadius.sm,
    alignItems: "center",
  },
  statItem: {
    flex: 1,
    alignItems: "center",
  },
  statValue: {
    fontSize: 28,
    fontWeight: "700",
    marginBottom: 4,
  },
  statLabel: {
    fontSize: Typography.caption.fontSize,
    fontWeight: "500",
  },
  statDivider: {
    width: 1,
    height: 40,
    marginHorizontal: Spacing.md,
  },
  merchantSection: {
    marginBottom: Spacing.lg,
  },
  merchantHeader: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: Spacing.md,
  },
  merchantLogo: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: "center",
    justifyContent: "center",
    marginRight: Spacing.md,
  },
  merchantLogoText: {
    fontSize: 24,
    fontWeight: "700",
    color: "#FFFFFF",
  },
  merchantInfo: {
    flex: 1,
  },
  merchantName: {
    fontSize: Typography.h2.fontSize,
    fontWeight: "600",
    marginBottom: 2,
  },
  merchantStats: {
    fontSize: Typography.caption.fontSize,
    fontWeight: "400",
  },
  memberBadge: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: "center",
    justifyContent: "center",
  },
  noMembershipCard: {
    padding: Spacing.xl,
    borderRadius: BorderRadius.sm,
    alignItems: "center",
    borderWidth: 1,
    borderStyle: "dashed",
    marginBottom: Spacing.md,
  },
  noMembershipText: {
    fontSize: Typography.body.fontSize,
    fontWeight: "500",
    marginTop: Spacing.sm,
    marginBottom: Spacing.xs,
  },
  noMembershipSubtext: {
    fontSize: Typography.caption.fontSize,
    fontWeight: "400",
  },
  couponsSection: {
    marginTop: Spacing.md,
  },
  couponsTitle: {
    fontSize: Typography.bodyLarge.fontSize,
    fontWeight: "600",
    marginBottom: Spacing.sm,
  },
  couponsScroll: {
    paddingRight: Spacing.lg,
  },
  portfolioCard: {
    padding: Spacing.lg,
    borderRadius: BorderRadius.sm,
  },
  portfolioHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.sm,
    marginBottom: Spacing.lg,
  },
  portfolioTitle: {
    fontSize: Typography.h2.fontSize,
    fontWeight: "600",
  },
  portfolioGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    marginBottom: Spacing.md,
  },
  portfolioItem: {
    width: "50%",
    marginBottom: Spacing.md,
  },
  portfolioLabel: {
    fontSize: Typography.caption.fontSize,
    fontWeight: "400",
    marginBottom: 2,
  },
  portfolioValue: {
    fontSize: Typography.bodyLarge.fontSize,
    fontWeight: "600",
  },
  portfolioNote: {
    fontSize: Typography.caption.fontSize,
    fontWeight: "400",
    textAlign: "center",
    marginTop: Spacing.sm,
  },
});