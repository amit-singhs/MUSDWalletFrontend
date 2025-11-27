import React, { useMemo, useEffect } from 'react';
import { View, StyleSheet } from 'react-native';
import Animated, { useSharedValue, useAnimatedStyle, withSpring, withSequence } from 'react-native-reanimated';
import { ThemedText } from '@/components/ThemedText';
import { Card } from '@/components/Card';
import { useTheme } from '@/hooks/useTheme';
import { Spacing } from '@/constants/theme';

interface DollarBillsWidgetProps {
  balance: number;
}

interface BillDenomination {
  value: number;
  count: number;
}

const BILL_WIDTH = 140;
const BILL_HEIGHT = 58;
const STACK_OFFSET = 2;

export function DollarBillsWidget({ balance }: DollarBillsWidgetProps) {
  const { theme } = useTheme();
  const scaleValue = useSharedValue(1);
  const prevBalanceRef = React.useRef(balance);

  const bills = useMemo(() => {
    const denominations = [100, 20, 5, 1];
    const result: BillDenomination[] = [];
    let remaining = Math.floor(balance);

    for (const denom of denominations) {
      const count = Math.floor(remaining / denom);
      if (count > 0) {
        result.push({ value: denom, count });
        remaining = remaining % denom;
      }
    }

    return result;
  }, [balance]);

  useEffect(() => {
    if (balance > prevBalanceRef.current) {
      scaleValue.value = withSequence(
        withSpring(1.05, { damping: 10 }),
        withSpring(1, { damping: 8 })
      );
    }
    prevBalanceRef.current = balance;
  }, [balance, scaleValue]);

  const scaleStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scaleValue.value }],
  }));

  const renderBill = (denomination: number, stackIndex: number) => {
    const serial = `${denomination > 50 ? 'K' : 'F'}B ${denomination * 461234 + stackIndex}`;
    
    return (
      <View
        key={stackIndex}
        style={[
          styles.bill,
          {
            position: stackIndex === 0 ? 'relative' : 'absolute',
            top: stackIndex * STACK_OFFSET,
            left: stackIndex * 0.5,
            zIndex: 10 - stackIndex,
          },
        ]}
      >
        <View style={styles.billPaper}>
          <View style={styles.borderFrame}>
            <View style={styles.billLayout}>
              <View style={styles.leftCol}>
                <ThemedText style={styles.headerText} numberOfLines={1}>
                  FEDERAL RESERVE NOTE
                </ThemedText>
                <ThemedText style={styles.serialNum} numberOfLines={1}>
                  {serial}
                </ThemedText>
                <View style={styles.fedSeal}>
                  <View style={styles.fedSealInner} />
                </View>
                <ThemedText style={styles.denomCorner}>{denomination}</ThemedText>
              </View>

              <View style={styles.centerCol}>
                <View style={styles.portrait}>
                  <View style={styles.portraitInner}>
                    {[0, 1, 2, 3, 4].map((i) => (
                      <View key={i} style={styles.portraitStripe} />
                    ))}
                  </View>
                </View>
              </View>

              <View style={styles.rightCol}>
                <ThemedText style={styles.usaTitle} numberOfLines={1}>
                  THE UNITED STATES
                </ThemedText>
                <ThemedText style={styles.usaTitle} numberOfLines={1}>
                  OF AMERICA
                </ThemedText>
                <View style={styles.treasurySeal}>
                  <ThemedText style={styles.treasuryNum}>{denomination}</ThemedText>
                </View>
                <ThemedText style={styles.serialNum} numberOfLines={1}>
                  {serial}
                </ThemedText>
                <View style={styles.denomBadge}>
                  <ThemedText style={styles.denomBadgeText}>{denomination}</ThemedText>
                </View>
              </View>
            </View>
          </View>
        </View>
      </View>
    );
  };

  const renderStack = (bill: BillDenomination) => {
    const stackCount = Math.min(bill.count, 5);
    const stackHeight = BILL_HEIGHT + (stackCount - 1) * STACK_OFFSET;

    return (
      <View style={[styles.stackWrap, { height: stackHeight }]}>
        {[...Array(stackCount)].map((_, i) => renderBill(bill.value, stackCount - 1 - i))}
      </View>
    );
  };

  if (bills.length === 0) {
    return (
      <Card elevation="level1" style={styles.card}>
        <ThemedText style={[styles.emptyMsg, { color: theme.textSecondary }]}>
          No bills to display
        </ThemedText>
      </Card>
    );
  }

  return (
    <Animated.View style={scaleStyle}>
      <Card elevation="level1" style={styles.card}>
        <ThemedText style={[styles.heading, { color: theme.textSecondary }]}>
          Your Cash
        </ThemedText>
        <View style={styles.grid}>
          {bills.map((bill) => (
            <View key={bill.value} style={styles.row}>
              {renderStack(bill)}
              <View style={styles.countBox}>
                <ThemedText style={[styles.countLabel, { color: theme.textSecondary }]}>
                  ${bill.value}
                </ThemedText>
                <ThemedText style={[styles.countValue, { color: theme.text }]}>
                  x{bill.count}
                </ThemedText>
              </View>
            </View>
          ))}
        </View>
      </Card>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  card: {
    padding: Spacing.lg,
  },
  heading: {
    fontSize: 13,
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: 1,
    marginBottom: Spacing.md,
  },
  emptyMsg: {
    fontSize: 14,
    textAlign: 'center',
    paddingVertical: Spacing.xl,
  },
  grid: {
    gap: Spacing.md,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  stackWrap: {
    width: BILL_WIDTH + 5,
    position: 'relative',
  },
  bill: {
    width: BILL_WIDTH,
    height: BILL_HEIGHT,
    backgroundColor: '#F4F2EC',
    borderRadius: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.2,
    shadowRadius: 2,
    elevation: 3,
    overflow: 'hidden',
  },
  billPaper: {
    flex: 1,
    backgroundColor: '#EBE9E3',
    margin: 1,
  },
  borderFrame: {
    flex: 1,
    margin: 2,
    borderWidth: 1,
    borderColor: '#4A7C59',
    backgroundColor: '#F5F3ED',
  },
  billLayout: {
    flex: 1,
    flexDirection: 'row',
    padding: 4,
  },
  leftCol: {
    width: 42,
    justifyContent: 'space-between',
  },
  headerText: {
    fontSize: 5,
    fontWeight: '700',
    color: '#2D5A3D',
    letterSpacing: 0.2,
  },
  serialNum: {
    fontSize: 5,
    fontWeight: '600',
    color: '#1B4332',
  },
  fedSeal: {
    width: 14,
    height: 14,
    borderRadius: 7,
    borderWidth: 1,
    borderColor: '#2D5A3D',
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(45, 90, 61, 0.08)',
  },
  fedSealInner: {
    width: 8,
    height: 8,
    borderRadius: 4,
    borderWidth: 0.5,
    borderColor: '#2D5A3D',
  },
  denomCorner: {
    fontSize: 12,
    fontWeight: '800',
    color: '#1B4332',
    fontStyle: 'italic',
  },
  centerCol: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  portrait: {
    width: 28,
    height: 36,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#4A7C59',
    backgroundColor: 'rgba(74, 124, 89, 0.06)',
    justifyContent: 'center',
    alignItems: 'center',
    overflow: 'hidden',
  },
  portraitInner: {
    width: '70%',
    height: '60%',
    justifyContent: 'space-evenly',
  },
  portraitStripe: {
    height: 3,
    backgroundColor: 'rgba(74, 124, 89, 0.12)',
    borderRadius: 1,
  },
  rightCol: {
    width: 42,
    alignItems: 'flex-end',
    justifyContent: 'space-between',
  },
  usaTitle: {
    fontSize: 4,
    fontWeight: '700',
    color: '#2D5A3D',
    textAlign: 'right',
  },
  treasurySeal: {
    width: 14,
    height: 14,
    borderRadius: 7,
    borderWidth: 1,
    borderColor: '#4A7C59',
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(74, 124, 89, 0.1)',
  },
  treasuryNum: {
    fontSize: 5,
    fontWeight: '800',
    color: '#2D5A3D',
  },
  denomBadge: {
    backgroundColor: 'rgba(74, 124, 89, 0.15)',
    paddingHorizontal: 3,
    paddingVertical: 1,
    borderRadius: 2,
  },
  denomBadgeText: {
    fontSize: 10,
    fontWeight: '800',
    color: '#1B4332',
  },
  countBox: {
    flex: 1,
    paddingLeft: Spacing.md,
  },
  countLabel: {
    fontSize: 12,
    fontWeight: '500',
  },
  countValue: {
    fontSize: 24,
    fontWeight: '800',
    letterSpacing: -0.5,
  },
});
