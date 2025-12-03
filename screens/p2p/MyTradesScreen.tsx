import React, { useState, useMemo } from "react";
import { View, StyleSheet, Pressable } from "react-native";
import { Feather } from "@expo/vector-icons";
import { useNavigation, useRoute, RouteProp } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import Animated, { FadeInDown } from "react-native-reanimated";

import { ScreenScrollView } from "@/components/ScreenScrollView";
import { ThemedText } from "@/components/ThemedText";
import { useTheme } from "@/hooks/useTheme";
import { useP2PMarketplace, Trade, TradeStatus } from "@/contexts/P2PMarketplaceContext";
import { Spacing, BorderRadius, Colors, BlueprintColors } from "@/constants/theme";
import { P2PStackParamList } from "@/navigation/P2PStackNavigator";

type NavigationProp = NativeStackNavigationProp<P2PStackParamList>;
type RouteType = RouteProp<P2PStackParamList, 'MyTrades'>;

type TabType = 'active' | 'completed' | 'cancelled' | 'disputed';

const TABS: { id: TabType; label: string }[] = [
  { id: 'active', label: 'Active' },
  { id: 'completed', label: 'Completed' },
  { id: 'cancelled', label: 'Cancelled' },
  { id: 'disputed', label: 'Disputed' },
];

export default function MyTradesScreen() {
  const navigation = useNavigation<NavigationProp>();
  const route = useRoute<RouteType>();
  const { theme, isDark } = useTheme();
  const colors = isDark ? Colors.dark : Colors.light;
  const { trades } = useP2PMarketplace();

  const [activeTab, setActiveTab] = useState<TabType>(route.params?.initialTab || 'active');

  const primaryTextColor = isDark ? BlueprintColors.paper : BlueprintColors.ink;
  const secondaryTextColor = isDark ? BlueprintColors.frost : BlueprintColors.graphite;
  const cardBg = isDark ? 'rgba(26, 92, 149, 0.4)' : 'rgba(248, 251, 253, 0.85)';
  const cardBorder = isDark ? 'rgba(126, 200, 227, 0.25)' : 'rgba(74, 144, 217, 0.2)';

  const filteredTrades = useMemo(() => {
    return trades.filter(trade => {
      switch (activeTab) {
        case 'active':
          return ['initiated', 'payment_pending', 'payment_sent'].includes(trade.status);
        case 'completed':
          return trade.status === 'completed';
        case 'cancelled':
          return trade.status === 'cancelled';
        case 'disputed':
          return trade.status === 'disputed';
        default:
          return true;
      }
    });
  }, [trades, activeTab]);

  const getStatusColor = (status: TradeStatus) => {
    switch (status) {
      case 'payment_pending': return colors.warning;
      case 'payment_sent': return colors.primary;
      case 'completed': return colors.success;
      case 'cancelled': return colors.error;
      case 'disputed': return colors.error;
      default: return secondaryTextColor;
    }
  };

  const getStatusLabel = (trade: Trade) => {
    const isBuyer = trade.buyerId === 'current';
    switch (trade.status) {
      case 'payment_pending': return isBuyer ? 'Send Payment' : 'Awaiting Payment';
      case 'payment_sent': return isBuyer ? 'Awaiting Confirmation' : 'Confirm Receipt';
      case 'completed': return 'Completed';
      case 'cancelled': return 'Cancelled';
      case 'disputed': return 'Disputed';
      default: return trade.status;
    }
  };

  const formatDate = (date?: Date) => {
    if (!date) return '';
    const now = new Date();
    const diff = now.getTime() - date.getTime();
    
    if (diff < 60000) return 'Just now';
    if (diff < 3600000) return `${Math.floor(diff / 60000)}m ago`;
    if (diff < 86400000) return `${Math.floor(diff / 3600000)}h ago`;
    
    return date.toLocaleDateString();
  };

  const renderTrade = (trade: Trade, index: number) => {
    const isBuyer = trade.buyerId === 'current';
    const counterparty = isBuyer ? trade.sellerUsername : trade.buyerUsername;

    return (
      <Animated.View 
        key={trade.id}
        entering={FadeInDown.delay(index * 50).springify()}
      >
        <Pressable
          onPress={() => navigation.navigate("Trade", { tradeId: trade.id })}
          style={({ pressed }) => [
            styles.tradeCard,
            { backgroundColor: cardBg, borderColor: cardBorder },
            pressed && { opacity: 0.8 },
          ]}
        >
          <View style={styles.tradeHeader}>
            <View style={styles.tradeType}>
              <View style={[
                styles.typeIcon,
                { backgroundColor: isBuyer ? `${colors.success}15` : `${colors.primary}15` }
              ]}>
                <Feather 
                  name={isBuyer ? 'download' : 'upload'} 
                  size={16} 
                  color={isBuyer ? colors.success : colors.primary} 
                />
              </View>
              <View>
                <ThemedText style={[styles.tradeTitle, { color: primaryTextColor }]}>
                  {isBuyer ? 'Bought' : 'Sold'} ${trade.amount}
                </ThemedText>
                <ThemedText style={[styles.tradeCounterparty, { color: secondaryTextColor }]}>
                  {isBuyer ? 'from' : 'to'} @{counterparty}
                </ThemedText>
              </View>
            </View>
            <View style={[styles.statusBadge, { backgroundColor: `${getStatusColor(trade.status)}15` }]}>
              <ThemedText style={[styles.statusText, { color: getStatusColor(trade.status) }]}>
                {getStatusLabel(trade)}
              </ThemedText>
            </View>
          </View>

          <View style={styles.tradeDetails}>
            <View style={styles.detailRow}>
              <ThemedText style={[styles.detailLabel, { color: secondaryTextColor }]}>Rate</ThemedText>
              <ThemedText style={[styles.detailValue, { color: primaryTextColor }]}>
                {"\u20A6"}{trade.rate}/$1
              </ThemedText>
            </View>
            <View style={styles.detailRow}>
              <ThemedText style={[styles.detailLabel, { color: secondaryTextColor }]}>Total</ThemedText>
              <ThemedText style={[styles.detailValue, { color: primaryTextColor }]}>
                {"\u20A6"}{trade.localAmount.toLocaleString()}
              </ThemedText>
            </View>
          </View>

          <View style={styles.tradeFooter}>
            <ThemedText style={[styles.tradeTime, { color: secondaryTextColor }]}>
              {formatDate(trade.timeline.initiated)}
            </ThemedText>
            <Feather name="chevron-right" size={18} color={secondaryTextColor} />
          </View>
        </Pressable>
      </Animated.View>
    );
  };

  return (
    <ScreenScrollView>
      <View style={styles.container}>
        <View style={styles.tabs}>
          {TABS.map(tab => {
            const count = trades.filter(t => {
              switch (tab.id) {
                case 'active': return ['initiated', 'payment_pending', 'payment_sent'].includes(t.status);
                case 'completed': return t.status === 'completed';
                case 'cancelled': return t.status === 'cancelled';
                case 'disputed': return t.status === 'disputed';
                default: return false;
              }
            }).length;

            return (
              <Pressable
                key={tab.id}
                onPress={() => setActiveTab(tab.id)}
                style={[
                  styles.tab,
                  activeTab === tab.id && { backgroundColor: `${colors.primary}15`, borderColor: colors.primary },
                  activeTab !== tab.id && { borderColor: cardBorder },
                ]}
              >
                <ThemedText style={[
                  styles.tabText,
                  { color: activeTab === tab.id ? colors.primary : secondaryTextColor },
                ]}>
                  {tab.label}
                </ThemedText>
                {count > 0 ? (
                  <View style={[
                    styles.tabBadge,
                    { backgroundColor: activeTab === tab.id ? colors.primary : secondaryTextColor },
                  ]}>
                    <ThemedText style={styles.tabBadgeText}>{count}</ThemedText>
                  </View>
                ) : null}
              </Pressable>
            );
          })}
        </View>

        <View style={styles.tradesList}>
          {filteredTrades.length === 0 ? (
            <View style={styles.emptyState}>
              <Feather name="inbox" size={48} color={secondaryTextColor} />
              <ThemedText style={[styles.emptyTitle, { color: primaryTextColor }]}>
                No {activeTab} trades
              </ThemedText>
              <ThemedText style={[styles.emptySubtitle, { color: secondaryTextColor }]}>
                {activeTab === 'active' 
                  ? 'Start a new trade from the marketplace'
                  : 'Your trade history will appear here'}
              </ThemedText>
            </View>
          ) : (
            filteredTrades.map((trade, index) => renderTrade(trade, index))
          )}
        </View>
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
  tabs: {
    flexDirection: 'row',
    gap: Spacing.xs,
  },
  tab: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
    paddingVertical: Spacing.sm,
    borderRadius: BorderRadius.md,
    borderWidth: 1,
  },
  tabText: {
    fontSize: 12,
    fontWeight: '600',
  },
  tabBadge: {
    minWidth: 18,
    height: 18,
    borderRadius: 9,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 4,
  },
  tabBadgeText: {
    color: '#FFFFFF',
    fontSize: 10,
    fontWeight: '700',
  },
  tradesList: {
    gap: Spacing.md,
  },
  tradeCard: {
    borderRadius: BorderRadius.lg,
    borderWidth: 1,
    padding: Spacing.md,
  },
  tradeHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: Spacing.sm,
  },
  tradeType: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  typeIcon: {
    width: 36,
    height: 36,
    borderRadius: 18,
    justifyContent: 'center',
    alignItems: 'center',
  },
  tradeTitle: {
    fontSize: 16,
    fontWeight: '600',
  },
  tradeCounterparty: {
    fontSize: 13,
  },
  statusBadge: {
    paddingHorizontal: Spacing.sm,
    paddingVertical: 4,
    borderRadius: BorderRadius.sm,
  },
  statusText: {
    fontSize: 11,
    fontWeight: '600',
  },
  tradeDetails: {
    flexDirection: 'row',
    gap: Spacing.xl,
    marginBottom: Spacing.sm,
    paddingLeft: 48,
  },
  detailRow: {
    gap: 2,
  },
  detailLabel: {
    fontSize: 11,
  },
  detailValue: {
    fontSize: 13,
    fontWeight: '600',
  },
  tradeFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: Spacing.sm,
    borderTopWidth: 1,
    borderTopColor: 'rgba(128,128,128,0.1)',
  },
  tradeTime: {
    fontSize: 12,
  },
  emptyState: {
    alignItems: 'center',
    paddingVertical: Spacing.xxl,
    gap: Spacing.md,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: '600',
  },
  emptySubtitle: {
    fontSize: 14,
    textAlign: 'center',
  },
});
