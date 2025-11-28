import React, { useEffect, useState, useRef } from "react";
import { View, StyleSheet, Pressable, Modal } from "react-native";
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
import { LinearGradient } from "expo-linear-gradient";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { ScreenScrollView } from "@/components/ScreenScrollView";
import { ThemedText } from "@/components/ThemedText";
import { ThemedView } from "@/components/ThemedView";
import { Card } from "@/components/Card";
import { Spacing, BorderRadius, Colors, Elevation } from "@/constants/theme";
import { useTheme } from "@/hooks/useTheme";
import { useApp } from "@/contexts/AppContext";
import { HomeStackParamList } from "@/navigation/HomeStackNavigator";

const BACKUP_NUDGE_DISMISSED_KEY = '@bluedolla_backup_nudge_dismissed';

type HomeScreenProps = {
  navigation: NativeStackNavigationProp<HomeStackParamList, "Home">;
};

export default function HomeScreen({ navigation }: HomeScreenProps) {
  const { theme, isDark } = useTheme();
  const colors = isDark ? Colors.dark : Colors.light;
  const { viewMode, walletBalance, hasBackedUpSeedPhrase, setHasBackedUpSeedPhrase, transactions, incomingFunds, mergeIncomingFunds } = useApp();
  const rootNavigation = useNavigation();
  
  const [showActionsSheet, setShowActionsSheet] = useState(false);
  const [showBackupModal, setShowBackupModal] = useState(false);
  const [backupNudgeDismissed, setBackupNudgeDismissed] = useState(true);
  const hasShownModalRef = useRef(false);

  const shouldShowBackupNudge = walletBalance > 0 && !hasBackedUpSeedPhrase && !backupNudgeDismissed;
  const isBeginnerMode = viewMode === 'beginner';
  const hasNoBalance = walletBalance === 0;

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
          withTiming(1.03, { duration: 1200, easing: Easing.inOut(Easing.ease) }),
          withTiming(1, { duration: 1200, easing: Easing.inOut(Easing.ease) })
        ),
        -1,
        true
      );
      glowOpacity.value = withRepeat(
        withSequence(
          withTiming(0.4, { duration: 1200, easing: Easing.inOut(Easing.ease) }),
          withTiming(0.15, { duration: 1200, easing: Easing.inOut(Easing.ease) })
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

  return (
    <ScreenScrollView>
      <View style={styles.container}>
        <View style={styles.headerRow}>
          <ThemedText style={styles.walletTitle}>BlueDolla</ThemedText>
          {isBeginnerMode && (
            <ThemedText style={[styles.tagline, { color: theme.textSecondary }]}>
              Your digital dollars
            </ThemedText>
          )}
        </View>

        <LinearGradient
          colors={['#1D6FFF', '#5BA9FF']}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={[styles.balanceCard, Elevation.level3]}
        >
          <View style={styles.balanceContent}>
            {!isBeginnerMode && (
              <View style={styles.labelRow}>
                <View style={[styles.statusDot, { backgroundColor: '#4ADE80' }]} />
                <ThemedText style={styles.balanceLabel}>Available Balance</ThemedText>
              </View>
            )}
            
            <ThemedText style={styles.balanceAmount}>
              ${walletBalance.toLocaleString('en-US', { minimumFractionDigits: 2 })}
            </ThemedText>
            
            {!isBeginnerMode && (
              <ThemedText style={styles.balanceSubtitle}>MUSD Digital Dollars</ThemedText>
            )}
          </View>
        </LinearGradient>

        {isBeginnerMode ? (
          <View style={styles.beginnerActions}>
            {hasNoBalance ? (
              <View style={styles.receiveButtonWrapper}>
                <Animated.View style={[styles.glowRing, { backgroundColor: colors.success }, glowAnimatedStyle]} />
                <Animated.View style={buttonAnimatedStyle}>
                  <Pressable
                    onPress={() => navigation.navigate("Receive")}
                    style={({ pressed }) => [
                      styles.primaryButton,
                      { backgroundColor: colors.success, opacity: pressed ? 0.9 : 1 }
                    ]}
                  >
                    <Feather name="arrow-down-left" size={22} color="#FFFFFF" />
                    <ThemedText style={styles.primaryButtonText}>Receive Money</ThemedText>
                  </Pressable>
                </Animated.View>
              </View>
            ) : (
              <View style={styles.actionButtonsRow}>
                <Pressable
                  onPress={() => navigation.navigate("Receive")}
                  style={({ pressed }) => [
                    styles.actionButton,
                    { backgroundColor: colors.success, opacity: pressed ? 0.9 : 1 }
                  ]}
                >
                  <Feather name="arrow-down-left" size={20} color="#FFFFFF" />
                  <ThemedText style={styles.actionButtonText}>Receive</ThemedText>
                </Pressable>
                <Pressable
                  onPress={() => navigation.navigate("Send")}
                  style={({ pressed }) => [
                    styles.actionButton,
                    { backgroundColor: colors.primary, opacity: pressed ? 0.9 : 1 }
                  ]}
                >
                  <Feather name="arrow-up-right" size={20} color="#FFFFFF" />
                  <ThemedText style={styles.actionButtonText}>Send</ThemedText>
                </Pressable>
              </View>
            )}
            
            <Pressable
              onPress={() => setShowActionsSheet(true)}
              style={({ pressed }) => [styles.moreLink, { opacity: pressed ? 0.7 : 1 }]}
            >
              <ThemedText style={[styles.moreLinkText, { color: colors.primary }]}>
                More actions
              </ThemedText>
              <Feather name="chevron-right" size={16} color={colors.primary} />
            </Pressable>
          </View>
        ) : (
          <View style={styles.advancedActions}>
            <Pressable
              onPress={() => navigation.navigate("Receive")}
              style={({ pressed }) => [
                styles.advancedActionButton,
                { backgroundColor: theme.surface, opacity: pressed ? 0.9 : 1 }
              ]}
            >
              <View style={[styles.advancedIconCircle, { backgroundColor: colors.successContainer }]}>
                <Feather name="arrow-down-left" size={20} color={colors.success} />
              </View>
              <ThemedText style={styles.advancedActionLabel}>Receive</ThemedText>
            </Pressable>
            <Pressable
              onPress={() => navigation.navigate("Send")}
              style={({ pressed }) => [
                styles.advancedActionButton,
                { backgroundColor: theme.surface, opacity: pressed ? 0.9 : 1 }
              ]}
            >
              <View style={[styles.advancedIconCircle, { backgroundColor: colors.primaryContainer }]}>
                <Feather name="arrow-up-right" size={20} color={colors.primary} />
              </View>
              <ThemedText style={styles.advancedActionLabel}>Send</ThemedText>
            </Pressable>
          </View>
        )}

        {isBeginnerMode && latestTransaction && (
          <Pressable
            onPress={handleNavigateToActivity}
            style={({ pressed }) => [
              styles.activityTeaser,
              { backgroundColor: theme.surface, opacity: pressed ? 0.9 : 1 }
            ]}
          >
            <View style={styles.activityLeft}>
              <View style={[
                styles.activityIcon,
                { backgroundColor: latestTransaction.type === 'receive' ? colors.successContainer : colors.primaryContainer }
              ]}>
                <Feather 
                  name={latestTransaction.type === 'receive' ? 'arrow-down-left' : 'arrow-up-right'} 
                  size={16} 
                  color={latestTransaction.type === 'receive' ? colors.success : colors.primary} 
                />
              </View>
              <View style={styles.activityInfo}>
                <ThemedText style={styles.activityMerchant} numberOfLines={1}>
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
              <Feather name="chevron-right" size={18} color={theme.textSecondary} />
            </View>
          </Pressable>
        )}

        <Modal
          visible={showBackupModal}
          transparent
          animationType="fade"
          onRequestClose={handleDismissBackupModal}
        >
          <View style={styles.backupModalOverlay}>
            <View style={[styles.backupModalContent, { backgroundColor: theme.background }]}>
              <View style={[styles.backupModalIconCircle, { backgroundColor: colors.warningContainer }]}>
                <Feather name="shield" size={32} color={colors.warning} />
              </View>
              
              <ThemedText style={styles.backupModalTitle}>
                Protect Your Money
              </ThemedText>
              
              <ThemedText style={[styles.backupModalMessage, { color: theme.textSecondary }]}>
                You have funds in your wallet. Back up your recovery phrase to keep your money safe if you lose access to your device.
              </ThemedText>
              
              <Pressable
                onPress={handleBackupNow}
                style={({ pressed }) => [
                  styles.backupModalPrimaryButton,
                  { backgroundColor: colors.warning, opacity: pressed ? 0.9 : 1 }
                ]}
              >
                <Feather name="key" size={18} color="#FFFFFF" />
                <ThemedText style={styles.backupModalPrimaryText}>Back Up Now</ThemedText>
              </Pressable>
              
              <Pressable
                onPress={handleDismissBackupModal}
                style={({ pressed }) => [
                  styles.backupModalSecondaryButton,
                  { opacity: pressed ? 0.7 : 1 }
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
              style={[styles.actionsSheet, { backgroundColor: theme.background }]}
              onPress={(e) => e.stopPropagation()}
            >
              <View style={[styles.sheetHandle, { backgroundColor: theme.border }]} />
              <ThemedText style={styles.sheetTitle}>Actions</ThemedText>
              
              <View style={styles.sheetActions}>
                <Pressable
                  onPress={() => {
                    setShowActionsSheet(false);
                    navigation.navigate("Send");
                  }}
                  style={({ pressed }) => [
                    styles.sheetActionRow,
                    { backgroundColor: pressed ? theme.surface : 'transparent' }
                  ]}
                >
                  <View style={[styles.sheetActionIcon, { backgroundColor: colors.primaryContainer }]}>
                    <Feather name="arrow-up-right" size={20} color={colors.primary} />
                  </View>
                  <View style={styles.sheetActionInfo}>
                    <ThemedText style={styles.sheetActionTitle}>Send Money</ThemedText>
                    <ThemedText style={[styles.sheetActionDesc, { color: theme.textSecondary }]}>
                      Transfer to another wallet
                    </ThemedText>
                  </View>
                  <Feather name="chevron-right" size={20} color={theme.textSecondary} />
                </Pressable>

                <Pressable
                  onPress={() => {
                    setShowActionsSheet(false);
                    navigation.navigate("Receive");
                  }}
                  style={({ pressed }) => [
                    styles.sheetActionRow,
                    { backgroundColor: pressed ? theme.surface : 'transparent' }
                  ]}
                >
                  <View style={[styles.sheetActionIcon, { backgroundColor: colors.successContainer }]}>
                    <Feather name="arrow-down-left" size={20} color={colors.success} />
                  </View>
                  <View style={styles.sheetActionInfo}>
                    <ThemedText style={styles.sheetActionTitle}>Receive Money</ThemedText>
                    <ThemedText style={[styles.sheetActionDesc, { color: theme.textSecondary }]}>
                      Show your wallet QR code
                    </ThemedText>
                  </View>
                  <Feather name="chevron-right" size={20} color={theme.textSecondary} />
                </Pressable>

                <Pressable
                  onPress={() => {
                    setShowActionsSheet(false);
                    rootNavigation.navigate("ReceiptsTab" as never);
                  }}
                  style={({ pressed }) => [
                    styles.sheetActionRow,
                    { backgroundColor: pressed ? theme.surface : 'transparent' }
                  ]}
                >
                  <View style={[styles.sheetActionIcon, { backgroundColor: theme.surface }]}>
                    <Feather name="list" size={20} color={theme.text} />
                  </View>
                  <View style={styles.sheetActionInfo}>
                    <ThemedText style={styles.sheetActionTitle}>View Activity</ThemedText>
                    <ThemedText style={[styles.sheetActionDesc, { color: theme.textSecondary }]}>
                      See all your transactions
                    </ThemedText>
                  </View>
                  <Feather name="chevron-right" size={20} color={theme.textSecondary} />
                </Pressable>
              </View>
              
              <Pressable
                onPress={() => setShowActionsSheet(false)}
                style={[styles.sheetCloseButton, { backgroundColor: theme.surface }]}
              >
                <ThemedText style={styles.sheetCloseText}>Close</ThemedText>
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
    paddingHorizontal: Spacing.lg,
    paddingTop: Spacing.xl,
    paddingBottom: Spacing.lg,
    gap: Spacing.xl,
  },
  headerRow: {
    alignItems: 'center',
    gap: Spacing.xs,
  },
  walletTitle: {
    fontSize: 28,
    fontWeight: '700',
    lineHeight: 36,
    letterSpacing: -0.5,
  },
  tagline: {
    fontSize: 15,
    fontWeight: '400',
  },
  balanceCard: {
    padding: Spacing['2xl'],
    borderRadius: BorderRadius.lg,
  },
  balanceContent: {
    alignItems: 'center',
    gap: Spacing.sm,
  },
  labelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
  },
  statusDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  balanceLabel: {
    fontSize: 13,
    fontWeight: '500',
    color: 'rgba(255,255,255,0.9)',
  },
  balanceAmount: {
    fontSize: 48,
    fontWeight: '700',
    color: '#FFFFFF',
    lineHeight: 56,
  },
  balanceSubtitle: {
    fontSize: 14,
    fontWeight: '400',
    color: 'rgba(255,255,255,0.8)',
  },
  beginnerActions: {
    gap: Spacing.lg,
    alignItems: 'center',
  },
  receiveButtonWrapper: {
    width: '100%',
    position: 'relative',
  },
  glowRing: {
    position: 'absolute',
    top: -6,
    left: -6,
    right: -6,
    bottom: -6,
    borderRadius: BorderRadius.full,
  },
  primaryButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: Spacing.lg,
    paddingHorizontal: Spacing['2xl'],
    borderRadius: BorderRadius.full,
    gap: Spacing.sm,
  },
  primaryButtonText: {
    fontSize: 18,
    fontWeight: '600',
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
    borderRadius: BorderRadius.full,
    gap: Spacing.sm,
  },
  actionButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  moreLink: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
    paddingVertical: Spacing.sm,
  },
  moreLinkText: {
    fontSize: 15,
    fontWeight: '500',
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
    fontSize: 14,
    fontWeight: '500',
  },
  activityTeaser: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: Spacing.md,
    borderRadius: BorderRadius.md,
  },
  activityLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    flex: 1,
  },
  activityIcon: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  activityInfo: {
    flex: 1,
  },
  activityMerchant: {
    fontSize: 15,
    fontWeight: '500',
  },
  activityTime: {
    fontSize: 13,
    marginTop: 2,
  },
  activityRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  activityAmount: {
    fontSize: 15,
    fontWeight: '600',
  },
  backupModalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.6)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: Spacing.xl,
  },
  backupModalContent: {
    width: '100%',
    maxWidth: 340,
    borderRadius: BorderRadius.xl,
    padding: Spacing['2xl'],
    alignItems: 'center',
  },
  backupModalIconCircle: {
    width: 72,
    height: 72,
    borderRadius: 36,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.lg,
  },
  backupModalTitle: {
    fontSize: 22,
    fontWeight: '700',
    textAlign: 'center',
    marginBottom: Spacing.sm,
  },
  backupModalMessage: {
    fontSize: 15,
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
    borderRadius: BorderRadius.full,
    gap: Spacing.sm,
    width: '100%',
    marginBottom: Spacing.md,
  },
  backupModalPrimaryText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  backupModalSecondaryButton: {
    paddingVertical: Spacing.sm,
    paddingHorizontal: Spacing.lg,
  },
  backupModalSecondaryText: {
    fontSize: 15,
    fontWeight: '500',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'flex-end',
  },
  actionsSheet: {
    borderTopLeftRadius: BorderRadius.xl,
    borderTopRightRadius: BorderRadius.xl,
    paddingHorizontal: Spacing.lg,
    paddingTop: Spacing.md,
    paddingBottom: Spacing['2xl'],
  },
  sheetHandle: {
    width: 40,
    height: 4,
    borderRadius: 2,
    alignSelf: 'center',
    marginBottom: Spacing.lg,
  },
  sheetTitle: {
    fontSize: 20,
    fontWeight: '600',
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
    fontSize: 16,
    fontWeight: '500',
  },
  sheetActionDesc: {
    fontSize: 13,
    marginTop: 2,
  },
  sheetCloseButton: {
    marginTop: Spacing.xl,
    paddingVertical: Spacing.md,
    borderRadius: BorderRadius.full,
    alignItems: 'center',
  },
  sheetCloseText: {
    fontSize: 16,
    fontWeight: '500',
  },
});
