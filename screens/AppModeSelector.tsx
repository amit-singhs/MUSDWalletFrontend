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
              <ThemedText style={styles.logoText}>M</ThemedText>
            </View>
          </View>
          <ThemedText style={styles.title}>MUSD Digital Dollar</ThemedText>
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
                  <Feather name="credit-card" size={32} color="#FFFFFF" />
                </View>
                <ThemedText style={styles.cardTitle}>Customer Wallet</ThemedText>
                <ThemedText style={[styles.cardDescription, { color: theme.textSecondary }]}>
                  Send, receive, and manage your digital dollars with ease
                </ThemedText>
                <View style={styles.features}>
                  <View style={styles.featureRow}>
                    <Feather name="check-circle" size={16} color={theme.success} />
                    <ThemedText style={styles.featureText}>Send & Receive MUSD</ThemedText>
                  </View>
                  <View style={styles.featureRow}>
                    <Feather name="check-circle" size={16} color={theme.success} />
                    <ThemedText style={styles.featureText}>Store NFT Receipts</ThemedText>
                  </View>
                  <View style={styles.featureRow}>
                    <Feather name="check-circle" size={16} color={theme.success} />
                    <ThemedText style={styles.featureText}>Loyalty Rewards</ThemedText>
                  </View>
                </View>
                <View style={[styles.selectButton, { backgroundColor: '#4F92FD' }]}>
                  <ThemedText style={styles.selectButtonText}>Open Wallet</ThemedText>
                  <Feather name="arrow-right" size={20} color="#FFFFFF" />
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
                <View style={[styles.iconContainer, { backgroundColor: '#22C55E' }]}>
                  <Feather name="shopping-bag" size={32} color="#FFFFFF" />
                </View>
                <ThemedText style={styles.cardTitle}>Merchant POS</ThemedText>
                <ThemedText style={[styles.cardDescription, { color: theme.textSecondary }]}>
                  Accept payments and issue digital receipts for your business
                </ThemedText>
                <View style={styles.features}>
                  <View style={styles.featureRow}>
                    <Feather name="check-circle" size={16} color={theme.success} />
                    <ThemedText style={styles.featureText}>Accept Payments</ThemedText>
                  </View>
                  <View style={styles.featureRow}>
                    <Feather name="check-circle" size={16} color={theme.success} />
                    <ThemedText style={styles.featureText}>Issue NFT Receipts</ThemedText>
                  </View>
                  <View style={styles.featureRow}>
                    <Feather name="check-circle" size={16} color={theme.success} />
                    <ThemedText style={styles.featureText}>Transaction Analytics</ThemedText>
                  </View>
                </View>
                <View style={[styles.selectButton, { backgroundColor: '#22C55E' }]}>
                  <ThemedText style={styles.selectButtonText}>Open POS</ThemedText>
                  <Feather name="arrow-right" size={20} color="#FFFFFF" />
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
    fontSize: 36,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  title: {
    fontSize: 28,
    fontWeight: '700',
    color: '#FFFFFF',
    marginBottom: Spacing.sm,
  },
  subtitle: {
    fontSize: 16,
    color: 'rgba(255, 255, 255, 0.9)',
  },
  cards: {
    gap: Spacing.xl,
  },
  cardContent: {
    padding: Spacing.xl,
    alignItems: 'center',
  },
  iconContainer: {
    width: 64,
    height: 64,
    borderRadius: 32,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: Spacing.lg,
  },
  cardTitle: {
    fontSize: 20,
    fontWeight: '600',
    marginBottom: Spacing.sm,
  },
  cardDescription: {
    fontSize: 14,
    textAlign: 'center',
    marginBottom: Spacing.lg,
    lineHeight: 20,
  },
  features: {
    width: '100%',
    gap: Spacing.sm,
    marginBottom: Spacing.xl,
  },
  featureRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  featureText: {
    fontSize: 13,
  },
  selectButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.sm,
    paddingHorizontal: Spacing['2xl'],
    paddingVertical: Spacing.md,
    borderRadius: BorderRadius.full,
  },
  selectButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
  footer: {
    textAlign: 'center',
    color: 'rgba(255, 255, 255, 0.7)',
    fontSize: 12,
  },
});