import React from "react";
import { View, StyleSheet, Pressable, Text } from "react-native";
import { Feather } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { useTheme } from "@/hooks/useTheme";
import { Spacing, BorderRadius, Typography, Shadow } from "@/constants/theme";
import { Coupon } from "@/constants/mockData";

interface CouponCardProps {
  coupon: Coupon;
  onPress?: () => void;
}

export function CouponCard({ coupon, onPress }: CouponCardProps) {
  const { theme } = useTheme();

  const daysUntilExpiry = Math.ceil(
    (coupon.expiresAt.getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24)
  );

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
        <Text style={styles.discount}>{coupon.discount}</Text>
        <Text style={styles.merchantName}>{coupon.merchantName}</Text>
        <View style={styles.expiryContainer}>
          <Feather name="clock" size={14} color="#FFFFFF" />
          <Text style={styles.expiryText}>
            {daysUntilExpiry} {daysUntilExpiry === 1 ? "day" : "days"} left
          </Text>
        </View>
      </LinearGradient>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  container: {
    width: 160,
    marginRight: Spacing.md,
  },
  pressed: {
    opacity: 0.8,
  },
  card: {
    padding: Spacing.lg,
    borderRadius: BorderRadius.sm,
    minHeight: 120,
    justifyContent: "space-between",
  },
  discount: {
    fontSize: Typography.h2.fontSize,
    fontWeight: "700",
    color: "#FFFFFF",
    marginBottom: Spacing.xs,
  },
  merchantName: {
    fontSize: Typography.body.fontSize,
    fontWeight: "400",
    color: "#FFFFFF",
    opacity: 0.9,
  },
  expiryContainer: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: Spacing.sm,
  },
  expiryText: {
    fontSize: Typography.caption.fontSize,
    fontWeight: "400",
    color: "#FFFFFF",
    marginLeft: Spacing.xs,
  },
});
