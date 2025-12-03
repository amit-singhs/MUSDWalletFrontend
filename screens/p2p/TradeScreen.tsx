import React, { useState, useEffect } from "react";
import { View, StyleSheet, Pressable, TextInput, Text, Platform, Modal } from "react-native";
import { BlurView } from "expo-blur";
import { Feather } from "@expo/vector-icons";
import { useNavigation, useRoute, RouteProp } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import Animated, { FadeInDown } from "react-native-reanimated";
import * as Haptics from "expo-haptics";
import * as Clipboard from 'expo-clipboard';

import { ScreenScrollView } from "@/components/ScreenScrollView";
import { ThemedText } from "@/components/ThemedText";
import { useTheme } from "@/hooks/useTheme";
import { useP2PMarketplace, Trade, DisputeReason } from "@/contexts/P2PMarketplaceContext";
import { Spacing, BorderRadius, Colors, BlueprintColors } from "@/constants/theme";
import { P2PStackParamList } from "@/navigation/P2PStackNavigator";

type NavigationProp = NativeStackNavigationProp<P2PStackParamList>;
type RouteType = RouteProp<P2PStackParamList, 'Trade'>;

export default function TradeScreen() {
  const navigation = useNavigation<NavigationProp>();
  const route = useRoute<RouteType>();
  const { theme, isDark } = useTheme();
  const colors = isDark ? Colors.dark : Colors.light;
  const { 
    trades, 
    markPaymentSent, 
    confirmPaymentReceived, 
    cancelTrade,
    sendMessage,
    openDispute,
  } = useP2PMarketplace();

  const trade = trades.find(t => t.id === route.params.tradeId);
  const [messageText, setMessageText] = useState('');
  const [timeRemaining, setTimeRemaining] = useState('');
  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const [showDisputeModal, setShowDisputeModal] = useState(false);
  const [pendingDisputeReason, setPendingDisputeReason] = useState<DisputeReason | null>(null);
  const [showSettleModal, setShowSettleModal] = useState(false);

  const primaryTextColor = isDark ? BlueprintColors.paper : BlueprintColors.ink;
  const secondaryTextColor = isDark ? BlueprintColors.frost : BlueprintColors.graphite;
  const cardBg = isDark ? 'rgba(26, 92, 149, 0.4)' : 'rgba(248, 251, 253, 0.85)';
  const cardBorder = isDark ? 'rgba(126, 200, 227, 0.25)' : 'rgba(74, 144, 217, 0.2)';

  const isBuyer = trade?.buyerId === 'current';
  const isSeller = trade?.sellerId === 'current';
  const [confirmationDeadlineExpired, setConfirmationDeadlineExpired] = useState(false);

  useEffect(() => {
    if (!trade) return;

    const updateTimer = () => {
      const deadline = trade.status === 'payment_pending' 
        ? trade.paymentDeadline 
        : trade.confirmationDeadline;
      
      if (!deadline) return;

      const diff = deadline.getTime() - Date.now();
      if (diff <= 0) {
        setTimeRemaining('Expired');
        if (trade.status === 'payment_sent' && trade.confirmationDeadline) {
          setConfirmationDeadlineExpired(true);
        }
        return;
      }

      setConfirmationDeadlineExpired(false);
      const minutes = Math.floor(diff / 60000);
      const seconds = Math.floor((diff % 60000) / 1000);
      setTimeRemaining(`${minutes}:${seconds.toString().padStart(2, '0')}`);
    };

    updateTimer();
    const interval = setInterval(updateTimer, 1000);
    return () => clearInterval(interval);
  }, [trade]);

  if (!trade) {
    return (
      <View style={[styles.container, { justifyContent: 'center', alignItems: 'center' }]}>
        <ThemedText style={{ color: primaryTextColor }}>Trade not found</ThemedText>
      </View>
    );
  }

  const handleCopyDetails = async () => {
    const text = `Bank: ${trade.paymentDetails.bankName}\nAccount: ${trade.paymentDetails.accountNumber}\nName: ${trade.paymentDetails.accountName}`;
    await Clipboard.setStringAsync(text);
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
  };

  const handleMarkPaid = () => {
    markPaymentSent(trade.id);
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
  };

  const handleShowConfirmModal = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    setShowConfirmModal(true);
  };

  const handleConfirmReceived = () => {
    setShowConfirmModal(false);
    confirmPaymentReceived(trade.id);
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
  };

  const handleCancel = () => {
    cancelTrade(trade.id);
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
    navigation.goBack();
  };

  const getDisputeExplanation = (reason: DisputeReason): string => {
    const explanations: Record<DisputeReason, string> = {
      'payment_not_received': 'I have not received any payment in my account',
      'wrong_amount': 'The amount received does not match the expected amount',
      'payment_reversed': 'The payment was reversed after being received',
      'trader_unresponsive': isSeller ? 'The buyer is not responding to messages' : 'Seller has not responded within the deadline',
      'payment_sent_not_acknowledged': 'Seller has not acknowledged my payment',
      'other': 'Other issue with this trade',
    };
    return explanations[reason];
  };

  const getDisputeReasonLabel = (reason: DisputeReason): string => {
    const labels: Record<DisputeReason, string> = {
      'payment_not_received': 'Payment Not Received',
      'wrong_amount': 'Wrong Amount Received',
      'payment_reversed': 'Payment Was Reversed',
      'trader_unresponsive': 'Trader Unresponsive',
      'payment_sent_not_acknowledged': 'Payment Not Acknowledged',
      'other': 'Other Issue',
    };
    return labels[reason];
  };

  const handleShowDisputeModal = (reason: DisputeReason) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    setPendingDisputeReason(reason);
    setShowDisputeModal(true);
  };

  const handleConfirmDispute = () => {
    if (!pendingDisputeReason) return;
    setShowDisputeModal(false);
    openDispute(trade.id, pendingDisputeReason, getDisputeExplanation(pendingDisputeReason));
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
    setPendingDisputeReason(null);
  };

  const handleShowSettleModal = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    setShowSettleModal(true);
  };

  const handleSettleDispute = () => {
    setShowSettleModal(false);
    confirmPaymentReceived(trade.id);
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
  };

  const handleSendMessage = () => {
    if (!messageText.trim()) return;
    sendMessage(trade.id, messageText.trim());
    setMessageText('');
  };

  const formatTime = (date?: Date) => {
    if (!date) return '';
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  const getStatusColor = () => {
    switch (trade.status) {
      case 'payment_pending': return colors.warning;
      case 'payment_sent': return colors.primary;
      case 'completed': return colors.success;
      case 'cancelled': return colors.error;
      case 'disputed': return colors.error;
      default: return secondaryTextColor;
    }
  };

  const getStatusLabel = () => {
    switch (trade.status) {
      case 'payment_pending': return isBuyer ? 'Send Payment' : 'Waiting for Payment';
      case 'payment_sent': return isBuyer ? 'Waiting for Confirmation' : 'Confirm Payment';
      case 'completed': return 'Completed';
      case 'cancelled': return 'Cancelled';
      case 'disputed': return 'Disputed';
      default: return trade.status;
    }
  };

  return (
    <ScreenScrollView>
      <View style={styles.container}>
        <View style={[styles.header, { backgroundColor: `${getStatusColor()}15`, borderColor: getStatusColor() }]}>
          <View style={styles.headerTop}>
            <ThemedText style={[styles.tradeId, { color: secondaryTextColor }]}>
              TRADE #{trade.id.slice(0, 8).toUpperCase()}
            </ThemedText>
            <View style={[styles.statusBadge, { backgroundColor: getStatusColor() }]}>
              <ThemedText style={styles.statusText}>{getStatusLabel()}</ThemedText>
            </View>
          </View>
          <ThemedText style={[styles.headerTitle, { color: primaryTextColor }]}>
            {isBuyer ? 'Buying' : 'Selling'} ${trade.amount} {isBuyer ? 'from' : 'to'} @{isBuyer ? trade.sellerUsername : trade.buyerUsername}
          </ThemedText>
          {timeRemaining && trade.status !== 'completed' && trade.status !== 'cancelled' ? (
            <View style={styles.timerRow}>
              <Feather name="clock" size={14} color={colors.warning} />
              <ThemedText style={[styles.timerText, { color: colors.warning }]}>
                Time remaining: {timeRemaining}
              </ThemedText>
            </View>
          ) : null}
        </View>

        <Animated.View entering={FadeInDown.delay(100).springify()}>
          <View style={[styles.timeline, { backgroundColor: cardBg, borderColor: cardBorder }]}>
            {Platform.OS === 'ios' ? (
              <BlurView intensity={20} tint={isDark ? 'dark' : 'light'} style={StyleSheet.absoluteFill} />
            ) : null}
            <ThemedText style={[styles.sectionTitle, { color: primaryTextColor }]}>
              Progress
            </ThemedText>
            
            <View style={styles.timelineItem}>
              <View style={[styles.timelineDot, { backgroundColor: colors.success }]} />
              <View style={styles.timelineContent}>
                <ThemedText style={[styles.timelineLabel, { color: primaryTextColor }]}>
                  Trade started
                </ThemedText>
                <ThemedText style={[styles.timelineTime, { color: secondaryTextColor }]}>
                  {formatTime(trade.timeline.initiated)} - ${trade.amount} locked in escrow
                </ThemedText>
              </View>
            </View>

            <View style={styles.timelineLine} />

            <View style={styles.timelineItem}>
              <View style={[
                styles.timelineDot, 
                { backgroundColor: trade.timeline.paymentSent ? colors.success : (trade.status === 'payment_pending' ? colors.warning : secondaryTextColor) }
              ]} />
              <View style={styles.timelineContent}>
                <ThemedText style={[styles.timelineLabel, { color: primaryTextColor }]}>
                  {isBuyer ? 'Send payment' : 'Waiting for payment'}
                </ThemedText>
                {trade.timeline.paymentSent ? (
                  <ThemedText style={[styles.timelineTime, { color: secondaryTextColor }]}>
                    {formatTime(trade.timeline.paymentSent)}
                  </ThemedText>
                ) : trade.status === 'payment_pending' ? (
                  <ThemedText style={[styles.timelineTime, { color: colors.warning }]}>
                    NOW
                  </ThemedText>
                ) : null}
              </View>
            </View>

            <View style={styles.timelineLine} />

            <View style={styles.timelineItem}>
              <View style={[
                styles.timelineDot, 
                { backgroundColor: trade.timeline.paymentConfirmed ? colors.success : (trade.status === 'payment_sent' ? colors.warning : secondaryTextColor) }
              ]} />
              <View style={styles.timelineContent}>
                <ThemedText style={[styles.timelineLabel, { color: primaryTextColor }]}>
                  Payment confirmed
                </ThemedText>
                {trade.timeline.paymentConfirmed ? (
                  <ThemedText style={[styles.timelineTime, { color: secondaryTextColor }]}>
                    {formatTime(trade.timeline.paymentConfirmed)}
                  </ThemedText>
                ) : null}
              </View>
            </View>

            <View style={styles.timelineLine} />

            <View style={styles.timelineItem}>
              <View style={[
                styles.timelineDot, 
                { backgroundColor: trade.status === 'completed' ? colors.success : secondaryTextColor }
              ]} />
              <View style={styles.timelineContent}>
                <ThemedText style={[styles.timelineLabel, { color: primaryTextColor }]}>
                  Complete
                </ThemedText>
                {trade.timeline.completed ? (
                  <ThemedText style={[styles.timelineTime, { color: colors.success }]}>
                    ${trade.amount} released
                  </ThemedText>
                ) : null}
              </View>
            </View>
          </View>
        </Animated.View>

        {isBuyer && trade.status === 'payment_pending' ? (
          <Animated.View entering={FadeInDown.delay(150).springify()}>
            <View style={[styles.paymentCard, { backgroundColor: cardBg, borderColor: cardBorder }]}>
              <ThemedText style={[styles.sectionTitle, { color: primaryTextColor }]}>
                Payment Instructions
              </ThemedText>
              <ThemedText style={[styles.paymentAmount, { color: colors.primary }]}>
                Send exactly {"\u20A6"}{trade.localAmount.toLocaleString()}
              </ThemedText>
              
              <View style={styles.paymentDetails}>
                <View style={styles.paymentRow}>
                  <ThemedText style={[styles.paymentLabel, { color: secondaryTextColor }]}>Bank</ThemedText>
                  <ThemedText style={[styles.paymentValue, { color: primaryTextColor }]}>
                    {trade.paymentDetails.bankName}
                  </ThemedText>
                </View>
                <View style={styles.paymentRow}>
                  <ThemedText style={[styles.paymentLabel, { color: secondaryTextColor }]}>Account</ThemedText>
                  <ThemedText style={[styles.paymentValue, { color: primaryTextColor }]}>
                    {trade.paymentDetails.accountNumber}
                  </ThemedText>
                </View>
                <View style={styles.paymentRow}>
                  <ThemedText style={[styles.paymentLabel, { color: secondaryTextColor }]}>Name</ThemedText>
                  <ThemedText style={[styles.paymentValue, { color: primaryTextColor }]}>
                    {trade.paymentDetails.accountName}
                  </ThemedText>
                </View>
              </View>

              <Pressable
                onPress={handleCopyDetails}
                style={[styles.copyButton, { borderColor: cardBorder }]}
              >
                <Feather name="copy" size={16} color={colors.primary} />
                <Text style={[styles.copyButtonText, { color: colors.primary }]}>Copy Details</Text>
              </Pressable>
            </View>
          </Animated.View>
        ) : null}

        {isSeller && trade.status === 'payment_sent' ? (
          <Animated.View entering={FadeInDown.delay(150).springify()}>
            <View style={[styles.confirmCard, { backgroundColor: `${colors.warning}15`, borderColor: colors.warning }]}>
              <Feather name="alert-circle" size={24} color={colors.warning} />
              <ThemedText style={[styles.confirmTitle, { color: primaryTextColor }]}>
                Buyer says they've sent {"\u20A6"}{trade.localAmount.toLocaleString()}
              </ThemedText>
              <ThemedText style={[styles.confirmSubtitle, { color: secondaryTextColor }]}>
                Check your {trade.paymentDetails.bankName} account for the payment
              </ThemedText>
            </View>
          </Animated.View>
        ) : null}

        <Animated.View entering={FadeInDown.delay(200).springify()}>
          <View style={[styles.chatSection, { backgroundColor: cardBg, borderColor: cardBorder }]}>
            <ThemedText style={[styles.sectionTitle, { color: primaryTextColor }]}>
              Messages
            </ThemedText>
            
            {trade.messages.length === 0 ? (
              <ThemedText style={[styles.noMessages, { color: secondaryTextColor }]}>
                No messages yet. Say hi to your trading partner!
              </ThemedText>
            ) : (
              <View style={styles.messagesList}>
                {trade.messages.map(msg => (
                  <View 
                    key={msg.id}
                    style={[
                      styles.messageBubble,
                      msg.senderId === 'current' ? styles.myMessage : styles.theirMessage,
                      { backgroundColor: msg.senderId === 'current' ? colors.primary : `${colors.primary}20` },
                    ]}
                  >
                    <ThemedText style={[
                      styles.messageText,
                      { color: msg.senderId === 'current' ? '#FFFFFF' : primaryTextColor },
                    ]}>
                      {msg.message}
                    </ThemedText>
                    <ThemedText style={[
                      styles.messageTime,
                      { color: msg.senderId === 'current' ? 'rgba(255,255,255,0.7)' : secondaryTextColor },
                    ]}>
                      {formatTime(msg.timestamp)}
                    </ThemedText>
                  </View>
                ))}
              </View>
            )}

            <View style={[styles.messageInput, { borderColor: cardBorder }]}>
              <TextInput
                style={[styles.input, { color: primaryTextColor }]}
                value={messageText}
                onChangeText={setMessageText}
                placeholder="Type a message..."
                placeholderTextColor={secondaryTextColor}
              />
              <Pressable onPress={handleSendMessage} style={[styles.sendButton, { backgroundColor: colors.primary }]}>
                <Feather name="send" size={18} color="#FFFFFF" />
              </Pressable>
            </View>
          </View>
        </Animated.View>

        <View style={styles.actions}>
          {isBuyer && trade.status === 'payment_pending' ? (
            <>
              <Pressable
                onPress={handleMarkPaid}
                style={[styles.primaryAction, { backgroundColor: colors.success }]}
              >
                <Feather name="check" size={20} color="#FFFFFF" />
                <Text style={styles.actionText}>I've Sent Payment</Text>
              </Pressable>
              <Pressable
                onPress={handleCancel}
                style={[styles.secondaryAction, { borderColor: colors.error }]}
              >
                <Text style={[styles.secondaryActionText, { color: colors.error }]}>Cancel Trade</Text>
              </Pressable>
            </>
          ) : null}

          {isBuyer && trade.status === 'payment_sent' ? (
            <View style={styles.waitingSection}>
              <View style={[styles.waitingCard, { backgroundColor: `${colors.primary}15`, borderColor: colors.primary }]}>
                <Feather name="clock" size={24} color={colors.primary} />
                <View style={styles.waitingContent}>
                  <ThemedText style={[styles.waitingTitle, { color: primaryTextColor }]}>
                    Waiting for seller to confirm
                  </ThemedText>
                  <ThemedText style={[styles.waitingDesc, { color: secondaryTextColor }]}>
                    The seller will verify they received your payment
                  </ThemedText>
                </View>
              </View>
              
              {confirmationDeadlineExpired ? (
                <Pressable
                  onPress={() => handleShowDisputeModal('trader_unresponsive')}
                  style={[styles.secondaryAction, { borderColor: colors.error, marginTop: Spacing.md }]}
                >
                  <Feather name="alert-triangle" size={16} color={colors.error} />
                  <Text style={[styles.secondaryActionText, { color: colors.error, marginLeft: Spacing.xs }]}>
                    Seller Not Responding - Open Dispute
                  </Text>
                </Pressable>
              ) : (
                <ThemedText style={[styles.waitingHint, { color: secondaryTextColor }]}>
                  If the seller doesn't respond by the deadline, you'll be able to open a dispute
                </ThemedText>
              )}
            </View>
          ) : null}

          {isSeller && trade.status === 'payment_sent' ? (
            <View style={styles.sellerActions}>
              <Pressable
                onPress={handleShowConfirmModal}
                style={[styles.primaryAction, { backgroundColor: colors.success }]}
              >
                <Feather name="check" size={20} color="#FFFFFF" />
                <Text style={styles.actionText}>I've Received Payment</Text>
              </Pressable>
              
              <View style={styles.disputeOptions}>
                <ThemedText style={[styles.disputeLabel, { color: secondaryTextColor }]}>
                  Didn't receive payment?
                </ThemedText>
                <View style={styles.disputeButtons}>
                  <Pressable
                    onPress={() => handleShowDisputeModal('payment_not_received')}
                    style={[styles.disputeButton, { borderColor: colors.error }]}
                  >
                    <Feather name="x-circle" size={14} color={colors.error} />
                    <Text style={[styles.disputeButtonText, { color: colors.error }]}>
                      No Payment
                    </Text>
                  </Pressable>
                  <Pressable
                    onPress={() => handleShowDisputeModal('wrong_amount')}
                    style={[styles.disputeButton, { borderColor: colors.warning }]}
                  >
                    <Feather name="alert-circle" size={14} color={colors.warning} />
                    <Text style={[styles.disputeButtonText, { color: colors.warning }]}>
                      Wrong Amount
                    </Text>
                  </Pressable>
                </View>
              </View>
            </View>
          ) : null}

          {trade.status === 'completed' ? (
            <View style={[styles.completedBanner, { backgroundColor: `${colors.success}15` }]}>
              <Feather name="check-circle" size={24} color={colors.success} />
              <ThemedText style={[styles.completedText, { color: colors.success }]}>
                Trade completed successfully!
              </ThemedText>
            </View>
          ) : null}

          {trade.status === 'disputed' ? (
            <View style={styles.disputedSection}>
              <View style={[styles.disputedBanner, { backgroundColor: `${colors.error}15` }]}>
                <Feather name="alert-octagon" size={24} color={colors.error} />
                <ThemedText style={[styles.disputedText, { color: colors.error }]}>
                  Trade is under dispute
                </ThemedText>
                <ThemedText style={[styles.disputedSubtext, { color: secondaryTextColor }]}>
                  Our support team will review the case
                </ThemedText>
              </View>
              
              <View style={[styles.settleCard, { backgroundColor: `${colors.success}10`, borderColor: colors.success }]}>
                <Feather name="check-circle" size={20} color={colors.success} />
                <View style={styles.settleContent}>
                  <ThemedText style={[styles.settleTitle, { color: primaryTextColor }]}>
                    Issue resolved?
                  </ThemedText>
                  <ThemedText style={[styles.settleDesc, { color: secondaryTextColor }]}>
                    If the payment has now arrived or the issue was resolved, you can settle this trade
                  </ThemedText>
                </View>
              </View>
              
              <Pressable
                onPress={handleShowSettleModal}
                style={[styles.settleButton, { backgroundColor: colors.success }]}
              >
                <Feather name="check" size={18} color="#FFFFFF" />
                <Text style={styles.settleButtonText}>Mark as Settled</Text>
              </Pressable>
            </View>
          ) : null}
        </View>

        {trade.status !== 'completed' && trade.status !== 'cancelled' ? (
          <Animated.View entering={FadeInDown.delay(250).springify()}>
            <View style={[styles.demoSection, { backgroundColor: 'rgba(234, 179, 8, 0.15)', borderColor: '#EAB308' }]}>
              <View style={styles.demoHeader}>
                <Feather name="play-circle" size={18} color="#EAB308" />
                <ThemedText style={styles.demoTitle}>
                  Prototype Demo Controls
                </ThemedText>
              </View>
              <ThemedText style={[styles.demoSubtitle, { color: secondaryTextColor }]}>
                Simulate the other party's actions to explore the flow
              </ThemedText>

              {trade.status === 'payment_pending' && isSeller ? (
                <Pressable
                  onPress={() => {
                    markPaymentSent(trade.id);
                    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
                  }}
                  style={styles.demoButton}
                >
                  <Feather name="credit-card" size={16} color="#92400E" />
                  <Text style={styles.demoButtonText}>Simulate: Buyer Sent Payment</Text>
                </Pressable>
              ) : null}

              {trade.status === 'payment_pending' && isBuyer ? (
                <ThemedText style={[styles.demoHint, { color: '#92400E' }]}>
                  You're the buyer - use "I've Sent Payment" above first
                </ThemedText>
              ) : null}

              {trade.status === 'payment_sent' && isBuyer ? (
                <>
                  <Pressable
                    onPress={() => {
                      confirmPaymentReceived(trade.id);
                      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
                    }}
                    style={styles.demoButton}
                  >
                    <Feather name="check-circle" size={16} color="#92400E" />
                    <Text style={styles.demoButtonText}>Simulate: Seller Confirms Payment</Text>
                  </Pressable>
                  <Pressable
                    onPress={() => {
                      openDispute(trade.id, 'payment_not_received' as DisputeReason, 'Seller claims payment not received');
                      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
                    }}
                    style={[styles.demoButton, { marginTop: Spacing.sm }]}
                  >
                    <Feather name="alert-circle" size={16} color="#92400E" />
                    <Text style={styles.demoButtonText}>Simulate: Seller Opens Dispute</Text>
                  </Pressable>
                </>
              ) : null}

              {trade.status === 'payment_sent' && isSeller ? (
                <ThemedText style={[styles.demoHint, { color: '#92400E' }]}>
                  You're the seller - use the buttons above to confirm payment or open a dispute
                </ThemedText>
              ) : null}
            </View>
          </Animated.View>
        ) : null}
      </View>

      <Modal
        visible={showConfirmModal}
        transparent
        animationType="fade"
        onRequestClose={() => setShowConfirmModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={[styles.confirmModal, { backgroundColor: isDark ? BlueprintColors.midnight : BlueprintColors.paper, borderColor: cardBorder }]}>
            <View style={[styles.confirmModalIcon, { backgroundColor: `${colors.warning}20` }]}>
              <Feather name="alert-triangle" size={32} color={colors.warning} />
            </View>
            
            <ThemedText style={[styles.confirmModalTitle, { color: primaryTextColor }]}>
              Are you absolutely sure?
            </ThemedText>
            
            <ThemedText style={[styles.confirmModalText, { color: secondaryTextColor }]}>
              This action is irreversible. Once you confirm, the funds held in escrow will be released to the buyer immediately.
            </ThemedText>
            
            <View style={[styles.confirmModalWarning, { backgroundColor: `${colors.error}10`, borderColor: colors.error }]}>
              <Feather name="alert-circle" size={16} color={colors.error} />
              <ThemedText style={[styles.confirmModalWarningText, { color: colors.error }]}>
                Only confirm if you have verified the full payment of {"\u20A6"}{trade?.localAmount.toLocaleString()} in your account
              </ThemedText>
            </View>

            <View style={styles.confirmModalActions}>
              <Pressable
                onPress={() => setShowConfirmModal(false)}
                style={[styles.confirmModalCancel, { borderColor: cardBorder }]}
              >
                <Text style={[styles.confirmModalCancelText, { color: primaryTextColor }]}>Go Back</Text>
              </Pressable>
              <Pressable
                onPress={handleConfirmReceived}
                style={[styles.confirmModalConfirm, { backgroundColor: colors.success }]}
              >
                <Feather name="check" size={18} color="#FFFFFF" />
                <Text style={styles.confirmModalConfirmText}>Yes, Release Funds</Text>
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>

      <Modal
        visible={showDisputeModal}
        transparent
        animationType="fade"
        onRequestClose={() => setShowDisputeModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={[styles.confirmModal, { backgroundColor: isDark ? BlueprintColors.midnight : BlueprintColors.paper, borderColor: cardBorder }]}>
            <View style={[styles.confirmModalIcon, { backgroundColor: `${colors.error}20` }]}>
              <Feather name="alert-octagon" size={32} color={colors.error} />
            </View>
            
            <ThemedText style={[styles.confirmModalTitle, { color: primaryTextColor }]}>
              Open a Dispute?
            </ThemedText>
            
            <ThemedText style={[styles.confirmModalText, { color: secondaryTextColor }]}>
              You are about to open a dispute for:{'\n'}
              <Text style={{ fontWeight: '600', color: primaryTextColor }}>
                {pendingDisputeReason ? getDisputeReasonLabel(pendingDisputeReason) : ''}
              </Text>
            </ThemedText>
            
            <View style={[styles.confirmModalWarning, { backgroundColor: `${colors.warning}10`, borderColor: colors.warning }]}>
              <Feather name="info" size={16} color={colors.warning} />
              <ThemedText style={[styles.confirmModalWarningText, { color: colors.warning }]}>
                Disputes are reviewed by our support team. You'll need to provide evidence to support your claim. False disputes may affect your reputation.
              </ThemedText>
            </View>

            <View style={styles.confirmModalActions}>
              <Pressable
                onPress={() => {
                  setShowDisputeModal(false);
                  setPendingDisputeReason(null);
                }}
                style={[styles.confirmModalCancel, { borderColor: cardBorder }]}
              >
                <Text style={[styles.confirmModalCancelText, { color: primaryTextColor }]}>Cancel</Text>
              </Pressable>
              <Pressable
                onPress={handleConfirmDispute}
                style={[styles.confirmModalConfirm, { backgroundColor: colors.error }]}
              >
                <Feather name="alert-triangle" size={18} color="#FFFFFF" />
                <Text style={styles.confirmModalConfirmText}>Open Dispute</Text>
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>

      <Modal
        visible={showSettleModal}
        transparent
        animationType="fade"
        onRequestClose={() => setShowSettleModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={[styles.confirmModal, { backgroundColor: isDark ? BlueprintColors.midnight : BlueprintColors.paper, borderColor: cardBorder }]}>
            <View style={[styles.confirmModalIcon, { backgroundColor: `${colors.success}20` }]}>
              <Feather name="check-circle" size={32} color={colors.success} />
            </View>
            
            <ThemedText style={[styles.confirmModalTitle, { color: primaryTextColor }]}>
              Settle This Trade?
            </ThemedText>
            
            <ThemedText style={[styles.confirmModalText, { color: secondaryTextColor }]}>
              By settling, you confirm that the issue has been resolved and you've received the payment. The funds will be released to the buyer.
            </ThemedText>
            
            <View style={[styles.confirmModalWarning, { backgroundColor: `${colors.primary}10`, borderColor: colors.primary }]}>
              <Feather name="info" size={16} color={colors.primary} />
              <ThemedText style={[styles.confirmModalWarningText, { color: colors.primary }]}>
                This will close the dispute and complete the trade. This action cannot be undone.
              </ThemedText>
            </View>

            <View style={styles.confirmModalActions}>
              <Pressable
                onPress={() => setShowSettleModal(false)}
                style={[styles.confirmModalCancel, { borderColor: cardBorder }]}
              >
                <Text style={[styles.confirmModalCancelText, { color: primaryTextColor }]}>Go Back</Text>
              </Pressable>
              <Pressable
                onPress={handleSettleDispute}
                style={[styles.confirmModalConfirm, { backgroundColor: colors.success }]}
              >
                <Feather name="check" size={18} color="#FFFFFF" />
                <Text style={styles.confirmModalConfirmText}>Yes, Settle Trade</Text>
              </Pressable>
            </View>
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
  header: {
    borderRadius: BorderRadius.lg,
    borderWidth: 1,
    padding: Spacing.lg,
  },
  headerTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.sm,
  },
  tradeId: {
    fontSize: 12,
    fontWeight: '600',
    letterSpacing: 0.5,
  },
  statusBadge: {
    paddingHorizontal: Spacing.sm,
    paddingVertical: 4,
    borderRadius: BorderRadius.sm,
  },
  statusText: {
    color: '#FFFFFF',
    fontSize: 11,
    fontWeight: '600',
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '600',
  },
  timerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
    marginTop: Spacing.sm,
  },
  timerText: {
    fontSize: 14,
    fontWeight: '600',
  },
  timeline: {
    borderRadius: BorderRadius.lg,
    borderWidth: 1,
    padding: Spacing.lg,
    overflow: 'hidden',
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: Spacing.md,
  },
  timelineItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: Spacing.md,
  },
  timelineDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    marginTop: 4,
  },
  timelineContent: {
    flex: 1,
  },
  timelineLabel: {
    fontSize: 14,
    fontWeight: '500',
  },
  timelineTime: {
    fontSize: 12,
    marginTop: 2,
  },
  timelineLine: {
    width: 2,
    height: 20,
    backgroundColor: 'rgba(128,128,128,0.3)',
    marginLeft: 5,
    marginVertical: 4,
  },
  paymentCard: {
    borderRadius: BorderRadius.lg,
    borderWidth: 1,
    padding: Spacing.lg,
  },
  paymentAmount: {
    fontSize: 24,
    fontWeight: '600',
    marginBottom: Spacing.md,
  },
  paymentDetails: {
    gap: Spacing.sm,
    marginBottom: Spacing.md,
  },
  paymentRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  paymentLabel: {
    fontSize: 14,
  },
  paymentValue: {
    fontSize: 14,
    fontWeight: '600',
  },
  copyButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.xs,
    paddingVertical: Spacing.sm,
    borderRadius: BorderRadius.md,
    borderWidth: 1,
  },
  copyButtonText: {
    fontSize: 14,
    fontWeight: '600',
  },
  confirmCard: {
    borderRadius: BorderRadius.lg,
    borderWidth: 1,
    padding: Spacing.lg,
    alignItems: 'center',
    gap: Spacing.sm,
  },
  confirmTitle: {
    fontSize: 16,
    fontWeight: '600',
    textAlign: 'center',
  },
  confirmSubtitle: {
    fontSize: 14,
    textAlign: 'center',
  },
  chatSection: {
    borderRadius: BorderRadius.lg,
    borderWidth: 1,
    padding: Spacing.lg,
  },
  noMessages: {
    fontSize: 14,
    textAlign: 'center',
    paddingVertical: Spacing.lg,
  },
  messagesList: {
    gap: Spacing.sm,
    marginBottom: Spacing.md,
  },
  messageBubble: {
    maxWidth: '80%',
    padding: Spacing.sm,
    borderRadius: BorderRadius.md,
  },
  myMessage: {
    alignSelf: 'flex-end',
  },
  theirMessage: {
    alignSelf: 'flex-start',
  },
  messageText: {
    fontSize: 14,
  },
  messageTime: {
    fontSize: 10,
    marginTop: 4,
    alignSelf: 'flex-end',
  },
  messageInput: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    borderTopWidth: 1,
    paddingTop: Spacing.md,
  },
  input: {
    flex: 1,
    fontSize: 14,
    paddingVertical: Spacing.sm,
  },
  sendButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    justifyContent: 'center',
    alignItems: 'center',
  },
  actions: {
    gap: Spacing.sm,
    marginTop: Spacing.sm,
  },
  primaryAction: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.sm,
    paddingVertical: Spacing.lg,
    borderRadius: BorderRadius.lg,
  },
  actionText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
  secondaryAction: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: Spacing.md,
    borderRadius: BorderRadius.lg,
    borderWidth: 1,
  },
  secondaryActionText: {
    fontSize: 15,
    fontWeight: '600',
  },
  waitingSection: {
    gap: Spacing.md,
  },
  waitingCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: Spacing.lg,
    borderRadius: BorderRadius.lg,
    borderWidth: 1,
    gap: Spacing.md,
  },
  waitingContent: {
    flex: 1,
  },
  waitingTitle: {
    fontSize: 15,
    fontWeight: '600',
  },
  waitingDesc: {
    fontSize: 13,
    marginTop: 2,
  },
  waitingHint: {
    fontSize: 12,
    textAlign: 'center',
    fontStyle: 'italic',
  },
  sellerActions: {
    gap: Spacing.lg,
  },
  disputeOptions: {
    alignItems: 'center',
    gap: Spacing.sm,
  },
  disputeLabel: {
    fontSize: 13,
  },
  disputeButtons: {
    flexDirection: 'row',
    gap: Spacing.sm,
  },
  disputeButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
    paddingVertical: Spacing.sm,
    paddingHorizontal: Spacing.md,
    borderRadius: BorderRadius.md,
    borderWidth: 1,
  },
  disputeButtonText: {
    fontSize: 13,
    fontWeight: '600',
  },
  completedBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.sm,
    paddingVertical: Spacing.lg,
    borderRadius: BorderRadius.lg,
  },
  completedText: {
    fontSize: 16,
    fontWeight: '600',
  },
  disputedSection: {
    gap: Spacing.md,
  },
  settleCard: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    padding: Spacing.md,
    borderRadius: BorderRadius.lg,
    borderWidth: 1,
    gap: Spacing.md,
  },
  settleContent: {
    flex: 1,
  },
  settleTitle: {
    fontSize: 14,
    fontWeight: '600',
  },
  settleDesc: {
    fontSize: 13,
    marginTop: 2,
    lineHeight: 18,
  },
  settleButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.sm,
    paddingVertical: Spacing.md,
    borderRadius: BorderRadius.lg,
  },
  settleButtonText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '600',
  },
  disputedBanner: {
    alignItems: 'center',
    gap: Spacing.sm,
    paddingVertical: Spacing.lg,
    borderRadius: BorderRadius.lg,
  },
  disputedText: {
    fontSize: 16,
    fontWeight: '600',
  },
  disputedSubtext: {
    fontSize: 13,
    textAlign: 'center',
  },
  demoSection: {
    borderRadius: BorderRadius.lg,
    borderWidth: 2,
    borderStyle: 'dashed',
    padding: Spacing.lg,
    marginTop: Spacing.md,
  },
  demoHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    marginBottom: Spacing.xs,
  },
  demoTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: '#EAB308',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  demoSubtitle: {
    fontSize: 12,
    marginBottom: Spacing.md,
  },
  demoButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.sm,
    backgroundColor: '#EAB308',
    paddingVertical: Spacing.md,
    paddingHorizontal: Spacing.lg,
    borderRadius: BorderRadius.md,
  },
  demoButtonText: {
    color: '#92400E',
    fontSize: 14,
    fontWeight: '600',
  },
  demoHint: {
    fontSize: 12,
    fontStyle: 'italic',
    textAlign: 'center',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: Spacing.lg,
  },
  confirmModal: {
    width: '100%',
    maxWidth: 360,
    borderRadius: BorderRadius.xl,
    borderWidth: 1,
    padding: Spacing.xl,
    alignItems: 'center',
  },
  confirmModalIcon: {
    width: 64,
    height: 64,
    borderRadius: 32,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: Spacing.lg,
  },
  confirmModalTitle: {
    fontSize: 20,
    fontWeight: '700',
    textAlign: 'center',
    marginBottom: Spacing.sm,
  },
  confirmModalText: {
    fontSize: 14,
    textAlign: 'center',
    lineHeight: 20,
    marginBottom: Spacing.lg,
  },
  confirmModalWarning: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: Spacing.sm,
    padding: Spacing.md,
    borderRadius: BorderRadius.md,
    borderWidth: 1,
    marginBottom: Spacing.lg,
  },
  confirmModalWarningText: {
    flex: 1,
    fontSize: 13,
    fontWeight: '500',
    lineHeight: 18,
  },
  confirmModalActions: {
    flexDirection: 'row',
    gap: Spacing.sm,
    width: '100%',
  },
  confirmModalCancel: {
    flex: 1,
    paddingVertical: Spacing.md,
    borderRadius: BorderRadius.lg,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  confirmModalCancelText: {
    fontSize: 15,
    fontWeight: '600',
  },
  confirmModalConfirm: {
    flex: 1,
    flexDirection: 'row',
    gap: Spacing.xs,
    paddingVertical: Spacing.md,
    borderRadius: BorderRadius.lg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  confirmModalConfirmText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '600',
  },
});
