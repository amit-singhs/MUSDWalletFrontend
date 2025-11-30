import React, { useState } from 'react';
import { View, StyleSheet, Switch, Pressable, Alert, Modal, Text } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { ThemedText } from '@/components/ThemedText';
import { Card } from '@/components/Card';
import { Spacing, BorderRadius, Colors, BlueprintColors } from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';
import { useApp, ThemePreference, BadgeType, BADGE_CONFIG } from '@/contexts/AppContext';
import { Feather } from '@expo/vector-icons';
import { ScreenScrollView } from '@/components/ScreenScrollView';
import AsyncStorage from '@react-native-async-storage/async-storage';
import POSOnboardingNavigator from '@/navigation/POSOnboardingNavigator';

export default function POSSettingsScreen() {
  const { theme, isDark } = useTheme();
  const colors = isDark ? Colors.dark : Colors.light;
  const navigation = useNavigation<any>();
  const { setAppMode, autoNFTReceipts, setAutoNFTReceipts, themePreference, setThemePreference, badgeType, setBadgeType, posViewMode, setPosViewMode } = useApp();
  const [showOnboarding, setShowOnboarding] = useState(false);
  
  const glassBackground = isDark ? 'rgba(26, 92, 149, 0.4)' : 'rgba(248, 251, 253, 0.85)';
  const glassBorder = isDark ? 'rgba(126, 200, 227, 0.25)' : 'rgba(74, 144, 217, 0.2)';
  const primaryTextColor = isDark ? BlueprintColors.paper : BlueprintColors.ink;
  const secondaryTextColor = isDark ? BlueprintColors.frost : BlueprintColors.graphite;

  const themeOptions: { label: string; value: ThemePreference; icon: string }[] = [
    { label: 'Light', value: 'light', icon: 'sun' },
    { label: 'Dark', value: 'dark', icon: 'moon' },
    { label: 'System', value: 'system', icon: 'smartphone' },
  ];

  const badgeOptions: { label: string; value: BadgeType; icon: string; color: string; limit: string }[] = [
    { label: 'Employee', value: 'employee', icon: 'user', color: BlueprintColors.azure, limit: 'Up to $50' },
    { label: 'Manager', value: 'manager', icon: 'shield', color: BlueprintColors.warning, limit: 'Up to $500' },
    { label: 'Owner', value: 'owner', icon: 'key', color: BlueprintColors.cyan, limit: 'Full Access' },
  ];

  const displayModeOptions: { label: string; value: "beginner" | "advanced"; icon: string; description: string }[] = [
    { label: 'Stablecoin', value: 'beginner', icon: 'dollar-sign', description: 'Simple view' },
    { label: 'Full Details', value: 'advanced', icon: 'code', description: 'Show blockchain' },
  ];

  const handleSwitchToWallet = () => {
    Alert.alert(
      'Switch to Wallet App',
      'Are you sure you want to switch to the Customer Wallet app?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Switch',
          onPress: async () => {
            await AsyncStorage.removeItem('@musd_app_mode');
            setAppMode('wallet');
          }
        }
      ]
    );
  };

  const handleClearAppMode = () => {
    Alert.alert(
      'Reset App Mode',
      'This will return you to the app mode selector',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Reset',
          onPress: async () => {
            await AsyncStorage.removeItem('@musd_app_mode');
            setAppMode(null);
          }
        }
      ]
    );
  };

  const settingSections = [
    {
      title: 'Store Information',
      items: [
        {
          icon: 'shopping-bag',
          label: 'Store Name',
          value: 'Moria.money Store',
          onPress: () => Alert.alert('Edit Store Name', 'This is a prototype feature'),
        },
        {
          icon: 'map-pin',
          label: 'Store Location',
          value: 'Main Street',
          onPress: () => Alert.alert('Edit Location', 'This is a prototype feature'),
        },
        {
          icon: 'clock',
          label: 'Business Hours',
          value: '7AM - 10PM',
          onPress: () => Alert.alert('Edit Hours', 'This is a prototype feature'),
        },
      ],
    },
    {
      title: 'Payment Settings',
      items: [
        {
          icon: 'credit-card',
          label: 'Accepted Payment Methods',
          value: 'MUSD, BCH, Cash',
          onPress: () => Alert.alert('Payment Methods', 'This is a prototype feature'),
        },
        {
          icon: 'percent',
          label: 'Tax Rate',
          value: '8.5%',
          onPress: () => Alert.alert('Edit Tax Rate', 'This is a prototype feature'),
        },
      ],
    },
    {
      title: 'Receipt Settings',
      items: [
        {
          icon: 'file-text',
          label: 'Auto-Issue NFT Receipts',
          value: autoNFTReceipts,
          isToggle: true,
          onToggle: setAutoNFTReceipts,
        },
        {
          icon: 'printer',
          label: 'Print Settings',
          value: 'Thermal Printer',
          onPress: () => Alert.alert('Printer Settings', 'This is a prototype feature'),
        },
      ],
    },
    {
      title: 'Analytics',
      items: [
        {
          icon: 'bar-chart',
          label: 'Sales Reports',
          onPress: () => Alert.alert('Sales Reports', 'This is a prototype feature'),
        },
        {
          icon: 'trending-up',
          label: 'Performance Metrics',
          onPress: () => Alert.alert('Metrics', 'This is a prototype feature'),
        },
        {
          icon: 'download',
          label: 'Export Data',
          onPress: () => Alert.alert('Export', 'This is a prototype feature'),
        },
      ],
    },
  ];

  return (
    <ScreenScrollView>
      <View style={styles.container}>
        {/* Store Header */}
        <View style={[styles.glassCard, { backgroundColor: glassBackground, borderColor: glassBorder }]}>
          <View style={styles.storeHeader}>
            <View style={[styles.storeLogo, { backgroundColor: BlueprintColors.azure }]}>
              <Feather name="shopping-bag" size={24} color={BlueprintColors.paper} />
            </View>
            <View style={styles.storeInfo}>
              <Text style={[styles.storeName, { color: primaryTextColor }]}>Moria.money POS</Text>
              <Text style={[styles.storeId, { color: secondaryTextColor }]}>
                Merchant ID: MER_001
              </Text>
            </View>
          </View>
        </View>

        {/* Appearance Section */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: secondaryTextColor }]}>
            Appearance
          </Text>
          <View style={[styles.glassCard, { backgroundColor: glassBackground, borderColor: glassBorder }]}>
            <View style={styles.themeOptionsContainer}>
              <View style={styles.themeOptionsRow}>
                {themeOptions.map((option) => (
                  <Pressable
                    key={option.value}
                    onPress={() => setThemePreference(option.value)}
                    style={({ pressed }) => [
                      styles.themeOption,
                      themePreference === option.value && [
                        styles.themeOptionActive,
                        { backgroundColor: isDark ? 'rgba(74, 144, 217, 0.2)' : 'rgba(74, 144, 217, 0.15)', borderColor: BlueprintColors.azure }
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
                        color={themePreference === option.value ? BlueprintColors.paper : secondaryTextColor} 
                      />
                    </View>
                    <Text style={[
                      styles.themeLabel,
                      { color: themePreference === option.value ? BlueprintColors.azure : primaryTextColor },
                      themePreference === option.value && { fontWeight: '600' }
                    ]}>
                      {option.label}
                    </Text>
                  </Pressable>
                ))}
              </View>
            </View>
          </View>
        </View>

        {/* Display Mode Section */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: secondaryTextColor }]}>
            Display Mode
          </Text>
          <View style={[styles.glassCard, { backgroundColor: glassBackground, borderColor: glassBorder }]}>
            <View style={styles.themeOptionsContainer}>
              <Text style={[styles.accessLevelNote, { color: secondaryTextColor }]}>
                Choose how much detail to show in the POS interface
              </Text>
              <View style={styles.displayModeRow}>
                {displayModeOptions.map((option) => (
                  <Pressable
                    key={option.value}
                    onPress={() => setPosViewMode(option.value)}
                    style={({ pressed }) => [
                      styles.displayModeOption,
                      posViewMode === option.value && [
                        styles.displayModeOptionActive,
                        { backgroundColor: isDark ? 'rgba(74, 144, 217, 0.2)' : 'rgba(74, 144, 217, 0.15)', borderColor: BlueprintColors.azure }
                      ],
                      { opacity: pressed ? 0.8 : 1 }
                    ]}
                  >
                    <View style={[
                      styles.displayModeIconContainer,
                      { backgroundColor: posViewMode === option.value ? BlueprintColors.azure : (isDark ? 'rgba(126, 200, 227, 0.15)' : 'rgba(74, 144, 217, 0.1)') }
                    ]}>
                      <Feather 
                        name={option.icon as any} 
                        size={20} 
                        color={posViewMode === option.value ? BlueprintColors.paper : secondaryTextColor} 
                      />
                    </View>
                    <Text style={[
                      styles.displayModeLabel,
                      { color: posViewMode === option.value ? BlueprintColors.azure : primaryTextColor },
                      posViewMode === option.value && { fontWeight: '600' }
                    ]}>
                      {option.label}
                    </Text>
                    <Text style={[
                      styles.displayModeDescription,
                      { color: posViewMode === option.value ? BlueprintColors.azure : secondaryTextColor }
                    ]}>
                      {option.description}
                    </Text>
                  </Pressable>
                ))}
              </View>
            </View>
          </View>
        </View>

        {/* Badge NFT Selection */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: secondaryTextColor }]}>
            Badge NFT (Demo)
          </Text>
          <View style={[styles.glassCard, { backgroundColor: glassBackground, borderColor: glassBorder }]}>
            <View style={styles.themeOptionsContainer}>
              <Text style={[styles.accessLevelNote, { color: secondaryTextColor }]}>
                Badge NFTs grant authority via CashToken categories
              </Text>
              <View style={styles.badgeOptionsRow}>
                {badgeOptions.map((option) => (
                  <Pressable
                    key={option.value}
                    onPress={() => setBadgeType(option.value)}
                    style={({ pressed }) => [
                      styles.badgeOption,
                      badgeType === option.value && [
                        styles.badgeOptionActive,
                        { backgroundColor: option.color + '20', borderColor: option.color }
                      ],
                      { opacity: pressed ? 0.8 : 1 }
                    ]}
                  >
                    <View style={[
                      styles.badgeIconContainer,
                      { backgroundColor: badgeType === option.value ? option.color : (isDark ? 'rgba(126, 200, 227, 0.15)' : 'rgba(74, 144, 217, 0.1)') }
                    ]}>
                      <Feather 
                        name={option.icon as any} 
                        size={18} 
                        color={badgeType === option.value ? BlueprintColors.paper : secondaryTextColor} 
                      />
                    </View>
                    <Text style={[
                      styles.badgeOptionLabel,
                      { color: badgeType === option.value ? option.color : primaryTextColor },
                      badgeType === option.value && { fontWeight: '600' }
                    ]}>
                      {option.label}
                    </Text>
                    <Text style={[
                      styles.badgeLimitText,
                      { color: badgeType === option.value ? option.color : secondaryTextColor }
                    ]}>
                      {option.limit}
                    </Text>
                  </Pressable>
                ))}
              </View>
            </View>
          </View>
        </View>

        {/* Settings Sections */}
        {settingSections.map((section, sectionIndex) => (
          <View key={sectionIndex} style={styles.section}>
            <Text style={[styles.sectionTitle, { color: secondaryTextColor }]}>
              {section.title}
            </Text>
            <View style={[styles.glassCard, { backgroundColor: glassBackground, borderColor: glassBorder }]}>
              {section.items.map((item: any, itemIndex) => (
                <View key={itemIndex}>
                  {item.isToggle ? (
                    <View style={styles.settingItem}>
                      <View style={styles.settingLeft}>
                        <Feather name={item.icon as any} size={20} color={BlueprintColors.azure} />
                        <Text style={[styles.settingLabel, { color: primaryTextColor }]}>{item.label}</Text>
                      </View>
                      <Switch
                        value={item.value as boolean}
                        onValueChange={item.onToggle}
                        trackColor={{ false: glassBorder, true: BlueprintColors.azure }}
                      />
                    </View>
                  ) : (
                    <Pressable
                      onPress={item.onPress}
                      style={({ pressed }) => [
                        styles.settingItem,
                        { opacity: pressed ? 0.8 : 1 }
                      ]}
                    >
                      <View style={styles.settingLeft}>
                        <Feather name={item.icon as any} size={20} color={BlueprintColors.azure} />
                        <Text style={[styles.settingLabel, { color: primaryTextColor }]}>{item.label}</Text>
                      </View>
                      <View style={styles.settingRight}>
                        {item.value && typeof item.value === 'string' && (
                          <Text style={[styles.settingValue, { color: secondaryTextColor }]}>
                            {item.value}
                          </Text>
                        )}
                        <Feather name="chevron-right" size={20} color={secondaryTextColor} />
                      </View>
                    </Pressable>
                  )}
                  {itemIndex < section.items.length - 1 && (
                    <View style={[styles.divider, { backgroundColor: glassBorder }]} />
                  )}
                </View>
              ))}
            </View>
          </View>
        ))}

        {/* Help & Tutorial */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: secondaryTextColor }]}>
            Help & Tutorial
          </Text>
          <View style={[styles.glassCard, { backgroundColor: glassBackground, borderColor: glassBorder }]}>
            <Pressable
              onPress={() => setShowOnboarding(true)}
              style={({ pressed }) => [
                styles.modeButton,
                { opacity: pressed ? 0.8 : 1 }
              ]}
            >
              <View style={styles.modeButtonContent}>
                <View style={[styles.modeIcon, { backgroundColor: BlueprintColors.success }]}>
                  <Feather name="book-open" size={20} color={BlueprintColors.paper} />
                </View>
                <View style={styles.modeInfo}>
                  <Text style={[styles.modeTitle, { color: primaryTextColor }]}>POS Tutorial</Text>
                  <Text style={[styles.modeDescription, { color: secondaryTextColor }]}>
                    Learn how to use the POS system
                  </Text>
                </View>
                <Feather name="arrow-right" size={20} color={BlueprintColors.azure} />
              </View>
            </Pressable>

            <View style={[styles.divider, { backgroundColor: glassBorder }]} />

            <Pressable
              onPress={() => Alert.alert('Help Center', 'Contact support@moria.money for assistance')}
              style={({ pressed }) => [
                styles.modeButton,
                { opacity: pressed ? 0.8 : 1 }
              ]}
            >
              <View style={styles.modeButtonContent}>
                <View style={[styles.modeIcon, { backgroundColor: BlueprintColors.azure }]}>
                  <Feather name="help-circle" size={20} color={BlueprintColors.paper} />
                </View>
                <View style={styles.modeInfo}>
                  <Text style={[styles.modeTitle, { color: primaryTextColor }]}>Help Center</Text>
                  <Text style={[styles.modeDescription, { color: secondaryTextColor }]}>
                    Get support and answers
                  </Text>
                </View>
                <Feather name="arrow-right" size={20} color={BlueprintColors.azure} />
              </View>
            </Pressable>
          </View>
        </View>

        {/* App Mode Switcher */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: secondaryTextColor }]}>
            App Mode
          </Text>
          <View style={[styles.glassCard, { backgroundColor: glassBackground, borderColor: glassBorder }]}>
            <Pressable
              onPress={handleSwitchToWallet}
              style={({ pressed }) => [
                styles.modeButton,
                { opacity: pressed ? 0.8 : 1 }
              ]}
            >
              <View style={styles.modeButtonContent}>
                <View style={[styles.modeIcon, { backgroundColor: BlueprintColors.azure }]}>
                  <Feather name="credit-card" size={20} color={BlueprintColors.paper} />
                </View>
                <View style={styles.modeInfo}>
                  <Text style={[styles.modeTitle, { color: primaryTextColor }]}>Switch to Wallet App</Text>
                  <Text style={[styles.modeDescription, { color: secondaryTextColor }]}>
                    Access customer wallet features
                  </Text>
                </View>
                <Feather name="arrow-right" size={20} color={BlueprintColors.azure} />
              </View>
            </Pressable>

            <View style={[styles.divider, { backgroundColor: glassBorder }]} />

            <Pressable
              onPress={handleClearAppMode}
              style={({ pressed }) => [
                styles.modeButton,
                { opacity: pressed ? 0.8 : 1 }
              ]}
            >
              <View style={styles.modeButtonContent}>
                <View style={[styles.modeIcon, { backgroundColor: BlueprintColors.error }]}>
                  <Feather name="log-out" size={20} color={BlueprintColors.paper} />
                </View>
                <View style={styles.modeInfo}>
                  <Text style={[styles.modeTitle, { color: primaryTextColor }]}>Logout</Text>
                  <Text style={[styles.modeDescription, { color: secondaryTextColor }]}>
                    Exit POS app and return to mode selector
                  </Text>
                </View>
                <Feather name="arrow-right" size={20} color={BlueprintColors.azure} />
              </View>
            </Pressable>
          </View>
        </View>

        {/* Version Info */}
        <View style={styles.versionInfo}>
          <Text style={[styles.versionText, { color: secondaryTextColor }]}>
            POS Version 1.0.0 (Prototype)
          </Text>
        </View>
      </View>

      {/* Onboarding Modal */}
      <Modal
        visible={showOnboarding}
        animationType="slide"
        presentationStyle="fullScreen"
        onRequestClose={() => setShowOnboarding(false)}
      >
        <POSOnboardingNavigator onComplete={() => setShowOnboarding(false)} />
      </Modal>
    </ScreenScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: Spacing.lg,
    backgroundColor: 'transparent',
  },
  glassCard: {
    borderRadius: BorderRadius.md,
    borderWidth: 1,
    overflow: 'hidden',
  },
  storeHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: Spacing.lg,
    gap: Spacing.md,
  },
  storeLogo: {
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
  },
  storeInfo: {
    flex: 1,
  },
  storeName: {
    fontSize: 18,
    fontWeight: '600',
  },
  storeId: {
    fontSize: 12,
    marginTop: 2,
  },
  section: {
    marginTop: Spacing.xl,
  },
  sectionTitle: {
    fontSize: 13,
    fontWeight: '600',
    marginBottom: Spacing.sm,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  themeOptionsContainer: {
    padding: Spacing.md,
  },
  accessLevelNote: {
    fontSize: 12,
    textAlign: 'center',
    marginBottom: Spacing.md,
  },
  themeOptionsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: Spacing.sm,
  },
  themeOption: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: Spacing.md,
    paddingHorizontal: Spacing.sm,
    borderRadius: BorderRadius.sm,
    borderWidth: 2,
    borderColor: 'transparent',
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
  badgeOptionsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: Spacing.sm,
  },
  badgeOption: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: Spacing.md,
    paddingHorizontal: Spacing.xs,
    borderRadius: BorderRadius.sm,
    borderWidth: 2,
    borderColor: 'transparent',
    gap: Spacing.xs,
  },
  badgeOptionActive: {
    borderWidth: 2,
  },
  badgeIconContainer: {
    width: 36,
    height: 36,
    borderRadius: 18,
    justifyContent: 'center',
    alignItems: 'center',
  },
  badgeOptionLabel: {
    fontSize: 12,
    fontWeight: '500',
  },
  badgeLimitText: {
    fontSize: 9,
    fontWeight: '500',
  },
  displayModeRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: Spacing.md,
  },
  displayModeOption: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: Spacing.lg,
    paddingHorizontal: Spacing.sm,
    borderRadius: BorderRadius.sm,
    borderWidth: 2,
    borderColor: 'transparent',
    gap: Spacing.xs,
  },
  displayModeOptionActive: {
    borderWidth: 2,
  },
  displayModeIconContainer: {
    width: 44,
    height: 44,
    borderRadius: 22,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: Spacing.xs,
  },
  displayModeLabel: {
    fontSize: 14,
    fontWeight: '500',
  },
  displayModeDescription: {
    fontSize: 11,
    textAlign: 'center',
  },
  settingItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: Spacing.lg,
  },
  settingLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    flex: 1,
  },
  settingLabel: {
    fontSize: 14,
    fontWeight: '500',
  },
  settingRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  settingValue: {
    fontSize: 13,
  },
  divider: {
    height: 1,
    marginHorizontal: Spacing.lg,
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
    fontSize: 14,
    fontWeight: '600',
  },
  modeDescription: {
    fontSize: 12,
    marginTop: 2,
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