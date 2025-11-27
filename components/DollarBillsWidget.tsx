import React from 'react';
import { View, StyleSheet } from 'react-native';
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

const BILL_WIDTH = 200;
const BILL_HEIGHT = 85;

export function DollarBillsWidget({ balance }: DollarBillsWidgetProps) {
  const { theme } = useTheme();

  const calculateBills = (amount: number): BillDenomination[] => {
    const denominations = [100, 20, 5, 1];
    const bills: BillDenomination[] = [];
    let remaining = Math.floor(amount);

    for (const denom of denominations) {
      const count = Math.floor(remaining / denom);
      if (count > 0) {
        bills.push({ value: denom, count });
        remaining = remaining % denom;
      }
    }

    return bills;
  };

  const bills = calculateBills(balance);

  const generateSerial = (denom: number) => {
    const letters = ['K', 'B', 'F', 'L'];
    const prefix = letters[Math.floor(denom / 30) % 4];
    return `${prefix}B ${Math.floor(10000000 + Math.random() * 90000000)} ${letters[(denom * 7) % 4]}`;
  };

  const renderBill = (denomination: number, index: number, isTop: boolean) => {
    const serial = generateSerial(denomination + index);
    
    return (
      <View
        key={index}
        style={[
          styles.bill,
          {
            position: index === 0 ? 'relative' : 'absolute',
            top: index * 2.5,
            left: index * 1,
            zIndex: 10 - index,
          },
        ]}
      >
        <View style={styles.billInner}>
          <View style={styles.borderOuter}>
            <View style={styles.borderInner}>
              <View style={styles.billContent}>
                <View style={styles.leftSection}>
                  <ThemedText style={styles.federalText}>FEDERAL RESERVE NOTE</ThemedText>
                  <ThemedText style={styles.serialText}>{serial}</ThemedText>
                  <View style={styles.sealContainer}>
                    <View style={styles.seal}>
                      <View style={styles.sealInner} />
                    </View>
                  </View>
                  <ThemedText style={styles.legalText}>THIS NOTE IS LEGAL TENDER</ThemedText>
                  <ThemedText style={styles.legalText}>FOR ALL DEBTS, PUBLIC AND PRIVATE</ThemedText>
                  <View style={styles.cornerValue}>
                    <ThemedText style={styles.cornerValueText}>{denomination}</ThemedText>
                  </View>
                </View>
                
                <View style={styles.centerSection}>
                  <View style={styles.portraitFrame}>
                    <View style={styles.portraitOval}>
                      <View style={styles.portraitLines}>
                        {[...Array(8)].map((_, i) => (
                          <View key={i} style={styles.portraitLine} />
                        ))}
                      </View>
                    </View>
                  </View>
                </View>
                
                <View style={styles.rightSection}>
                  <ThemedText style={styles.usaText}>THE UNITED STATES</ThemedText>
                  <ThemedText style={styles.usaText}>OF AMERICA</ThemedText>
                  <View style={styles.treasurySeal}>
                    <ThemedText style={styles.treasuryText}>{denomination}</ThemedText>
                  </View>
                  <ThemedText style={styles.serialTextRight}>{serial}</ThemedText>
                  <View style={styles.denominationBadge}>
                    <ThemedText style={styles.denominationText}>{denomination}</ThemedText>
                  </View>
                </View>
              </View>
            </View>
          </View>
        </View>
      </View>
    );
  };

  const renderBillStack = (bill: BillDenomination) => {
    const stackCount = Math.min(bill.count, 6);
    const stackItems = [];

    for (let i = stackCount - 1; i >= 0; i--) {
      stackItems.push(renderBill(bill.value, i, i === 0));
    }

    return (
      <View style={[styles.stackContainer, { height: BILL_HEIGHT + (stackCount - 1) * 2.5 }]}>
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
              <ThemedText style={[styles.countLabel, { color: theme.textSecondary }]}>
                ${bill.value} bills
              </ThemedText>
              <ThemedText style={[styles.countText, { color: theme.text }]}>
                x{bill.count}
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
    fontSize: 13,
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: 1,
    marginBottom: Spacing.lg,
  },
  emptyText: {
    fontSize: 14,
    textAlign: 'center',
    paddingVertical: Spacing.xl,
  },
  billsGrid: {
    gap: Spacing.xl,
  },
  billRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.lg,
  },
  stackContainer: {
    width: BILL_WIDTH,
    position: 'relative',
  },
  bill: {
    width: BILL_WIDTH,
    height: BILL_HEIGHT,
    backgroundColor: '#F8F6F0',
    borderRadius: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3,
    elevation: 4,
  },
  billInner: {
    flex: 1,
    margin: 2,
    backgroundColor: '#F5F3ED',
    borderRadius: 2,
  },
  borderOuter: {
    flex: 1,
    margin: 2,
    borderWidth: 1,
    borderColor: '#4A7C59',
    borderRadius: 1,
  },
  borderInner: {
    flex: 1,
    margin: 1,
    borderWidth: 0.5,
    borderColor: '#6B9B7A',
  },
  billContent: {
    flex: 1,
    flexDirection: 'row',
    padding: 3,
  },
  leftSection: {
    flex: 1,
    justifyContent: 'space-between',
  },
  federalText: {
    fontSize: 4,
    fontWeight: '600',
    color: '#2D5A3D',
    letterSpacing: 0.3,
  },
  serialText: {
    fontSize: 5,
    fontWeight: '700',
    color: '#1B4332',
    fontFamily: 'monospace',
    letterSpacing: 0.5,
  },
  sealContainer: {
    alignItems: 'flex-start',
  },
  seal: {
    width: 18,
    height: 18,
    borderRadius: 9,
    borderWidth: 1.5,
    borderColor: '#2D5A3D',
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(45, 90, 61, 0.1)',
  },
  sealInner: {
    width: 10,
    height: 10,
    borderRadius: 5,
    borderWidth: 1,
    borderColor: '#2D5A3D',
  },
  legalText: {
    fontSize: 3,
    color: '#3D6B4E',
    letterSpacing: 0.2,
  },
  cornerValue: {
    position: 'absolute',
    bottom: 0,
    left: 0,
  },
  cornerValueText: {
    fontSize: 14,
    fontWeight: '800',
    color: '#1B4332',
    fontStyle: 'italic',
  },
  centerSection: {
    flex: 1.2,
    justifyContent: 'center',
    alignItems: 'center',
  },
  portraitFrame: {
    width: 40,
    height: 50,
    justifyContent: 'center',
    alignItems: 'center',
  },
  portraitOval: {
    width: 36,
    height: 46,
    borderRadius: 18,
    borderWidth: 1.5,
    borderColor: '#4A7C59',
    backgroundColor: 'rgba(74, 124, 89, 0.08)',
    justifyContent: 'center',
    alignItems: 'center',
    overflow: 'hidden',
  },
  portraitLines: {
    width: '80%',
    height: '70%',
    justifyContent: 'space-evenly',
  },
  portraitLine: {
    height: 2,
    backgroundColor: 'rgba(74, 124, 89, 0.15)',
    borderRadius: 1,
  },
  rightSection: {
    flex: 1,
    alignItems: 'flex-end',
    justifyContent: 'space-between',
  },
  usaText: {
    fontSize: 4,
    fontWeight: '700',
    color: '#2D5A3D',
    textAlign: 'right',
    letterSpacing: 0.3,
  },
  treasurySeal: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 1.5,
    borderColor: '#4A7C59',
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(74, 124, 89, 0.15)',
  },
  treasuryText: {
    fontSize: 6,
    fontWeight: '800',
    color: '#2D5A3D',
  },
  serialTextRight: {
    fontSize: 5,
    fontWeight: '700',
    color: '#1B4332',
    fontFamily: 'monospace',
    letterSpacing: 0.5,
  },
  denominationBadge: {
    backgroundColor: 'rgba(74, 124, 89, 0.2)',
    paddingHorizontal: 4,
    paddingVertical: 1,
    borderRadius: 2,
  },
  denominationText: {
    fontSize: 12,
    fontWeight: '800',
    color: '#1B4332',
  },
  countContainer: {
    flex: 1,
    alignItems: 'flex-start',
  },
  countLabel: {
    fontSize: 12,
    fontWeight: '500',
    marginBottom: 2,
  },
  countText: {
    fontSize: 28,
    fontWeight: '800',
    letterSpacing: -1,
  },
});
