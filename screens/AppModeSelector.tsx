import React, { useEffect } from 'react';
import { View, StyleSheet, Pressable, Dimensions, Text } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { LinearGradient } from 'expo-linear-gradient';
import { Card } from '@/components/Card';
import { Spacing, BorderRadius, BlueprintColors, Typography, Colors } from '@/constants/theme';
import { APP_NAME } from '@/constants/config';
import { useTheme } from '@/hooks/useTheme';
import { useApp } from '@/contexts/AppContext';
import { Feather } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import AsyncStorage from '@react-native-async-storage/async-storage';

const { width, height } = Dimensions.get('window');
const GRID_SIZE = 24;

export default function AppModeSelector() {
  const { theme, isDark } = useTheme();
  const navigation = useNavigation<any>();
  const { setAppMode } = useApp();
  const insets = useSafeAreaInsets();
  const colors = isDark ? Colors.dark : Colors.light;

  useEffect(() => {
    console.log('[AppModeSelector] Component mounted');
    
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

  const horizontalLines = Math.ceil(height / GRID_SIZE) + 1;
  const verticalLines = Math.ceil(width / GRID_SIZE) + 1;
  const gridColor = isDark ? BlueprintColors.cyan : BlueprintColors.azure;
  const gridOpacity = isDark ? 0.08 : 0.12;

  return (
    <View style={[styles.container, { backgroundColor: colors.backgroundRoot }]}>
      <LinearGradient
        colors={isDark 
          ? [BlueprintColors.ink, BlueprintColors.navy, BlueprintColors.midnight]
          : [BlueprintColors.navy, BlueprintColors.midnight, BlueprintColors.steel]
        }
        style={StyleSheet.absoluteFill}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
      />

      <View style={StyleSheet.absoluteFill} pointerEvents="none">
        {[...Array(horizontalLines)].map((_, i) => (
          <View
            key={`h-${i}`}
            style={[
              styles.horizontalLine,
              {
                top: i * GRID_SIZE,
                backgroundColor: gridColor,
                opacity: gridOpacity,
              },
            ]}
          />
        ))}
        {[...Array(verticalLines)].map((_, i) => (
          <View
            key={`v-${i}`}
            style={[
              styles.verticalLine,
              {
                left: i * GRID_SIZE,
                backgroundColor: gridColor,
                opacity: gridOpacity,
              },
            ]}
          />
        ))}
      </View>

      <View style={[styles.content, { paddingTop: insets.top + Spacing.xl, paddingBottom: insets.bottom + Spacing.lg }]}>
        <View style={styles.header}>
          <View style={styles.logoContainer}>
            <View style={styles.logoOuter}>
              <LinearGradient
                colors={[BlueprintColors.azure, BlueprintColors.cyan]}
                style={styles.logoGradient}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
              >
                <Text style={styles.logoText}>B</Text>
              </LinearGradient>
            </View>
          </View>
          <Text style={styles.title}>{APP_NAME}</Text>
          <Text style={styles.subtitle}>CHOOSE YOUR EXPERIENCE</Text>
        </View>

        <View style={styles.cards}>
          <Pressable 
            style={({ pressed }) => [
              styles.card,
              { 
                backgroundColor: isDark 
                  ? 'rgba(26, 58, 92, 0.75)' 
                  : 'rgba(248, 251, 253, 0.85)',
                borderColor: isDark 
                  ? 'rgba(126, 200, 227, 0.25)' 
                  : 'rgba(74, 144, 217, 0.2)',
              },
              pressed && styles.cardPressed,
            ]}
            onPress={() => {
              console.log('[AppModeSelector] Customer Wallet Card pressed');
              handleSelectMode('wallet');
            }}
          >
            <View style={[styles.iconContainer, { backgroundColor: BlueprintColors.azure }]}>
              <Feather name="credit-card" size={26} color={BlueprintColors.paper} />
            </View>
            <Text style={[styles.cardTitle, { color: isDark ? BlueprintColors.paper : BlueprintColors.ink }]}>
              Wallet
            </Text>
            <Text style={[styles.cardDescription, { color: isDark ? BlueprintColors.frost : BlueprintColors.graphite }]}>
              Manage digital dollars
            </Text>
            <View style={styles.features}>
              <View style={styles.featureRow}>
                <Feather name="check" size={12} color={BlueprintColors.success} />
                <Text style={[styles.featureText, { color: isDark ? BlueprintColors.frost : BlueprintColors.graphite }]}>
                  Send MUSD
                </Text>
              </View>
              <View style={styles.featureRow}>
                <Feather name="check" size={12} color={BlueprintColors.success} />
                <Text style={[styles.featureText, { color: isDark ? BlueprintColors.frost : BlueprintColors.graphite }]}>
                  NFT Receipts
                </Text>
              </View>
              <View style={styles.featureRow}>
                <Feather name="check" size={12} color={BlueprintColors.success} />
                <Text style={[styles.featureText, { color: isDark ? BlueprintColors.frost : BlueprintColors.graphite }]}>
                  Rewards
                </Text>
              </View>
            </View>
            <LinearGradient
              colors={[BlueprintColors.azure, BlueprintColors.steel]}
              style={styles.selectButton}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
            >
              <Text style={styles.selectButtonText}>Open</Text>
              <Feather name="arrow-right" size={16} color={BlueprintColors.paper} />
            </LinearGradient>
          </Pressable>

          <Pressable 
            style={({ pressed }) => [
              styles.card,
              { 
                backgroundColor: isDark 
                  ? 'rgba(26, 58, 92, 0.75)' 
                  : 'rgba(248, 251, 253, 0.85)',
                borderColor: isDark 
                  ? 'rgba(126, 200, 227, 0.25)' 
                  : 'rgba(74, 144, 217, 0.2)',
              },
              pressed && styles.cardPressed,
            ]}
            onPress={() => {
              console.log('[AppModeSelector] Merchant POS Card pressed');
              handleSelectMode('pos');
            }}
          >
            <View style={[styles.iconContainer, { backgroundColor: BlueprintColors.midnight }]}>
              <Feather name="shopping-bag" size={26} color={BlueprintColors.paper} />
            </View>
            <Text style={[styles.cardTitle, { color: isDark ? BlueprintColors.paper : BlueprintColors.ink }]}>
              POS
            </Text>
            <Text style={[styles.cardDescription, { color: isDark ? BlueprintColors.frost : BlueprintColors.graphite }]}>
              Accept business payments
            </Text>
            <View style={styles.features}>
              <View style={styles.featureRow}>
                <Feather name="check" size={12} color={BlueprintColors.success} />
                <Text style={[styles.featureText, { color: isDark ? BlueprintColors.frost : BlueprintColors.graphite }]}>
                  Payments
                </Text>
              </View>
              <View style={styles.featureRow}>
                <Feather name="check" size={12} color={BlueprintColors.success} />
                <Text style={[styles.featureText, { color: isDark ? BlueprintColors.frost : BlueprintColors.graphite }]}>
                  NFT Receipts
                </Text>
              </View>
              <View style={styles.featureRow}>
                <Feather name="check" size={12} color={BlueprintColors.success} />
                <Text style={[styles.featureText, { color: isDark ? BlueprintColors.frost : BlueprintColors.graphite }]}>
                  Analytics
                </Text>
              </View>
            </View>
            <LinearGradient
              colors={[BlueprintColors.midnight, BlueprintColors.navy]}
              style={styles.selectButton}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
            >
              <Text style={styles.selectButtonText}>Open</Text>
              <Feather name="arrow-right" size={16} color={BlueprintColors.paper} />
            </LinearGradient>
          </Pressable>
        </View>

        <View style={styles.footerContainer}>
          <View style={styles.footerLine} />
          <Text style={styles.footer}>PROTOTYPE VERSION</Text>
          <View style={styles.footerLine} />
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  horizontalLine: {
    position: 'absolute',
    left: 0,
    right: 0,
    height: 1,
  },
  verticalLine: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    width: 1,
  },
  content: {
    flex: 1,
    paddingHorizontal: Spacing.xl,
    justifyContent: 'space-between',
  },
  header: {
    alignItems: 'center',
    marginTop: height * 0.04,
  },
  logoContainer: {
    marginBottom: Spacing.lg,
  },
  logoOuter: {
    width: 88,
    height: 88,
    borderRadius: 44,
    padding: 3,
    backgroundColor: 'rgba(126, 200, 227, 0.2)',
  },
  logoGradient: {
    flex: 1,
    borderRadius: 41,
    justifyContent: 'center',
    alignItems: 'center',
  },
  logoText: {
    fontSize: 36,
    fontWeight: '300',
    color: BlueprintColors.paper,
    letterSpacing: 0, // Fixed: was negative, caused clipping
  },
  title: {
    fontSize: 28,
    fontWeight: '300',
    color: BlueprintColors.paper,
    marginBottom: Spacing.sm,
    letterSpacing: 0, // Fixed: was negative, caused clipping
  },
  subtitle: {
    fontSize: 11,
    fontWeight: '600',
    color: BlueprintColors.frost,
    letterSpacing: 2,
    opacity: 0.9,
  },
  cards: {
    flexDirection: 'row',
    gap: Spacing.md,
    justifyContent: 'center',
    width: '100%',
  },
  card: {
    flex: 1,
    maxWidth: (width - Spacing.xl * 2 - Spacing.md) / 2,
    padding: Spacing.lg,
    alignItems: 'center',
    borderRadius: BorderRadius.lg,
    borderWidth: 1,
  },
  cardPressed: {
    opacity: 0.85,
    transform: [{ scale: 0.98 }],
  },
  iconContainer: {
    width: 52,
    height: 52,
    borderRadius: 26,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: Spacing.md,
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: '500',
    marginBottom: Spacing.xs,
    letterSpacing: 0, // Fixed: was negative, caused clipping
  },
  cardDescription: {
    fontSize: 12,
    textAlign: 'center',
    marginBottom: Spacing.md,
    lineHeight: 16,
    letterSpacing: 0.1,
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
    letterSpacing: 0.2,
  },
  selectButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.xs,
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.sm,
    borderRadius: BorderRadius.full,
    width: '100%',
  },
  selectButtonText: {
    color: BlueprintColors.paper,
    fontSize: 14,
    fontWeight: '600',
    letterSpacing: 0.3,
  },
  footerContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.md,
    marginBottom: Spacing.md,
  },
  footerLine: {
    flex: 1,
    height: 1,
    backgroundColor: BlueprintColors.frost,
    opacity: 0.2,
    maxWidth: 60,
  },
  footer: {
    textAlign: 'center',
    color: BlueprintColors.frost,
    fontSize: 10,
    fontWeight: '600',
    letterSpacing: 1.5,
    opacity: 0.7,
  },
});
