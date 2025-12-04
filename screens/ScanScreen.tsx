import React, { useState } from 'react';
import { View, StyleSheet, Pressable, Dimensions, Text } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { ScreenScrollView } from '@/components/ScreenScrollView';
import { useTheme } from '@/hooks/useTheme';
import { useConfirmationDialog } from '@/components/ConfirmationDialog';
import { Spacing, BorderRadius, Typography, BlueprintColors } from '@/constants/theme';
import { LinearGradient } from 'expo-linear-gradient';

const { width } = Dimensions.get('window');

interface ScanScreenProps {
  navigation: any;
}

export default function ScanScreen({ navigation }: ScanScreenProps) {
  const { isDark } = useTheme();
  const [isScanning, setIsScanning] = useState(false);
  const { DialogComponent, showInfo } = useConfirmationDialog();

  const cardBackground = isDark ? 'rgba(26, 92, 149, 0.4)' : 'rgba(248, 251, 253, 0.85)';
  const cardBorder = isDark ? 'rgba(126, 200, 227, 0.25)' : 'rgba(74, 144, 217, 0.2)';
  const primaryText = isDark ? BlueprintColors.paper : BlueprintColors.ink;
  const secondaryText = isDark ? BlueprintColors.frost : BlueprintColors.graphite;

  const handleSimulateScan = () => {
    setIsScanning(true);
    
    setTimeout(() => {
      setIsScanning(false);
      
      const mockQRData = {
        type: "payment",
        merchantId: "starbucks",
        merchantName: "Starbucks",
        amount: 12.50,
        supportsNFT: true
      };
      
      navigation.navigate('Payment', { qrData: mockQRData });
    }, 1500);
  };

  const handleManualInput = () => {
    showInfo(
      'Manual Payment',
      'This would allow you to manually enter a payment address or amount.'
    );
  };

  return (
    <ScreenScrollView>
      <View style={styles.container}>
        <View style={[styles.cameraContainer, { backgroundColor: cardBackground, borderColor: cardBorder, borderWidth: 1 }]}>
          <LinearGradient
            colors={isDark ? [BlueprintColors.ink, BlueprintColors.navy] : ['#1a1a2e', '#16213e']}
            style={styles.cameraView}
          >
            <View style={styles.scannerFrame}>
              <View style={[styles.cornerBorder, styles.topLeft, { borderColor: BlueprintColors.azure }]} />
              <View style={[styles.cornerBorder, styles.topRight, { borderColor: BlueprintColors.azure }]} />
              <View style={[styles.cornerBorder, styles.bottomLeft, { borderColor: BlueprintColors.azure }]} />
              <View style={[styles.cornerBorder, styles.bottomRight, { borderColor: BlueprintColors.azure }]} />
              
              {isScanning ? (
                <View style={[styles.scanLine, { backgroundColor: BlueprintColors.cyan }]} />
              ) : null}
            </View>
            
            <View style={styles.cameraOverlay}>
              <Feather name="camera" size={48} color={BlueprintColors.frost} style={{ opacity: 0.3 }} />
              <Text style={[styles.cameraText, { color: BlueprintColors.frost }]}>
                Camera view not available in web
              </Text>
              <Text style={[styles.cameraSubtext, { color: BlueprintColors.silver }]}>
                Use the button below to simulate scanning
              </Text>
            </View>
          </LinearGradient>
        </View>

        <View style={styles.instructionsContainer}>
          <Text style={[styles.instructionsTitle, { color: primaryText }]}>Scan to Pay</Text>
          <Text style={[styles.instructions, { color: secondaryText }]}>
            Point your camera at a merchant QR code to pay instantly with MUSD
          </Text>
        </View>

        <View style={styles.buttonContainer}>
          <Pressable
            onPress={handleSimulateScan}
            disabled={isScanning}
            style={({ pressed }) => [
              styles.primaryButton,
              { 
                backgroundColor: BlueprintColors.azure,
                opacity: pressed || isScanning ? 0.8 : 1
              }
            ]}
          >
            <Feather name={isScanning ? 'loader' : 'camera'} size={20} color="#FFFFFF" />
            <Text style={styles.primaryButtonText}>
              {isScanning ? 'Scanning...' : 'Simulate Scan'}
            </Text>
          </Pressable>

          <Pressable
            onPress={handleManualInput}
            style={({ pressed }) => [
              styles.secondaryButton,
              { 
                borderColor: BlueprintColors.azure,
                backgroundColor: cardBackground,
                opacity: pressed ? 0.8 : 1
              }
            ]}
          >
            <Feather name="edit" size={20} color={BlueprintColors.azure} />
            <Text style={[styles.secondaryButtonText, { color: BlueprintColors.azure }]}>
              Enter Manually
            </Text>
          </Pressable>
        </View>

        <View style={[styles.featuresCard, { backgroundColor: cardBackground, borderColor: cardBorder, borderWidth: 1 }]}>
          <View style={styles.featureRow}>
            <View style={[styles.featureIcon, { backgroundColor: `${BlueprintColors.azure}20` }]}>
              <Feather name="zap" size={16} color={BlueprintColors.azure} />
            </View>
            <Text style={[styles.featureText, { color: primaryText }]}>Instant payments with MUSD</Text>
          </View>
          <View style={styles.featureRow}>
            <View style={[styles.featureIcon, { backgroundColor: `${BlueprintColors.success}20` }]}>
              <Feather name="award" size={16} color={BlueprintColors.success} />
            </View>
            <Text style={[styles.featureText, { color: primaryText }]}>Automatic NFT receipts</Text>
          </View>
          <View style={styles.featureRow}>
            <View style={[styles.featureIcon, { backgroundColor: `${BlueprintColors.cyan}20` }]}>
              <Feather name="tag" size={16} color={BlueprintColors.cyan} />
            </View>
            <Text style={[styles.featureText, { color: primaryText }]}>Apply discount NFTs at checkout</Text>
          </View>
        </View>
      </View>
      <DialogComponent />
    </ScreenScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: Spacing.lg,
  },
  cameraContainer: {
    borderRadius: BorderRadius.lg,
    overflow: 'hidden',
    marginBottom: Spacing.xl,
  },
  cameraView: {
    width: '100%',
    height: width - (Spacing.lg * 2),
    justifyContent: 'center',
    alignItems: 'center',
    position: 'relative',
  },
  cameraOverlay: {
    position: 'absolute',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  cameraText: {
    fontSize: Typography.body.fontSize,
    opacity: 0.7,
  },
  cameraSubtext: {
    fontSize: Typography.caption.fontSize,
    opacity: 0.5,
  },
  scannerFrame: {
    width: 200,
    height: 200,
    position: 'absolute',
  },
  cornerBorder: {
    position: 'absolute',
    width: 40,
    height: 40,
  },
  topLeft: {
    top: 0,
    left: 0,
    borderTopWidth: 3,
    borderLeftWidth: 3,
  },
  topRight: {
    top: 0,
    right: 0,
    borderTopWidth: 3,
    borderRightWidth: 3,
  },
  bottomLeft: {
    bottom: 0,
    left: 0,
    borderBottomWidth: 3,
    borderLeftWidth: 3,
  },
  bottomRight: {
    bottom: 0,
    right: 0,
    borderBottomWidth: 3,
    borderRightWidth: 3,
  },
  scanLine: {
    position: 'absolute',
    width: '100%',
    height: 2,
    top: '50%',
    opacity: 0.7,
  },
  instructionsContainer: {
    alignItems: 'center',
    marginBottom: Spacing.xl,
  },
  instructionsTitle: {
    fontSize: Typography.h1.fontSize,
    fontWeight: '600',
    marginBottom: Spacing.xs,
  },
  instructions: {
    fontSize: Typography.body.fontSize,
    textAlign: 'center',
    paddingHorizontal: Spacing.xl,
  },
  buttonContainer: {
    gap: Spacing.md,
    marginBottom: Spacing['2xl'],
  },
  primaryButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: Spacing.md,
    borderRadius: BorderRadius.md,
    gap: Spacing.sm,
  },
  primaryButtonText: {
    color: '#FFFFFF',
    fontSize: Typography.button.fontSize,
    fontWeight: '600',
  },
  secondaryButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: Spacing.md,
    borderRadius: BorderRadius.md,
    borderWidth: 2,
    gap: Spacing.sm,
  },
  secondaryButtonText: {
    fontSize: Typography.button.fontSize,
    fontWeight: '600',
  },
  featuresCard: {
    borderRadius: BorderRadius.md,
    padding: Spacing.lg,
    gap: Spacing.md,
  },
  featureRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
  },
  featureIcon: {
    width: 32,
    height: 32,
    borderRadius: BorderRadius.sm,
    alignItems: 'center',
    justifyContent: 'center',
  },
  featureText: {
    flex: 1,
    fontSize: Typography.body.fontSize,
  },
});
