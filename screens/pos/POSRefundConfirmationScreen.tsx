import React, { useEffect } from 'react';
import { View, StyleSheet, Pressable } from 'react-native';
import { useNavigation, useRoute, RouteProp } from '@react-navigation/native';
import { ThemedText } from '@/components/ThemedText';
import { Card } from '@/components/Card';
import { Spacing, BorderRadius, Colors, Elevation } from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';
import { Feather } from '@expo/vector-icons';
import { ScreenScrollView } from '@/components/ScreenScrollView';
import Animated, { FadeIn, SlideInUp } from 'react-native-reanimated';

type RefundData = {
  receiptId: string;
  amount: number;
  customerAddress: string;
  merchantName: string;
  timestamp: number;
};

type RouteParams = {
  POSRefundConfirmation: {
    refundData: RefundData;
  };
};

export default function POSRefundConfirmationScreen() {
  const { theme, isDark } = useTheme();
  const navigation = useNavigation<any>();
  const route = useRoute<RouteProp<RouteParams, 'POSRefundConfirmation'>>();
  const colors = isDark ? Colors.dark : Colors.light;

  const { refundData } = route.params;

  const formatDate = (timestamp: number) => {
    const date = new Date(timestamp);
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const handleDone = () => {
    navigation.popToTop();
  };

  return (
    <ScreenScrollView>
      <View style={styles.container}>
        <Animated.View entering={FadeIn.duration(300)}>
          <View style={styles.successContainer}>
            <View style={[styles.successIcon, { backgroundColor: colors.successContainer }]}>
              <Feather name="check-circle" size={48} color={colors.success} />
            </View>
            <ThemedText style={[styles.successTitle, { color: colors.success }]}>
              Refund Processed
            </ThemedText>
            <ThemedText style={[styles.successSubtitle, { color: theme.textSecondary }]}>
              Transaction completed successfully
            </ThemedText>
          </View>
        </Animated.View>

        <Animated.View entering={SlideInUp.delay(200).duration(400)}>
          <Card elevation="level1" style={styles.confirmationCard}>
            <View style={styles.confirmationRow}>
              <ThemedText style={[styles.confirmationLabel, { color: theme.textSecondary }]}>
                Refund Amount
              </ThemedText>
              <ThemedText style={[styles.confirmationValue, { color: colors.success }]}>
                ${refundData.amount.toFixed(2)}
              </ThemedText>
            </View>
            <View style={[styles.divider, { backgroundColor: theme.border }]} />
            <View style={styles.confirmationRow}>
              <ThemedText style={[styles.confirmationLabel, { color: theme.textSecondary }]}>
                Transaction ID
              </ThemedText>
              <ThemedText style={[styles.confirmationValue, { color: theme.text }]} numberOfLines={1}>
                {refundData.receiptId}
              </ThemedText>
            </View>
            <View style={[styles.divider, { backgroundColor: theme.border }]} />
            <View style={styles.confirmationRow}>
              <ThemedText style={[styles.confirmationLabel, { color: theme.textSecondary }]}>
                Processed Time
              </ThemedText>
              <ThemedText style={[styles.confirmationValue, { color: theme.text }]}>
                {formatDate(refundData.timestamp)}
              </ThemedText>
            </View>
            <View style={[styles.divider, { backgroundColor: theme.border }]} />
            <View style={styles.confirmationRow}>
              <ThemedText style={[styles.confirmationLabel, { color: theme.textSecondary }]}>
                Merchant
              </ThemedText>
              <ThemedText style={[styles.confirmationValue, { color: theme.text }]}>
                {refundData.merchantName}
              </ThemedText>
            </View>
          </Card>

          <Card elevation="level1" style={[styles.statusCard, { backgroundColor: colors.successContainer }]}>
            <View style={styles.statusContent}>
              <Feather name="shield-check" size={20} color={colors.success} />
              <ThemedText style={[styles.statusText, { color: colors.success }]}>
                Customer wallet has been credited
              </ThemedText>
            </View>
          </Card>

          <Pressable
            onPress={handleDone}
            style={({ pressed }) => [
              styles.doneButton,
              {
                backgroundColor: colors.success,
                opacity: pressed ? 0.9 : 1,
                transform: [{ scale: pressed ? 0.98 : 1 }],
              },
              Elevation.level3,
            ]}
          >
            <Feather name="arrow-left" size={24} color="#FFFFFF" />
            <ThemedText style={[styles.doneButtonText, { color: '#FFFFFF' }]}>
              Back to Dashboard
            </ThemedText>
          </Pressable>
        </Animated.View>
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
  successContainer: {
    alignItems: 'center',
    marginVertical: Spacing.xl,
    gap: Spacing.md,
  },
  successIcon: {
    width: 80,
    height: 80,
    borderRadius: 40,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.md,
  },
  successTitle: {
    fontSize: 24,
    fontWeight: '600',
    textAlign: 'center',
  },
  successSubtitle: {
    fontSize: 16,
    textAlign: 'center',
  },
  confirmationCard: {
    gap: Spacing.md,
  },
  confirmationRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: Spacing.md,
  },
  confirmationLabel: {
    fontSize: 14,
    flex: 1,
  },
  confirmationValue: {
    fontSize: 16,
    fontWeight: '600',
    flex: 1,
    textAlign: 'right',
  },
  divider: {
    height: 1,
    marginVertical: Spacing.sm,
  },
  statusCard: {
    marginVertical: Spacing.md,
    paddingVertical: Spacing.md,
    paddingHorizontal: Spacing.lg,
  },
  statusContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
  },
  statusText: {
    fontSize: 14,
    fontWeight: '500',
    flex: 1,
  },
  doneButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.md,
    paddingVertical: Spacing.lg,
    paddingHorizontal: Spacing.xl,
    borderRadius: BorderRadius.lg,
    marginTop: Spacing.lg,
  },
  doneButtonText: {
    fontSize: 16,
    fontWeight: '600',
  },
});
