import React from 'react';
import { View, StyleSheet, Image, Dimensions } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ThemedText } from '@/components/ThemedText';
import { useTheme } from '@/hooks/useTheme';
import { Spacing, BorderRadius } from '@/constants/theme';
import walletIllustration from '@/assets/images/digital_wallet_illustration.png';

const { width } = Dimensions.get('window');

export default function WelcomeScreen() {
  const { theme } = useTheme();
  const insets = useSafeAreaInsets();

  return (
    <View style={[styles.container, { backgroundColor: theme.background }]}>
      <View style={[styles.content, { paddingTop: insets.top + Spacing.lg }]}>
        <View style={styles.imageContainer}>
          <Image source={walletIllustration} style={styles.illustration} resizeMode="contain" />
        </View>
        
        <ThemedText style={styles.title}>Welcome to MUSD Wallet</ThemedText>
        
        <ThemedText style={styles.subtitle}>
          Your gateway to digital dollars on Bitcoin Cash
        </ThemedText>
        
        <ThemedText style={[styles.description, { color: theme.textSecondary }]}>
          Experience the future of payments with MUSD - secure and seamless transactions powered by Moria.money
        </ThemedText>
        
        <View style={[styles.brandContainer]}>
          <ThemedText style={[styles.poweredBy, { color: theme.textSecondary }]}>
            Powered by
          </ThemedText>
          <ThemedText style={[styles.brandName, { color: '#4F92FD' }]}>
            Moria.money
          </ThemedText>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  content: {
    flex: 1,
    width: '100%',
    paddingHorizontal: Spacing.xl,
    alignItems: 'center',
    justifyContent: 'center',
  },
  imageContainer: {
    width: width * 0.7,
    height: width * 0.7,
    marginBottom: Spacing['2xl'],
  },
  illustration: {
    width: '100%',
    height: '100%',
  },
  title: {
    fontSize: 32,
    fontWeight: '700',
    textAlign: 'center',
    marginBottom: Spacing.md,
  },
  subtitle: {
    fontSize: 18,
    fontWeight: '600',
    textAlign: 'center',
    marginBottom: Spacing.lg,
    color: '#4F92FD',
  },
  description: {
    fontSize: 16,
    textAlign: 'center',
    lineHeight: 24,
    marginBottom: Spacing['3xl'],
  },
  brandContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
  },
  poweredBy: {
    fontSize: 14,
  },
  brandName: {
    fontSize: 16,
    fontWeight: '600',
  },
});