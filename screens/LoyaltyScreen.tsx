import React from "react";
import { View, StyleSheet, Text, ScrollView } from "react-native";
import { Feather } from "@expo/vector-icons";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { ScreenScrollView } from "@/components/ScreenScrollView";
import { MembershipCard } from "@/components/MembershipCard";
import { CouponCard } from "@/components/CouponCard";
import { Spacing, Typography, BorderRadius, BlueprintColors } from "@/constants/theme";
import { useTheme } from "@/hooks/useTheme";
import { useApp } from "@/contexts/AppContext";
import { MOCK_MERCHANT_LOYALTY } from "@/constants/mockData";
import { LoyaltyStackParamList } from "@/navigation/LoyaltyStackNavigator";

type LoyaltyScreenProps = {
  navigation: NativeStackNavigationProp<LoyaltyStackParamList, "Loyalty">;
};

export default function LoyaltyScreen({ navigation }: LoyaltyScreenProps) {
  const { isDark } = useTheme();
  const { viewMode } = useApp();

  const cardBackground = isDark ? 'rgba(26, 92, 149, 0.4)' : 'rgba(248, 251, 253, 0.85)';
  const cardBorder = isDark ? 'rgba(126, 200, 227, 0.25)' : 'rgba(74, 144, 217, 0.2)';
  const primaryText = isDark ? BlueprintColors.paper : BlueprintColors.ink;
  const secondaryText = isDark ? BlueprintColors.frost : BlueprintColors.graphite;

  const totalMembershipNFTs = MOCK_MERCHANT_LOYALTY.filter(m => m.membershipNFT).length;
  const totalCouponNFTs = MOCK_MERCHANT_LOYALTY.reduce((acc, m) => acc + m.coupons.length, 0);

  return (
    <ScreenScrollView>
      <View style={styles.container}>
        <View style={styles.headerSection}>
          <View style={styles.headerTitle}>
            <Feather name="award" size={24} color={BlueprintColors.azure} />
            <Text style={[styles.mainTitle, { color: primaryText }]}>
              Merchant Loyalty NFTs
            </Text>
          </View>
          <Text style={[styles.description, { color: secondaryText }]}>
            Your decentralized loyalty memberships and rewards. Each merchant independently
            manages their loyalty program through NFT airdrops to your wallet.
          </Text>
          {viewMode === "advanced" ? (
            <View style={[styles.technicalInfo, { backgroundColor: cardBackground, borderColor: cardBorder, borderWidth: 1 }]}>
              <Feather name="shield" size={14} color={secondaryText} />
              <Text style={[styles.technicalText, { color: secondaryText }]}>
                Non-custodial • On-chain verified • ERC-721 & ERC-1155
              </Text>
            </View>
          ) : null}
        </View>

        <View style={[styles.statsContainer, { backgroundColor: cardBackground, borderColor: cardBorder, borderWidth: 1 }]}>
          <View style={styles.statItem}>
            <Text style={[styles.statValue, { color: BlueprintColors.azure }]}>
              {totalMembershipNFTs}
            </Text>
            <Text style={[styles.statLabel, { color: secondaryText }]}>
              Memberships
            </Text>
          </View>
          <View style={[styles.statDivider, { backgroundColor: cardBorder }]} />
          <View style={styles.statItem}>
            <Text style={[styles.statValue, { color: BlueprintColors.azure }]}>
              {totalCouponNFTs}
            </Text>
            <Text style={[styles.statLabel, { color: secondaryText }]}>
              Active Offers
            </Text>
          </View>
          <View style={[styles.statDivider, { backgroundColor: cardBorder }]} />
          <View style={styles.statItem}>
            <Text style={[styles.statValue, { color: BlueprintColors.azure }]}>
              {MOCK_MERCHANT_LOYALTY.length}
            </Text>
            <Text style={[styles.statLabel, { color: secondaryText }]}>
              Merchants
            </Text>
          </View>
        </View>

        {MOCK_MERCHANT_LOYALTY.map((collection) => (
          <View key={collection.merchantId} style={styles.merchantSection}>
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
                <Text style={[styles.merchantName, { color: primaryText }]}>
                  {collection.merchantName}
                </Text>
                <Text style={[styles.merchantStats, { color: secondaryText }]}>
                  {collection.membershipNFT ? "Member" : "No membership"} • {collection.coupons.length} offers
                </Text>
              </View>
              {collection.membershipNFT ? (
                <View style={[styles.memberBadge, { backgroundColor: collection.merchantColor + "20" }]}>
                  <Feather name="check-circle" size={16} color={collection.merchantColor} />
                </View>
              ) : null}
            </View>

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
              <View style={[styles.noMembershipCard, { backgroundColor: cardBackground, borderColor: cardBorder }]}>
                <Feather name="lock" size={20} color={secondaryText} />
                <Text style={[styles.noMembershipText, { color: secondaryText }]}>
                  No membership NFT from this merchant yet
                </Text>
                <Text style={[styles.noMembershipSubtext, { color: secondaryText }]}>
                  Shop to earn membership rewards
                </Text>
              </View>
            )}

            {collection.coupons.length > 0 ? (
              <View style={styles.couponsSection}>
                <Text style={[styles.couponsTitle, { color: primaryText }]}>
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
            ) : null}
          </View>
        ))}

        {viewMode === "advanced" ? (
          <View style={[styles.portfolioCard, { backgroundColor: cardBackground, borderColor: cardBorder, borderWidth: 1 }]}>
            <View style={styles.portfolioHeader}>
              <Feather name="database" size={20} color={BlueprintColors.azure} />
              <Text style={[styles.portfolioTitle, { color: primaryText }]}>
                On-Chain Portfolio
              </Text>
            </View>
            <View style={styles.portfolioGrid}>
              <View style={styles.portfolioItem}>
                <Text style={[styles.portfolioLabel, { color: secondaryText }]}>
                  Membership Contracts
                </Text>
                <Text style={[styles.portfolioValue, { color: primaryText }]}>
                  {new Set(MOCK_MERCHANT_LOYALTY
                    .filter(m => m.membershipNFT)
                    .map(m => m.membershipNFT?.contractAddress?.split('...')[0])
                  ).size}
                </Text>
              </View>
              <View style={styles.portfolioItem}>
                <Text style={[styles.portfolioLabel, { color: secondaryText }]}>
                  Coupon Contracts
                </Text>
                <Text style={[styles.portfolioValue, { color: primaryText }]}>
                  {new Set(MOCK_MERCHANT_LOYALTY
                    .flatMap(m => m.coupons)
                    .map(c => c.contractAddress?.split('...')[0])
                  ).size}
                </Text>
              </View>
              <View style={styles.portfolioItem}>
                <Text style={[styles.portfolioLabel, { color: secondaryText }]}>
                  Token Standards
                </Text>
                <Text style={[styles.portfolioValue, { color: primaryText }]}>
                  ERC-721, ERC-1155
                </Text>
              </View>
              <View style={styles.portfolioItem}>
                <Text style={[styles.portfolioLabel, { color: secondaryText }]}>
                  Wallet Type
                </Text>
                <Text style={[styles.portfolioValue, { color: primaryText }]}>
                  Non-custodial
                </Text>
              </View>
            </View>
            <Text style={[styles.portfolioNote, { color: secondaryText }]}>
              All NFTs are verifiable on the blockchain and fully owned by your wallet address
            </Text>
          </View>
        ) : null}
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
