import React from 'react';
import { View, StyleSheet, Text } from 'react-native';
import { useTheme } from '@/hooks/useTheme';
import { Spacing, BlueprintColors } from '@/constants/theme';
import { OnboardingIllustration } from './OnboardingIllustration';
import type { FooterProps } from '@/navigation/OnboardingNavigator';

interface VisualOnboardingScreenProps {
  illustrationType: 'money-lives-here' | 'receive' | 'send' | 'keep-safe';
  label: string;
  subLabel?: string;
  topPadding?: number;
  footerProps?: FooterProps;
}

export function VisualOnboardingScreen({
  illustrationType,
  label,
  subLabel,
  topPadding = 0,
  footerProps,
}: VisualOnboardingScreenProps) {
  const { isDark } = useTheme();
  
  const primaryTextColor = isDark ? BlueprintColors.paper : BlueprintColors.ink;
  const secondaryTextColor = isDark ? BlueprintColors.frost : BlueprintColors.graphite;

  return (
    <View style={[styles.container, { paddingTop: topPadding }]}>
      <View style={styles.content}>
        <View style={styles.illustrationContainer}>
          <OnboardingIllustration type={illustrationType} />
        </View>
        
        <View style={styles.labelContainer}>
          <Text style={[styles.label, { color: primaryTextColor }]}>
            {label}
          </Text>
          {subLabel ? (
            <Text style={[styles.subLabel, { color: secondaryTextColor }]}>
              {subLabel}
            </Text>
          ) : null}
        </View>
      </View>

      {footerProps ? (
        <View style={[styles.footer, { paddingBottom: footerProps.bottomPadding }]}>
          {footerProps.renderProgressDots()}
          {footerProps.renderNextButton ? footerProps.renderNextButton() : null}
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'space-between',
  },
  content: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: Spacing.xl,
  },
  illustrationContainer: {
    marginBottom: Spacing.xl,
  },
  labelContainer: {
    alignItems: 'center',
    paddingHorizontal: Spacing.lg,
  },
  label: {
    fontSize: 28,
    fontWeight: '300',
    letterSpacing: -0.5,
    textAlign: 'center',
    marginBottom: Spacing.sm,
  },
  subLabel: {
    fontSize: 16,
    fontWeight: '400',
    textAlign: 'center',
    opacity: 0.8,
    lineHeight: 22,
  },
  footer: {
    paddingHorizontal: Spacing.xl,
    paddingTop: Spacing.lg,
    gap: Spacing.lg,
  },
});
