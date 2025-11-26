import React, { useState, useEffect } from 'react';
import { View, StyleSheet, Pressable, Dimensions, Alert } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { ThemedText } from '@/components/ThemedText';
import { Card } from '@/components/Card';
import { Spacing, BorderRadius, Colors } from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';
import { Feather } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Animated, { 
  useSharedValue, 
  useAnimatedStyle, 
  withRepeat, 
  withSequence, 
  withTiming,
  Easing
} from 'react-native-reanimated';

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const SCANNER_SIZE = SCREEN_WIDTH * 0.7;

const MOCK_RECEIPTS = [
  {
    receiptId: 'NFT-2024-001',
    transactionAmount: 45.00,
    customerAddress: 'bitcoincash:qp3wjpa3tjlj042z2wv7hahsldgwhwy0rq9sywjpyy',
    merchantName: 'Moria Coffee Shop',
    purchaseDate: '2024-11-25T14:30:00Z',
    items: ['Latte', 'Croissant'],
  },
  {
    receiptId: 'NFT-2024-002',
    transactionAmount: 125.50,
    customerAddress: 'bitcoincash:qzl6k0wvdd5zy6eqag3mh34l7dgm5lkqwgc0pzl2n0',
    merchantName: 'Moria Electronics',
    purchaseDate: '2024-11-24T10:15:00Z',
    items: ['USB-C Cable', 'Phone Case'],
  },
  {
    receiptId: 'NFT-2024-003',
    transactionAmount: 350.00,
    customerAddress: 'bitcoincash:qr95sy3j9xwd2ap32xkykttr4cvcu7as4y0qverfuy',
    merchantName: 'Moria Fashion',
    purchaseDate: '2024-11-23T16:45:00Z',
    items: ['Designer Jacket'],
  },
];

export default function POSScanReceiptScreen() {
  const { theme, isDark } = useTheme();
  const navigation = useNavigation<any>();
  const colors = isDark ? Colors.dark : Colors.light;
  const insets = useSafeAreaInsets();
  const [isScanning, setIsScanning] = useState(true);

  const scanLinePosition = useSharedValue(0);

  useEffect(() => {
    scanLinePosition.value = withRepeat(
      withSequence(
        withTiming(1, { duration: 2000, easing: Easing.inOut(Easing.ease) }),
        withTiming(0, { duration: 2000, easing: Easing.inOut(Easing.ease) })
      ),
      -1,
      false
    );
  }, [scanLinePosition]);

  const scanLineStyle = useAnimatedStyle(() => ({
    top: scanLinePosition.value * (SCANNER_SIZE - 4),
  }));

  const handleSimulateScan = () => {
    setIsScanning(false);
    const randomReceipt = MOCK_RECEIPTS[Math.floor(Math.random() * MOCK_RECEIPTS.length)];
    
    setTimeout(() => {
      navigation.navigate('POSRefundDetails', {
        receiptData: randomReceipt,
      });
    }, 500);
  };

  const handleManualEntry = () => {
    navigation.navigate('POSRefund');
  };

  return (
    <View style={[styles.container, { backgroundColor: '#000000' }]}>
      <View style={styles.scannerArea}>
        <View style={[styles.scannerFrame, { borderColor: colors.primary }]}>
          <View style={[styles.cornerTL, { borderColor: colors.primary }]} />
          <View style={[styles.cornerTR, { borderColor: colors.primary }]} />
          <View style={[styles.cornerBL, { borderColor: colors.primary }]} />
          <View style={[styles.cornerBR, { borderColor: colors.primary }]} />
          
          {isScanning ? (
            <Animated.View style={[styles.scanLine, { backgroundColor: colors.primary }, scanLineStyle]} />
          ) : null}

          <View style={styles.scannerOverlay}>
            <Feather name="maximize" size={48} color={colors.primary} style={{ opacity: 0.5 }} />
          </View>
        </View>

        <ThemedText style={[styles.instructionText, { color: '#FFFFFF' }]}>
          Point camera at customer's NFT receipt QR code
        </ThemedText>
      </View>

      <View style={[styles.controlsContainer, { paddingBottom: insets.bottom + Spacing.lg }]}>
        <Card elevation="level2" style={styles.controlsCard}>
          <View style={styles.controlsHeader}>
            <Feather name="info" size={20} color={colors.primary} />
            <ThemedText style={[styles.controlsTitle, { color: theme.text }]}>
              Scan NFT Receipt
            </ThemedText>
          </View>
          
          <ThemedText style={[styles.controlsDescription, { color: theme.textSecondary }]}>
            Ask the customer to show their NFT receipt QR code from their wallet app. 
            The receipt contains transaction details needed for the refund.
          </ThemedText>

          <View style={styles.buttonRow}>
            <Pressable
              onPress={handleSimulateScan}
              style={({ pressed }) => [
                styles.simulateButton,
                { backgroundColor: colors.primary },
                pressed && { opacity: 0.8 }
              ]}
            >
              <Feather name="zap" size={18} color={colors.onPrimary} />
              <ThemedText style={[styles.buttonText, { color: colors.onPrimary }]}>
                Simulate Scan
              </ThemedText>
            </Pressable>

            <Pressable
              onPress={handleManualEntry}
              style={({ pressed }) => [
                styles.manualButton,
                { borderColor: theme.border },
                pressed && { opacity: 0.8 }
              ]}
            >
              <Feather name="edit-3" size={18} color={theme.text} />
              <ThemedText style={[styles.manualButtonText, { color: theme.text }]}>
                Manual Entry
              </ThemedText>
            </Pressable>
          </View>
        </Card>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scannerArea: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    gap: Spacing.xl,
  },
  scannerFrame: {
    width: SCANNER_SIZE,
    height: SCANNER_SIZE,
    borderWidth: 2,
    borderRadius: BorderRadius.md,
    position: 'relative',
    overflow: 'hidden',
  },
  cornerTL: {
    position: 'absolute',
    top: -2,
    left: -2,
    width: 32,
    height: 32,
    borderTopWidth: 4,
    borderLeftWidth: 4,
    borderTopLeftRadius: BorderRadius.md,
  },
  cornerTR: {
    position: 'absolute',
    top: -2,
    right: -2,
    width: 32,
    height: 32,
    borderTopWidth: 4,
    borderRightWidth: 4,
    borderTopRightRadius: BorderRadius.md,
  },
  cornerBL: {
    position: 'absolute',
    bottom: -2,
    left: -2,
    width: 32,
    height: 32,
    borderBottomWidth: 4,
    borderLeftWidth: 4,
    borderBottomLeftRadius: BorderRadius.md,
  },
  cornerBR: {
    position: 'absolute',
    bottom: -2,
    right: -2,
    width: 32,
    height: 32,
    borderBottomWidth: 4,
    borderRightWidth: 4,
    borderBottomRightRadius: BorderRadius.md,
  },
  scanLine: {
    position: 'absolute',
    left: 4,
    right: 4,
    height: 2,
    borderRadius: 1,
  },
  scannerOverlay: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  instructionText: {
    fontSize: 16,
    fontWeight: '500',
    textAlign: 'center',
  },
  controlsContainer: {
    padding: Spacing.lg,
  },
  controlsCard: {
    padding: Spacing.lg,
  },
  controlsHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    marginBottom: Spacing.sm,
  },
  controlsTitle: {
    fontSize: 16,
    fontWeight: '600',
  },
  controlsDescription: {
    fontSize: 14,
    lineHeight: 20,
    marginBottom: Spacing.lg,
  },
  buttonRow: {
    flexDirection: 'row',
    gap: Spacing.md,
  },
  simulateButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.sm,
    paddingVertical: Spacing.md,
    paddingHorizontal: Spacing.lg,
    borderRadius: BorderRadius.sm,
  },
  buttonText: {
    fontSize: 14,
    fontWeight: '600',
  },
  manualButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.sm,
    paddingVertical: Spacing.md,
    paddingHorizontal: Spacing.lg,
    borderRadius: BorderRadius.sm,
    borderWidth: 1,
  },
  manualButtonText: {
    fontSize: 14,
    fontWeight: '500',
  },
});
