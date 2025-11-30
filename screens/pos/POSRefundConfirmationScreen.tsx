import React from 'react';
import { View, StyleSheet, Pressable, Text } from 'react-native';
import { useNavigation, useRoute, RouteProp } from '@react-navigation/native';
import { Card } from '@/components/Card';
import { Spacing, BorderRadius, Colors, Elevation, BlueprintColors } from '@/constants/theme';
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
  const { isDark } = useTheme();
  const navigation = useNavigation<any>();
  const route = useRoute<RouteProp<RouteParams, 'POSRefundConfirmation'>>();
  const colors = isDark ? Colors.dark : Colors.light;

  const { refundData } = route.params;

  const primaryTextColor = isDark ? BlueprintColors.paper : BlueprintColors.ink;
  const secondaryTextColor = isDark ? BlueprintColors.frost : BlueprintColors.graphite;
  const cardBackground = isDark ? 'rgba(26, 92, 149, 0.4)' : 'rgba(248, 251, 253, 0.85)';
  const cardBorder = isDark ? 'rgba(126, 200, 227, 0.25)' : 'rgba(74, 144, 217, 0.2)';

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
            <Text style={[styles.successTitle, { color: colors.success }]}>
              Refund Processed
            </Text>
            <Text style={[styles.successSubtitle, { color: secondaryTextColor }]}>
              Transaction completed successfully
            </Text>
          </View>
        </Animated.View>

        <Animated.View entering={SlideInUp.delay(200).duration(400)}>
          <Card elevation="level1" style={[styles.confirmationCard, { backgroundColor: cardBackground, borderColor: cardBorder, borderWidth: 1 }]}>
            <View style={styles.confirmationRow}>
              <Text style={[styles.confirmationLabel, { color: secondaryTextColor }]}>
                Refund Amount
              </Text>
              <Text style={[styles.confirmationValue, { color: colors.success }]}>
                ${refundData.amount.toFixed(2)}
              </Text>
            </View>
            <View style={[styles.divider, { backgroundColor: cardBorder }]} />
            <View style={styles.confirmationRow}>
              <Text style={[styles.confirmationLabel, { color: secondaryTextColor }]}>
                Transaction ID
              </Text>
              <Text style={[styles.confirmationValue, { color: primaryTextColor }]} numberOfLines={1}>
                {refundData.receiptId}
              </Text>
            </View>
            <View style={[styles.divider, { backgroundColor: cardBorder }]} />
            <View style={styles.confirmationRow}>
              <Text style={[styles.confirmationLabel, { color: secondaryTextColor }]}>
                Processed Time
              </Text>
              <Text style={[styles.confirmationValue, { color: primaryTextColor }]}>
                {formatDate(refundData.timestamp)}
              </Text>
            </View>
            <View style={[styles.divider, { backgroundColor: cardBorder }]} />
            <View style={styles.confirmationRow}>
              <Text style={[styles.confirmationLabel, { color: secondaryTextColor }]}>
                Merchant
              </Text>
              <Text style={[styles.confirmationValue, { color: primaryTextColor }]}>
                {refundData.merchantName}
              </Text>
            </View>
          </Card>

          <Card elevation="level1" style={[styles.statusCard, { backgroundColor: colors.successContainer, borderColor: cardBorder, borderWidth: 1 }]}>
            <View style={styles.statusContent}>
              <Feather name="check-circle" size={20} color={colors.success} />
              <Text style={[styles.statusText, { color: colors.success }]}>
                Customer wallet has been credited
              </Text>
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
            <Text style={[styles.doneButtonText, { color: '#FFFFFF' }]}>
              Back to Dashboard
            </Text>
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
    backgroundColor: 'transparent',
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
