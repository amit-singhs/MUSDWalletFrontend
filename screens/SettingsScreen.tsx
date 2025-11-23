import React from "react";
import { View, StyleSheet, Alert, Pressable } from "react-native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { ScreenScrollView } from "@/components/ScreenScrollView";
import { ProfileHeader } from "@/components/ProfileHeader";
import { SettingsSection, SettingItem } from "@/components/SettingsSection";
import { Spacing, BorderRadius } from "@/constants/theme";
import { useApp } from "@/contexts/AppContext";
import { ThemedText } from "@/components/ThemedText";
import { useTheme } from "@/hooks/useTheme";
import { Feather } from "@expo/vector-icons";
import AsyncStorage from '@react-native-async-storage/async-storage';
import { resetOnboarding } from "@/utils/onboarding";
import { reloadAppAsync } from 'expo';
import { SettingsStackParamList } from "@/navigation/SettingsStackNavigator";

type SettingsScreenProps = {
  navigation: NativeStackNavigationProp<SettingsStackParamList, 'Settings'>;
};

export default function SettingsScreen({ navigation }: SettingsScreenProps) {
  const { theme } = useTheme();
  const { 
    viewMode, 
    setViewMode, 
    savingsMode, 
    setSavingsMode, 
    autoNFTReceipts, 
    setAutoNFTReceipts, 
    showBCH, 
    setShowBCH 
  } = useApp();

  const handleLogout = () => {
    Alert.alert(
      "Log Out",
      "This will delete your wallet data. Make sure you have your seed phrase backed up.",
      [
        {
          text: "Cancel",
          style: "cancel"
        },
        {
          text: "Log Out",
          style: "destructive",
          onPress: async () => {
            try {
              // Clear all AsyncStorage data
              await AsyncStorage.clear();
              // Reset onboarding status
              await resetOnboarding();
              // Reload the app to start fresh
              await reloadAppAsync();
            } catch (error) {
              console.error('Error during logout:', error);
              Alert.alert('Error', 'Failed to log out. Please try again.');
            }
          }
        }
      ]
    );
  };

  return (
    <ScreenScrollView>
      <View style={styles.container}>
        <ProfileHeader name="MUSD User" onPress={() => {}} />

        <SettingsSection title="Display Mode">
          <SettingItem
            label="Beginner Mode"
            type="toggle"
            toggleValue={viewMode === "beginner"}
            onToggle={(value) => setViewMode(value ? "beginner" : "advanced")}
            icon="eye"
          />
          <SettingItem
            label="Advanced Mode (Show BCH)"
            type="toggle"
            toggleValue={viewMode === "advanced"}
            onToggle={(value) => setViewMode(value ? "advanced" : "beginner")}
            icon="eye-off"
          />
        </SettingsSection>

        <SettingsSection title="Features">
          <SettingItem
            label="Savings Mode"
            type="toggle"
            toggleValue={savingsMode}
            onToggle={setSavingsMode}
            icon="trending-up"
          />
          <SettingItem
            label="Auto NFT Receipts"
            type="toggle"
            toggleValue={autoNFTReceipts}
            onToggle={setAutoNFTReceipts}
            icon="file-text"
          />
          {viewMode === "advanced" && (
            <SettingItem
              label="Show BCH Balance"
              type="toggle"
              toggleValue={showBCH}
              onToggle={setShowBCH}
              icon="database"
            />
          )}
        </SettingsSection>

        <SettingsSection title="Refunds">
          <SettingItem
            label="Scan Refund QR Code"
            type="navigation"
            icon="camera"
            onPress={() => navigation.getParent()?.navigate('HomeTab', { screen: 'RefundScan' })}
          />
          <SettingItem
            label="Generate Refund QR (Merchant)"
            type="navigation"
            icon="qr-code"
            onPress={() => navigation.navigate('MerchantRefundQR')}
          />
        </SettingsSection>

        <SettingsSection title="Merchant Portal">
          <SettingItem
            label="Manage Refund Requests"
            type="navigation"
            icon="rotate-ccw"
            onPress={() => navigation.navigate('MerchantRefunds')}
          />
          <SettingItem
            label="Transaction History"
            type="navigation"
            icon="list"
            onPress={() => {}}
          />
        </SettingsSection>

        <SettingsSection title="Privacy">
          <SettingItem
            label="Reusable Addresses"
            type="info"
            value="Enabled"
            icon="shield"
          />
          <SettingItem
            label="Privacy Enhancement (SRPA)"
            type="info"
            value="Active"
            icon="lock"
          />
        </SettingsSection>

        <SettingsSection title="About">
          <SettingItem
            label="Version"
            type="info"
            value="1.0.0"
            icon="info"
          />
          <SettingItem
            label="Learn More"
            type="navigation"
            icon="help-circle"
            onPress={() => {}}
          />
          <SettingItem
            label="Privacy Policy"
            type="navigation"
            icon="file"
            onPress={() => {}}
          />
          <SettingItem
            label="Terms of Service"
            type="navigation"
            icon="file-text"
            onPress={() => {}}
          />
        </SettingsSection>

        <View style={styles.logoutSection}>
          <Pressable
            onPress={handleLogout}
            style={({ pressed }) => [
              styles.logoutButton,
              { opacity: pressed ? 0.8 : 1 }
            ]}
          >
            <Feather name="log-out" size={20} color="#FFFFFF" />
            <ThemedText style={styles.logoutButtonText}>Log Out</ThemedText>
          </Pressable>
          <ThemedText style={[styles.logoutWarning, { color: theme.textSecondary }]}>
            Make sure you have your seed phrase backed up before logging out
          </ThemedText>
        </View>
      </View>
    </ScreenScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: Spacing.lg,
  },
  logoutSection: {
    marginTop: Spacing['3xl'],
    marginBottom: Spacing.xl,
    alignItems: 'center',
  },
  logoutButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#EF4444',
    paddingVertical: Spacing.md,
    paddingHorizontal: Spacing['2xl'],
    borderRadius: BorderRadius.full,
    gap: Spacing.sm,
    width: '100%',
  },
  logoutButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  logoutWarning: {
    fontSize: 12,
    textAlign: 'center',
    marginTop: Spacing.sm,
  },
});
