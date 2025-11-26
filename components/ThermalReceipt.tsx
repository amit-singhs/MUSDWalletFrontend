import React, { useEffect } from 'react';
import { View, StyleSheet } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  withDelay,
  withSequence,
  withSpring,
  Easing,
  interpolate,
} from 'react-native-reanimated';
import * as Haptics from 'expo-haptics';
import { Feather } from '@expo/vector-icons';
import { ThemedText } from '@/components/ThemedText';
import { useTheme } from '@/hooks/useTheme';
import { Spacing, BorderRadius } from '@/constants/theme';

interface ReceiptItem {
  name: string;
  quantity: number;
  price: number;
}

interface ThermalReceiptProps {
  merchantName: string;
  date: Date;
  items: ReceiptItem[];
  subtotal: number;
  tax: number;
  total: number;
  transactionId: string;
  paymentMethod?: string;
  nftTokenId?: string;
  animated?: boolean;
  onAnimationComplete?: () => void;
}

export function ThermalReceipt({
  merchantName,
  date,
  items,
  subtotal,
  tax,
  total,
  transactionId,
  paymentMethod = 'MUSD',
  nftTokenId,
  animated = true,
  onAnimationComplete,
}: ThermalReceiptProps) {
  const { theme } = useTheme();
  
  const revealHeight = useSharedValue(0);
  const stampScale = useSharedValue(0);
  const stampRotate = useSharedValue(-20);
  const paperSlide = useSharedValue(animated ? -20 : 0);
  const contentOpacity = useSharedValue(animated ? 0 : 1);

  useEffect(() => {
    if (!animated) return;

    paperSlide.value = withSpring(0, { damping: 15, stiffness: 100 });
    
    revealHeight.value = withDelay(
      200,
      withTiming(1, { 
        duration: 1500, 
        easing: Easing.out(Easing.cubic) 
      })
    );

    contentOpacity.value = withDelay(
      400,
      withTiming(1, { duration: 400 })
    );

    if (nftTokenId) {
      setTimeout(() => {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
      }, 1800);

      stampScale.value = withDelay(
        1800,
        withSequence(
          withSpring(1.2, { damping: 8, stiffness: 200 }),
          withSpring(1, { damping: 12 })
        )
      );

      stampRotate.value = withDelay(
        1800,
        withSpring(0, { damping: 10, stiffness: 100 })
      );
    }

    setTimeout(() => {
      onAnimationComplete?.();
    }, 2200);
  }, [animated, nftTokenId]);

  const containerStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: paperSlide.value }],
  }));

  const revealStyle = useAnimatedStyle(() => ({
    opacity: interpolate(revealHeight.value, [0, 0.1, 1], [0.3, 1, 1]),
  }));

  const contentStyle = useAnimatedStyle(() => ({
    opacity: contentOpacity.value,
  }));

  const stampStyle = useAnimatedStyle(() => ({
    transform: [
      { scale: stampScale.value },
      { rotate: `${stampRotate.value}deg` },
    ],
    opacity: interpolate(stampScale.value, [0, 0.5, 1], [0, 0, 1]),
  }));

  const formattedDate = new Intl.DateTimeFormat('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  }).format(date);

  return (
    <Animated.View style={[styles.container, containerStyle]}>
      <Animated.View style={[styles.paper, { backgroundColor: '#FFFEF7' }, revealStyle]}>
        <View style={styles.perforation} />
        
        <Animated.View style={contentStyle}>
          <View style={styles.header}>
            <ThemedText style={styles.merchantName}>{merchantName}</ThemedText>
            <ThemedText style={styles.dateText}>{formattedDate}</ThemedText>
          </View>

          <View style={styles.dashedLine} />

          <View style={styles.itemsSection}>
            {items.map((item, index) => (
              <View key={index} style={styles.itemRow}>
                <View style={styles.itemLeft}>
                  <ThemedText style={styles.itemName}>{item.name}</ThemedText>
                  <ThemedText style={styles.itemQty}>x{item.quantity}</ThemedText>
                </View>
                <ThemedText style={styles.itemPrice}>${item.price.toFixed(2)}</ThemedText>
              </View>
            ))}
          </View>

          <View style={styles.dashedLine} />

          <View style={styles.totalsSection}>
            <View style={styles.totalRow}>
              <ThemedText style={styles.totalLabel}>Subtotal</ThemedText>
              <ThemedText style={styles.totalValue}>${subtotal.toFixed(2)}</ThemedText>
            </View>
            <View style={styles.totalRow}>
              <ThemedText style={styles.totalLabel}>Tax</ThemedText>
              <ThemedText style={styles.totalValue}>${tax.toFixed(2)}</ThemedText>
            </View>
            <View style={styles.grandTotalRow}>
              <ThemedText style={styles.grandTotalLabel}>TOTAL</ThemedText>
              <ThemedText style={styles.grandTotalValue}>${total.toFixed(2)}</ThemedText>
            </View>
          </View>

          <View style={styles.dashedLine} />

          <View style={styles.paymentSection}>
            <ThemedText style={styles.paidText}>PAID WITH {paymentMethod}</ThemedText>
          </View>

          <View style={styles.dashedLine} />

          <View style={styles.transactionSection}>
            <ThemedText style={styles.transactionLabel}>Transaction ID</ThemedText>
            <ThemedText style={styles.transactionId}>
              {transactionId.slice(0, 16)}
            </ThemedText>
          </View>

          {nftTokenId ? (
            <Animated.View style={[styles.nftStamp, stampStyle]}>
              <View style={[styles.stampOuter, { borderColor: theme.success }]}>
                <View style={[styles.stampInner, { backgroundColor: theme.success }]}>
                  <Feather name="shield" size={20} color="#FFFFFF" />
                  <ThemedText style={styles.stampText}>NFT VERIFIED</ThemedText>
                </View>
              </View>
            </Animated.View>
          ) : null}

          <View style={styles.footer}>
            <ThemedText style={styles.thanksText}>Thank you!</ThemedText>
            <ThemedText style={styles.poweredText}>Powered by Moria.money</ThemedText>
          </View>
        </Animated.View>

        <View style={styles.tearEdge}>
          {Array.from({ length: 20 }).map((_, i) => (
            <View key={i} style={styles.tearTriangle} />
          ))}
        </View>
      </Animated.View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    paddingHorizontal: Spacing.lg,
  },
  paper: {
    width: '100%',
    maxWidth: 320,
    borderRadius: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 12,
    elevation: 8,
    overflow: 'hidden',
  },
  perforation: {
    height: 12,
    backgroundColor: '#F5F4EF',
    borderBottomWidth: 1,
    borderBottomColor: '#E5E4DF',
    borderStyle: 'dashed',
  },
  header: {
    alignItems: 'center',
    paddingTop: Spacing.lg,
    paddingHorizontal: Spacing.lg,
    paddingBottom: Spacing.md,
  },
  merchantName: {
    fontSize: 20,
    fontWeight: '700',
    color: '#1A1A1A',
    letterSpacing: 1,
  },
  dateText: {
    fontSize: 12,
    color: '#666666',
    marginTop: Spacing.xs,
    fontFamily: 'monospace',
  },
  dashedLine: {
    height: 1,
    marginHorizontal: Spacing.md,
    borderTopWidth: 1,
    borderStyle: 'dashed',
    borderColor: '#CCCCCC',
  },
  itemsSection: {
    padding: Spacing.md,
    gap: Spacing.sm,
  },
  itemRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  itemLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    flex: 1,
  },
  itemName: {
    fontSize: 14,
    color: '#1A1A1A',
    fontFamily: 'monospace',
  },
  itemQty: {
    fontSize: 12,
    color: '#666666',
    fontFamily: 'monospace',
  },
  itemPrice: {
    fontSize: 14,
    fontWeight: '600',
    color: '#1A1A1A',
    fontFamily: 'monospace',
  },
  totalsSection: {
    padding: Spacing.md,
    gap: Spacing.xs,
  },
  totalRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  totalLabel: {
    fontSize: 12,
    color: '#666666',
    fontFamily: 'monospace',
  },
  totalValue: {
    fontSize: 12,
    color: '#1A1A1A',
    fontFamily: 'monospace',
  },
  grandTotalRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: Spacing.sm,
    paddingTop: Spacing.sm,
    borderTopWidth: 1,
    borderColor: '#1A1A1A',
  },
  grandTotalLabel: {
    fontSize: 16,
    fontWeight: '700',
    color: '#1A1A1A',
    fontFamily: 'monospace',
  },
  grandTotalValue: {
    fontSize: 16,
    fontWeight: '700',
    color: '#1A1A1A',
    fontFamily: 'monospace',
  },
  paymentSection: {
    padding: Spacing.md,
    alignItems: 'center',
  },
  paidText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#22C55E',
    fontFamily: 'monospace',
  },
  transactionSection: {
    padding: Spacing.md,
    alignItems: 'center',
  },
  transactionLabel: {
    fontSize: 10,
    color: '#999999',
    fontFamily: 'monospace',
    marginBottom: 2,
  },
  transactionId: {
    fontSize: 11,
    color: '#666666',
    fontFamily: 'monospace',
    letterSpacing: 0.5,
  },
  nftStamp: {
    position: 'absolute',
    right: Spacing.lg,
    top: 120,
  },
  stampOuter: {
    borderWidth: 3,
    borderRadius: 8,
    padding: 3,
    transform: [{ rotate: '12deg' }],
  },
  stampInner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: Spacing.sm,
    paddingVertical: 4,
    borderRadius: 4,
  },
  stampText: {
    color: '#FFFFFF',
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 0.5,
  },
  footer: {
    alignItems: 'center',
    paddingVertical: Spacing.lg,
    paddingHorizontal: Spacing.md,
  },
  thanksText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#1A1A1A',
  },
  poweredText: {
    fontSize: 10,
    color: '#999999',
    marginTop: Spacing.xs,
  },
  tearEdge: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    height: 12,
    backgroundColor: '#FFFEF7',
  },
  tearTriangle: {
    width: 0,
    height: 0,
    borderLeftWidth: 8,
    borderRightWidth: 8,
    borderTopWidth: 12,
    borderStyle: 'solid',
    borderLeftColor: 'transparent',
    borderRightColor: 'transparent',
    borderTopColor: '#FFFEF7',
  },
});
