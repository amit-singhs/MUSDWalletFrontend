import React from "react";
import { View, StyleSheet, Alert, Pressable, Platform, Text } from "react-native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { ScreenScrollView } from "@/components/ScreenScrollView";
import { SettingsSection, SettingItem } from "@/components/SettingsSection";
import { Card } from "@/components/Card";
import { Spacing, BorderRadius, Colors, BlueprintColors } from "@/constants/theme";
import { useApp, ThemePreference } from "@/contexts/AppContext";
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
  const { isDark } = useTheme();
  const colors = isDark ? Colors.dark : Colors.light;

  const cardBackground = isDark ? 'rgba(26, 92, 149, 0.4)' : 'rgba(248, 251, 253, 0.85)';
  const cardBorder = isDark ? 'rgba(126, 200, 227, 0.25)' : 'rgba(74, 144, 217, 0.2)';
  const primaryText = isDark ? BlueprintColors.paper : BlueprintColors.ink;
  const secondaryText = isDark ? BlueprintColors.frost : BlueprintColors.graphite;

  const { 
    viewMode, 
    setViewMode, 
    themePreference,
    setThemePreference,
    savingsMode, 
    setSavingsMode, 
    autoNFTReceipts, 
    setAutoNFTReceipts, 
    showBCH, 
    setShowBCH,
    setAppMode 
  } = useApp();

  const themeOptions: { label: string; value: ThemePreference; icon: string }[] = [
    { label: 'Light', value: 'light', icon: 'sun' },
    { label: 'Dark', value: 'dark', icon: 'moon' },
    { label: 'System', value: 'system', icon: 'smartphone' },
  ];

  const handleLogout = async () => {
    const performLogout = async () => {
      try {
        await AsyncStorage.clear();
        await resetOnboarding();
        if (Platform.OS === 'web') {
          if (typeof window !== 'undefined') {
            window.location.href = window.location.origin;
          }
        } else {
          await reloadAppAsync();
        }
      } catch (error) {
        console.error('Error during logout:', error);
        if (Platform.OS === 'web') {
          alert('Failed to log out. Please try again.');
        } else {
          Alert.alert('Error', 'Failed to log out. Please try again.');
        }
      }
    };

    if (Platform.OS === 'web') {
      const confirmed = window.confirm(
        'Log Out\n\nThis will delete your wallet data. Make sure you have your seed phrase backed up.'
      );
      if (confirmed) {
        await performLogout();
      }
    } else {
      Alert.alert(
        "Log Out",
        "This will delete your wallet data. Make sure you have your seed phrase backed up.",
        [
          { text: "Cancel", style: "cancel" },
          {
            text: "Log Out",
            style: "destructive",
            onPress: performLogout
          }
        ]
      );
    }
  };

  const handleSwitchToPOS = async () => {
    const performSwitch = async () => {
      await AsyncStorage.removeItem('@musd_app_mode');
      setAppMode('pos');
    };

    if (Platform.OS === 'web') {
      const confirmed = window.confirm('Switch to POS App?\n\nAre you sure you want to switch to the Merchant POS app?');
      if (confirmed) {
        await performSwitch();
      }
    } else {
      Alert.alert(
        'Switch to POS App',
        'Are you sure you want to switch to the Merchant POS app?',
        [
          { text: 'Cancel', style: 'cancel' },
          { text: 'Switch', onPress: performSwitch }
        ]
      );
    }
  };

  const handleResetAppMode = async () => {
    const performReset = async () => {
      await AsyncStorage.removeItem('@musd_app_mode');
      setAppMode(null);
    };

    if (Platform.OS === 'web') {
      const confirmed = window.confirm('Reset App Mode?\n\nThis will return you to the app mode selector');
      if (confirmed) {
        await performReset();
      }
    } else {
      Alert.alert(
        'Reset App Mode',
        'This will return you to the app mode selector',
        [
          { text: 'Cancel', style: 'cancel' },
          { text: 'Reset', onPress: performReset }
        ]
      );
    }
  };

  const isBeginnerMode = viewMode === 'beginner';

  return (
    <ScreenScrollView>
      <View style={styles.container}>
        <Card elevation="level1" style={[styles.profileCard, { backgroundColor: cardBackground, borderColor: cardBorder, borderWidth: 1 }]}>
          <View style={styles.profileContent}>
            <View style={[styles.avatar, { backgroundColor: BlueprintColors.azure }]}>
              <Feather name="user" size={24} color="#FFFFFF" />
            </View>
            <View style={styles.profileInfo}>
              <Text style={[styles.profileName, { color: primaryText }]}>BlueDolla User</Text>
              {!isBeginnerMode ? (
                <Text style={[styles.profileId, { color: secondaryText }]}>
                  Wallet ID: USR_001
                </Text>
              ) : null}
            </View>
          </View>
        </Card>

        <View style={styles.appearanceSection}>
          <Text style={[styles.sectionTitle, { color: secondaryText }]}>
            Appearance
          </Text>
          <Card elevation="level1" style={[styles.themeCard, { backgroundColor: cardBackground, borderColor: cardBorder, borderWidth: 1 }]}>
            <View style={styles.themeOptionsRow}>
              {themeOptions.map((option) => (
                <Pressable
                  key={option.value}
                  onPress={() => setThemePreference(option.value)}
                  style={({ pressed }) => [
                    styles.themeOption,
                    themePreference === option.value && [
                      styles.themeOptionActive,
                      { backgroundColor: `${BlueprintColors.azure}20`, borderColor: BlueprintColors.azure }
                    ],
                    { opacity: pressed ? 0.8 : 1 }
                  ]}
                >
                  <View style={[
                    styles.themeIconContainer,
                    { backgroundColor: themePreference === option.value ? BlueprintColors.azure : (isDark ? 'rgba(126, 200, 227, 0.15)' : 'rgba(74, 144, 217, 0.1)') }
                  ]}>
                    <Feather 
                      name={option.icon as any} 
                      size={20} 
                      color={themePreference === option.value ? '#FFFFFF' : secondaryText} 
                    />
                  </View>
                  <Text style={[
                    styles.themeLabel,
                    { color: themePreference === option.value ? BlueprintColors.azure : primaryText },
                    themePreference === option.value && { fontWeight: '600' }
                  ]}>
                    {option.label}
                  </Text>
                </Pressable>
              ))}
            </View>
          </Card>
        </View>

        <SettingsSection title="Security">
          <SettingItem
            label="Back Up Seed Phrase"
            type="navigation"
            icon="key"
            onPress={() => navigation.navigate('SeedPhraseBackup')}
          />
        </SettingsSection>

        {isBeginnerMode ? (
          <SettingsSection title="Experience">
            <SettingItem
              label="Switch to Advanced Mode"
              type="navigation"
              icon="sliders"
              onPress={() => setViewMode("advanced")}
            />
          </SettingsSection>
        ) : (
          <>
            <SettingsSection title="Display Mode">
              <SettingItem
                label="Beginner Mode"
                type="toggle"
                toggleValue={false}
                onToggle={() => setViewMode("beginner")}
                icon="eye"
              />
              <SettingItem
                label="Advanced Mode (BCH)"
                type="toggle"
                toggleValue={true}
                onToggle={() => setViewMode("beginner")}
                icon="code"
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
              <SettingItem
                label="Show BCH Balance"
                type="toggle"
                toggleValue={showBCH}
                onToggle={setShowBCH}
                icon="database"
              />
            </SettingsSection>

            <SettingsSection title="Refunds">
              <SettingItem
                label="Scan Refund QR Code"
                type="navigation"
                icon="camera"
                onPress={() => navigation.getParent()?.navigate('HomeTab', { screen: 'RefundScan' })}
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
                label="Privacy Enhancement"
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
            </SettingsSection>
          </>
        )}

        <View style={styles.appModeSection}>
          <Text style={[styles.sectionTitle, { color: secondaryText }]}>
            App Mode
          </Text>
          <Card elevation="level1" style={[styles.appModeCard, { backgroundColor: cardBackground, borderColor: cardBorder, borderWidth: 1 }]}>
            <Pressable
              onPress={handleSwitchToPOS}
              style={({ pressed }) => [
                styles.modeButton,
                { opacity: pressed ? 0.8 : 1 }
              ]}
            >
              <View style={styles.modeButtonContent}>
                <View style={[styles.modeIcon, { backgroundColor: BlueprintColors.azure }]}>
                  <Feather name="shopping-bag" size={20} color="#FFFFFF" />
                </View>
                <View style={styles.modeInfo}>
                  <Text style={[styles.modeTitle, { color: primaryText }]}>Switch to Merchant App</Text>
                  <Text style={[styles.modeDescription, { color: secondaryText }]}>
                    Accept payments from customers
                  </Text>
                </View>
                <Feather name="arrow-right" size={20} color={BlueprintColors.azure} />
              </View>
            </Pressable>

            {!isBeginnerMode ? (
              <>
                <View style={[styles.divider, { backgroundColor: cardBorder }]} />
                <Pressable
                  onPress={handleResetAppMode}
                  style={({ pressed }) => [
                    styles.modeButton,
                    { opacity: pressed ? 0.8 : 1 }
                  ]}
                >
                  <View style={styles.modeButtonContent}>
                    <View style={[styles.modeIcon, { backgroundColor: BlueprintColors.error }]}>
                      <Feather name="refresh-cw" size={20} color="#FFFFFF" />
                    </View>
                    <View style={styles.modeInfo}>
                      <Text style={[styles.modeTitle, { color: primaryText }]}>Reset App Mode</Text>
                      <Text style={[styles.modeDescription, { color: secondaryText }]}>
                        Return to mode selector
                      </Text>
                    </View>
                    <Feather name="arrow-right" size={20} color={BlueprintColors.azure} />
                  </View>
                </Pressable>
              </>
            ) : null}
          </Card>
        </View>

        <Pressable
          onPress={handleLogout}
          style={({ pressed }) => [
            styles.logoutButton,
            { backgroundColor: BlueprintColors.error, opacity: pressed ? 0.9 : 1 }
          ]}
        >
          <Feather name="log-out" size={20} color="#FFFFFF" />
          <Text style={styles.logoutButtonText}>Log Out</Text>
        </Pressable>

        <Text style={[styles.logoutWarning, { color: secondaryText }]}>
          Make sure you have your seed phrase backed up
        </Text>

        <View style={styles.versionInfo}>
          <Text style={[styles.versionText, { color: secondaryText }]}>
            BlueDolla v1.0.0
          </Text>
        </View>
      </View>
    </ScreenScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: Spacing.lg,
  },
  profileCard: {
    padding: Spacing.lg,
    marginBottom: Spacing.lg,
  },
  profileContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
  },
  avatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
  },
  profileInfo: {
    flex: 1,
  },
  profileName: {
    fontSize: 18,
    fontWeight: '600',
  },
  profileId: {
    fontSize: 12,
    marginTop: 2,
  },
  appearanceSection: {
    marginBottom: Spacing.lg,
  },
  themeCard: {
    padding: Spacing.md,
  },
  themeOptionsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    gap: Spacing.sm,
  },
  themeOption: {
    width: '48%',
    alignItems: 'center',
    paddingVertical: Spacing.md,
    paddingHorizontal: Spacing.sm,
    borderRadius: BorderRadius.sm,
    borderWidth: 2,
    borderColor: 'transparent',
    marginBottom: Spacing.xs,
  },
  themeOptionActive: {
    borderWidth: 2,
  },
  themeIconContainer: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: Spacing.xs,
  },
  themeLabel: {
    fontSize: 13,
    fontWeight: '500',
  },
  sectionTitle: {
    fontSize: 13,
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: Spacing.sm,
  },
  appModeSection: {
    marginTop: Spacing.lg,
  },
  appModeCard: {
    padding: 0,
    overflow: 'hidden',
  },
  modeButton: {
    padding: Spacing.lg,
  },
  modeButtonContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
  },
  modeIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
  modeInfo: {
    flex: 1,
  },
  modeTitle: {
    fontSize: 15,
    fontWeight: '600',
  },
  modeDescription: {
    fontSize: 12,
    marginTop: 2,
  },
  divider: {
    height: 1,
    marginHorizontal: Spacing.lg,
  },
  logoutButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: Spacing.md,
    paddingHorizontal: Spacing['2xl'],
    borderRadius: BorderRadius.sm,
    gap: Spacing.sm,
    marginTop: Spacing['2xl'],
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
  versionInfo: {
    alignItems: 'center',
    marginTop: Spacing['2xl'],
    marginBottom: Spacing.xl,
  },
  versionText: {
    fontSize: 12,
  },
});
