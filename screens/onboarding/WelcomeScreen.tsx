import React from 'react';
import { View, StyleSheet, ScrollView, Text } from 'react-native';
import { useTheme } from '@/hooks/useTheme';
import { Spacing, BorderRadius, BlueprintColors } from '@/constants/theme';
import { APP_NAME } from '@/constants/config';
import { Feather } from '@expo/vector-icons';
import type { FooterProps } from '@/navigation/OnboardingNavigator';

interface WelcomeScreenProps {
  topPadding?: number;
  footerProps?: FooterProps;
}

export default function WelcomeScreen({ topPadding = 0, footerProps }: WelcomeScreenProps) {
  const { isDark } = useTheme();
  
  const primaryTextColor = isDark ? BlueprintColors.paper : BlueprintColors.ink;
  const secondaryTextColor = isDark ? BlueprintColors.frost : BlueprintColors.graphite;

  return (
    <ScrollView 
      style={styles.container}
      contentContainerStyle={[styles.scrollContent, { paddingTop: topPadding }]}
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.content}>
        <View style={styles.imageContainer}>
          <View style={[styles.iconCircle, { backgroundColor: BlueprintColors.azure }]}>
            <Feather name="credit-card" size={48} color="#FFFFFF" />
          </View>
        </View>
        
        <Text style={[styles.title, { color: primaryTextColor }]}>Welcome to {APP_NAME}</Text>
        
        <Text style={[styles.subtitle, { color: BlueprintColors.azure }]}>
          Your gateway to digital dollars on Bitcoin Cash
        </Text>
        
        <Text style={[styles.description, { color: secondaryTextColor }]}>
          Experience the future of payments with {APP_NAME} and MUSD - secure and seamless transactions
        </Text>
        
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
    fontWeight: '300',
    textAlign: 'center',
    marginBottom: Spacing.md,
    lineHeight: 40,
    letterSpacing: 0, // Fixed: was negative, caused clipping
  },
  subtitle: {
    fontSize: 18,
    fontWeight: '600',
    textAlign: 'center',
    marginBottom: Spacing.lg,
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
