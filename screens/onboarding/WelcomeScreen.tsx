import React from 'react';
import { View, StyleSheet, Dimensions } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ThemedText } from '@/components/ThemedText';
import { useTheme } from '@/hooks/useTheme';
import { Spacing, BorderRadius } from '@/constants/theme';
import { Feather } from '@expo/vector-icons';

const { width } = Dimensions.get('window');

export default function WelcomeScreen() {
  const { theme } = useTheme();
  const insets = useSafeAreaInsets();

  return (
    <View style={[styles.container, { backgroundColor: theme.background, paddingTop: insets.top + Spacing['3xl'] }]}>
      <View style={styles.content}>
        <View style={styles.imageContainer}>
          <View style={[styles.iconCircle, { backgroundColor: '#4F92FD' }]}>
            <Feather name="credit-card" size={48} color="#FFFFFF" />
          </View>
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
    width: '100%',
    paddingHorizontal: Spacing.xl,
    paddingVertical: Spacing.xl,
    alignItems: 'center',
    justifyContent: 'center',
  },
  imageContainer: {
    marginBottom: Spacing['2xl'],
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconCircle: {
    width: 120,
    height: 120,
    borderRadius: 60,
    alignItems: 'center',
    justifyContent: 'center',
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