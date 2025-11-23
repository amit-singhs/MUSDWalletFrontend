import React, { useState } from 'react';
import { View, StyleSheet, Pressable, Dimensions, Alert } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { ThemedText } from '@/components/ThemedText';
import { ScreenScrollView } from '@/components/ScreenScrollView';
import { useTheme } from '@/hooks/useTheme';
import { Spacing, BorderRadius, Typography } from '@/constants/theme';
import { LinearGradient } from 'expo-linear-gradient';

const { width } = Dimensions.get('window');

interface ScanScreenProps {
  navigation: any;
}

export default function ScanScreen({ navigation }: ScanScreenProps) {
  const { theme } = useTheme();
  const [isScanning, setIsScanning] = useState(false);

  const handleSimulateScan = () => {
    setIsScanning(true);
    
    // Simulate scanning delay
    setTimeout(() => {
      setIsScanning(false);
      
      // Generate mock QR data
      const mockQRData = {
        type: "payment",
        merchantId: "starbucks",
        merchantName: "Starbucks",
        amount: 12.50,
        supportsNFT: true
      };
      
      // Navigate to PaymentScreen with the mock data
      navigation.navigate('Payment', { qrData: mockQRData });
    }, 1500);
  };

  const handleManualInput = () => {
    Alert.alert(
      'Manual Payment',
      'This would allow you to manually enter a payment address or amount.',
      [{ text: 'OK', style: 'default' }]
    );
  };

  return (
    <ScreenScrollView>
      <View style={styles.container}>
        {/* Camera View Placeholder */}
        <View style={[styles.cameraContainer, { backgroundColor: theme.surface }]}>
          <LinearGradient
            colors={['#000000', '#1a1a1a']}
            style={styles.cameraView}
          >
            {/* QR Scanner Frame */}
            <View style={styles.scannerFrame}>
              <View style={[styles.cornerBorder, styles.topLeft]} />
              <View style={[styles.cornerBorder, styles.topRight]} />
              <View style={[styles.cornerBorder, styles.bottomLeft]} />
              <View style={[styles.cornerBorder, styles.bottomRight]} />
              
              {isScanning && (
                <View style={styles.scanLine} />
              )}
            </View>
            
            <View style={styles.cameraOverlay}>
              <Feather name="camera" size={48} color="#FFFFFF" style={{ opacity: 0.3 }} />
              <ThemedText style={styles.cameraText}>
                Camera view not available in web
              </ThemedText>
              <ThemedText style={styles.cameraSubtext}>
                Use the button below to simulate scanning
              </ThemedText>
            </View>
          </LinearGradient>
        </View>

        {/* Instructions */}
        <View style={styles.instructionsContainer}>
          <ThemedText style={styles.instructionsTitle}>Scan to Pay</ThemedText>
          <ThemedText style={[styles.instructions, { color: theme.textSecondary }]}>
            Point your camera at a merchant QR code to pay instantly with MUSD
          </ThemedText>
        </View>

        {/* Action Buttons */}
        <View style={styles.buttonContainer}>
          <Pressable
            onPress={handleSimulateScan}
            disabled={isScanning}
            style={({ pressed }) => [
              styles.primaryButton,
              { 
                backgroundColor: '#049FCE',
                opacity: pressed || isScanning ? 0.8 : 1
              }
            ]}
          >
            <Feather name={isScanning ? 'loader' : 'camera'} size={20} color="#FFFFFF" />
            <ThemedText style={styles.primaryButtonText}>
              {isScanning ? 'Scanning...' : 'Simulate Scan'}
            </ThemedText>
          </Pressable>

          <Pressable
            onPress={handleManualInput}
            style={({ pressed }) => [
              styles.secondaryButton,
              { 
                borderColor: theme.border,
                backgroundColor: theme.surface,
                opacity: pressed ? 0.8 : 1
              }
            ]}
          >
            <Feather name="edit" size={20} color={theme.text} />
            <ThemedText style={[styles.secondaryButtonText, { color: theme.text }]}>
              Enter Manually
            </ThemedText>
          </Pressable>
        </View>

        {/* Features Info */}
        <View style={[styles.featuresCard, { backgroundColor: theme.surface }]}>
          <View style={styles.featureRow}>
            <View style={[styles.featureIcon, { backgroundColor: '#049FCE20' }]}>
              <Feather name="zap" size={16} color="#049FCE" />
            </View>
            <ThemedText style={styles.featureText}>Instant payments with MUSD</ThemedText>
          </View>
          <View style={styles.featureRow}>
            <View style={[styles.featureIcon, { backgroundColor: '#10B98120' }]}>
              <Feather name="award" size={16} color="#10B981" />
            </View>
            <ThemedText style={styles.featureText}>Automatic NFT receipts</ThemedText>
          </View>
          <View style={styles.featureRow}>
            <View style={[styles.featureIcon, { backgroundColor: '#F59E0B20' }]}>
              <Feather name="tag" size={16} color="#F59E0B" />
            </View>
            <ThemedText style={styles.featureText}>Apply discount NFTs at checkout</ThemedText>
          </View>
        </View>
      </View>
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
    color: '#FFFFFF',
    fontSize: Typography.body.fontSize,
    opacity: 0.7,
  },
  cameraSubtext: {
    color: '#FFFFFF',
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
    borderColor: '#049FCE',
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
    backgroundColor: '#049FCE',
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