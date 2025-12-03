import React from "react";
import { View, StyleSheet, Pressable, Text, Platform } from "react-native";
import { BlurView } from "expo-blur";
import { Feather } from "@expo/vector-icons";
import { useNavigation, useRoute, RouteProp } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import Animated, { FadeInDown, FadeInUp } from "react-native-reanimated";

import { ScreenScrollView } from "@/components/ScreenScrollView";
import { ThemedText } from "@/components/ThemedText";
import { useTheme } from "@/hooks/useTheme";
import { useP2PMarketplace } from "@/contexts/P2PMarketplaceContext";
import { Spacing, BorderRadius, Colors, BlueprintColors } from "@/constants/theme";
import { P2PStackParamList } from "@/navigation/P2PStackNavigator";

type NavigationProp = NativeStackNavigationProp<P2PStackParamList>;
type RouteType = RouteProp<P2PStackParamList, 'TraderProfile'>;

export default function TraderProfileScreen() {
  const navigation = useNavigation<NavigationProp>();
  const route = useRoute<RouteType>();
  const { theme, isDark } = useTheme();
  const colors = isDark ? Colors.dark : Colors.light;
  const { getTraderProfile, offers } = useP2PMarketplace();

  const profile = getTraderProfile(route.params.userId);

  const primaryTextColor = isDark ? BlueprintColors.paper : BlueprintColors.ink;
  const secondaryTextColor = isDark ? BlueprintColors.frost : BlueprintColors.graphite;
  const cardBg = isDark ? 'rgba(26, 92, 149, 0.4)' : 'rgba(248, 251, 253, 0.85)';
  const cardBorder = isDark ? 'rgba(126, 200, 227, 0.25)' : 'rgba(74, 144, 217, 0.2)';

  if (!profile) {
    return (
      <View style={[styles.container, { justifyContent: 'center', alignItems: 'center' }]}>
        <ThemedText style={{ color: primaryTextColor }}>Trader not found</ThemedText>
      </View>
    );
  }

  const traderOffers = offers.filter(o => o.userId === route.params.userId && !o.isPaused);

  const formatDate = (date: Date) => {
    return date.toLocaleDateString('en-US', { month: 'short', year: 'numeric' });
  };

  const formatLastSeen = (date: Date) => {
    const diff = Date.now() - date.getTime();
    const minutes = Math.floor(diff / 60000);
    if (minutes < 1) return 'just now';
    if (minutes < 60) return `${minutes}m ago`;
    const hours = Math.floor(minutes / 60);
    if (hours < 24) return `${hours}h ago`;
    return `${Math.floor(hours / 24)}d ago`;
  };

  return (
    <ScreenScrollView>
      <View style={styles.container}>
        <Animated.View entering={FadeInDown.delay(50).springify()}>
          <View style={[styles.profileHeader, { backgroundColor: cardBg, borderColor: cardBorder }]}>
            {Platform.OS === 'ios' ? (
              <BlurView intensity={20} tint={isDark ? 'dark' : 'light'} style={StyleSheet.absoluteFill} />
            ) : null}
            <View style={[styles.avatar, { backgroundColor: `${colors.primary}20` }]}>
              <ThemedText style={[styles.avatarText, { color: colors.primary }]}>
                {profile.username.charAt(0).toUpperCase()}
              </ThemedText>
            </View>
            <ThemedText style={[styles.username, { color: primaryTextColor }]}>
              @{profile.username}
            </ThemedText>
            <ThemedText style={[styles.memberSince, { color: secondaryTextColor }]}>
              Member since {formatDate(profile.accountCreatedAt)}
            </ThemedText>

            <View style={styles.verificationBadges}>
              {profile.emailVerified ? (
                <View style={[styles.badge, { backgroundColor: `${colors.success}15` }]}>
                  <Feather name="mail" size={12} color={colors.success} />
                  <ThemedText style={[styles.badgeText, { color: colors.success }]}>Email</ThemedText>
                </View>
              ) : null}
              {profile.phoneVerified ? (
                <View style={[styles.badge, { backgroundColor: `${colors.success}15` }]}>
                  <Feather name="phone" size={12} color={colors.success} />
                  <ThemedText style={[styles.badgeText, { color: colors.success }]}>Phone</ThemedText>
                </View>
              ) : null}
              {profile.identityVerified ? (
                <View style={[styles.badge, { backgroundColor: `${colors.success}15` }]}>
                  <Feather name="shield" size={12} color={colors.success} />
                  <ThemedText style={[styles.badgeText, { color: colors.success }]}>ID Verified</ThemedText>
                </View>
              ) : null}
            </View>
          </View>
        </Animated.View>

        <Animated.View entering={FadeInDown.delay(100).springify()}>
          <View style={[styles.statsCard, { backgroundColor: cardBg, borderColor: cardBorder }]}>
            <ThemedText style={[styles.sectionTitle, { color: primaryTextColor }]}>
              Trading Stats
            </ThemedText>
            <View style={styles.statsGrid}>
              <View style={styles.statItem}>
                <ThemedText style={[styles.statValue, { color: colors.primary }]}>
                  {profile.stats.tradesCompleted}
                </ThemedText>
                <ThemedText style={[styles.statLabel, { color: secondaryTextColor }]}>
                  Trades
                </ThemedText>
              </View>
              <View style={styles.statItem}>
                <ThemedText style={[styles.statValue, { color: colors.success }]}>
                  {profile.stats.completionRate}%
                </ThemedText>
                <ThemedText style={[styles.statLabel, { color: secondaryTextColor }]}>
                  Completion
                </ThemedText>
              </View>
              <View style={styles.statItem}>
                <ThemedText style={[styles.statValue, { color: primaryTextColor }]}>
                  {profile.stats.avgReleaseTime}m
                </ThemedText>
                <ThemedText style={[styles.statLabel, { color: secondaryTextColor }]}>
                  Avg Release
                </ThemedText>
              </View>
            </View>
          </View>
        </Animated.View>

        <Animated.View entering={FadeInDown.delay(150).springify()}>
          <View style={[styles.activityCard, { backgroundColor: cardBg, borderColor: cardBorder }]}>
            <ThemedText style={[styles.sectionTitle, { color: primaryTextColor }]}>
              Recent Activity
            </ThemedText>
            <View style={styles.activityList}>
              <View style={styles.activityRow}>
                <ThemedText style={[styles.activityLabel, { color: secondaryTextColor }]}>
                  Trades this week
                </ThemedText>
                <ThemedText style={[styles.activityValue, { color: primaryTextColor }]}>
                  {profile.stats.tradesThisWeek}
                </ThemedText>
              </View>
              <View style={styles.activityRow}>
                <ThemedText style={[styles.activityLabel, { color: secondaryTextColor }]}>
                  Trades this month
                </ThemedText>
                <ThemedText style={[styles.activityValue, { color: primaryTextColor }]}>
                  {profile.stats.tradesThisMonth}
                </ThemedText>
              </View>
              <View style={styles.activityRow}>
                <ThemedText style={[styles.activityLabel, { color: secondaryTextColor }]}>
                  Last trade
                </ThemedText>
                <ThemedText style={[styles.activityValue, { color: primaryTextColor }]}>
                  {formatLastSeen(profile.stats.lastTradeDate)}
                </ThemedText>
              </View>
            </View>
          </View>
        </Animated.View>

        <Animated.View entering={FadeInDown.delay(200).springify()}>
          <View style={[styles.breakdownCard, { backgroundColor: cardBg, borderColor: cardBorder }]}>
            <ThemedText style={[styles.sectionTitle, { color: primaryTextColor }]}>
              Trade Breakdown
            </ThemedText>
            <View style={styles.breakdownGrid}>
              <View style={styles.breakdownItem}>
                <View style={[styles.breakdownIcon, { backgroundColor: `${colors.success}15` }]}>
                  <Feather name="download" size={16} color={colors.success} />
                </View>
                <ThemedText style={[styles.breakdownValue, { color: primaryTextColor }]}>
                  {profile.stats.tradesAsBuyer}
                </ThemedText>
                <ThemedText style={[styles.breakdownLabel, { color: secondaryTextColor }]}>
                  As Buyer
                </ThemedText>
              </View>
              <View style={styles.breakdownItem}>
                <View style={[styles.breakdownIcon, { backgroundColor: `${colors.primary}15` }]}>
                  <Feather name="upload" size={16} color={colors.primary} />
                </View>
                <ThemedText style={[styles.breakdownValue, { color: primaryTextColor }]}>
                  {profile.stats.tradesAsSeller}
                </ThemedText>
                <ThemedText style={[styles.breakdownLabel, { color: secondaryTextColor }]}>
                  As Seller
                </ThemedText>
              </View>
            </View>
          </View>
        </Animated.View>

        {profile.stats.disputesTotal > 0 ? (
          <Animated.View entering={FadeInDown.delay(250).springify()}>
            <View style={[styles.disputeCard, { backgroundColor: `${colors.warning}10`, borderColor: colors.warning }]}>
              <ThemedText style={[styles.sectionTitle, { color: primaryTextColor }]}>
                Dispute History
              </ThemedText>
              <View style={styles.disputeStats}>
                <View style={styles.disputeRow}>
                  <ThemedText style={[styles.disputeLabel, { color: secondaryTextColor }]}>Total</ThemedText>
                  <ThemedText style={[styles.disputeValue, { color: primaryTextColor }]}>
                    {profile.stats.disputesTotal}
                  </ThemedText>
                </View>
                <View style={styles.disputeRow}>
                  <ThemedText style={[styles.disputeLabel, { color: secondaryTextColor }]}>Won</ThemedText>
                  <ThemedText style={[styles.disputeValue, { color: colors.success }]}>
                    {profile.stats.disputesWon}
                  </ThemedText>
                </View>
                <View style={styles.disputeRow}>
                  <ThemedText style={[styles.disputeLabel, { color: secondaryTextColor }]}>Lost</ThemedText>
                  <ThemedText style={[styles.disputeValue, { color: colors.error }]}>
                    {profile.stats.disputesLost}
                  </ThemedText>
                </View>
              </View>
            </View>
          </Animated.View>
        ) : null}

        {traderOffers.length > 0 ? (
          <Animated.View entering={FadeInUp.delay(300).springify()}>
            <Pressable
              onPress={() => navigation.navigate("BuyOffers", {})}
              style={[styles.tradeButton, { backgroundColor: colors.primary }]}
            >
              <Feather name="zap" size={20} color="#FFFFFF" />
              <Text style={styles.tradeButtonText}>
                Trade with @{profile.username}
              </Text>
            </Pressable>
          </Animated.View>
        ) : null}
      </View>
    </ScreenScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: Spacing.lg,
    gap: Spacing.md,
  },
  profileHeader: {
    borderRadius: BorderRadius.lg,
    borderWidth: 1,
    padding: Spacing.xl,
    alignItems: 'center',
    overflow: 'hidden',
  },
  avatar: {
    width: 80,
    height: 80,
    borderRadius: 40,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: Spacing.md,
  },
  avatarText: {
    fontSize: 32,
    fontWeight: '600',
  },
  username: {
    fontSize: 22,
    fontWeight: '600',
  },
  memberSince: {
    fontSize: 14,
    marginTop: Spacing.xs,
  },
  verificationBadges: {
    flexDirection: 'row',
    gap: Spacing.sm,
    marginTop: Spacing.md,
  },
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: Spacing.sm,
    paddingVertical: 4,
    borderRadius: BorderRadius.full,
  },
  badgeText: {
    fontSize: 11,
    fontWeight: '600',
  },
  statsCard: {
    borderRadius: BorderRadius.lg,
    borderWidth: 1,
    padding: Spacing.lg,
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: Spacing.md,
  },
  statsGrid: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  statItem: {
    alignItems: 'center',
  },
  statValue: {
    fontSize: 24,
    fontWeight: '600',
  },
  statLabel: {
    fontSize: 12,
    marginTop: 2,
  },
  activityCard: {
    borderRadius: BorderRadius.lg,
    borderWidth: 1,
    padding: Spacing.lg,
  },
  activityList: {
    gap: Spacing.sm,
  },
  activityRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  activityLabel: {
    fontSize: 14,
  },
  activityValue: {
    fontSize: 14,
    fontWeight: '600',
  },
  breakdownCard: {
    borderRadius: BorderRadius.lg,
    borderWidth: 1,
    padding: Spacing.lg,
  },
  breakdownGrid: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  breakdownItem: {
    alignItems: 'center',
    gap: Spacing.xs,
  },
  breakdownIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
  breakdownValue: {
    fontSize: 20,
    fontWeight: '600',
  },
  breakdownLabel: {
    fontSize: 12,
  },
  disputeCard: {
    borderRadius: BorderRadius.lg,
    borderWidth: 1,
    padding: Spacing.lg,
  },
  disputeStats: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  disputeRow: {
    alignItems: 'center',
  },
  disputeLabel: {
    fontSize: 12,
    marginBottom: 2,
  },
  disputeValue: {
    fontSize: 18,
    fontWeight: '600',
  },
  tradeButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.sm,
    paddingVertical: Spacing.lg,
    borderRadius: BorderRadius.lg,
  },
  tradeButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
});
