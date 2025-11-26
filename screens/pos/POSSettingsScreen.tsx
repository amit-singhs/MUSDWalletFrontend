import React, { useState } from 'react';
import { View, StyleSheet, Switch, Pressable, Alert, Modal } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { ThemedText } from '@/components/ThemedText';
import { Card } from '@/components/Card';
import { Spacing, BorderRadius, Colors } from '@/constants/theme';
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

  const themeOptions: { label: string; value: ThemePreference; icon: string }[] = [
    { label: 'Light', value: 'light', icon: 'sun' },
    { label: 'Dark', value: 'dark', icon: 'moon' },
    { label: 'System', value: 'system', icon: 'smartphone' },
    { label: 'BlueDolla', value: 'blueDolla', icon: 'droplet' },
    { label: 'BlueDolla Light', value: 'blueDolaLight', icon: 'heart' },
  ];

  const badgeOptions: { label: string; value: BadgeType; icon: string; color: string; limit: string }[] = [
    { label: 'Employee', value: 'employee', icon: 'user', color: '#3B82F6', limit: 'Up to $50' },
    { label: 'Manager', value: 'manager', icon: 'shield', color: '#F59E0B', limit: 'Up to $500' },
    { label: 'Owner', value: 'owner', icon: 'key', color: '#8B5CF6', limit: 'Full Access' },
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
        <Card elevation="small">
          <View style={styles.storeHeader}>
            <View style={[styles.storeLogo, { backgroundColor: colors.primary }]}>
              <Feather name="shopping-bag" size={24} color={colors.buttonText} />
            </View>
            <View style={styles.storeInfo}>
              <ThemedText style={styles.storeName}>Moria.money POS</ThemedText>
              <ThemedText style={[styles.storeId, { color: theme.textSecondary }]}>
                Merchant ID: MER_001
              </ThemedText>
            </View>
          </View>
        </Card>

        {/* Appearance Section */}
        <View style={styles.section}>
          <ThemedText style={[styles.sectionTitle, { color: theme.textSecondary }]}>
            Appearance
          </ThemedText>
          <Card elevation="small">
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
                        { backgroundColor: colors.primaryContainer, borderColor: colors.primary }
                      ],
                      { opacity: pressed ? 0.8 : 1 }
                    ]}
                  >
                    <View style={[
                      styles.themeIconContainer,
                      { backgroundColor: themePreference === option.value ? colors.primary : theme.surfaceVariant }
                    ]}>
                      <Feather 
                        name={option.icon as any} 
                        size={20} 
                        color={themePreference === option.value ? colors.onPrimary : theme.textSecondary} 
                      />
                    </View>
                    <ThemedText style={[
                      styles.themeLabel,
                      themePreference === option.value && { color: colors.primary, fontWeight: '600' }
                    ]}>
                      {option.label}
                    </ThemedText>
                  </Pressable>
                ))}
              </View>
            </View>
          </Card>
        </View>

        {/* Display Mode Section */}
        <View style={styles.section}>
          <ThemedText style={[styles.sectionTitle, { color: theme.textSecondary }]}>
            Display Mode
          </ThemedText>
          <Card elevation="small">
            <View style={styles.themeOptionsContainer}>
              <ThemedText style={[styles.accessLevelNote, { color: theme.textSecondary }]}>
                Choose how much detail to show in the POS interface
              </ThemedText>
              <View style={styles.displayModeRow}>
                {displayModeOptions.map((option) => (
                  <Pressable
                    key={option.value}
                    onPress={() => setPosViewMode(option.value)}
                    style={({ pressed }) => [
                      styles.displayModeOption,
                      posViewMode === option.value && [
                        styles.displayModeOptionActive,
                        { backgroundColor: colors.primaryContainer, borderColor: colors.primary }
                      ],
                      { opacity: pressed ? 0.8 : 1 }
                    ]}
                  >
                    <View style={[
                      styles.displayModeIconContainer,
                      { backgroundColor: posViewMode === option.value ? colors.primary : theme.surfaceVariant }
                    ]}>
                      <Feather 
                        name={option.icon as any} 
                        size={20} 
                        color={posViewMode === option.value ? colors.onPrimary : theme.textSecondary} 
                      />
                    </View>
                    <ThemedText style={[
                      styles.displayModeLabel,
                      posViewMode === option.value && { color: colors.primary, fontWeight: '600' }
                    ]}>
                      {option.label}
                    </ThemedText>
                    <ThemedText style={[
                      styles.displayModeDescription,
                      { color: posViewMode === option.value ? colors.primary : theme.textSecondary }
                    ]}>
                      {option.description}
                    </ThemedText>
                  </Pressable>
                ))}
              </View>
            </View>
          </Card>
        </View>

        {/* Badge NFT Selection */}
        <View style={styles.section}>
          <ThemedText style={[styles.sectionTitle, { color: theme.textSecondary }]}>
            Badge NFT (Demo)
          </ThemedText>
          <Card elevation="small">
            <View style={styles.themeOptionsContainer}>
              <ThemedText style={[styles.accessLevelNote, { color: theme.textSecondary }]}>
                Badge NFTs grant authority via CashToken categories
              </ThemedText>
              <View style={styles.badgeOptionsRow}>
                {badgeOptions.map((option) => (
                  <Pressable
                    key={option.value}
                    onPress={() => setBadgeType(option.value)}
                    style={({ pressed }) => [
                      styles.badgeOption,
                      badgeType === option.value && [
                        styles.badgeOptionActive,
                        { backgroundColor: option.color + '15', borderColor: option.color }
                      ],
                      { opacity: pressed ? 0.8 : 1 }
                    ]}
                  >
                    <View style={[
                      styles.badgeIconContainer,
                      { backgroundColor: badgeType === option.value ? option.color : theme.surfaceVariant }
                    ]}>
                      <Feather 
                        name={option.icon as any} 
                        size={18} 
                        color={badgeType === option.value ? '#FFFFFF' : theme.textSecondary} 
                      />
                    </View>
                    <ThemedText style={[
                      styles.badgeOptionLabel,
                      badgeType === option.value && { color: option.color, fontWeight: '600' }
                    ]}>
                      {option.label}
                    </ThemedText>
                    <ThemedText style={[
                      styles.badgeLimitText,
                      { color: badgeType === option.value ? option.color : theme.textSecondary }
                    ]}>
                      {option.limit}
                    </ThemedText>
                  </Pressable>
                ))}
              </View>
            </View>
          </Card>
        </View>

        {/* Settings Sections */}
        {settingSections.map((section, sectionIndex) => (
          <View key={sectionIndex} style={styles.section}>
            <ThemedText style={[styles.sectionTitle, { color: theme.textSecondary }]}>
              {section.title}
            </ThemedText>
            <Card elevation="small">
              {section.items.map((item: any, itemIndex) => (
                <View key={itemIndex}>
                  {item.isToggle ? (
                    <View style={styles.settingItem}>
                      <View style={styles.settingLeft}>
                        <Feather name={item.icon as any} size={20} color={theme.primary} />
                        <ThemedText style={styles.settingLabel}>{item.label}</ThemedText>
                      </View>
                      <Switch
                        value={item.value as boolean}
                        onValueChange={item.onToggle}
                        trackColor={{ false: theme.border, true: theme.primary }}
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
                        <Feather name={item.icon as any} size={20} color={theme.primary} />
                        <ThemedText style={styles.settingLabel}>{item.label}</ThemedText>
                      </View>
                      <View style={styles.settingRight}>
                        {item.value && typeof item.value === 'string' && (
                          <ThemedText style={[styles.settingValue, { color: theme.textSecondary }]}>
                            {item.value}
                          </ThemedText>
                        )}
                        <Feather name="chevron-right" size={20} color={theme.textSecondary} />
                      </View>
                    </Pressable>
                  )}
                  {itemIndex < section.items.length - 1 && (
                    <View style={[styles.divider, { backgroundColor: theme.border }]} />
                  )}
                </View>
              ))}
            </Card>
          </View>
        ))}

        {/* Help & Tutorial */}
        <View style={styles.section}>
          <ThemedText style={[styles.sectionTitle, { color: theme.textSecondary }]}>
            Help & Tutorial
          </ThemedText>
          <Card elevation="small">
            <Pressable
              onPress={() => setShowOnboarding(true)}
              style={({ pressed }) => [
                styles.modeButton,
                { opacity: pressed ? 0.8 : 1 }
              ]}
            >
              <View style={styles.modeButtonContent}>
                <View style={[styles.modeIcon, { backgroundColor: colors.success }]}>
                  <Feather name="book-open" size={20} color={colors.buttonText} />
                </View>
                <View style={styles.modeInfo}>
                  <ThemedText style={styles.modeTitle}>POS Tutorial</ThemedText>
                  <ThemedText style={[styles.modeDescription, { color: theme.textSecondary }]}>
                    Learn how to use the POS system
                  </ThemedText>
                </View>
                <Feather name="arrow-right" size={20} color={theme.primary} />
              </View>
            </Pressable>

            <View style={[styles.divider, { backgroundColor: theme.border }]} />

            <Pressable
              onPress={() => Alert.alert('Help Center', 'Contact support@moria.money for assistance')}
              style={({ pressed }) => [
                styles.modeButton,
                { opacity: pressed ? 0.8 : 1 }
              ]}
            >
              <View style={styles.modeButtonContent}>
                <View style={[styles.modeIcon, { backgroundColor: colors.primary }]}>
                  <Feather name="help-circle" size={20} color={colors.buttonText} />
                </View>
                <View style={styles.modeInfo}>
                  <ThemedText style={styles.modeTitle}>Help Center</ThemedText>
                  <ThemedText style={[styles.modeDescription, { color: theme.textSecondary }]}>
                    Get support and answers
                  </ThemedText>
                </View>
                <Feather name="arrow-right" size={20} color={theme.primary} />
              </View>
            </Pressable>
          </Card>
        </View>

        {/* App Mode Switcher */}
        <View style={styles.section}>
          <ThemedText style={[styles.sectionTitle, { color: theme.textSecondary }]}>
            App Mode
          </ThemedText>
          <Card elevation="small">
            <Pressable
              onPress={handleSwitchToWallet}
              style={({ pressed }) => [
                styles.modeButton,
                { opacity: pressed ? 0.8 : 1 }
              ]}
            >
              <View style={styles.modeButtonContent}>
                <View style={[styles.modeIcon, { backgroundColor: colors.primary }]}>
                  <Feather name="credit-card" size={20} color={colors.buttonText} />
                </View>
                <View style={styles.modeInfo}>
                  <ThemedText style={styles.modeTitle}>Switch to Wallet App</ThemedText>
                  <ThemedText style={[styles.modeDescription, { color: theme.textSecondary }]}>
                    Access customer wallet features
                  </ThemedText>
                </View>
                <Feather name="arrow-right" size={20} color={theme.primary} />
              </View>
            </Pressable>

            <View style={[styles.divider, { backgroundColor: theme.border }]} />

            <Pressable
              onPress={handleClearAppMode}
              style={({ pressed }) => [
                styles.modeButton,
                { opacity: pressed ? 0.8 : 1 }
              ]}
            >
              <View style={styles.modeButtonContent}>
                <View style={[styles.modeIcon, { backgroundColor: theme.error }]}>
                  <Feather name="log-out" size={20} color={colors.buttonText} />
                </View>
                <View style={styles.modeInfo}>
                  <ThemedText style={styles.modeTitle}>Logout</ThemedText>
                  <ThemedText style={[styles.modeDescription, { color: theme.textSecondary }]}>
                    Exit POS app and return to mode selector
                  </ThemedText>
                </View>
                <Feather name="arrow-right" size={20} color={theme.primary} />
              </View>
            </Pressable>
          </Card>
        </View>

        {/* Version Info */}
        <View style={styles.versionInfo}>
          <ThemedText style={[styles.versionText, { color: theme.textSecondary }]}>
            POS Version 1.0.0 (Prototype)
          </ThemedText>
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