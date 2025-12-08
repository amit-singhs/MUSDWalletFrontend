import React from "react";
import { View, StyleSheet, Pressable, FlatList } from "react-native";
import { Feather } from "@expo/vector-icons";
import { useNavigation } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import Animated, { FadeInDown } from "react-native-reanimated";
import * as Haptics from "expo-haptics";

import { ScreenScrollView } from "@/components/ScreenScrollView";
import { ThemedText } from "@/components/ThemedText";
import { useTheme } from "@/hooks/useTheme";
import { useP2PMarketplace } from "@/contexts/P2PMarketplaceContext";
import { Spacing, BorderRadius, Colors } from "@/constants/theme";
import { P2PStackParamList } from "@/navigation/P2PStackNavigator";

type NavigationProp = NativeStackNavigationProp<P2PStackParamList>;

export default function MarketplaceScreen() {
  const navigation = useNavigation<NavigationProp>();
  const { theme } = useTheme();
  const colors = Colors.dark;
  const { activeTrades } = useP2PMarketplace();

  const handleBuy = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    navigation.navigate("BuyOffers", {});
  };

  const handleSell = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    navigation.navigate("SellOffers", {});
  };

  const renderActiveTrade = ({ item, index }: { item: any; index: number }) => (
    <Pressable
      onPress={() => navigation.navigate("MyTrades", { initialTab: 'active' })}
      style={({ pressed }) => [
        styles.tradeItem,
        { 
          backgroundColor: `${colors.primary}08`,
          borderColor: colors.border,
          opacity: pressed ? 0.8 : 1
        }
      ]}
    >
      <View style={styles.tradeLeft}>
        <ThemedText style={[styles.tradeType, { color: theme.text }]}>
          {item.type === 'buy' ? 'Buy' : 'Sell'} ${item.amount.toFixed(2)}
        </ThemedText>
        <ThemedText style={[styles.tradeStatus, { color: theme.textSecondary }]}>
          {item.status} • {item.timestamp}
        </ThemedText>
      </View>
      <Feather name="chevron-right" size={16} color={theme.textSecondary} />
    </Pressable>
  );

  return (
    <ScreenScrollView>
      <View style={styles.container}>
        <View style={styles.header}>
          <ThemedText 
            style={[styles.title, { color: colors.primary }]}
            numberOfLines={1}
            ellipsizeMode="tail"
          >
            P2P Market
          </ThemedText>
          <ThemedText style={[styles.subtitle, { color: theme.textSecondary }]}>
            Buy and sell MUSD with other users
          </ThemedText>
        </View>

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
                Pay with local currency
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
                Receive local currency
              </ThemedText>
            </Pressable>
          </Animated.View>
        </View>

        {activeTrades.length > 0 && (
          <Animated.View entering={FadeInDown.delay(200).springify()} style={styles.activeTradesSection}>
            <ThemedText style={[styles.activeSectionTitle, { color: theme.text }]}>
              Active Trades
            </ThemedText>
            <FlatList
              data={activeTrades}
              renderItem={renderActiveTrade}
              keyExtractor={(item, index) => `${item.id}-${index}`}
              scrollEnabled={false}
              ItemSeparatorComponent={() => <View style={{ height: Spacing.sm }} />}
            />
          </Animated.View>
        )}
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
    overflow: 'hidden',
  },
  title: {
    fontSize: 28,
    fontWeight: '300',
    letterSpacing: -0.5,
    flexShrink: 1,
  },
  subtitle: {
    fontSize: 15,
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
  activeTradesSection: {
    gap: Spacing.md,
  },
  activeSectionTitle: {
    fontSize: 18,
    fontWeight: '600',
  },
  tradeItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: Spacing.md,
    borderRadius: BorderRadius.lg,
    borderWidth: 1,
  },
  tradeLeft: {
    flex: 1,
  },
  tradeType: {
    fontSize: 15,
    fontWeight: '600',
  },
  tradeStatus: {
    fontSize: 13,
    marginTop: 4,
  },
});
