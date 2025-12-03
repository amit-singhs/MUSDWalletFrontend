import React, { useState, useMemo } from "react";
import { View, StyleSheet, Pressable, TextInput, Platform, Modal, Text } from "react-native";
import { BlurView } from "expo-blur";
import { Feather } from "@expo/vector-icons";
import { useNavigation, useRoute, RouteProp } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import Animated, { FadeInDown } from "react-native-reanimated";
import * as Haptics from "expo-haptics";

import { ScreenScrollView } from "@/components/ScreenScrollView";
import { ThemedText } from "@/components/ThemedText";
import { useTheme } from "@/hooks/useTheme";
import { useP2PMarketplace, P2POffer, PaymentMethod } from "@/contexts/P2PMarketplaceContext";
import { useApp } from "@/contexts/AppContext";
import { Spacing, BorderRadius, Colors, BlueprintColors } from "@/constants/theme";
import { P2PStackParamList } from "@/navigation/P2PStackNavigator";

type NavigationProp = NativeStackNavigationProp<P2PStackParamList>;
type RouteType = RouteProp<P2PStackParamList, 'SellOffers'>;

const PAYMENT_METHOD_LABELS: Record<PaymentMethod, string> = {
  bank_transfer: 'Bank Transfer',
  mobile_money: 'Mobile Money',
  cash: 'Cash',
};

const PAYMENT_METHOD_ICONS: Record<PaymentMethod, keyof typeof Feather.glyphMap> = {
  bank_transfer: 'credit-card',
  mobile_money: 'smartphone',
  cash: 'dollar-sign',
};

type SortOption = 'rate' | 'speed' | 'trades' | 'online';

export default function SellOffersScreen() {
  const navigation = useNavigation<NavigationProp>();
  const route = useRoute<RouteType>();
  const { theme, isDark } = useTheme();
  const colors = isDark ? Colors.dark : Colors.light;
  const { offers, meetsRequirements, getQualifyingOffers, currentUser, initiateTrade, getTradeLimits } = useP2PMarketplace();
  const { walletBalance } = useApp();

  const [amount, setAmount] = useState(route.params?.amount?.toString() || '');
  const [showOnlyQualifying, setShowOnlyQualifying] = useState(true);
  const [sortBy, setSortBy] = useState<SortOption>('rate');
  const [selectedOffer, setSelectedOffer] = useState<P2POffer | null>(null);
  const [showTradeModal, setShowTradeModal] = useState(false);

  const primaryTextColor = isDark ? BlueprintColors.paper : BlueprintColors.ink;
  const secondaryTextColor = isDark ? BlueprintColors.frost : BlueprintColors.graphite;
  const cardBg = isDark ? 'rgba(26, 92, 149, 0.4)' : 'rgba(248, 251, 253, 0.85)';
  const cardBorder = isDark ? 'rgba(126, 200, 227, 0.25)' : 'rgba(74, 144, 217, 0.2)';

  const buyOffers = useMemo(() => {
    return offers.filter(o => o.type === 'buy' && !o.isPaused);
  }, [offers]);

  const filteredOffers = useMemo(() => {
    let result = buyOffers;
    
    if (showOnlyQualifying) {
      result = getQualifyingOffers(result);
    }
    
    const amountNum = parseFloat(amount) || 0;
    if (amountNum > 0) {
      result = result.filter(o => o.availableAmount >= amountNum);
    }
    
    result.sort((a, b) => {
      switch (sortBy) {
        case 'rate': return b.rate - a.rate;
        case 'speed': return a.avgReleaseTime - b.avgReleaseTime;
        case 'online': return (b.isOnline ? 1 : 0) - (a.isOnline ? 1 : 0);
        default: return 0;
      }
    });
    
    return result;
  }, [buyOffers, showOnlyQualifying, amount, sortBy, getQualifyingOffers]);

  const qualifyingCount = getQualifyingOffers(buyOffers).length;
  const limits = getTradeLimits();

  const handleSelectOffer = (offer: P2POffer) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setSelectedOffer(offer);
    setShowTradeModal(true);
  };

  const handleStartTrade = () => {
    if (!selectedOffer) return;
    
    const tradeAmount = parseFloat(amount) || selectedOffer.availableAmount;
    const finalAmount = Math.min(tradeAmount, selectedOffer.availableAmount, limits.maxPerTrade, walletBalance);
    const trade = initiateTrade(selectedOffer, finalAmount);
    
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    setShowTradeModal(false);
    navigation.navigate("Trade", { tradeId: trade.id });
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

  const getRequirementsMissing = (offer: P2POffer) => {
    const missing: string[] = [];
    const user = currentUser;
    const req = offer.requirements;
    const accountAgeDays = Math.floor((Date.now() - user.accountCreatedAt.getTime()) / (24 * 60 * 60 * 1000));
    
    if (req.emailVerified && !user.emailVerified) missing.push('Email verified');
    if (req.phoneVerified && !user.phoneVerified) missing.push('Phone verified');
    if (req.identityVerified && !user.identityVerified) missing.push('Identity verified');
    if (user.stats.tradesCompleted < req.minTrades) missing.push(`${req.minTrades}+ trades (you: ${user.stats.tradesCompleted})`);
    if (req.minCompletionRate > 0 && user.stats.completionRate < req.minCompletionRate) missing.push(`${req.minCompletionRate}%+ completion`);
    if (accountAgeDays < req.minAccountAgeDays) missing.push(`${req.minAccountAgeDays}+ days account age`);
    
    return missing;
  };

  const renderOffer = (offer: P2POffer, index: number) => {
    const qualifies = meetsRequirements(offer.requirements);
    const missing = getRequirementsMissing(offer);
    const amountNum = parseFloat(amount) || 0;
    const localTotal = amountNum > 0 ? amountNum * offer.rate : 0;

    return (
      <Animated.View 
        key={offer.id}
        entering={FadeInDown.delay(index * 50).springify()}
      >
        <Pressable
          onPress={() => qualifies ? handleSelectOffer(offer) : null}
          style={({ pressed }) => [
            styles.offerCard,
            { backgroundColor: cardBg, borderColor: cardBorder },
            !qualifies && styles.offerCardDisabled,
            pressed && qualifies && { opacity: 0.8 },
          ]}
        >
          <View style={styles.offerHeader}>
            <Pressable 
              onPress={() => navigation.navigate("TraderProfile", { userId: offer.userId })}
              style={styles.traderInfo}
            >
              <View style={[styles.avatar, { backgroundColor: `${colors.primary}20` }]}>
                <ThemedText style={[styles.avatarText, { color: colors.primary }]}>
                  {offer.username.charAt(0).toUpperCase()}
                </ThemedText>
              </View>
              <View>
                <ThemedText style={[styles.username, { color: primaryTextColor }]}>
                  @{offer.username}
                </ThemedText>
                <View style={styles.traderStats}>
                  <ThemedText style={[styles.statText, { color: secondaryTextColor }]}>
                    {offer.avgReleaseTime} trades
                  </ThemedText>
                  <View style={[styles.dot, { backgroundColor: secondaryTextColor }]} />
                  <ThemedText style={[styles.statText, { color: colors.success }]}>
                    99%
                  </ThemedText>
                </View>
              </View>
            </Pressable>
            
            <View style={styles.onlineStatus}>
              {offer.isOnline ? (
                <View style={styles.onlineIndicator}>
                  <View style={[styles.onlineDot, { backgroundColor: colors.success }]} />
                  <ThemedText style={[styles.onlineText, { color: colors.success }]}>
                    Online
                  </ThemedText>
                </View>
              ) : (
                <ThemedText style={[styles.lastSeenText, { color: secondaryTextColor }]}>
                  {formatLastSeen(offer.lastSeen)}
                </ThemedText>
              )}
            </View>
          </View>

          <View style={styles.offerDetails}>
            <View style={styles.rateRow}>
              <ThemedText style={[styles.rateLabel, { color: secondaryTextColor }]}>
                Rate
              </ThemedText>
              <ThemedText style={[styles.rateValue, { color: primaryTextColor }]}>
                {"\u20A6"}{offer.rate.toLocaleString()}/$1
              </ThemedText>
            </View>
            
            <View style={styles.rateRow}>
              <ThemedText style={[styles.rateLabel, { color: secondaryTextColor }]}>
                Wants to buy
              </ThemedText>
              <ThemedText style={[styles.rateValue, { color: primaryTextColor }]}>
                ${offer.availableAmount.toFixed(2)}
              </ThemedText>
            </View>
            
            {localTotal > 0 ? (
              <View style={styles.rateRow}>
                <ThemedText style={[styles.rateLabel, { color: secondaryTextColor }]}>
                  You receive
                </ThemedText>
                <ThemedText style={[styles.totalValue, { color: colors.success }]}>
                  {"\u20A6"}{localTotal.toLocaleString()}
                </ThemedText>
              </View>
            ) : null}
            
            <View style={styles.paymentMethods}>
              {offer.paymentMethods.map(method => (
                <View key={method} style={[styles.methodBadge, { backgroundColor: `${colors.primary}10` }]}>
                  <Feather name={PAYMENT_METHOD_ICONS[method]} size={12} color={colors.primary} />
                  <ThemedText style={[styles.methodText, { color: colors.primary }]}>
                    {PAYMENT_METHOD_LABELS[method]}
                  </ThemedText>
                </View>
              ))}
            </View>
          </View>

          {qualifies ? (
            <View style={[styles.offerAction, { backgroundColor: colors.primary }]}>
              <ThemedText style={styles.actionText}>Sell to This Buyer</ThemedText>
              <Feather name="arrow-right" size={16} color="#FFFFFF" />
            </View>
          ) : (
            <View style={styles.requirementsSection}>
              <ThemedText style={[styles.requirementsTitle, { color: colors.warning }]}>
                <Feather name="lock" size={12} /> Requirements not met
              </ThemedText>
              {missing.slice(0, 2).map((req, i) => (
                <ThemedText key={i} style={[styles.requirementItem, { color: secondaryTextColor }]}>
                  {"\u2717"} {req}
                </ThemedText>
              ))}
              {missing.length > 2 ? (
                <ThemedText style={[styles.requirementMore, { color: secondaryTextColor }]}>
                  +{missing.length - 2} more
                </ThemedText>
              ) : null}
            </View>
          )}
        </Pressable>
      </Animated.View>
    );
  };

  const insufficientBalance = parseFloat(amount) > walletBalance;

  return (
    <ScreenScrollView>
      <View style={styles.container}>
        <View style={[styles.amountInput, { backgroundColor: cardBg, borderColor: cardBorder }]}>
          <ThemedText style={[styles.inputLabel, { color: secondaryTextColor }]}>
            I want to sell:
          </ThemedText>
          <View style={styles.inputRow}>
            <ThemedText style={[styles.currencySymbol, { color: primaryTextColor }]}>$</ThemedText>
            <TextInput
              style={[styles.input, { color: primaryTextColor }]}
              value={amount}
              onChangeText={setAmount}
              keyboardType="decimal-pad"
              placeholder="0"
              placeholderTextColor={secondaryTextColor}
            />
            <ThemedText style={[styles.musdLabel, { color: secondaryTextColor }]}>MUSD</ThemedText>
          </View>
          <ThemedText style={[styles.balanceHint, { color: secondaryTextColor }]}>
            Your balance: ${walletBalance.toFixed(2)}
          </ThemedText>
          {insufficientBalance ? (
            <ThemedText style={[styles.limitWarning, { color: colors.error }]}>
              Insufficient balance
            </ThemedText>
          ) : parseFloat(amount) > limits.maxPerTrade ? (
            <ThemedText style={[styles.limitWarning, { color: colors.warning }]}>
              Max ${limits.maxPerTrade} per trade for your tier
            </ThemedText>
          ) : null}
        </View>

        <Pressable
          onPress={() => navigation.navigate("CreateOffer", { offerType: 'sell' })}
          style={[styles.createOfferBanner, { backgroundColor: `${colors.primary}15`, borderColor: colors.primary }]}
        >
          <Feather name="plus-circle" size={20} color={colors.primary} />
          <View style={styles.bannerContent}>
            <ThemedText style={[styles.bannerTitle, { color: colors.primary }]}>
              Create Your Own Sell Offer
            </ThemedText>
            <ThemedText style={[styles.bannerDesc, { color: secondaryTextColor }]}>
              Set your own rate and wait for buyers
            </ThemedText>
          </View>
          <Feather name="chevron-right" size={20} color={colors.primary} />
        </Pressable>

        <View style={styles.filterRow}>
          <Pressable
            onPress={() => setShowOnlyQualifying(!showOnlyQualifying)}
            style={[
              styles.filterToggle,
              { backgroundColor: showOnlyQualifying ? `${colors.primary}15` : 'transparent', borderColor: cardBorder },
            ]}
          >
            <Feather 
              name={showOnlyQualifying ? "check-square" : "square"} 
              size={16} 
              color={showOnlyQualifying ? colors.primary : secondaryTextColor} 
            />
            <ThemedText style={[styles.filterText, { color: showOnlyQualifying ? colors.primary : secondaryTextColor }]}>
              Only available to me
            </ThemedText>
          </Pressable>

          <View style={styles.sortOptions}>
            {(['rate', 'speed'] as SortOption[]).map(option => (
              <Pressable
                key={option}
                onPress={() => setSortBy(option)}
                style={[
                  styles.sortOption,
                  { backgroundColor: sortBy === option ? `${colors.primary}15` : 'transparent' },
                ]}
              >
                <ThemedText style={[
                  styles.sortText,
                  { color: sortBy === option ? colors.primary : secondaryTextColor },
                ]}>
                  {option === 'rate' ? 'Best Rate' : 'Fastest'}
                </ThemedText>
              </Pressable>
            ))}
          </View>
        </View>

        <View style={styles.offerCount}>
          <ThemedText style={[styles.offerCountText, { color: secondaryTextColor }]}>
            {filteredOffers.length} buyer{filteredOffers.length !== 1 ? 's' : ''} {showOnlyQualifying ? 'available to you' : 'total'}
            {!showOnlyQualifying && qualifyingCount < buyOffers.length ? (
              ` (${buyOffers.length - qualifyingCount} have requirements you don't meet)`
            ) : ''}
          </ThemedText>
        </View>

        <View style={styles.offersList}>
          {filteredOffers.map((offer, index) => renderOffer(offer, index))}
        </View>

        {filteredOffers.length === 0 ? (
          <View style={styles.emptyState}>
            <Feather name="users" size={48} color={secondaryTextColor} />
            <ThemedText style={[styles.emptyTitle, { color: primaryTextColor }]}>
              No buyers found
            </ThemedText>
            <ThemedText style={[styles.emptyDesc, { color: secondaryTextColor }]}>
              {showOnlyQualifying 
                ? "Try showing all offers or create your own sell offer"
                : "No buyers are looking for MUSD right now. Create your own sell offer!"}
            </ThemedText>
          </View>
        ) : null}

        <Animated.View 
          entering={FadeInDown.delay(200).springify()}
          style={styles.createOfferSection}
        >
          <Pressable
            onPress={() => {
              Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
              navigation.navigate("CreateOffer", { offerType: 'sell' });
            }}
            style={({ pressed }) => [
              styles.createOfferCard,
              { backgroundColor: cardBg, borderColor: cardBorder },
              pressed && { opacity: 0.8 },
            ]}
          >
            <View style={[styles.createOfferIcon, { backgroundColor: `${colors.primary}15` }]}>
              <Feather name="plus-circle" size={24} color={colors.primary} />
            </View>
            <View style={styles.createOfferContent}>
              <ThemedText style={[styles.createOfferTitle, { color: primaryTextColor }]}>
                Create Your Own Offer
              </ThemedText>
              <ThemedText style={[styles.createOfferDesc, { color: secondaryTextColor }]}>
                Set your own rate and wait for buyers to come to you
              </ThemedText>
            </View>
            <Feather name="chevron-right" size={20} color={secondaryTextColor} />
          </Pressable>
        </Animated.View>
      </View>

      <Modal
        visible={showTradeModal}
        transparent
        animationType="fade"
        onRequestClose={() => setShowTradeModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={[styles.modalContent, { backgroundColor: isDark ? BlueprintColors.midnight : BlueprintColors.paper, borderColor: cardBorder }]}>
            {selectedOffer ? (
              <>
                <ThemedText style={[styles.modalTitle, { color: primaryTextColor }]}>
                  Sell to @{selectedOffer.username}
                </ThemedText>
                
                <View style={styles.modalDetails}>
                  <View style={styles.modalRow}>
                    <ThemedText style={[styles.modalLabel, { color: secondaryTextColor }]}>Amount</ThemedText>
                    <ThemedText style={[styles.modalValue, { color: primaryTextColor }]}>
                      ${Math.min(parseFloat(amount) || selectedOffer.availableAmount, walletBalance).toFixed(2)}
                    </ThemedText>
                  </View>
                  <View style={styles.modalRow}>
                    <ThemedText style={[styles.modalLabel, { color: secondaryTextColor }]}>Rate</ThemedText>
                    <ThemedText style={[styles.modalValue, { color: primaryTextColor }]}>
                      {"\u20A6"}{selectedOffer.rate}/$1
                    </ThemedText>
                  </View>
                  <View style={styles.modalRow}>
                    <ThemedText style={[styles.modalLabel, { color: secondaryTextColor }]}>You receive</ThemedText>
                    <ThemedText style={[styles.modalValue, { color: colors.success }]}>
                      {"\u20A6"}{(Math.min(parseFloat(amount) || selectedOffer.availableAmount, walletBalance) * selectedOffer.rate).toLocaleString()}
                    </ThemedText>
                  </View>
                  <View style={styles.modalRow}>
                    <ThemedText style={[styles.modalLabel, { color: secondaryTextColor }]}>Payment</ThemedText>
                    <ThemedText style={[styles.modalValue, { color: primaryTextColor }]}>
                      {PAYMENT_METHOD_LABELS[selectedOffer.paymentMethods[0]]}
                    </ThemedText>
                  </View>
                </View>

                {selectedOffer.terms ? (
                  <View style={[styles.termsBox, { backgroundColor: `${colors.primary}10`, borderColor: cardBorder }]}>
                    <ThemedText style={[styles.termsLabel, { color: colors.primary }]}>
                      Buyer's terms:
                    </ThemedText>
                    <ThemedText style={[styles.termsText, { color: primaryTextColor }]}>
                      {selectedOffer.terms}
                    </ThemedText>
                  </View>
                ) : null}

                <View style={[styles.escrowNote, { backgroundColor: `${colors.warning}10` }]}>
                  <Feather name="shield" size={16} color={colors.warning} />
                  <ThemedText style={[styles.escrowText, { color: colors.warning }]}>
                    Your MUSD will be held in escrow until buyer pays
                  </ThemedText>
                </View>

                <View style={styles.modalActions}>
                  <Pressable
                    onPress={() => setShowTradeModal(false)}
                    style={[styles.modalCancel, { borderColor: cardBorder }]}
                  >
                    <Text style={[styles.modalCancelText, { color: primaryTextColor }]}>Cancel</Text>
                  </Pressable>
                  <Pressable
                    onPress={handleStartTrade}
                    style={[styles.modalConfirm, { backgroundColor: colors.primary }]}
                  >
                    <Text style={styles.modalConfirmText}>Start Trade</Text>
                  </Pressable>
                </View>
              </>
            ) : null}
          </View>
        </View>
      </Modal>
    </ScreenScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: Spacing.lg,
    gap: Spacing.md,
  },
  amountInput: {
    borderRadius: BorderRadius.lg,
    borderWidth: 1,
    padding: Spacing.md,
  },
  inputLabel: {
    fontSize: 13,
    marginBottom: Spacing.xs,
  },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  currencySymbol: {
    fontSize: 24,
    fontWeight: '300',
  },
  input: {
    flex: 1,
    fontSize: 24,
    fontWeight: '300',
    marginLeft: Spacing.xs,
  },
  musdLabel: {
    fontSize: 14,
    fontWeight: '500',
  },
  balanceHint: {
    fontSize: 12,
    marginTop: Spacing.xs,
  },
  limitWarning: {
    fontSize: 12,
    marginTop: Spacing.xs,
  },
  createOfferBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: Spacing.md,
    borderRadius: BorderRadius.lg,
    borderWidth: 1,
    gap: Spacing.md,
  },
  bannerContent: {
    flex: 1,
  },
  bannerTitle: {
    fontSize: 14,
    fontWeight: '600',
  },
  bannerDesc: {
    fontSize: 12,
  },
  filterRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  filterToggle: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
    paddingHorizontal: Spacing.sm,
    paddingVertical: Spacing.xs,
    borderRadius: BorderRadius.md,
    borderWidth: 1,
  },
  filterText: {
    fontSize: 13,
  },
  sortOptions: {
    flexDirection: 'row',
    gap: Spacing.xs,
  },
  sortOption: {
    paddingHorizontal: Spacing.sm,
    paddingVertical: Spacing.xs,
    borderRadius: BorderRadius.md,
  },
  sortText: {
    fontSize: 13,
    fontWeight: '500',
  },
  offerCount: {
    marginVertical: Spacing.xs,
  },
  offerCountText: {
    fontSize: 13,
  },
  offersList: {
    gap: Spacing.md,
  },
  offerCard: {
    borderRadius: BorderRadius.lg,
    borderWidth: 1,
    overflow: 'hidden',
  },
  offerCardDisabled: {
    opacity: 0.7,
  },
  offerHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    padding: Spacing.md,
    paddingBottom: Spacing.sm,
  },
  traderInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  avatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
  avatarText: {
    fontSize: 16,
    fontWeight: '600',
  },
  username: {
    fontSize: 15,
    fontWeight: '600',
  },
  traderStats: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  statText: {
    fontSize: 12,
  },
  dot: {
    width: 3,
    height: 3,
    borderRadius: 1.5,
  },
  onlineStatus: {
    alignItems: 'flex-end',
  },
  onlineIndicator: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  onlineDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  onlineText: {
    fontSize: 12,
    fontWeight: '500',
  },
  lastSeenText: {
    fontSize: 12,
  },
  offerDetails: {
    paddingHorizontal: Spacing.md,
    paddingBottom: Spacing.md,
    gap: Spacing.sm,
  },
  rateRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  rateLabel: {
    fontSize: 14,
  },
  rateValue: {
    fontSize: 18,
    fontWeight: '600',
  },
  totalValue: {
    fontSize: 18,
    fontWeight: '700',
  },
  paymentMethods: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.xs,
  },
  methodBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: Spacing.sm,
    paddingVertical: 4,
    borderRadius: BorderRadius.sm,
  },
  methodText: {
    fontSize: 11,
    fontWeight: '500',
  },
  offerAction: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: Spacing.xs,
    paddingVertical: Spacing.md,
  },
  actionText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '600',
  },
  requirementsSection: {
    padding: Spacing.md,
    borderTopWidth: 1,
    borderTopColor: 'rgba(0,0,0,0.1)',
  },
  requirementsTitle: {
    fontSize: 12,
    fontWeight: '600',
    marginBottom: Spacing.xs,
  },
  requirementItem: {
    fontSize: 12,
    marginLeft: Spacing.sm,
  },
  requirementMore: {
    fontSize: 11,
    marginTop: 2,
    marginLeft: Spacing.sm,
  },
  emptyState: {
    alignItems: 'center',
    paddingVertical: Spacing['2xl'],
    gap: Spacing.md,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: '600',
  },
  emptyDesc: {
    fontSize: 14,
    textAlign: 'center',
    paddingHorizontal: Spacing.lg,
  },
  createOfferSection: {
    marginTop: Spacing.lg,
  },
  createOfferCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: Spacing.md,
    borderRadius: BorderRadius.lg,
    borderWidth: 1,
    borderStyle: 'dashed',
    gap: Spacing.md,
  },
  createOfferIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
  },
  createOfferContent: {
    flex: 1,
  },
  createOfferTitle: {
    fontSize: 15,
    fontWeight: '600',
  },
  createOfferDesc: {
    fontSize: 13,
    marginTop: 2,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.6)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: Spacing.lg,
  },
  modalContent: {
    width: '100%',
    maxWidth: 400,
    borderRadius: BorderRadius.xl,
    borderWidth: 1,
    padding: Spacing.lg,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: '600',
    marginBottom: Spacing.lg,
    textAlign: 'center',
  },
  modalDetails: {
    gap: Spacing.sm,
    marginBottom: Spacing.md,
  },
  modalRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  modalLabel: {
    fontSize: 14,
  },
  modalValue: {
    fontSize: 14,
    fontWeight: '600',
  },
  termsBox: {
    borderRadius: BorderRadius.md,
    borderWidth: 1,
    padding: Spacing.md,
    marginBottom: Spacing.md,
  },
  termsLabel: {
    fontSize: 12,
    fontWeight: '600',
    marginBottom: Spacing.xs,
  },
  termsText: {
    fontSize: 13,
  },
  escrowNote: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    padding: Spacing.md,
    borderRadius: BorderRadius.md,
    marginBottom: Spacing.lg,
  },
  escrowText: {
    fontSize: 12,
    flex: 1,
  },
  modalActions: {
    flexDirection: 'row',
    gap: Spacing.md,
  },
  modalCancel: {
    flex: 1,
    paddingVertical: Spacing.md,
    borderRadius: BorderRadius.lg,
    borderWidth: 1,
    alignItems: 'center',
  },
  modalCancelText: {
    fontSize: 15,
    fontWeight: '600',
  },
  modalConfirm: {
    flex: 1,
    paddingVertical: Spacing.md,
    borderRadius: BorderRadius.lg,
    alignItems: 'center',
  },
  modalConfirmText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '600',
  },
});
