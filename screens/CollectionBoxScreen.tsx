import React, { useState } from "react";
import { View, StyleSheet, Text, Pressable, Share, Platform } from "react-native";
import { Feather } from "@expo/vector-icons";
import * as Clipboard from 'expo-clipboard';
import * as Haptics from 'expo-haptics';
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { ScreenScrollView } from "@/components/ScreenScrollView";
import { BlueprintBackground } from "@/components/BlueprintBackground";
import { AnimatedQRCode } from "@/components/AnimatedQRCode";
import { Spacing, BorderRadius, Typography, BlueprintColors } from "@/constants/theme";
import { useTheme } from "@/hooks/useTheme";
import { useApp } from "@/contexts/AppContext";
import { HomeStackParamList } from "@/navigation/HomeStackNavigator";

type CollectionBoxScreenProps = {
  navigation: NativeStackNavigationProp<HomeStackParamList, "CollectionBox">;
};

export default function CollectionBoxScreen({ navigation }: CollectionBoxScreenProps) {
  const { isDark } = useTheme();
  const { roscaBalance, roscaAddress } = useApp();
  const [showCopiedToast, setShowCopiedToast] = useState(false);

  const glassCardBackground = isDark ? 'rgba(26, 92, 149, 0.4)' : 'rgba(248, 251, 253, 0.85)';
  const glassCardBorder = isDark ? 'rgba(126, 200, 227, 0.25)' : 'rgba(74, 144, 217, 0.2)';

  const truncatedAddress = roscaAddress.length > 30 
    ? `${roscaAddress.slice(0, 20)}...${roscaAddress.slice(-8)}` 
    : roscaAddress;
  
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
    navigation.navigate("CollectionBoxSend");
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
            <AnimatedQRCode 
              value={roscaAddress}
              size={180}
              label="Collection Box"
              showScanPulse={true}
              showScanLine={false}
            />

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
            A separate address for receiving funds apart from your main balance.
          </Text>

          <Pressable
            onPress={() => navigation.navigate("CollectionBoxHelp")}
            style={({ pressed }) => [
              styles.helpLink,
              { opacity: pressed ? 0.7 : 1 },
            ]}
          >
            <Text style={[styles.helpLinkText, { color: BlueprintColors.azure }]}>
              What is this?
            </Text>
          </Pressable>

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

          <View style={[styles.regionalTermsSection, { borderTopColor: isDark ? 'rgba(126, 200, 227, 0.15)' : 'rgba(74, 144, 217, 0.1)' }]}>
            <Text style={[styles.alsoKnownLabel, { color: isDark ? BlueprintColors.frost : BlueprintColors.graphite }]}>
              Also known as
            </Text>
            <Text style={[styles.regionalTerms, { color: isDark ? BlueprintColors.frost : BlueprintColors.graphite }]}>
              Ajo · Esusu · Chama · Stokvel · Committee · Tanda · Paluwagan
            </Text>
          </View>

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
    letterSpacing: 0,
  },
  qrSection: {
    padding: Spacing.xl,
    borderRadius: BorderRadius.lg,
    alignItems: 'center',
    gap: Spacing.lg,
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
  helpLink: {
    alignItems: 'center',
    paddingVertical: Spacing.xs,
  },
  helpLinkText: {
    fontSize: Typography.body.fontSize,
    fontWeight: '500',
    textDecorationLine: 'underline',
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
  regionalTermsSection: {
    alignItems: 'center',
    paddingTop: Spacing.xl,
    borderTopWidth: 1,
    gap: Spacing.xs,
  },
  alsoKnownLabel: {
    fontSize: Typography.caption.fontSize,
    fontWeight: '500',
  },
  regionalTerms: {
    fontSize: Typography.bodySmall.fontSize,
    textAlign: 'center',
    lineHeight: 20,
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
