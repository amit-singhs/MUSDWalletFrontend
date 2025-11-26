import React, { useEffect, useCallback } from 'react';
import { View, StyleSheet, Pressable } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  withTiming,
  withDelay,
  withSequence,
  interpolate,
  Easing,
  runOnJS,
} from 'react-native-reanimated';
import { Feather } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { ThemedText } from '@/components/ThemedText';
import { Card } from '@/components/Card';
import { Button } from '@/components/Button';
import { Spacing, BorderRadius } from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';

interface PaymentSuccessProps {
  amount: number;
  merchantName?: string;
  transactionId: string;
  description?: string;
  onViewReceipt?: () => void;
  onNewPayment?: () => void;
  onDone?: () => void;
  variant?: 'merchant' | 'customer';
}

const CONFETTI_COUNT = 30;
const CONFETTI_COLORS = ['#FFD700', '#FF6B6B', '#4ECDC4', '#45B7D1', '#96CEB4', '#FFEAA7', '#DDA0DD', '#98D8C8'];

function ConfettiPiece({ index, containerHeight }: { index: number; containerHeight: number }) {
  const translateY = useSharedValue(-50);
  const translateX = useSharedValue(0);
  const rotate = useSharedValue(0);
  const opacity = useSharedValue(1);
  const scale = useSharedValue(1);

  const startX = Math.random() * 300 - 150;
  const endX = startX + (Math.random() * 100 - 50);
  const color = CONFETTI_COLORS[index % CONFETTI_COLORS.length];
  const size = 8 + Math.random() * 8;
  const delay = Math.random() * 300;
  const duration = 2000 + Math.random() * 1000;

  useEffect(() => {
    translateX.value = startX;
    translateY.value = withDelay(
      delay,
      withTiming(containerHeight + 50, { duration, easing: Easing.out(Easing.quad) })
    );
    translateX.value = withDelay(
      delay,
      withTiming(endX, { duration, easing: Easing.out(Easing.quad) })
    );
    rotate.value = withDelay(
      delay,
      withTiming(360 * (Math.random() > 0.5 ? 1 : -1) * 3, { duration })
    );
    opacity.value = withDelay(
      delay + duration * 0.7,
      withTiming(0, { duration: duration * 0.3 })
    );
  }, []);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [
      { translateX: translateX.value },
      { translateY: translateY.value },
      { rotate: `${rotate.value}deg` },
      { scale: scale.value },
    ],
    opacity: opacity.value,
  }));

  return (
    <Animated.View
      style={[
        styles.confetti,
        animatedStyle,
        {
          width: size,
          height: size * 0.6,
          backgroundColor: color,
          borderRadius: size * 0.2,
        },
      ]}
    />
  );
}

function AnimatedCheckmark({ onComplete }: { onComplete?: () => void }) {
  const { theme } = useTheme();
  const scale = useSharedValue(0);
  const circleScale = useSharedValue(0);
  const checkOpacity = useSharedValue(0);
  const pulseScale = useSharedValue(1);
  const hasTriggered = React.useRef(false);

  const triggerHaptic = useCallback(() => {
    if (hasTriggered.current) return;
    hasTriggered.current = true;
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    onComplete?.();
  }, [onComplete]);

  useEffect(() => {
    hasTriggered.current = false;
    
    circleScale.value = withSpring(1, { damping: 12, stiffness: 100 });
    scale.value = withDelay(200, withSpring(1, { damping: 8, stiffness: 120 }));
    checkOpacity.value = withDelay(300, withTiming(1, { duration: 200 }, (finished) => {
      if (finished) {
        runOnJS(triggerHaptic)();
      }
    }));
    
    pulseScale.value = withDelay(
      500,
      withSequence(
        withSpring(1.1, { damping: 10 }),
        withSpring(1, { damping: 15 })
      )
    );
  }, [triggerHaptic]);

  const circleStyle = useAnimatedStyle(() => ({
    transform: [{ scale: circleScale.value }],
  }));

  const checkStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
    opacity: checkOpacity.value,
  }));

  const pulseStyle = useAnimatedStyle(() => ({
    transform: [{ scale: pulseScale.value }],
  }));

  return (
    <Animated.View style={[styles.checkmarkContainer, pulseStyle]}>
      <Animated.View
        style={[
          styles.checkmarkCircle,
          { backgroundColor: theme.success },
          circleStyle,
        ]}
      >
        <Animated.View style={checkStyle}>
          <Feather name="check" size={48} color="#FFFFFF" />
        </Animated.View>
      </Animated.View>
    </Animated.View>
  );
}

function NFTReceiptPreview({ 
  amount, 
  merchantName, 
  transactionId,
  onMintComplete 
}: { 
  amount: number; 
  merchantName?: string; 
  transactionId: string;
  onMintComplete?: () => void;
}) {
  const { theme } = useTheme();
  const slideUp = useSharedValue(50);
  const opacity = useSharedValue(0);
  const mintProgress = useSharedValue(0);
  const stampScale = useSharedValue(0);
  const glowOpacity = useSharedValue(0);
  const hasTriggeredMint = React.useRef(false);

  const triggerMintComplete = useCallback(() => {
    if (hasTriggeredMint.current) return;
    hasTriggeredMint.current = true;
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    onMintComplete?.();
  }, [onMintComplete]);

  useEffect(() => {
    hasTriggeredMint.current = false;
    
    slideUp.value = withDelay(600, withSpring(0, { damping: 15, stiffness: 100 }));
    opacity.value = withDelay(600, withTiming(1, { duration: 300 }));
    
    mintProgress.value = withDelay(
      800,
      withTiming(1, { duration: 1200, easing: Easing.out(Easing.cubic) }, (finished) => {
        if (finished) {
          runOnJS(triggerMintComplete)();
        }
      })
    );

    stampScale.value = withDelay(
      1800,
      withSequence(
        withSpring(1.2, { damping: 8, stiffness: 200 }),
        withSpring(1, { damping: 12 })
      )
    );

    glowOpacity.value = withDelay(
      1800,
      withSequence(
        withTiming(0.8, { duration: 200 }),
        withTiming(0.3, { duration: 500 })
      )
    );
  }, [triggerMintComplete]);

  const containerStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: slideUp.value }],
    opacity: opacity.value,
  }));

  const progressStyle = useAnimatedStyle(() => ({
    width: `${mintProgress.value * 100}%`,
  }));

  const stampStyle = useAnimatedStyle(() => ({
    transform: [{ scale: stampScale.value }],
    opacity: interpolate(stampScale.value, [0, 0.5, 1], [0, 0, 1]),
  }));

  const glowStyle = useAnimatedStyle(() => ({
    opacity: glowOpacity.value,
  }));

  return (
    <Animated.View style={containerStyle}>
      <Card elevation="medium">
        <View style={styles.receiptPreview}>
          <Animated.View style={[styles.receiptGlow, { backgroundColor: theme.success }, glowStyle]} />
          
          <View style={styles.receiptHeader}>
            <View style={styles.receiptTitleRow}>
              <Feather name="file-text" size={20} color={theme.success} />
              <ThemedText style={styles.receiptTitle}>NFT Receipt</ThemedText>
            </View>
            <Animated.View style={[styles.verifiedBadge, { backgroundColor: theme.success }, stampStyle]}>
              <Feather name="shield" size={12} color="#FFFFFF" />
              <ThemedText style={styles.verifiedText}>Verified</ThemedText>
            </Animated.View>
          </View>

          <View style={[styles.receiptDivider, { backgroundColor: theme.border }]}>
            <View style={styles.receiptDividerDash} />
          </View>

          <View style={styles.receiptBody}>
            <View style={styles.receiptAmountRow}>
              <ThemedText style={[styles.receiptAmountLabel, { color: theme.textSecondary }]}>
                Amount
              </ThemedText>
              <ThemedText style={[styles.receiptAmount, { color: theme.success }]}>
                ${amount.toFixed(2)}
              </ThemedText>
            </View>

            {merchantName ? (
              <View style={styles.receiptRow}>
                <ThemedText style={[styles.receiptLabel, { color: theme.textSecondary }]}>
                  Merchant
                </ThemedText>
                <ThemedText style={styles.receiptValue}>{merchantName}</ThemedText>
              </View>
            ) : null}

            <View style={styles.receiptRow}>
              <ThemedText style={[styles.receiptLabel, { color: theme.textSecondary }]}>
                Transaction
              </ThemedText>
              <ThemedText style={[styles.receiptValue, styles.mono]}>
                {transactionId.slice(0, 12)}...
              </ThemedText>
            </View>
          </View>

          <View style={styles.mintProgressContainer}>
            <View style={[styles.mintProgressBg, { backgroundColor: theme.surfaceVariant }]}>
              <Animated.View 
                style={[
                  styles.mintProgressBar, 
                  { backgroundColor: theme.success },
                  progressStyle
                ]} 
              />
            </View>
            <ThemedText style={[styles.mintLabel, { color: theme.textSecondary }]}>
              Securing on blockchain...
            </ThemedText>
          </View>
        </View>
      </Card>
    </Animated.View>
  );
}

export function PaymentSuccess({
  amount,
  merchantName,
  transactionId,
  description,
  onViewReceipt,
  onNewPayment,
  onDone,
  variant = 'merchant',
}: PaymentSuccessProps) {
  const { theme } = useTheme();
  const buttonsOpacity = useSharedValue(0);
  const buttonsSlide = useSharedValue(30);
  const [showConfetti, setShowConfetti] = React.useState(true);

  const handleCheckComplete = useCallback(() => {
    buttonsOpacity.value = withDelay(800, withTiming(1, { duration: 400 }));
    buttonsSlide.value = withDelay(800, withSpring(0, { damping: 15 }));
  }, []);

  const buttonsStyle = useAnimatedStyle(() => ({
    opacity: buttonsOpacity.value,
    transform: [{ translateY: buttonsSlide.value }],
  }));

  useEffect(() => {
    const timer = setTimeout(() => setShowConfetti(false), 3500);
    return () => clearTimeout(timer);
  }, []);

  return (
    <View style={styles.container}>
      {showConfetti ? (
        <View style={styles.confettiContainer} pointerEvents="none">
          {Array.from({ length: CONFETTI_COUNT }).map((_, i) => (
            <ConfettiPiece key={i} index={i} containerHeight={400} />
          ))}
        </View>
      ) : null}

      <View style={styles.content}>
        <AnimatedCheckmark onComplete={handleCheckComplete} />

        <View style={styles.successText}>
          <ThemedText style={styles.successTitle}>
            {variant === 'merchant' ? 'Payment Received!' : 'Payment Sent!'}
          </ThemedText>
          <ThemedText style={[styles.successAmount, { color: theme.success }]}>
            ${amount.toFixed(2)}
          </ThemedText>
          {description ? (
            <ThemedText style={[styles.successDescription, { color: theme.textSecondary }]}>
              {description}
            </ThemedText>
          ) : null}
        </View>

        <NFTReceiptPreview
          amount={amount}
          merchantName={merchantName}
          transactionId={transactionId}
        />

        <Animated.View style={[styles.actions, buttonsStyle]}>
          {onViewReceipt ? (
            <Button
              onPress={onViewReceipt}
              style={{ backgroundColor: theme.success }}
            >
              <Feather name="award" size={20} color="#FFFFFF" />
              <ThemedText style={styles.buttonText}>View Full Receipt</ThemedText>
            </Button>
          ) : null}

          {onNewPayment ? (
            <Button
              onPress={onNewPayment}
              style={{
                backgroundColor: 'transparent',
                borderWidth: 1,
                borderColor: theme.border,
              }}
            >
              <Feather name="plus" size={20} color={theme.text} />
              <ThemedText style={{ color: theme.text, fontWeight: '600' }}>
                New Payment
              </ThemedText>
            </Button>
          ) : null}

          {onDone ? (
            <Pressable
              onPress={onDone}
              style={({ pressed }) => [
                styles.doneLink,
                { opacity: pressed ? 0.7 : 1 },
              ]}
            >
              <ThemedText style={[styles.doneLinkText, { color: theme.primary }]}>
                Done
              </ThemedText>
            </Pressable>
          ) : null}
        </Animated.View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  confettiContainer: {
    ...StyleSheet.absoluteFillObject,
    alignItems: 'center',
    overflow: 'hidden',
  },
  confetti: {
    position: 'absolute',
    top: -20,
  },
  content: {
    flex: 1,
    padding: Spacing.lg,
    alignItems: 'center',
    gap: Spacing.xl,
  },
  checkmarkContainer: {
    marginTop: Spacing.xl,
  },
  checkmarkCircle: {
    width: 100,
    height: 100,
    borderRadius: 50,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#22C55E',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 12,
    elevation: 8,
  },
  successText: {
    alignItems: 'center',
    gap: Spacing.xs,
  },
  successTitle: {
    fontSize: 24,
    fontWeight: '700',
    lineHeight: 32,
  },
  successAmount: {
    fontSize: 36,
    fontWeight: '800',
    lineHeight: 48,
  },
  successDescription: {
    fontSize: 14,
    marginTop: Spacing.xs,
  },
  receiptPreview: {
    padding: Spacing.lg,
    overflow: 'hidden',
  },
  receiptGlow: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 3,
  },
  receiptHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.md,
  },
  receiptTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  receiptTitle: {
    fontSize: 16,
    fontWeight: '700',
  },
  verifiedBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: Spacing.sm,
    paddingVertical: 4,
    borderRadius: BorderRadius.sm,
  },
  verifiedText: {
    color: '#FFFFFF',
    fontSize: 11,
    fontWeight: '600',
  },
  receiptDivider: {
    height: 1,
    marginVertical: Spacing.sm,
  },
  receiptDividerDash: {
    borderStyle: 'dashed',
    borderWidth: 0.5,
    borderColor: 'transparent',
  },
  receiptBody: {
    gap: Spacing.sm,
  },
  receiptAmountRow: {
    alignItems: 'center',
    marginBottom: Spacing.sm,
  },
  receiptAmountLabel: {
    fontSize: 12,
    fontWeight: '500',
  },
  receiptAmount: {
    fontSize: 28,
    fontWeight: '700',
    lineHeight: 36,
  },
  receiptRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  receiptLabel: {
    fontSize: 13,
  },
  receiptValue: {
    fontSize: 13,
    fontWeight: '600',
  },
  mono: {
    fontFamily: 'monospace',
  },
  mintProgressContainer: {
    marginTop: Spacing.lg,
    gap: Spacing.xs,
  },
  mintProgressBg: {
    height: 4,
    borderRadius: 2,
    overflow: 'hidden',
  },
  mintProgressBar: {
    height: '100%',
    borderRadius: 2,
  },
  mintLabel: {
    fontSize: 11,
    textAlign: 'center',
  },
  actions: {
    width: '100%',
    gap: Spacing.md,
    marginTop: Spacing.lg,
  },
  buttonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
  doneLink: {
    alignItems: 'center',
    paddingVertical: Spacing.md,
  },
  doneLinkText: {
    fontSize: 16,
    fontWeight: '600',
  },
});
