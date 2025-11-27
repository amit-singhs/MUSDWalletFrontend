import React, { useEffect } from 'react';
import { View, StyleSheet, TouchableOpacity, Dimensions } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { LinearGradient } from 'expo-linear-gradient';
import { ThemedText } from '@/components/ThemedText';
import { Card } from '@/components/Card';
import { Spacing, BorderRadius } from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';
import { useApp } from '@/contexts/AppContext';
import { Feather } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import AsyncStorage from '@react-native-async-storage/async-storage';

const { width, height } = Dimensions.get('window');

export default function AppModeSelector() {
  const { theme } = useTheme();
  const navigation = useNavigation<any>();
  const { setAppMode } = useApp();
  const insets = useSafeAreaInsets();

  // Debug: Log when component mounts
  useEffect(() => {
    console.log('[AppModeSelector] Component mounted');
    
    // Debug: Check current AsyncStorage value
    const checkStorage = async () => {
      try {
        const currentMode = await AsyncStorage.getItem('@musd_app_mode');
        console.log('[AppModeSelector] Current stored app mode on mount:', currentMode);
      } catch (error) {
        console.error('[AppModeSelector] Error checking storage:', error);
      }
    };
    checkStorage();
  }, []);

  const handleSelectMode = async (mode: 'wallet' | 'pos') => {
    console.log('[AppModeSelector] === MODE SELECTION STARTED ===');
    console.log('[AppModeSelector] Selected mode:', mode);
    console.log('[AppModeSelector] Calling setAppMode...');
    
    try {
      await setAppMode(mode);
      console.log('[AppModeSelector] Mode set successfully, should trigger navigation');
      console.log('[AppModeSelector] === MODE SELECTION COMPLETED ===');
    } catch (error) {
      console.error('[AppModeSelector] Error setting mode:', error);
    }
  };

  return (
    <LinearGradient
      colors={['#0000EE', '#4F92FD', '#0000EE']}
      style={[styles.container, { paddingTop: insets.top }]}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
    >
      <View style={styles.content}>
        <View style={styles.header}>
          <View style={styles.logoContainer}>
            <View style={[styles.logo, { backgroundColor: 'rgba(255, 255, 255, 0.2)' }]}>
              <ThemedText style={styles.logoText}>B</ThemedText>
            </View>
          </View>
          <ThemedText style={styles.title}>BlueDolla</ThemedText>
          <ThemedText style={styles.subtitle}>Choose Your Experience</ThemedText>
        </View>

        <View style={styles.cards}>
          <Card 
            elevation="medium"
            onPress={() => {
              console.log('[AppModeSelector] Customer Wallet Card pressed');
              handleSelectMode('wallet');
            }}
          >
              <View style={styles.cardContent}>
                <View style={[styles.iconContainer, { backgroundColor: '#4F92FD' }]}>
                  <Feather name="credit-card" size={28} color="#FFFFFF" />
                </View>
                <ThemedText style={styles.cardTitle}>Wallet</ThemedText>
                <ThemedText style={[styles.cardDescription, { color: theme.textSecondary }]}>
                  Manage digital dollars
                </ThemedText>
                <View style={styles.features}>
                  <View style={styles.featureRow}>
                    <Feather name="check-circle" size={14} color={theme.success} />
                    <ThemedText style={styles.featureText}>Send MUSD</ThemedText>
                  </View>
                  <View style={styles.featureRow}>
                    <Feather name="check-circle" size={14} color={theme.success} />
                    <ThemedText style={styles.featureText}>NFT Receipts</ThemedText>
                  </View>
                  <View style={styles.featureRow}>
                    <Feather name="check-circle" size={14} color={theme.success} />
                    <ThemedText style={styles.featureText}>Rewards</ThemedText>
                  </View>
                </View>
                <View style={[styles.selectButton, { backgroundColor: '#4F92FD' }]}>
                  <ThemedText style={styles.selectButtonText}>Open</ThemedText>
                  <Feather name="arrow-right" size={18} color="#FFFFFF" />
                </View>
              </View>
            </Card>

          <Card 
            elevation="medium"
            onPress={() => {
              console.log('[AppModeSelector] Merchant POS Card pressed');
              handleSelectMode('pos');
            }}
          >
              <View style={styles.cardContent}>
                <View style={[styles.iconContainer, { backgroundColor: '#0000EE' }]}>
                  <Feather name="shopping-bag" size={28} color="#FFFFFF" />
                </View>
                <ThemedText style={styles.cardTitle}>POS</ThemedText>
                <ThemedText style={[styles.cardDescription, { color: theme.textSecondary }]}>
                  Accept business payments
                </ThemedText>
                <View style={styles.features}>
                  <View style={styles.featureRow}>
                    <Feather name="check-circle" size={14} color={theme.success} />
                    <ThemedText style={styles.featureText}>Payments</ThemedText>
                  </View>
                  <View style={styles.featureRow}>
                    <Feather name="check-circle" size={14} color={theme.success} />
                    <ThemedText style={styles.featureText}>NFT Receipts</ThemedText>
                  </View>
                  <View style={styles.featureRow}>
                    <Feather name="check-circle" size={14} color={theme.success} />
                    <ThemedText style={styles.featureText}>Analytics</ThemedText>
                  </View>
                </View>
                <View style={[styles.selectButton, { backgroundColor: '#0000EE' }]}>
                  <ThemedText style={styles.selectButtonText}>Open</ThemedText>
                  <Feather name="arrow-right" size={18} color="#FFFFFF" />
                </View>
              </View>
            </Card>
        </View>

        <ThemedText style={styles.footer}>
          Prototype Version - Demo Only
        </ThemedText>
      </View>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    flex: 1,
    padding: Spacing.xl,
    justifyContent: 'space-between',
  },
  header: {
    alignItems: 'center',
    marginTop: height * 0.05,
  },
  logoContainer: {
    marginBottom: Spacing.lg,
  },
  logo: {
    width: 80,
    height: 80,
    borderRadius: 40,
    justifyContent: 'center',
    alignItems: 'center',
  },
  logoText: {
    fontSize: 32,
    fontWeight: '700',
    color: '#FFFFFF',
    lineHeight: 40,
  },
  title: {
    fontSize: 26,
    fontWeight: '700',
    color: '#FFFFFF',
    marginBottom: Spacing.sm,
    lineHeight: 32,
  },
  subtitle: {
    fontSize: 16,
    color: 'rgba(255, 255, 255, 0.9)',
  },
  cards: {
    flexDirection: 'row',
    gap: Spacing.lg,
    justifyContent: 'center',
    width: '100%',
  },
  cardContent: {
    padding: Spacing.lg,
    alignItems: 'center',
    width: (width - Spacing.xl * 3 - Spacing.lg) / 2, // Calculate card width for side-by-side
  },
  iconContainer: {
    width: 56,
    height: 56,
    borderRadius: 28,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: Spacing.md,
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: Spacing.xs,
  },
  cardDescription: {
    fontSize: 12,
    textAlign: 'center',
    marginBottom: Spacing.md,
    lineHeight: 16,
  },
  features: {
    width: '100%',
    gap: Spacing.xs,
    marginBottom: Spacing.lg,
  },
  featureRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
  },
  featureText: {
    fontSize: 11,
  },
  selectButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.xs,
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.sm,
    borderRadius: BorderRadius.full,
  },
  selectButtonText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '600',
  },
  footer: {
    textAlign: 'center',
    color: 'rgba(255, 255, 255, 0.7)',
    fontSize: 12,
  },
});