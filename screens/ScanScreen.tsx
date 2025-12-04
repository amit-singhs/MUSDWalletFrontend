import React, { useState, useEffect, useRef } from 'react';
import { View, StyleSheet, Pressable, Dimensions, Text, Platform, Linking } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { CameraView, CameraType, useCameraPermissions, BarcodeScanningResult } from 'expo-camera';
import { ScreenScrollView } from '@/components/ScreenScrollView';
import { useTheme } from '@/hooks/useTheme';
import { useConfirmationDialog } from '@/components/ConfirmationDialog';
import { Spacing, BorderRadius, Typography, BlueprintColors } from '@/constants/theme';
import { LinearGradient } from 'expo-linear-gradient';
import * as Haptics from 'expo-haptics';

const { width } = Dimensions.get('window');

interface ScanScreenProps {
  navigation: any;
}

export default function ScanScreen({ navigation }: ScanScreenProps) {
  const { isDark } = useTheme();
  const [permission, requestPermission] = useCameraPermissions();
  const [isScanning, setIsScanning] = useState(false);
  const [hasScanned, setHasScanned] = useState(false);
  const [flashEnabled, setFlashEnabled] = useState(false);
  const { DialogComponent, showInfo } = useConfirmationDialog();
  const scanTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  const cardBackground = isDark ? 'rgba(26, 92, 149, 0.4)' : 'rgba(248, 251, 253, 0.85)';
  const cardBorder = isDark ? 'rgba(126, 200, 227, 0.25)' : 'rgba(74, 144, 217, 0.2)';
  const primaryText = isDark ? BlueprintColors.paper : BlueprintColors.ink;
  const secondaryText = isDark ? BlueprintColors.frost : BlueprintColors.graphite;

  const isNativePlatform = Platform.OS !== 'web';

  useEffect(() => {
    return () => {
      if (scanTimeoutRef.current) {
        clearTimeout(scanTimeoutRef.current);
      }
    };
  }, []);

  const handleBarCodeScanned = (result: BarcodeScanningResult) => {
    if (hasScanned) return;
    
    setHasScanned(true);
    
    if (Platform.OS !== 'web') {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    }

    try {
      const data = result.data;
      console.log('[ScanScreen] Scanned QR data:', data);

      let qrData: any;

      if (data.startsWith('bitcoincash:') || data.startsWith('bchtest:')) {
        const addressMatch = data.match(/^(bitcoincash:|bchtest:)?([a-zA-Z0-9]+)/);
        const amountMatch = data.match(/amount=([0-9.]+)/);
        
        qrData = {
          type: 'send',
          address: addressMatch ? addressMatch[0] : data,
          amount: amountMatch ? parseFloat(amountMatch[1]) : undefined,
        };
      } else if (data.startsWith('{')) {
        qrData = JSON.parse(data);
      } else {
        qrData = {
          type: 'payment',
          merchantName: 'Merchant',
          amount: undefined,
          raw: data,
        };
      }

      if (qrData.type === 'send' && qrData.address) {
        navigation.navigate('Send', { 
          recipientAddress: qrData.address,
          amount: qrData.amount 
        });
      } else if (qrData.type === 'payment') {
        navigation.navigate('Payment', { qrData });
      } else {
        showInfo('QR Code Detected', `Data: ${data.substring(0, 100)}${data.length > 100 ? '...' : ''}`);
      }
    } catch (error) {
      console.error('[ScanScreen] Error parsing QR code:', error);
      showInfo('Invalid QR Code', 'Could not parse the scanned QR code. Please try again.');
    }

    scanTimeoutRef.current = setTimeout(() => {
      setHasScanned(false);
    }, 3000);
  };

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

  const handleOpenSettings = async () => {
    try {
      await Linking.openSettings();
    } catch (error) {
      console.error('Could not open settings:', error);
    }
  };

  const toggleFlash = () => {
    setFlashEnabled(!flashEnabled);
    if (Platform.OS !== 'web') {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
  };

  const renderCameraView = () => {
    if (!isNativePlatform) {
      return (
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
              Camera not available in web
            </Text>
            <Text style={[styles.cameraSubtext, { color: BlueprintColors.silver }]}>
              Run in Expo Go to scan QR codes
            </Text>
          </View>
        </LinearGradient>
      );
    }

    if (!permission) {
      return (
        <View style={[styles.cameraView, { backgroundColor: isDark ? BlueprintColors.navy : '#1a1a2e' }]}>
          <View style={styles.cameraOverlay}>
            <Feather name="loader" size={48} color={BlueprintColors.frost} />
            <Text style={[styles.cameraText, { color: BlueprintColors.frost }]}>
              Loading camera...
            </Text>
          </View>
        </View>
      );
    }

    if (!permission.granted) {
      if (permission.status === 'denied' && !permission.canAskAgain) {
        return (
          <View style={[styles.cameraView, { backgroundColor: isDark ? BlueprintColors.navy : '#1a1a2e' }]}>
            <View style={styles.cameraOverlay}>
              <Feather name="camera-off" size={48} color={BlueprintColors.frost} style={{ opacity: 0.5 }} />
              <Text style={[styles.cameraText, { color: BlueprintColors.frost }]}>
                Camera permission denied
              </Text>
              <Pressable
                onPress={handleOpenSettings}
                style={[styles.permissionButton, { backgroundColor: BlueprintColors.azure }]}
              >
                <Feather name="settings" size={16} color="#FFFFFF" />
                <Text style={styles.permissionButtonText}>Open Settings</Text>
              </Pressable>
            </View>
          </View>
        );
      }

      return (
        <View style={[styles.cameraView, { backgroundColor: isDark ? BlueprintColors.navy : '#1a1a2e' }]}>
          <View style={styles.cameraOverlay}>
            <Feather name="camera" size={48} color={BlueprintColors.frost} style={{ opacity: 0.5 }} />
            <Text style={[styles.cameraText, { color: BlueprintColors.frost }]}>
              Camera access needed to scan
            </Text>
            <Pressable
              onPress={requestPermission}
              style={[styles.permissionButton, { backgroundColor: BlueprintColors.azure }]}
            >
              <Feather name="check" size={16} color="#FFFFFF" />
              <Text style={styles.permissionButtonText}>Enable Camera</Text>
            </Pressable>
          </View>
        </View>
      );
    }

    return (
      <View style={styles.cameraViewContainer}>
        <CameraView
          style={styles.camera}
          facing="back"
          enableTorch={flashEnabled}
          barcodeScannerSettings={{
            barcodeTypes: ['qr'],
          }}
          onBarcodeScanned={hasScanned ? undefined : handleBarCodeScanned}
        />
        
        <View style={styles.scannerFrame}>
          <View style={[styles.cornerBorder, styles.topLeft, { borderColor: BlueprintColors.azure }]} />
          <View style={[styles.cornerBorder, styles.topRight, { borderColor: BlueprintColors.azure }]} />
          <View style={[styles.cornerBorder, styles.bottomLeft, { borderColor: BlueprintColors.azure }]} />
          <View style={[styles.cornerBorder, styles.bottomRight, { borderColor: BlueprintColors.azure }]} />
        </View>

        <Pressable
          onPress={toggleFlash}
          style={[
            styles.flashButton,
            { backgroundColor: flashEnabled ? BlueprintColors.azure : 'rgba(0,0,0,0.5)' }
          ]}
        >
          <Feather 
            name={flashEnabled ? 'zap' : 'zap-off'} 
            size={20} 
            color="#FFFFFF" 
          />
        </Pressable>

        {hasScanned ? (
          <View style={styles.scannedOverlay}>
            <View style={[styles.scannedBadge, { backgroundColor: BlueprintColors.success }]}>
              <Feather name="check" size={16} color="#FFFFFF" />
              <Text style={styles.scannedText}>Scanned!</Text>
            </View>
          </View>
        ) : null}
      </View>
    );
  };

  return (
    <ScreenScrollView>
      <View style={styles.container}>
        <View style={[styles.cameraContainer, { backgroundColor: cardBackground, borderColor: cardBorder, borderWidth: 1 }]}>
          {renderCameraView()}
        </View>

        <View style={styles.instructionsContainer}>
          <Text style={[styles.instructionsTitle, { color: primaryText }]}>Scan to Pay</Text>
          <Text style={[styles.instructions, { color: secondaryText }]}>
            Point your camera at a merchant QR code to pay instantly with MUSD
          </Text>
        </View>

        <View style={styles.buttonContainer}>
          {!isNativePlatform ? (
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
          ) : null}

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
  cameraViewContainer: {
    width: '100%',
    height: width - (Spacing.lg * 2),
    justifyContent: 'center',
    alignItems: 'center',
    position: 'relative',
    overflow: 'hidden',
  },
  camera: {
    ...StyleSheet.absoluteFillObject,
  },
  cameraView: {
    width: '100%',
    height: width - (Spacing.lg * 2),
    justifyContent: 'center',
    alignItems: 'center',
    position: 'relative',
  },
  cameraOverlay: {
    alignItems: 'center',
    gap: Spacing.sm,
    padding: Spacing.xl,
  },
  cameraText: {
    fontSize: Typography.body.fontSize,
    opacity: 0.9,
    textAlign: 'center',
  },
  cameraSubtext: {
    fontSize: Typography.caption.fontSize,
    opacity: 0.6,
    textAlign: 'center',
  },
  scannerFrame: {
    width: 220,
    height: 220,
    position: 'absolute',
    zIndex: 10,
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
  flashButton: {
    position: 'absolute',
    top: Spacing.md,
    right: Spacing.md,
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 20,
  },
  scannedOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.3)',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 30,
  },
  scannedBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.md,
    borderRadius: BorderRadius.lg,
    gap: Spacing.sm,
  },
  scannedText: {
    color: '#FFFFFF',
    fontSize: Typography.body.fontSize,
    fontWeight: '600',
  },
  permissionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.md,
    borderRadius: BorderRadius.md,
    gap: Spacing.sm,
    marginTop: Spacing.md,
  },
  permissionButtonText: {
    color: '#FFFFFF',
    fontSize: Typography.button.fontSize,
    fontWeight: '600',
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
