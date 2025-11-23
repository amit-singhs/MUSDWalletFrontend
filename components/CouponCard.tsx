import React from "react";
import { View, StyleSheet, Pressable, Text } from "react-native";
import { Feather } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { useTheme } from "@/hooks/useTheme";
import { useApp } from "@/contexts/AppContext";
import { Spacing, BorderRadius, Typography, Shadow } from "@/constants/theme";
import { Coupon } from "@/constants/mockData";

interface CouponCardProps {
  coupon: Coupon;
  onPress?: () => void;
}

export function CouponCard({ coupon, onPress }: CouponCardProps) {
  const { theme } = useTheme();
  const { viewMode } = useApp();

  const daysUntilExpiry = Math.ceil(
    (coupon.expiresAt.getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24)
  );

  const daysAgoAirdropped = Math.floor(
    (new Date().getTime() - coupon.airdropDate.getTime()) / (1000 * 60 * 60 * 24)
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
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [styles.container, pressed && styles.pressed]}
    >
      <LinearGradient
        colors={[coupon.merchantColor, coupon.merchantColor + "CC"]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={[styles.card, Shadow.medium]}
      >
        <View style={styles.nftBadge}>
          <Text style={styles.nftBadgeText}>NFT</Text>
        </View>
        
        <View style={styles.cardContent}>
          <Text style={styles.discount}>{coupon.discount}</Text>
          <Text style={styles.merchantName}>{coupon.merchantName}</Text>
          
          <View style={styles.airdropInfo}>
            <Feather name="gift" size={12} color="#FFFFFF" />
            <Text style={styles.airdropText}>
              Air-dropped {daysAgoAirdropped === 0 ? "today" : `${daysAgoAirdropped} days ago`}
            </Text>
          </View>

          <View style={styles.expiryContainer}>
            <Feather name="clock" size={12} color="#FFFFFF" />
            <Text style={styles.expiryText}>
              {daysUntilExpiry} {daysUntilExpiry === 1 ? "day" : "days"} left
            </Text>
          </View>

          <View style={styles.rarityBadge}>
            <View style={[styles.rarityIndicator, { backgroundColor: getRarityColor() }]} />
            <Text style={styles.rarityText}>{coupon.rarity.toUpperCase()}</Text>
          </View>

          {viewMode === "advanced" && (
            <View style={styles.technicalDetails}>
              <Text style={styles.tokenId}>#{coupon.mintNumber}/{coupon.totalSupply}</Text>
              <Text style={styles.collectionText} numberOfLines={1}>
                {coupon.collectionName}
              </Text>
            </View>
          )}
        </View>
      </LinearGradient>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  container: {
    width: 180,
    marginRight: Spacing.md,
  },
  pressed: {
    opacity: 0.8,
  },
  card: {
    padding: Spacing.lg,
    borderRadius: BorderRadius.sm,
    minHeight: 160,
    position: "relative",
  },
  nftBadge: {
    position: "absolute",
    top: Spacing.sm,
    right: Spacing.sm,
    backgroundColor: "rgba(255, 255, 255, 0.95)",
    borderRadius: BorderRadius.full,
    paddingHorizontal: Spacing.sm,
    paddingVertical: 2,
    zIndex: 1,
  },
  nftBadgeText: {
    fontSize: 10,
    fontWeight: "800",
    color: "#049FCE",
  },
  cardContent: {
    flex: 1,
    justifyContent: "space-between",
  },
  discount: {
    fontSize: Typography.h2.fontSize,
    fontWeight: "700",
    color: "#FFFFFF",
    marginBottom: 2,
  },
  merchantName: {
    fontSize: Typography.bodyLarge.fontSize,
    fontWeight: "500",
    color: "#FFFFFF",
    opacity: 0.95,
    marginBottom: Spacing.xs,
  },
  airdropInfo: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: Spacing.xs,
  },
  airdropText: {
    fontSize: 11,
    fontWeight: "400",
    color: "#FFFFFF",
    marginLeft: 4,
    opacity: 0.9,
  },
  expiryContainer: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 4,
  },
  expiryText: {
    fontSize: 11,
    fontWeight: "400",
    color: "#FFFFFF",
    marginLeft: 4,
    opacity: 0.9,
  },
  rarityBadge: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: Spacing.sm,
  },
  rarityIndicator: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginRight: 4,
  },
  rarityText: {
    fontSize: 10,
    fontWeight: "700",
    color: "#FFFFFF",
    opacity: 0.95,
  },
  technicalDetails: {
    marginTop: Spacing.xs,
    paddingTop: Spacing.xs,
    borderTopWidth: 1,
    borderTopColor: "rgba(255, 255, 255, 0.2)",
  },
  tokenId: {
    fontSize: 10,
    fontWeight: "600",
    color: "#FFFFFF",
    opacity: 0.9,
  },
  collectionText: {
    fontSize: 9,
    fontWeight: "400",
    color: "#FFFFFF",
    opacity: 0.8,
    marginTop: 2,
  },
});
