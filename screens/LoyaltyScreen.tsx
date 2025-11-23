import React from "react";
import { View, StyleSheet, Text, ScrollView, Pressable } from "react-native";
import { Feather } from "@expo/vector-icons";
import { ScreenScrollView } from "@/components/ScreenScrollView";
import { TierCard } from "@/components/TierCard";
import { CouponCard } from "@/components/CouponCard";
import { Spacing, Typography, BorderRadius } from "@/constants/theme";
import { useTheme } from "@/hooks/useTheme";
import {
  MOCK_COUPONS,
  MOCK_LOYALTY_PROGRAMS,
  MOCK_TIER_PROGRESS,
  MOCK_CURRENT_TIER,
  MOCK_REFERRAL_COUNT,
} from "@/constants/mockData";

export default function LoyaltyScreen() {
  const { theme } = useTheme();

  return (
    <ScreenScrollView>
      <View style={styles.container}>
        <TierCard
          currentTier={MOCK_CURRENT_TIER as "silver" | "gold"}
          progress={MOCK_TIER_PROGRESS}
        />

        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: theme.text }]}>
            Active Coupons
          </Text>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.couponsScroll}
          >
            {MOCK_COUPONS.map((coupon) => (
              <CouponCard key={coupon.id} coupon={coupon} />
            ))}
          </ScrollView>
        </View>

        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: theme.text }]}>
            Rewards Programs
          </Text>
          {MOCK_LOYALTY_PROGRAMS.map((program) => (
            <Pressable
              key={program.id}
              style={({ pressed }) => [
                styles.programCard,
                { backgroundColor: theme.surface },
                pressed && styles.pressed,
              ]}
            >
              <View
                style={[
                  styles.merchantIcon,
                  { backgroundColor: program.merchantColor },
                ]}
              >
                <Text style={styles.merchantIconText}>
                  {program.merchantName.charAt(0)}
                </Text>
              </View>
              <View style={styles.programInfo}>
                <Text style={[styles.merchantName, { color: theme.text }]}>
                  {program.merchantName}
                </Text>
                <Text
                  style={[styles.pointsText, { color: theme.textSecondary }]}
                >
                  {program.points} points
                </Text>
              </View>
              <View
                style={[
                  styles.tierBadge,
                  {
                    backgroundColor:
                      program.tier === "gold" ? "#FCD34D" : "#E5E7EB",
                  },
                ]}
              >
                <Text
                  style={[
                    styles.tierBadgeText,
                    {
                      color: program.tier === "gold" ? "#92400E" : "#6B7280",
                    },
                  ]}
                >
                  {program.tier.toUpperCase()}
                </Text>
              </View>
            </Pressable>
          ))}
        </View>

        <View
          style={[
            styles.referralCard,
            { backgroundColor: theme.primary + "20", borderColor: theme.primary },
          ]}
        >
          <View style={styles.referralHeader}>
            <Feather name="users" size={24} color={theme.primary} />
            <Text style={[styles.referralTitle, { color: theme.primary }]}>
              Refer Friends
            </Text>
          </View>
          <Text style={[styles.referralText, { color: theme.text }]}>
            You've referred {MOCK_REFERRAL_COUNT} friends. Share your code and
            earn rewards!
          </Text>
          <Pressable
            style={({ pressed }) => [
              styles.referralButton,
              { backgroundColor: theme.primary },
              pressed && styles.pressed,
            ]}
          >
            <Text style={styles.referralButtonText}>Share Code</Text>
          </Pressable>
        </View>
      </View>
    </ScreenScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: Spacing.lg,
    gap: Spacing.xl,
  },
  section: {
    gap: Spacing.sm,
  },
  sectionTitle: {
    fontSize: Typography.h2.fontSize,
    fontWeight: "600",
    marginBottom: Spacing.sm,
  },
  couponsScroll: {
    paddingRight: Spacing.lg,
  },
  programCard: {
    flexDirection: "row",
    alignItems: "center",
    padding: Spacing.lg,
    borderRadius: BorderRadius.sm,
    marginBottom: Spacing.sm,
  },
  merchantIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: "center",
    justifyContent: "center",
    marginRight: Spacing.md,
  },
  merchantIconText: {
    fontSize: 20,
    fontWeight: "700",
    color: "#FFFFFF",
  },
  programInfo: {
    flex: 1,
  },
  merchantName: {
    fontSize: Typography.bodyLarge.fontSize,
    fontWeight: "600",
    marginBottom: 2,
  },
  pointsText: {
    fontSize: Typography.caption.fontSize,
    fontWeight: "400",
  },
  tierBadge: {
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.xs,
    borderRadius: BorderRadius.full,
  },
  tierBadgeText: {
    fontSize: Typography.caption.fontSize,
    fontWeight: "700",
  },
  pressed: {
    opacity: 0.7,
  },
  referralCard: {
    padding: Spacing.lg,
    borderRadius: BorderRadius.sm,
    borderWidth: 2,
  },
  referralHeader: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: Spacing.md,
    gap: Spacing.sm,
  },
  referralTitle: {
    fontSize: Typography.h2.fontSize,
    fontWeight: "600",
  },
  referralText: {
    fontSize: Typography.body.fontSize,
    fontWeight: "400",
    marginBottom: Spacing.lg,
  },
  referralButton: {
    padding: Spacing.lg,
    borderRadius: BorderRadius.sm,
    alignItems: "center",
  },
  referralButtonText: {
    fontSize: Typography.button.fontSize,
    fontWeight: Typography.button.fontWeight,
    color: "#FFFFFF",
  },
});
