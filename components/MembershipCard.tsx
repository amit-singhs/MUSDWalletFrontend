import React from "react";
import { View, StyleSheet, Text, Pressable } from "react-native";
import { Feather } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { useTheme } from "@/hooks/useTheme";
import { useApp } from "@/contexts/AppContext";
import { Spacing, BorderRadius, Typography, Shadow } from "@/constants/theme";
import { MembershipNFT } from "@/constants/mockData";

interface MembershipCardProps {
  membership: MembershipNFT;
  onPress?: () => void;
}

export function MembershipCard({ membership, onPress }: MembershipCardProps) {
  const { theme } = useTheme();
  const { viewMode } = useApp();

  const getMerchantColor = () => {
    switch (membership.merchantId) {
      case "starbucks": return "#00704A";
      case "walmart": return "#0071DC";
      case "target": return "#CC0000";
      default: return "#049FCE";
    }
  };

  const merchantColor = getMerchantColor();
  
  const daysAgoAirdropped = Math.floor(
    (new Date().getTime() - membership.airdropDate.getTime()) / (1000 * 60 * 60 * 24)
  );

  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [styles.container, pressed && styles.pressed]}
    >
      <LinearGradient
        colors={[merchantColor, merchantColor + "DD"]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={[styles.card, Shadow.medium]}
      >
        <View style={styles.header}>
          <View style={styles.merchantBadge}>
            <Text style={styles.merchantInitial}>
              {membership.merchantName.charAt(0)}
            </Text>
          </View>
          <View style={styles.headerText}>
            <Text style={styles.merchantName}>{membership.merchantName}</Text>
            <Text style={styles.levelName}>{membership.levelName}</Text>
          </View>
          <View style={styles.nftBadge}>
            <Text style={styles.nftBadgeText}>NFT</Text>
          </View>
        </View>

        <View style={styles.benefitsSection}>
          <Text style={styles.benefitsTitle}>Member Benefits</Text>
          {membership.benefits.map((benefit, index) => (
            <View key={index} style={styles.benefitItem}>
              <Feather name="check" size={14} color="#FFFFFF" />
              <Text style={styles.benefitText}>{benefit}</Text>
            </View>
          ))}
        </View>

        <View style={styles.footer}>
          <View style={styles.issueDate}>
            <Feather name="award" size={12} color="#FFFFFF" />
            <Text style={styles.issueDateText}>
              Member since {daysAgoAirdropped} days ago
            </Text>
          </View>
          {membership.expiryDate && (
            <View style={styles.expiryInfo}>
              <Feather name="clock" size={12} color="#FFFFFF" />
              <Text style={styles.expiryText}>
                Expires {membership.expiryDate.toLocaleDateString()}
              </Text>
            </View>
          )}
        </View>

        {viewMode === "advanced" && (
          <View style={styles.technicalDetails}>
            <View style={styles.technicalRow}>
              <Text style={styles.technicalLabel}>Contract:</Text>
              <Text style={styles.technicalValue}>
                {membership.contractAddress}
              </Text>
            </View>
            <View style={styles.technicalRow}>
              <Text style={styles.technicalLabel}>Token ID:</Text>
              <Text style={styles.technicalValue}>
                {membership.tokenId}
              </Text>
            </View>
            <View style={styles.technicalRow}>
              <Text style={styles.technicalLabel}>Standard:</Text>
              <Text style={styles.technicalValue}>
                {membership.tokenStandard}
              </Text>
            </View>
            <View style={styles.technicalRow}>
              <Text style={styles.technicalLabel}>Collection:</Text>
              <Text style={styles.technicalValue} numberOfLines={1}>
                {membership.collectionName}
              </Text>
            </View>
            <View style={styles.technicalRow}>
              <Text style={styles.technicalLabel}>Edition:</Text>
              <Text style={styles.technicalValue}>
                #{membership.mintNumber}/{membership.totalSupply}
              </Text>
            </View>
          </View>
        )}
      </LinearGradient>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  container: {
    marginBottom: Spacing.lg,
  },
  pressed: {
    opacity: 0.9,
  },
  card: {
    padding: Spacing.lg,
    borderRadius: BorderRadius.sm,
    overflow: "hidden",
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: Spacing.lg,
  },
  merchantBadge: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: "rgba(255, 255, 255, 0.95)",
    alignItems: "center",
    justifyContent: "center",
    marginRight: Spacing.md,
  },
  merchantInitial: {
    fontSize: 24,
    fontWeight: "700",
    color: "#374151",
  },
  headerText: {
    flex: 1,
  },
  merchantName: {
    fontSize: Typography.bodyLarge.fontSize,
    fontWeight: "600",
    color: "#FFFFFF",
    marginBottom: 2,
  },
  levelName: {
    fontSize: Typography.h2.fontSize,
    fontWeight: "700",
    color: "#FFFFFF",
  },
  nftBadge: {
    backgroundColor: "rgba(255, 255, 255, 0.95)",
    borderRadius: BorderRadius.full,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.xs,
  },
  nftBadgeText: {
    fontSize: 12,
    fontWeight: "800",
    color: "#049FCE",
  },
  benefitsSection: {
    marginBottom: Spacing.lg,
    paddingTop: Spacing.sm,
    borderTopWidth: 1,
    borderTopColor: "rgba(255, 255, 255, 0.2)",
  },
  benefitsTitle: {
    fontSize: Typography.caption.fontSize,
    fontWeight: "600",
    color: "#FFFFFF",
    opacity: 0.9,
    marginBottom: Spacing.sm,
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  benefitItem: {
    flexDirection: "row",
    alignItems: "flex-start",
    marginBottom: Spacing.xs,
  },
  benefitText: {
    fontSize: Typography.body.fontSize,
    fontWeight: "400",
    color: "#FFFFFF",
    marginLeft: Spacing.sm,
    flex: 1,
  },
  footer: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  issueDate: {
    flexDirection: "row",
    alignItems: "center",
  },
  issueDateText: {
    fontSize: Typography.caption.fontSize,
    fontWeight: "400",
    color: "#FFFFFF",
    marginLeft: Spacing.xs,
    opacity: 0.9,
  },
  expiryInfo: {
    flexDirection: "row",
    alignItems: "center",
  },
  expiryText: {
    fontSize: Typography.caption.fontSize,
    fontWeight: "400",
    color: "#FFFFFF",
    marginLeft: Spacing.xs,
    opacity: 0.9,
  },
  technicalDetails: {
    marginTop: Spacing.lg,
    paddingTop: Spacing.lg,
    borderTopWidth: 1,
    borderTopColor: "rgba(255, 255, 255, 0.2)",
  },
  technicalRow: {
    flexDirection: "row",
    marginBottom: Spacing.xs,
    alignItems: "center",
  },
  technicalLabel: {
    fontSize: Typography.caption.fontSize,
    fontWeight: "600",
    color: "#FFFFFF",
    opacity: 0.8,
    width: 80,
  },
  technicalValue: {
    fontSize: Typography.caption.fontSize,
    fontWeight: "400",
    color: "#FFFFFF",
    opacity: 0.9,
    flex: 1,
  },
});