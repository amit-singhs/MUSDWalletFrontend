import React from 'react';
import { View, StyleSheet, ScrollView } from 'react-native';
import { ThemedText } from '@/components/ThemedText';
import { useTheme } from '@/hooks/useTheme';
import { Spacing, BorderRadius } from '@/constants/theme';
import { Feather } from '@expo/vector-icons';
import type { FooterProps } from '@/navigation/OnboardingNavigator';

interface WelcomeScreenProps {
  topPadding?: number;
  footerProps?: FooterProps;
}

export default function WelcomeScreen({ topPadding = 0, footerProps }: WelcomeScreenProps) {
  const { theme } = useTheme();

  return (
    <ScrollView 
      style={[styles.container, { backgroundColor: theme.background }]}
      contentContainerStyle={[styles.scrollContent, { paddingTop: topPadding }]}
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.content}>
        <View style={styles.imageContainer}>
          <View style={[styles.iconCircle, { backgroundColor: '#4F92FD' }]}>
            <Feather name="credit-card" size={48} color="#FFFFFF" />
          </View>
        </View>
        
        <ThemedText style={styles.title}>Welcome to BlueDolla</ThemedText>
        
        <ThemedText style={styles.subtitle}>
          Your gateway to digital dollars on Bitcoin Cash
        </ThemedText>
        
        <ThemedText style={[styles.description, { color: theme.textSecondary }]}>
          Experience the future of payments with BlueDolla and MUSD - secure and seamless transactions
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

      {footerProps && (
        <View style={[styles.footer, { paddingBottom: footerProps.bottomPadding }]}>
          {footerProps.renderProgressDots()}
          {footerProps.renderNextButton && footerProps.renderNextButton()}
        </View>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: Spacing.xl,
    paddingBottom: Spacing['3xl'],
  },
  content: {
    width: '100%',
    paddingHorizontal: 0,
    paddingVertical: Spacing.xl,
    alignItems: 'center',
  },
  footer: {
    alignItems: 'center',
    marginTop: Spacing.xl,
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
    lineHeight: 40,
  },
  subtitle: {
    fontSize: 18,
    fontWeight: '600',
    textAlign: 'center',
    marginBottom: Spacing.lg,
    color: '#4F92FD',
    lineHeight: 26,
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