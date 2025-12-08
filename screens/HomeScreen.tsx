import React, { useEffect, useState, useRef } from "react";
import { View, StyleSheet, Pressable, Modal, Platform } from "react-native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { useNavigation } from "@react-navigation/native";
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withRepeat,
  withSequence,
  withTiming,
  Easing,
} from "react-native-reanimated";
import { Feather } from "@expo/vector-icons";
import { BlurView } from "expo-blur";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { ScreenScrollView } from "@/components/ScreenScrollView";
import { ThemedText } from "@/components/ThemedText";
import { Spacing, BorderRadius, Colors, Typography, BlueprintColors, GlassEffect, Shadow } from "@/constants/theme";
import { APP_NAME } from "@/constants/config";
import { useTheme } from "@/hooks/useTheme";
import { useApp } from "@/contexts/AppContext";
import { useP2PMarketplace } from "@/contexts/P2PMarketplaceContext";
import { HomeStackParamList } from "@/navigation/HomeStackNavigator";

const BACKUP_NUDGE_DISMISSED_KEY = '@bluedolla_backup_nudge_dismissed';

type HomeScreenProps = {
  navigation: NativeStackNavigationProp<HomeStackParamList, "Home">;
};

export default function HomeScreen({ navigation }: HomeScreenProps) {
  const { theme, isDark } = useTheme();
  const colors = isDark ? Colors.dark : Colors.light;
  const { viewMode, walletBalance, hasBackedUpSeedPhrase, setHasBackedUpSeedPhrase, transactions, incomingFunds, mergeIncomingFunds, familyContacts, dollarName, sendReminder, roscaBalance } = useApp();
  const { getPendingActions, activeTrades } = useP2PMarketplace();
  const rootNavigation = useNavigation();
  
  const pendingP2PActions = getPendingActions();
  
  const [showActionsSheet, setShowActionsSheet] = useState(false);
  const [showBackupModal, setShowBackupModal] = useState(false);
  const [backupNudgeDismissed, setBackupNudgeDismissed] = useState(true);
  const hasShownModalRef = useRef(false);

  const shouldShowBackupNudge = walletBalance > 0 && !hasBackedUpSeedPhrase && !backupNudgeDismissed;
  const isBeginnerMode = viewMode === 'beginner';
  const hasNoBalance = walletBalance === 0;
  const hasWaitingFamily = familyContacts.length > 0 && familyContacts.some(c => c.status === 'invited' || c.status === 'pending');
  const primaryWaitingContact = familyContacts.find(c => c.status === 'invited' || c.status === 'pending');

  useEffect(() => {
    const checkDismissedState = async () => {
      try {
        const dismissed = await AsyncStorage.getItem(BACKUP_NUDGE_DISMISSED_KEY);
        setBackupNudgeDismissed(dismissed === 'true');
      } catch (error) {
        setBackupNudgeDismissed(false);
      }
    };
    checkDismissedState();
  }, []);

  useEffect(() => {
    if (shouldShowBackupNudge && isBeginnerMode && !hasShownModalRef.current) {
      const timer = setTimeout(() => {
        setShowBackupModal(true);
        hasShownModalRef.current = true;
      }, 1000);
      return () => clearTimeout(timer);
    }
  }, [shouldShowBackupNudge, isBeginnerMode]);

  const handleDismissBackupModal = async () => {
    setShowBackupModal(false);
    try {
      await AsyncStorage.setItem(BACKUP_NUDGE_DISMISSED_KEY, 'true');
      setBackupNudgeDismissed(true);
    } catch (error) {
      console.error('Error saving backup nudge state:', error);
    }
  };

  const handleBackupNow = () => {
    setShowBackupModal(false);
    (rootNavigation.navigate as any)("SettingsTab", { screen: "Settings", params: { screen: "SeedPhraseBackup" } });
  };

  useEffect(() => {
    if (isBeginnerMode && incomingFunds) {
      const timer = setTimeout(() => {
        mergeIncomingFunds();
      }, 1500);
      return () => clearTimeout(timer);
    }
  }, [isBeginnerMode, incomingFunds, mergeIncomingFunds]);
  
  const pulseScale = useSharedValue(1);
  const glowOpacity = useSharedValue(0);
  
  useEffect(() => {
    if (hasNoBalance) {
      pulseScale.value = withRepeat(
        withSequence(
          withTiming(1.02, { duration: 1500, easing: Easing.inOut(Easing.ease) }),
          withTiming(1, { duration: 1500, easing: Easing.inOut(Easing.ease) })
        ),
        -1,
        true
      );
      glowOpacity.value = withRepeat(
        withSequence(
          withTiming(0.3, { duration: 1500, easing: Easing.inOut(Easing.ease) }),
          withTiming(0.1, { duration: 1500, easing: Easing.inOut(Easing.ease) })
        ),
        -1,
        true
      );
    } else {
      pulseScale.value = 1;
      glowOpacity.value = 0;
    }
  }, [hasNoBalance]);
  
  const buttonAnimatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: pulseScale.value }],
  }));
  
  const glowAnimatedStyle = useAnimatedStyle(() => ({
    opacity: glowOpacity.value,
  }));

  const latestTransaction = transactions.length > 0 ? transactions[0] : null;

  const formatRelativeTime = (date: Date) => {
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);
    
    if (diffMins < 1) return 'Just now';
    if (diffMins < 60) return `${diffMins}m ago`;
    if (diffHours < 24) return `${diffHours}h ago`;
    if (diffDays === 1) return 'Yesterday';
    return `${diffDays}d ago`;
  };

  const handleNavigateToActivity = () => {
    rootNavigation.navigate("ReceiptsTab" as never);
  };

  const glassBackground = isDark ? GlassEffect.dark : GlassEffect.light;

  return (
    <ScreenScrollView>
      <View style={styles.container}>
        {pendingP2PActions.length > 0 ? (
          <Pressable
            onPress={() => (rootNavigation.navigate as any)("P2PTab", { screen: "MyTrades", params: { initialTab: 'active' } })}
            style={[
              styles.p2pNudgeBanner,
              { backgroundColor: `${colors.warning}15`, borderColor: colors.warning }
            ]}
          >
            <View style={styles.p2pNudgeIcon}>
              <Feather name="alert-circle" size={20} color={colors.warning} />
            </View>
            <View style={styles.p2pNudgeContent}>
              <ThemedText style={[styles.p2pNudgeTitle, { color: colors.warning }]}>
                {pendingP2PActions.length === 1 ? 'Trade needs action' : `${pendingP2PActions.length} trades need action`}
              </ThemedText>
              <ThemedText style={[styles.p2pNudgeSubtitle, { color: theme.textSecondary }]}>
                {pendingP2PActions[0].buyerId === 'current' && pendingP2PActions[0].status === 'payment_pending'
                  ? `Send payment to @${pendingP2PActions[0].sellerUsername}`
                  : pendingP2PActions[0].status === 'payment_sent'
                    ? `Confirm payment from @${pendingP2PActions[0].buyerUsername}`
                    : 'View trade details'}
              </ThemedText>
            </View>
            <Feather name="chevron-right" size={20} color={colors.warning} />
          </Pressable>
        ) : null}

        <View style={styles.headerRow}>
          <ThemedText style={[styles.walletTitle, { color: colors.primary }]}>
            {APP_NAME}
          </ThemedText>
          {isBeginnerMode ? (
            <ThemedText style={[styles.tagline, { color: theme.textSecondary }]}>
              Your digital dollars
            </ThemedText>
          ) : null}
        </View>

        <View style={[
          styles.balanceCard,
          { 
            backgroundColor: glassBackground.backgroundColor,
            borderColor: glassBackground.borderColor,
            borderWidth: glassBackground.borderWidth,
          }
        ]}>
          {Platform.OS === 'ios' ? (
            <BlurView
              intensity={20}
              tint={isDark ? 'dark' : 'light'}
              style={StyleSheet.absoluteFill}
            />
          ) : null}
          
          <View style={styles.gridOverlay}>
            {[...Array(6)].map((_, i) => (
              <View 
                key={`h-${i}`} 
                style={[
                  styles.gridLineH, 
                  { backgroundColor: colors.gridLine, top: `${(i + 1) * 16.66}%` }
                ]} 
              />
            ))}
            {[...Array(8)].map((_, i) => (
              <View 
                key={`v-${i}`} 
                style={[
                  styles.gridLineV, 
                  { backgroundColor: colors.gridLine, left: `${(i + 1) * 11.11}%` }
                ]} 
              />
            ))}
          </View>

          <View style={styles.balanceContent}>
            {!isBeginnerMode ? (
              <View style={styles.labelRow}>
                <View style={[styles.statusDot, { backgroundColor: colors.success }]} />
                <ThemedText style={[styles.balanceLabel, { color: theme.textSecondary }]}>
                  AVAILABLE BALANCE
                </ThemedText>
              </View>
            ) : null}
            
            <View style={styles.balanceRow}>
              <ThemedText style={[styles.currencySymbol, { color: theme.textSecondary }]}>
                $
              </ThemedText>
              <ThemedText style={[styles.balanceAmount, { color: theme.text }]}>
                {walletBalance.toLocaleString('en-US', { minimumFractionDigits: 2 })}
              </ThemedText>
            </View>
            
            {!isBeginnerMode ? (
              <ThemedText style={[styles.balanceSubtitle, { color: theme.textTertiary }]}>
                MUSD Digital Dollars
              </ThemedText>
            ) : null}
          </View>
        </View>

        <Pressable
          onPress={() => navigation.navigate("Savings")}
          style={({ pressed }) => [
            styles.savingsPill,
            { 
              backgroundColor: glassBackground.backgroundColor,
              borderColor: glassBackground.borderColor,
              opacity: pressed ? 0.8 : 1 
            }
          ]}
        >
          <View style={[styles.savingsIconBg, { backgroundColor: `${colors.success}15` }]}>
            <Feather name="trending-up" size={14} color={colors.success} />
          </View>
          <ThemedText style={[styles.savingsPillText, { color: theme.text }]}>
            {isBeginnerMode ? 'Savings' : 'Yield'}
          </ThemedText>
          <ThemedText style={[styles.savingsApy, { color: colors.success }]}>
            12% APY
          </ThemedText>
          <Feather name="chevron-right" size={14} color={theme.textSecondary} />
        </Pressable>

        <Pressable
          onPress={() => navigation.navigate("RoscaCollection")}
          style={({ pressed }) => [
            styles.roscaCard,
            { 
              backgroundColor: glassBackground.backgroundColor,
              borderColor: glassBackground.borderColor,
              borderWidth: glassBackground.borderWidth,
              opacity: pressed ? 0.9 : 1 
            }
          ]}
        >
          <View style={styles.roscaLeft}>
            <View style={[styles.roscaIconCircle, { backgroundColor: `${BlueprintColors.azure}15` }]}>
              <Feather name="users" size={22} color={BlueprintColors.azure} />
            </View>
            <View style={styles.roscaInfo}>
              <ThemedText style={[styles.roscaLabel, { color: theme.textSecondary }]}>
                ROSCA Collection
              </ThemedText>
              <ThemedText style={[styles.roscaBalance, { color: theme.text }]}>
                ${roscaBalance.toLocaleString('en-US', { minimumFractionDigits: 2 })}
              </ThemedText>
            </View>
          </View>
          <Feather name="chevron-right" size={20} color={theme.textSecondary} />
        </Pressable>

        {isBeginnerMode ? (
          <View style={styles.beginnerActions}>
            {hasNoBalance ? (
              hasWaitingFamily && primaryWaitingContact ? (
                <View style={styles.waitingState}>
                  <View style={[
                    styles.waitingCard,
                    {
                      backgroundColor: glassBackground.backgroundColor,
                      borderColor: glassBackground.borderColor,
                      borderWidth: glassBackground.borderWidth,
                    }
                  ]}>
                    <View style={[styles.waitingIconCircle, { backgroundColor: `${BlueprintColors.azure}15` }]}>
                      <Feather name="clock" size={32} color={BlueprintColors.azure} />
                    </View>
                    
                    <ThemedText style={[styles.waitingTitle, { color: theme.text }]}>
                      Waiting for {primaryWaitingContact.name}
                    </ThemedText>
                    
                    <ThemedText style={[styles.waitingSubtitle, { color: theme.textSecondary }]}>
                      We'll notify you the moment they send money.
                    </ThemedText>
                    
                    <Pressable
                      onPress={() => {
                        sendReminder(primaryWaitingContact.id);
                      }}
                      style={[styles.reminderButton, { borderColor: BlueprintColors.azure }]}
                    >
                      <Feather name="bell" size={16} color={BlueprintColors.azure} />
                      <ThemedText style={[styles.reminderButtonText, { color: BlueprintColors.azure }]}>
                        Send a reminder
                      </ThemedText>
                    </Pressable>
                    
                    <Pressable
                      onPress={() => navigation.navigate("AddFamily" as any)}
                      style={styles.addAnotherButton}
                    >
                      <Feather name="user-plus" size={16} color={theme.textSecondary} />
                      <ThemedText style={[styles.addAnotherText, { color: theme.textSecondary }]}>
                        Add another family member
                      </ThemedText>
                    </Pressable>
                  </View>
                  
                  {dollarName ? (
                    <View style={styles.dollarNamePill}>
                      <ThemedText style={[styles.dollarNameLabel, { color: theme.textSecondary }]}>
                        Your dollar name
                      </ThemedText>
                      <ThemedText style={[styles.dollarNameValue, { color: BlueprintColors.cyan }]}>
                        ${dollarName}
                      </ThemedText>
                    </View>
                  ) : null}
                </View>
              ) : (
                <View style={styles.remittanceWelcome}>
                  <View style={[
                    styles.welcomeCard,
                    {
                      backgroundColor: glassBackground.backgroundColor,
                      borderColor: glassBackground.borderColor,
                      borderWidth: glassBackground.borderWidth,
                    }
                  ]}>
                    <View style={[styles.welcomeIconCircle, { backgroundColor: `${BlueprintColors.cyan}15` }]}>
                      <Feather name="users" size={28} color={BlueprintColors.cyan} />
                    </View>
                    
                    <ThemedText style={[styles.welcomeTitle, { color: theme.text }]}>
                      Add family who sends you money
                    </ThemedText>
                    
                    <ThemedText style={[styles.welcomeSubtitle, { color: theme.textSecondary }]}>
                      Tell us who sends you money so we can help you receive it faster and cheaper.
                    </ThemedText>
                    
                    <Pressable
                      onPress={() => navigation.navigate("AddFamily" as any)}
                      style={({ pressed }) => [
                        styles.welcomePrimaryButton,
                        { backgroundColor: BlueprintColors.cyan, opacity: pressed ? 0.9 : 1 }
                      ]}
                    >
                      <Feather name="user-plus" size={18} color={BlueprintColors.midnight} />
                      <ThemedText style={[styles.welcomePrimaryButtonText, { color: BlueprintColors.midnight }]}>
                        Add Family Member
                      </ThemedText>
                    </Pressable>
                  </View>
                  
                  <View style={styles.toolkitRow}>
                    <Pressable
                      onPress={() => navigation.navigate("EvangelismToolkit" as any)}
                      style={({ pressed }) => [
                        styles.toolkitCard,
                        {
                          backgroundColor: glassBackground.backgroundColor,
                          borderColor: glassBackground.borderColor,
                          borderWidth: glassBackground.borderWidth,
                          opacity: pressed ? 0.9 : 1,
                        }
                      ]}
                    >
                      <View style={[styles.toolkitIcon, { backgroundColor: `${BlueprintColors.azure}15` }]}>
                        <Feather name="message-circle" size={20} color={BlueprintColors.azure} />
                      </View>
                      <ThemedText style={[styles.toolkitLabel, { color: theme.text }]}>
                        Convince Family
                      </ThemedText>
                      <ThemedText style={[styles.toolkitDesc, { color: theme.textSecondary }]}>
                        Messages and tips
                      </ThemedText>
                    </Pressable>
                    
                    <Pressable
                      onPress={() => navigation.navigate("RequestMoney" as any)}
                      style={({ pressed }) => [
                        styles.toolkitCard,
                        {
                          backgroundColor: glassBackground.backgroundColor,
                          borderColor: glassBackground.borderColor,
                          borderWidth: glassBackground.borderWidth,
                          opacity: pressed ? 0.9 : 1,
                        }
                      ]}
                    >
                      <View style={[styles.toolkitIcon, { backgroundColor: `${colors.success}15` }]}>
                        <Feather name="send" size={20} color={colors.success} />
                      </View>
                      <ThemedText style={[styles.toolkitLabel, { color: theme.text }]}>
                        Request Money
                      </ThemedText>
                      <ThemedText style={[styles.toolkitDesc, { color: theme.textSecondary }]}>
                        Ask family to send
                      </ThemedText>
                    </Pressable>
                  </View>
                  
                  {dollarName ? (
                    <View style={[styles.dollarNameCard, {
                      backgroundColor: glassBackground.backgroundColor,
                      borderColor: glassBackground.borderColor,
                      borderWidth: glassBackground.borderWidth,
                    }]}>
                      <ThemedText style={[styles.dollarNameLabel, { color: theme.textSecondary }]}>
                        Your dollar name
                      </ThemedText>
                      <ThemedText style={[styles.dollarNameValue, { color: BlueprintColors.cyan }]}>
                        ${dollarName}
                      </ThemedText>
                    </View>
                  ) : null}
                </View>
              )
            ) : (
              <View style={styles.actionButtonsRow}>
                <Pressable
                  onPress={() => navigation.navigate("Receive")}
                  style={({ pressed }) => [
                    styles.actionButton,
                    styles.actionButtonOutlined,
                    { 
                      borderColor: colors.primary, 
                      opacity: pressed ? 0.8 : 1 
                    }
                  ]}
                >
                  <Feather name="arrow-down-left" size={18} color={colors.primary} />
                  <ThemedText style={[styles.actionButtonText, { color: colors.primary }]}>
                    Receive
                  </ThemedText>
                </Pressable>
                <Pressable
                  onPress={() => navigation.navigate("Send")}
                  style={({ pressed }) => [
                    styles.actionButton,
                    { backgroundColor: colors.primary, opacity: pressed ? 0.9 : 1 }
                  ]}
                >
                  <Feather name="arrow-up-right" size={18} color="#FFFFFF" />
                  <ThemedText style={styles.actionButtonTextWhite}>Send</ThemedText>
                </Pressable>
              </View>
            )}
            
            <Pressable
              onPress={() => setShowActionsSheet(true)}
              style={({ pressed }) => [styles.moreLink, { opacity: pressed ? 0.6 : 1 }]}
            >
              <ThemedText style={[styles.moreLinkText, { color: theme.textSecondary }]}>
                More actions
              </ThemedText>
              <Feather name="chevron-right" size={14} color={theme.textSecondary} />
            </Pressable>
          </View>
        ) : (
          <View style={styles.advancedActions}>
            <Pressable
              onPress={() => navigation.navigate("Receive")}
              style={({ pressed }) => [
                styles.advancedActionButton,
                { 
                  backgroundColor: glassBackground.backgroundColor,
                  borderColor: glassBackground.borderColor,
                  borderWidth: 1,
                  opacity: pressed ? 0.9 : 1 
                }
              ]}
            >
              <View style={[styles.advancedIconCircle, { backgroundColor: `${colors.primary}15` }]}>
                <Feather name="arrow-down-left" size={20} color={colors.primary} />
              </View>
              <ThemedText style={[styles.advancedActionLabel, { color: theme.text }]}>
                Receive
              </ThemedText>
            </Pressable>
            <Pressable
              onPress={() => navigation.navigate("Send")}
              style={({ pressed }) => [
                styles.advancedActionButton,
                { 
                  backgroundColor: glassBackground.backgroundColor,
                  borderColor: glassBackground.borderColor,
                  borderWidth: 1,
                  opacity: pressed ? 0.9 : 1 
                }
              ]}
            >
              <View style={[styles.advancedIconCircle, { backgroundColor: `${colors.primary}15` }]}>
                <Feather name="arrow-up-right" size={20} color={colors.primary} />
              </View>
              <ThemedText style={[styles.advancedActionLabel, { color: theme.text }]}>
                Send
              </ThemedText>
            </Pressable>
          </View>
        )}

        {isBeginnerMode && latestTransaction ? (
          <Pressable
            onPress={handleNavigateToActivity}
            style={({ pressed }) => [
              styles.activityTeaser,
              { 
                backgroundColor: glassBackground.backgroundColor,
                borderColor: glassBackground.borderColor,
                borderWidth: 1,
                opacity: pressed ? 0.9 : 1 
              }
            ]}
          >
            <View style={styles.activityLeft}>
              <View style={[
                styles.activityIcon,
                { backgroundColor: `${latestTransaction.type === 'receive' ? colors.success : colors.primary}15` }
              ]}>
                <Feather 
                  name={latestTransaction.type === 'receive' ? 'arrow-down-left' : 'arrow-up-right'} 
                  size={16} 
                  color={latestTransaction.type === 'receive' ? colors.success : colors.primary} 
                />
              </View>
              <View style={styles.activityInfo}>
                <ThemedText style={[styles.activityMerchant, { color: theme.text }]} numberOfLines={1}>
                  {latestTransaction.merchant}
                </ThemedText>
                <ThemedText style={[styles.activityTime, { color: theme.textSecondary }]}>
                  {formatRelativeTime(latestTransaction.date)}
                </ThemedText>
              </View>
            </View>
            <View style={styles.activityRight}>
              <ThemedText style={[
                styles.activityAmount,
                { color: latestTransaction.type === 'receive' ? colors.success : theme.text }
              ]}>
                {latestTransaction.type === 'receive' ? '+' : '-'}${Math.abs(latestTransaction.amount).toFixed(2)}
              </ThemedText>
              <Feather name="chevron-right" size={16} color={theme.textSecondary} />
            </View>
          </Pressable>
        ) : null}

        <Modal
          visible={showBackupModal}
          transparent
          animationType="fade"
          onRequestClose={handleDismissBackupModal}
        >
          <View style={styles.backupModalOverlay}>
            <View style={[
              styles.backupModalContent, 
              { 
                backgroundColor: `${BlueprintColors.midnight}E6`,
                borderColor: `${BlueprintColors.cyan}30`,
                borderWidth: 1,
              }
            ]}>
              <View style={[styles.backupModalIconCircle, { backgroundColor: `${colors.warning}20` }]}>
                <Feather name="shield" size={28} color={colors.warning} />
              </View>
              
              <ThemedText style={[styles.backupModalTitle, { color: theme.text }]}>
                Protect Your Money
              </ThemedText>
              
              <ThemedText style={[styles.backupModalMessage, { color: theme.textSecondary }]}>
                You have funds in your wallet. Back up your recovery phrase to keep your money safe.
              </ThemedText>
              
              <Pressable
                onPress={handleBackupNow}
                style={({ pressed }) => [
                  styles.backupModalPrimaryButton,
                  { backgroundColor: colors.primary, opacity: pressed ? 0.9 : 1 }
                ]}
              >
                <Feather name="key" size={18} color="#FFFFFF" />
                <ThemedText style={styles.backupModalPrimaryText}>Back Up Now</ThemedText>
              </Pressable>
              
              <Pressable
                onPress={handleDismissBackupModal}
                style={({ pressed }) => [
                  styles.backupModalSecondaryButton,
                  { opacity: pressed ? 0.6 : 1 }
                ]}
              >
                <ThemedText style={[styles.backupModalSecondaryText, { color: theme.textSecondary }]}>
                  Remind Me Later
                </ThemedText>
              </Pressable>
            </View>
          </View>
        </Modal>

        <Modal
          visible={showActionsSheet}
          transparent
          animationType="slide"
          onRequestClose={() => setShowActionsSheet(false)}
        >
          <Pressable 
            style={styles.modalOverlay}
            onPress={() => setShowActionsSheet(false)}
          >
            <Pressable 
              style={[
                styles.actionsSheet, 
                { 
                  backgroundColor: `${BlueprintColors.midnight}E6`,
                  borderColor: `${BlueprintColors.cyan}30`,
                  borderWidth: 1,
                  borderBottomWidth: 0,
                }
              ]}
              onPress={(e) => e.stopPropagation()}
            >
              <View style={[styles.sheetHandle, { backgroundColor: colors.border }]} />
              <ThemedText style={[styles.sheetTitle, { color: theme.text }]}>Actions</ThemedText>
              
              <View style={styles.sheetActions}>
                <Pressable
                  onPress={() => {
                    setShowActionsSheet(false);
                    navigation.navigate("Send");
                  }}
                  style={({ pressed }) => [
                    styles.sheetActionRow,
                    { 
                      backgroundColor: pressed ? `${colors.primary}08` : 'transparent',
                      borderColor: colors.border,
                    }
                  ]}
                >
                  <View style={[styles.sheetActionIcon, { backgroundColor: `${colors.primary}15` }]}>
                    <Feather name="arrow-up-right" size={20} color={colors.primary} />
                  </View>
                  <View style={styles.sheetActionInfo}>
                    <ThemedText style={[styles.sheetActionTitle, { color: theme.text }]}>
                      Send Money
                    </ThemedText>
                    <ThemedText style={[styles.sheetActionDesc, { color: theme.textSecondary }]}>
                      Transfer to another wallet
                    </ThemedText>
                  </View>
                  <Feather name="chevron-right" size={18} color={theme.textSecondary} />
                </Pressable>

                <Pressable
                  onPress={() => {
                    setShowActionsSheet(false);
                    navigation.navigate("Receive");
                  }}
                  style={({ pressed }) => [
                    styles.sheetActionRow,
                    { 
                      backgroundColor: pressed ? `${colors.success}08` : 'transparent',
                      borderColor: colors.border,
                    }
                  ]}
                >
                  <View style={[styles.sheetActionIcon, { backgroundColor: `${colors.success}15` }]}>
                    <Feather name="arrow-down-left" size={20} color={colors.success} />
                  </View>
                  <View style={styles.sheetActionInfo}>
                    <ThemedText style={[styles.sheetActionTitle, { color: theme.text }]}>
                      Receive Money
                    </ThemedText>
                    <ThemedText style={[styles.sheetActionDesc, { color: theme.textSecondary }]}>
                      Show your wallet QR code
                    </ThemedText>
                  </View>
                  <Feather name="chevron-right" size={18} color={theme.textSecondary} />
                </Pressable>

                <Pressable
                  onPress={() => {
                    setShowActionsSheet(false);
                    rootNavigation.navigate("ReceiptsTab" as never);
                  }}
                  style={({ pressed }) => [
                    styles.sheetActionRow,
                    { 
                      backgroundColor: pressed ? `${colors.primary}08` : 'transparent',
                      borderColor: colors.border,
                    }
                  ]}
                >
                  <View style={[styles.sheetActionIcon, { backgroundColor: `${theme.text}10` }]}>
                    <Feather name="list" size={20} color={theme.text} />
                  </View>
                  <View style={styles.sheetActionInfo}>
                    <ThemedText style={[styles.sheetActionTitle, { color: theme.text }]}>
                      View Activity
                    </ThemedText>
                    <ThemedText style={[styles.sheetActionDesc, { color: theme.textSecondary }]}>
                      See all your transactions
                    </ThemedText>
                  </View>
                  <Feather name="chevron-right" size={18} color={theme.textSecondary} />
                </Pressable>
              </View>
              
              <Pressable
                onPress={() => setShowActionsSheet(false)}
                style={({ pressed }) => [
                  styles.sheetCloseButton, 
                  { 
                    backgroundColor: `${colors.primary}10`,
                    opacity: pressed ? 0.8 : 1,
                  }
                ]}
              >
                <ThemedText style={[styles.sheetCloseText, { color: colors.primary }]}>
                  Close
                </ThemedText>
              </Pressable>
            </Pressable>
          </Pressable>
        </Modal>
      </View>
    </ScreenScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: Spacing.xl,
    paddingTop: Spacing['2xl'],
    paddingBottom: Spacing.xl,
    gap: Spacing.xl,
  },
  headerRow: {
    alignItems: 'center',
    gap: Spacing.xs,
  },
  walletTitle: {
    ...Typography.titleLarge,
    fontWeight: '600',
  },
  tagline: {
    ...Typography.bodySmall,
  },
  balanceCard: {
    padding: Spacing['2xl'],
    borderRadius: BorderRadius.lg,
    overflow: 'hidden',
    position: 'relative',
  },
  gridOverlay: {
    ...StyleSheet.absoluteFillObject,
    overflow: 'hidden',
  },
  gridLineH: {
    position: 'absolute',
    left: 0,
    right: 0,
    height: 1,
  },
  gridLineV: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    width: 1,
  },
  balanceContent: {
    alignItems: 'center',
    gap: Spacing.xs,
    zIndex: 1,
  },
  labelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    marginBottom: Spacing.sm,
  },
  statusDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  balanceLabel: {
    ...Typography.label,
  },
  balanceRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  currencySymbol: {
    fontSize: 24,
    fontWeight: '300',
    marginTop: 8,
    marginRight: 2,
  },
  balanceAmount: {
    ...Typography.displayLarge,
  },
  balanceSubtitle: {
    ...Typography.caption,
    marginTop: Spacing.xs,
  },
  savingsPill: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: Spacing.sm,
    paddingHorizontal: Spacing.md,
    borderRadius: BorderRadius.full,
    borderWidth: 1,
    gap: Spacing.sm,
    alignSelf: 'center',
  },
  savingsIconBg: {
    width: 24,
    height: 24,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  savingsPillText: {
    ...Typography.small,
    fontWeight: '500',
  },
  savingsApy: {
    ...Typography.small,
    fontWeight: '600',
  },
  beginnerActions: {
    gap: Spacing.md,
    alignItems: 'center',
  },
  receiveButtonWrapper: {
    width: '100%',
    position: 'relative',
  },
  glowRing: {
    position: 'absolute',
    top: -4,
    left: -4,
    right: -4,
    bottom: -4,
    borderRadius: BorderRadius.md + 4,
  },
  primaryButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: Spacing.lg,
    paddingHorizontal: Spacing['2xl'],
    borderRadius: BorderRadius.md,
    gap: Spacing.sm,
    ...Shadow.glowSubtle,
  },
  primaryButtonText: {
    ...Typography.button,
    color: '#FFFFFF',
  },
  actionButtonsRow: {
    flexDirection: 'row',
    gap: Spacing.md,
    width: '100%',
  },
  actionButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: Spacing.md,
    borderRadius: BorderRadius.md,
    gap: Spacing.sm,
  },
  actionButtonOutlined: {
    backgroundColor: 'transparent',
    borderWidth: 1.5,
  },
  actionButtonText: {
    ...Typography.button,
  },
  actionButtonTextWhite: {
    ...Typography.button,
    color: '#FFFFFF',
  },
  moreLink: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
    paddingVertical: Spacing.sm,
  },
  moreLinkText: {
    ...Typography.small,
  },
  advancedActions: {
    flexDirection: 'row',
    gap: Spacing.md,
  },
  advancedActionButton: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: Spacing.lg,
    borderRadius: BorderRadius.md,
    gap: Spacing.sm,
  },
  advancedIconCircle: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },
  advancedActionLabel: {
    ...Typography.body,
    fontWeight: '500',
  },
  activityTeaser: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: Spacing.lg,
    borderRadius: BorderRadius.md,
  },
  activityLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    flex: 1,
  },
  activityIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  activityInfo: {
    flex: 1,
  },
  activityMerchant: {
    ...Typography.body,
    fontWeight: '500',
  },
  activityTime: {
    ...Typography.caption,
    marginTop: 2,
  },
  activityRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  activityAmount: {
    ...Typography.body,
    fontWeight: '600',
  },
  backupModalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(10, 22, 40, 0.7)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: Spacing.xl,
  },
  backupModalContent: {
    width: '100%',
    maxWidth: 340,
    borderRadius: BorderRadius.lg,
    padding: Spacing['2xl'],
    alignItems: 'center',
  },
  backupModalIconCircle: {
    width: 64,
    height: 64,
    borderRadius: 32,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.lg,
  },
  backupModalTitle: {
    ...Typography.titleLarge,
    textAlign: 'center',
    marginBottom: Spacing.sm,
  },
  backupModalMessage: {
    ...Typography.body,
    textAlign: 'center',
    lineHeight: 22,
    marginBottom: Spacing.xl,
  },
  backupModalPrimaryButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: Spacing.md,
    paddingHorizontal: Spacing['2xl'],
    borderRadius: BorderRadius.md,
    gap: Spacing.sm,
    width: '100%',
    marginBottom: Spacing.md,
  },
  backupModalPrimaryText: {
    ...Typography.button,
    color: '#FFFFFF',
  },
  backupModalSecondaryButton: {
    paddingVertical: Spacing.sm,
    paddingHorizontal: Spacing.lg,
  },
  backupModalSecondaryText: {
    ...Typography.body,
    fontWeight: '500',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(10, 22, 40, 0.5)',
    justifyContent: 'flex-end',
  },
  actionsSheet: {
    borderTopLeftRadius: BorderRadius.xl,
    borderTopRightRadius: BorderRadius.xl,
    paddingHorizontal: Spacing.xl,
    paddingTop: Spacing.md,
    paddingBottom: Spacing['3xl'],
  },
  sheetHandle: {
    width: 36,
    height: 4,
    borderRadius: 2,
    alignSelf: 'center',
    marginBottom: Spacing.xl,
  },
  sheetTitle: {
    ...Typography.titleMedium,
    marginBottom: Spacing.lg,
    textAlign: 'center',
  },
  sheetActions: {
    gap: Spacing.sm,
  },
  sheetActionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: Spacing.md,
    borderRadius: BorderRadius.md,
    gap: Spacing.md,
  },
  sheetActionIcon: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sheetActionInfo: {
    flex: 1,
  },
  sheetActionTitle: {
    ...Typography.body,
    fontWeight: '500',
  },
  sheetActionDesc: {
    ...Typography.caption,
    marginTop: 2,
  },
  sheetCloseButton: {
    marginTop: Spacing.xl,
    paddingVertical: Spacing.md,
    borderRadius: BorderRadius.md,
    alignItems: 'center',
  },
  sheetCloseText: {
    ...Typography.button,
  },
  p2pNudgeBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: Spacing.md,
    borderRadius: BorderRadius.lg,
    borderWidth: 1,
    gap: Spacing.md,
    marginBottom: Spacing.sm,
  },
  p2pNudgeIcon: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: 'rgba(255, 179, 0, 0.15)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  p2pNudgeContent: {
    flex: 1,
  },
  p2pNudgeTitle: {
    fontSize: 14,
    fontWeight: '600',
  },
  p2pNudgeSubtitle: {
    fontSize: 12,
    marginTop: 2,
  },
  waitingState: {
    alignItems: 'center',
    gap: Spacing.lg,
  },
  waitingCard: {
    alignItems: 'center',
    padding: Spacing.xl,
    borderRadius: BorderRadius.xl,
    width: '100%',
    gap: Spacing.md,
  },
  waitingIconCircle: {
    width: 64,
    height: 64,
    borderRadius: BorderRadius.full,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.sm,
  },
  waitingTitle: {
    ...Typography.titleLarge,
    textAlign: 'center',
  },
  waitingSubtitle: {
    ...Typography.body,
    textAlign: 'center',
    marginBottom: Spacing.md,
  },
  reminderButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    paddingVertical: Spacing.md,
    paddingHorizontal: Spacing.lg,
    borderRadius: BorderRadius.lg,
    borderWidth: 1,
  },
  reminderButtonText: {
    ...Typography.button,
  },
  addAnotherButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    paddingVertical: Spacing.sm,
  },
  addAnotherText: {
    ...Typography.bodySmall,
  },
  dollarNamePill: {
    alignItems: 'center',
    gap: Spacing.xs,
  },
  dollarNameLabel: {
    ...Typography.caption,
  },
  dollarNameValue: {
    ...Typography.titleMedium,
    fontWeight: '600',
  },
  remittanceWelcome: {
    gap: Spacing.lg,
  },
  welcomeCard: {
    alignItems: 'center',
    padding: Spacing.xl,
    borderRadius: BorderRadius.xl,
    gap: Spacing.md,
  },
  welcomeIconCircle: {
    width: 56,
    height: 56,
    borderRadius: BorderRadius.full,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.xs,
  },
  welcomeTitle: {
    ...Typography.titleMedium,
    textAlign: 'center',
  },
  welcomeSubtitle: {
    ...Typography.body,
    textAlign: 'center',
    paddingHorizontal: Spacing.md,
  },
  welcomePrimaryButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    paddingVertical: Spacing.md,
    paddingHorizontal: Spacing.xl,
    borderRadius: BorderRadius.lg,
    marginTop: Spacing.sm,
  },
  welcomePrimaryButtonText: {
    ...Typography.button,
    fontWeight: '600',
  },
  toolkitRow: {
    flexDirection: 'row',
    gap: Spacing.md,
  },
  toolkitCard: {
    flex: 1,
    padding: Spacing.lg,
    borderRadius: BorderRadius.lg,
    alignItems: 'center',
    gap: Spacing.sm,
  },
  toolkitIcon: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
  },
  toolkitLabel: {
    ...Typography.bodySmall,
    fontWeight: '600',
    textAlign: 'center',
  },
  toolkitDesc: {
    ...Typography.caption,
    textAlign: 'center',
  },
  dollarNameCard: {
    alignItems: 'center',
    padding: Spacing.md,
    borderRadius: BorderRadius.lg,
    gap: Spacing.xs,
  },
  roscaCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: Spacing.lg,
    borderRadius: BorderRadius.lg,
  },
  roscaLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    flex: 1,
  },
  roscaIconCircle: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },
  roscaInfo: {
    flex: 1,
  },
  roscaLabel: {
    ...Typography.caption,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  roscaBalance: {
    ...Typography.titleMedium,
    fontWeight: '700',
    marginTop: 2,
  },
});
