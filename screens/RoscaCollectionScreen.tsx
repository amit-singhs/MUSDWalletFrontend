import React, { useState } from "react";
import { View, StyleSheet, Text, Pressable, Share, Platform, Modal } from "react-native";
import { Feather } from "@expo/vector-icons";
import * as Clipboard from 'expo-clipboard';
import * as Haptics from 'expo-haptics';
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { ScreenScrollView } from "@/components/ScreenScrollView";
import { BlueprintBackground } from "@/components/BlueprintBackground";
import { Spacing, BorderRadius, Typography, BlueprintColors, GlassEffect } from "@/constants/theme";
import { useTheme } from "@/hooks/useTheme";
import { useApp } from "@/contexts/AppContext";
import { HomeStackParamList } from "@/navigation/HomeStackNavigator";

type RoscaCollectionScreenProps = {
  navigation: NativeStackNavigationProp<HomeStackParamList, "RoscaCollection">;
};

export default function RoscaCollectionScreen({ navigation }: RoscaCollectionScreenProps) {
  const { theme, isDark } = useTheme();
  const { roscaBalance } = useApp();
  const [showCopiedToast, setShowCopiedToast] = useState(false);

  const glassBackground = isDark ? GlassEffect.dark : GlassEffect.light;
  const glassCardBackground = isDark ? 'rgba(26, 92, 149, 0.4)' : 'rgba(248, 251, 253, 0.85)';
  const glassCardBorder = isDark ? 'rgba(126, 200, 227, 0.25)' : 'rgba(74, 144, 217, 0.2)';

  const roscaAddress = "bitcoincash:qp4m2abcdefghijklmnopqrstuvwxyz123456789";
  const truncatedAddress = "bitcoincash:qp4m2...";
  
  const formattedBalance = roscaBalance.toLocaleString('en-US', { 
    minimumFractionDigits: 2, 
    maximumFractionDigits: 2 
  });

  const handleCopy = async () => {
    await Clipboard.setStringAsync(roscaAddress);
    if (Platform.OS !== 'web') {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
    setShowCopiedToast(true);
    setTimeout(() => setShowCopiedToast(false), 2000);
  };

  const handleShare = async () => {
    try {
      await Share.share({
        message: roscaAddress,
      });
    } catch (error) {
      console.log('Share error:', error);
    }
  };

  const handleSend = () => {
    navigation.navigate("RoscaSend");
  };

  const canSend = roscaBalance > 0;

  return (
    <BlueprintBackground intensity="subtle">
      <ScreenScrollView>
        <View style={styles.container}>
          <View style={styles.balanceSection}>
            <Text style={[styles.balanceAmount, { color: isDark ? BlueprintColors.paper : BlueprintColors.ink }]}>
              ${formattedBalance}
            </Text>
            <Text style={[styles.balanceLabel, { color: isDark ? BlueprintColors.frost : BlueprintColors.graphite }]}>
              Collected Balance
            </Text>
          </View>

          <View
            style={[
              styles.qrSection,
              { 
                backgroundColor: glassCardBackground, 
                borderColor: glassCardBorder, 
                borderWidth: 1 
              },
            ]}
          >
            <View style={styles.qrCode}>
              {[...Array(15)].map((_, row) => (
                <View key={row} style={styles.qrRow}>
                  {[...Array(15)].map((_, col) => {
                    const isCorner = 
                      (row < 3 && col < 3) ||
                      (row < 3 && col >= 12) ||
                      (row >= 12 && col < 3);
                    
                    const isPattern = 
                      isCorner ||
                      (row === 7 && col % 2 === 0) ||
                      (col === 7 && row % 2 === 0) ||
                      ((row + col) % 3 === 0 && row >= 5 && row <= 9 && col >= 5 && col <= 9) ||
                      ((row * col) % 5 === 0);
                      
                    return (
                      <View
                        key={`${row}-${col}`}
                        style={[
                          styles.qrPixel,
                          isPattern && styles.qrPixelFilled,
                        ]}
                      />
                    );
                  })}
                </View>
              ))}
              <View style={styles.qrLogo}>
                <Text style={styles.qrLogoText}>R</Text>
              </View>
            </View>

            <Text 
              style={[
                styles.addressText, 
                { color: isDark ? BlueprintColors.frost : BlueprintColors.graphite }
              ]}
            >
              {truncatedAddress}
            </Text>

            <View style={styles.actionButtons}>
              <Pressable
                onPress={handleCopy}
                style={({ pressed }) => [
                  styles.actionButton,
                  { 
                    backgroundColor: isDark ? 'rgba(126, 200, 227, 0.15)' : 'rgba(74, 144, 217, 0.1)',
                    borderColor: glassCardBorder,
                    opacity: pressed ? 0.8 : 1,
                  },
                ]}
              >
                <Feather name="copy" size={18} color={BlueprintColors.azure} />
                <Text style={[styles.actionButtonText, { color: BlueprintColors.azure }]}>
                  Copy
                </Text>
              </Pressable>

              <Pressable
                onPress={handleShare}
                style={({ pressed }) => [
                  styles.actionButton,
                  { 
                    backgroundColor: isDark ? 'rgba(126, 200, 227, 0.15)' : 'rgba(74, 144, 217, 0.1)',
                    borderColor: glassCardBorder,
                    opacity: pressed ? 0.8 : 1,
                  },
                ]}
              >
                <Feather name="share-2" size={18} color={BlueprintColors.azure} />
                <Text style={[styles.actionButtonText, { color: BlueprintColors.azure }]}>
                  Share
                </Text>
              </Pressable>
            </View>
          </View>

          <Text style={[styles.helperText, { color: isDark ? BlueprintColors.frost : BlueprintColors.graphite }]}>
            Show this QR code to collect payments from your ROSCA members.
          </Text>

          <Pressable
            onPress={handleSend}
            disabled={!canSend}
            style={({ pressed }) => [
              styles.sendButton,
              { 
                backgroundColor: canSend 
                  ? BlueprintColors.azure 
                  : (isDark ? 'rgba(126, 200, 227, 0.2)' : 'rgba(74, 144, 217, 0.3)'),
                opacity: pressed && canSend ? 0.9 : 1,
              },
            ]}
          >
            <Text style={[styles.sendButtonText, { opacity: canSend ? 1 : 0.5 }]}>
              SEND FROM THIS BALANCE
            </Text>
            <Feather 
              name="arrow-right" 
              size={20} 
              color="#FFFFFF" 
              style={{ opacity: canSend ? 1 : 0.5 }}
            />
          </Pressable>

          {showCopiedToast ? (
            <View style={[styles.toast, { backgroundColor: BlueprintColors.success }]}>
              <Feather name="check" size={16} color="#FFFFFF" />
              <Text style={styles.toastText}>Address copied</Text>
            </View>
          ) : null}
        </View>
      </ScreenScrollView>
    </BlueprintBackground>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: Spacing.lg,
    gap: Spacing.xl,
  },
  balanceSection: {
    alignItems: 'center',
    paddingVertical: Spacing.lg,
  },
  balanceAmount: {
    fontSize: 40,
    fontWeight: '300',
    letterSpacing: -1.5,
  },
  balanceLabel: {
    fontSize: Typography.body.fontSize,
    marginTop: Spacing.xs,
  },
  qrSection: {
    padding: Spacing.xl,
    borderRadius: BorderRadius.lg,
    alignItems: 'center',
    gap: Spacing.lg,
  },
  qrCode: {
    width: 220,
    height: 220,
    backgroundColor: "#FFFFFF",
    padding: 10,
    borderRadius: BorderRadius.sm,
    position: "relative",
  },
  qrRow: {
    flexDirection: "row",
    height: 13,
  },
  qrPixel: {
    width: 13,
    height: 13,
    backgroundColor: "#FFFFFF",
  },
  qrPixelFilled: {
    backgroundColor: "#000000",
  },
  qrLogo: {
    position: "absolute",
    top: "50%",
    left: "50%",
    transform: [{ translateX: -18 }, { translateY: -18 }],
    width: 36,
    height: 36,
    backgroundColor: "#FFFFFF",
    borderRadius: 8,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 2,
    borderColor: BlueprintColors.azure,
  },
  qrLogoText: {
    fontSize: 18,
    fontWeight: "700",
    color: BlueprintColors.azure,
  },
  addressText: {
    fontSize: Typography.mono.fontSize,
    fontFamily: Platform.select({ ios: 'Menlo', android: 'monospace', default: 'monospace' }),
    letterSpacing: 0.5,
  },
  actionButtons: {
    flexDirection: 'row',
    gap: Spacing.md,
  },
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    paddingVertical: Spacing.sm,
    paddingHorizontal: Spacing.lg,
    borderRadius: BorderRadius.sm,
    borderWidth: 1,
  },
  actionButtonText: {
    fontSize: Typography.button.fontSize,
    fontWeight: '600',
  },
  helperText: {
    fontSize: Typography.body.fontSize,
    textAlign: 'center',
    paddingHorizontal: Spacing.xl,
    lineHeight: 22,
  },
  sendButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.sm,
    padding: Spacing.lg,
    borderRadius: BorderRadius.sm,
  },
  sendButtonText: {
    fontSize: Typography.button.fontSize,
    fontWeight: '600',
    color: '#FFFFFF',
    letterSpacing: 0.5,
  },
  toast: {
    position: 'absolute',
    bottom: Spacing['3xl'],
    left: Spacing.xl,
    right: Spacing.xl,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.sm,
    padding: Spacing.md,
    borderRadius: BorderRadius.sm,
  },
  toastText: {
    color: '#FFFFFF',
    fontSize: Typography.body.fontSize,
    fontWeight: '500',
  },
});
