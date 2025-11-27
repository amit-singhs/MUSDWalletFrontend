import React from 'react';
import { View, StyleSheet } from 'react-native';
import { ThemedText } from '@/components/ThemedText';
import { Card } from '@/components/Card';
import { useTheme } from '@/hooks/useTheme';
import { Spacing, BorderRadius } from '@/constants/theme';

interface DollarBillsWidgetProps {
  balance: number;
}

interface BillDenomination {
  value: number;
  count: number;
  color: string;
  darkColor: string;
}

const BILL_COLORS: Record<number, { bg: string; dark: string }> = {
  100: { bg: '#85BB65', dark: '#5A8F3E' },
  20: { bg: '#7CB342', dark: '#558B2F' },
  5: { bg: '#9CCC65', dark: '#7CB342' },
  1: { bg: '#AED581', dark: '#8BC34A' },
};

export function DollarBillsWidget({ balance }: DollarBillsWidgetProps) {
  const { theme } = useTheme();

  const calculateBills = (amount: number): BillDenomination[] => {
    const denominations = [100, 20, 5, 1];
    const bills: BillDenomination[] = [];
    let remaining = Math.floor(amount);

    for (const denom of denominations) {
      const count = Math.floor(remaining / denom);
      if (count > 0) {
        bills.push({
          value: denom,
          count,
          color: BILL_COLORS[denom].bg,
          darkColor: BILL_COLORS[denom].dark,
        });
        remaining = remaining % denom;
      }
    }

    return bills;
  };

  const bills = calculateBills(balance);

  const renderBillStack = (bill: BillDenomination) => {
    const stackCount = Math.min(bill.count, 5);
    const stackItems = [];

    for (let i = 0; i < stackCount; i++) {
      stackItems.push(
        <View
          key={i}
          style={[
            styles.bill,
            {
              backgroundColor: bill.color,
              borderColor: bill.darkColor,
              position: i === 0 ? 'relative' : 'absolute',
              top: i * 3,
              left: i * 2,
              zIndex: stackCount - i,
            },
          ]}
        >
          <View style={[styles.billStripe, { backgroundColor: bill.darkColor }]} />
          <ThemedText style={styles.billValue}>${bill.value}</ThemedText>
          <View style={[styles.billStripe, { backgroundColor: bill.darkColor }]} />
        </View>
      );
    }

    return (
      <View style={[styles.stackContainer, { height: 60 + (stackCount - 1) * 3 }]}>
        {stackItems}
      </View>
    );
  };

  if (bills.length === 0) {
    return (
      <Card elevation="level1" style={styles.container}>
        <ThemedText style={[styles.emptyText, { color: theme.textSecondary }]}>
          No bills to display
        </ThemedText>
      </Card>
    );
  }

  return (
    <Card elevation="level1" style={styles.container}>
      <ThemedText style={[styles.title, { color: theme.textSecondary }]}>
        Your Cash
      </ThemedText>
      <View style={styles.billsGrid}>
        {bills.map((bill) => (
          <View key={bill.value} style={styles.billRow}>
            {renderBillStack(bill)}
            <View style={styles.countContainer}>
              <ThemedText style={[styles.countText, { color: theme.text }]}>
                x {bill.count}
              </ThemedText>
            </View>
          </View>
        ))}
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: Spacing.lg,
  },
  title: {
    fontSize: 14,
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: Spacing.lg,
  },
  emptyText: {
    fontSize: 14,
    textAlign: 'center',
    paddingVertical: Spacing.xl,
  },
  billsGrid: {
    gap: Spacing.lg,
  },
  billRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  stackContainer: {
    width: 120,
    position: 'relative',
  },
  bill: {
    width: 120,
    height: 60,
    borderRadius: BorderRadius.sm,
    borderWidth: 2,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.sm,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.15,
    shadowRadius: 2,
    elevation: 2,
  },
  billStripe: {
    width: 8,
    height: '70%',
    borderRadius: 2,
  },
  billValue: {
    fontSize: 18,
    fontWeight: '800',
    color: '#FFFFFF',
    textShadowColor: 'rgba(0,0,0,0.3)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 2,
  },
  countContainer: {
    flex: 1,
    alignItems: 'flex-end',
    paddingRight: Spacing.md,
  },
  countText: {
    fontSize: 24,
    fontWeight: '700',
  },
});
