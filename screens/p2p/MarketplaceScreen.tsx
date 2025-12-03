import React from "react";
import { View, StyleSheet, Pressable, Platform } from "react-native";
import { BlurView } from "expo-blur";
import { Feather } from "@expo/vector-icons";
import { useNavigation } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import Animated, { FadeInDown, FadeInUp } from "react-native-reanimated";
import * as Haptics from "expo-haptics";

import { ScreenScrollView } from "@/components/ScreenScrollView";
import { ThemedText } from "@/components/ThemedText";
import { useTheme } from "@/hooks/useTheme";
import { useP2PMarketplace } from "@/contexts/P2PMarketplaceContext";
import { Spacing, BorderRadius, Colors, BlueprintColors } from "@/constants/theme";
import { P2PStackParamList } from "@/navigation/P2PStackNavigator";

type NavigationProp = NativeStackNavigationProp<P2PStackParamList>;

export default function MarketplaceScreen() {
  const navigation = useNavigation<NavigationProp>();
  const { theme, isDark } = useTheme();
  const colors = isDark ? Colors.dark : Colors.light;
  const { marketStats, activeTrades, myOffers, getUserTier, getTradeLimits } = useP2PMarketplace();

  const primaryTextColor = isDark ? BlueprintColors.paper : BlueprintColors.ink;
  const secondaryTextColor = isDark ? BlueprintColors.frost : BlueprintColors.graphite;
  const cardBg = isDark ? 'rgba(26, 92, 149, 0.4)' : 'rgba(248, 251, 253, 0.85)';
  const cardBorder = isDark ? 'rgba(126, 200, 227, 0.25)' : 'rgba(74, 144, 217, 0.2)';

  const userTier = getUserTier();
  const limits = getTradeLimits();

  const handleBuy = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    navigation.navigate("BuyOffers", {});
  };

  const handleSell = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    navigation.navigate("CreateOffer", {});
  };

  const formatNumber = (num: number) => {
    if (isNaN(num) || !isFinite(num)) return "---";
    return num.toLocaleString();
  };

  return (
    <ScreenScrollView>
      <View style={styles.container}>
        <View style={styles.header}>
          <ThemedText style={[styles.title, { color: colors.primary }]}>
            P2P Market
          </ThemedText>
          <ThemedText style={[styles.subtitle, { color: secondaryTextColor }]}>
            Buy and sell MUSD with other users
          </ThemedText>
        </View>

        {activeTrades.length > 0 ? (
          <Animated.View entering={FadeInDown.delay(50).springify()}>
            <Pressable
              onPress={() => navigation.navigate("MyTrades", { initialTab: 'active' })}
              style={({ pressed }) => [
                styles.alertBanner,
                { backgroundColor: `${colors.warning}15`, borderColor: colors.warning },
                pressed && { opacity: 0.8 },
              ]}
            >
              <Feather name="alert-circle" size={20} color={colors.warning} />
              <View style={styles.alertContent}>
                <ThemedText style={[styles.alertTitle, { color: colors.warning }]}>
                  {activeTrades.length} Active Trade{activeTrades.length > 1 ? 's' : ''}
                </ThemedText>
                <ThemedText style={[styles.alertSubtitle, { color: secondaryTextColor }]}>
                  Tap to view and manage
                </ThemedText>
              </View>
              <Feather name="chevron-right" size={20} color={colors.warning} />
            </Pressable>
          </Animated.View>
        ) : null}

        <View style={styles.mainActions}>
          <Animated.View entering={FadeInDown.delay(100).springify()} style={styles.actionCard}>
            <Pressable
              onPress={handleBuy}
              style={({ pressed }) => [
                styles.actionButton,
                { backgroundColor: colors.success, opacity: pressed ? 0.9 : 1 },
              ]}
            >
              <View style={styles.actionIcon}>
                <Feather name="download" size={28} color="#FFFFFF" />
              </View>
              <ThemedText style={styles.actionTitle}>BUY MUSD</ThemedText>
              <ThemedText style={styles.actionDesc}>
                Pay with local currency, receive dollars
              </ThemedText>
            </Pressable>
          </Animated.View>

          <Animated.View entering={FadeInDown.delay(150).springify()} style={styles.actionCard}>
            <Pressable
              onPress={handleSell}
              style={({ pressed }) => [
                styles.actionButton,
                { backgroundColor: colors.primary, opacity: pressed ? 0.9 : 1 },
              ]}
            >
              <View style={styles.actionIcon}>
                <Feather name="upload" size={28} color="#FFFFFF" />
              </View>
              <ThemedText style={styles.actionTitle}>SELL MUSD</ThemedText>
              <ThemedText style={styles.actionDesc}>
                Send dollars, receive local currency
              </ThemedText>
            </Pressable>
          </Animated.View>
        </View>

        <Animated.View 
          entering={FadeInUp.delay(200).springify()}
          style={[styles.statsCard, { backgroundColor: cardBg, borderColor: cardBorder }]}
        >
          {Platform.OS === 'ios' ? (
            <BlurView intensity={20} tint={isDark ? 'dark' : 'light'} style={StyleSheet.absoluteFill} />
          ) : null}
          <ThemedText style={[styles.statsTitle, { color: primaryTextColor }]}>
            Market Snapshot
          </ThemedText>
          
          <View style={styles.statsGrid}>
            <View style={styles.statItem}>
              <View style={[styles.statIcon, { backgroundColor: `${colors.success}15` }]}>
                <View style={[styles.onlineDot, { backgroundColor: colors.success }]} />
              </View>
              <ThemedText style={[styles.statValue, { color: primaryTextColor }]}>
                {marketStats.sellersOnline}
              </ThemedText>
              <ThemedText style={[styles.statLabel, { color: secondaryTextColor }]}>
                Sellers online
              </ThemedText>
            </View>

            <View style={styles.statItem}>
              <View style={[styles.statIcon, { backgroundColor: `${colors.primary}15` }]}>
                <View style={[styles.onlineDot, { backgroundColor: colors.primary }]} />
              </View>
              <ThemedText style={[styles.statValue, { color: primaryTextColor }]}>
                {marketStats.buyersOnline}
              </ThemedText>
              <ThemedText style={[styles.statLabel, { color: secondaryTextColor }]}>
                Buyers online
              </ThemedText>
            </View>

            <View style={styles.statItem}>
              <ThemedText style={[styles.statValue, { color: colors.success }]}>
                {"\u20A6"}{formatNumber(marketStats.bestBuyRate)}
              </ThemedText>
              <ThemedText style={[styles.statLabel, { color: secondaryTextColor }]}>
                Best buy rate
              </ThemedText>
            </View>

            <View style={styles.statItem}>
              <ThemedText style={[styles.statValue, { color: primaryTextColor }]}>
                {marketStats.tradesToday}
              </ThemedText>
              <ThemedText style={[styles.statLabel, { color: secondaryTextColor }]}>
                Trades today
              </ThemedText>
            </View>
          </View>
        </Animated.View>

        <Animated.View entering={FadeInUp.delay(250).springify()} style={styles.quickActions}>
          <Pressable
            onPress={() => navigation.navigate("MyTrades", {})}
            style={[styles.quickAction, { backgroundColor: cardBg, borderColor: cardBorder }]}
          >
            <View style={[styles.quickActionIcon, { backgroundColor: `${colors.primary}15` }]}>
              <Feather name="list" size={20} color={colors.primary} />
            </View>
            <View style={styles.quickActionText}>
              <ThemedText style={[styles.quickActionTitle, { color: primaryTextColor }]}>
                My Trades
              </ThemedText>
              <ThemedText style={[styles.quickActionDesc, { color: secondaryTextColor }]}>
                View trade history
              </ThemedText>
            </View>
            <Feather name="chevron-right" size={20} color={secondaryTextColor} />
          </Pressable>

          {myOffers.length > 0 ? (
            <Pressable
              onPress={() => navigation.navigate("CreateOffer", {})}
              style={[styles.quickAction, { backgroundColor: cardBg, borderColor: cardBorder }]}
            >
              <View style={[styles.quickActionIcon, { backgroundColor: `${colors.warning}15` }]}>
                <Feather name="tag" size={20} color={colors.warning} />
              </View>
              <View style={styles.quickActionText}>
                <ThemedText style={[styles.quickActionTitle, { color: primaryTextColor }]}>
                  My Offers ({myOffers.length})
                </ThemedText>
                <ThemedText style={[styles.quickActionDesc, { color: secondaryTextColor }]}>
                  Manage your listings
                </ThemedText>
              </View>
              <Feather name="chevron-right" size={20} color={secondaryTextColor} />
            </Pressable>
          ) : null}
        </Animated.View>

        <Animated.View 
          entering={FadeInUp.delay(300).springify()}
          style={[styles.tierCard, { backgroundColor: cardBg, borderColor: cardBorder }]}
        >
          <View style={styles.tierHeader}>
            <ThemedText style={[styles.tierTitle, { color: primaryTextColor }]}>
              Your Trading Tier
            </ThemedText>
            <View style={[styles.tierBadge, { backgroundColor: `${colors.primary}15` }]}>
              <ThemedText style={[styles.tierBadgeText, { color: colors.primary }]}>
                {userTier.toUpperCase()}
              </ThemedText>
            </View>
          </View>
          <View style={styles.tierLimits}>
            <View style={styles.tierLimit}>
              <ThemedText style={[styles.tierLimitLabel, { color: secondaryTextColor }]}>
                Max per trade
              </ThemedText>
              <ThemedText style={[styles.tierLimitValue, { color: primaryTextColor }]}>
                ${formatNumber(limits.maxPerTrade)}
              </ThemedText>
            </View>
            <View style={styles.tierLimit}>
              <ThemedText style={[styles.tierLimitLabel, { color: secondaryTextColor }]}>
                Active trades
              </ThemedText>
              <ThemedText style={[styles.tierLimitValue, { color: primaryTextColor }]}>
                {limits.maxActiveTrades}
              </ThemedText>
            </View>
          </View>
        </Animated.View>
      </View>
    </ScreenScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: Spacing.lg,
    gap: Spacing.lg,
  },
  header: {
    gap: Spacing.xs,
  },
  title: {
    fontSize: 28,
    fontWeight: '300',
    letterSpacing: -0.5,
  },
  subtitle: {
    fontSize: 15,
  },
  alertBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: Spacing.md,
    borderRadius: BorderRadius.lg,
    borderWidth: 1,
    gap: Spacing.md,
  },
  alertContent: {
    flex: 1,
  },
  alertTitle: {
    fontSize: 15,
    fontWeight: '600',
  },
  alertSubtitle: {
    fontSize: 13,
  },
  mainActions: {
    flexDirection: 'row',
    gap: Spacing.md,
  },
  actionCard: {
    flex: 1,
  },
  actionButton: {
    padding: Spacing.lg,
    borderRadius: BorderRadius.lg,
    alignItems: 'center',
    gap: Spacing.sm,
  },
  actionIcon: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: 'rgba(255,255,255,0.2)',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: Spacing.xs,
  },
  actionTitle: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '700',
    letterSpacing: 0.5,
  },
  actionDesc: {
    color: 'rgba(255,255,255,0.8)',
    fontSize: 12,
    textAlign: 'center',
  },
  statsCard: {
    borderRadius: BorderRadius.lg,
    borderWidth: 1,
    padding: Spacing.lg,
    overflow: 'hidden',
  },
  statsTitle: {
    fontSize: 15,
    fontWeight: '600',
    marginBottom: Spacing.md,
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  statItem: {
    width: '50%',
    paddingVertical: Spacing.sm,
    alignItems: 'center',
  },
  statIcon: {
    width: 32,
    height: 32,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: Spacing.xs,
  },
  onlineDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
  },
  statValue: {
    fontSize: 18,
    fontWeight: '600',
  },
  statLabel: {
    fontSize: 12,
    marginTop: 2,
  },
  quickActions: {
    gap: Spacing.sm,
  },
  quickAction: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: Spacing.md,
    borderRadius: BorderRadius.lg,
    borderWidth: 1,
    gap: Spacing.md,
  },
  quickActionIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
  quickActionText: {
    flex: 1,
  },
  quickActionTitle: {
    fontSize: 15,
    fontWeight: '600',
  },
  quickActionDesc: {
    fontSize: 13,
  },
  tierCard: {
    borderRadius: BorderRadius.lg,
    borderWidth: 1,
    padding: Spacing.lg,
  },
  tierHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.md,
  },
  tierTitle: {
    fontSize: 15,
    fontWeight: '600',
  },
  tierBadge: {
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.xs,
    borderRadius: BorderRadius.full,
  },
  tierBadgeText: {
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 0.5,
  },
  tierLimits: {
    flexDirection: 'row',
    gap: Spacing.lg,
  },
  tierLimit: {
    flex: 1,
  },
  tierLimitLabel: {
    fontSize: 12,
  },
  tierLimitValue: {
    fontSize: 16,
    fontWeight: '600',
    marginTop: 2,
  },
});
