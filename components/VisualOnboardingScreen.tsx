import React from 'react';
import { View, StyleSheet } from 'react-native';
import { useTheme } from '@/hooks/useTheme';
import { Spacing, BorderRadius, BlueprintColors } from '@/constants/theme';
import { ThemedText } from '@/components/ThemedText';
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
  
  const cardBackground = isDark 
    ? 'rgba(26, 92, 149, 0.25)' 
    : 'rgba(248, 251, 253, 0.85)';
  const cardBorder = isDark 
    ? 'rgba(126, 200, 227, 0.2)' 
    : 'rgba(74, 144, 217, 0.15)';

  return (
    <View style={[styles.container, { paddingTop: topPadding }]}>
      <View style={styles.content}>
        <View style={styles.illustrationContainer}>
          <OnboardingIllustration type={illustrationType} />
        </View>
        
        <View style={[
          styles.labelCard, 
          { backgroundColor: cardBackground, borderColor: cardBorder }
        ]}>
          <ThemedText style={styles.label}>
            {label}
          </ThemedText>
          {subLabel ? (
            <ThemedText 
              style={styles.subLabel} 
              lightColor={BlueprintColors.graphite}
              darkColor={BlueprintColors.frost}
            >
              {subLabel}
            </ThemedText>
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
    paddingHorizontal: Spacing.lg,
  },
  illustrationContainer: {
    marginBottom: Spacing.xl,
  },
  labelCard: {
    alignItems: 'center',
    paddingVertical: Spacing.lg,
    paddingHorizontal: Spacing.xl,
    borderRadius: BorderRadius.xl,
    borderWidth: 1,
    minWidth: 200,
  },
  label: {
    fontSize: 26,
    fontWeight: '300',
    letterSpacing: -0.5,
    textAlign: 'center',
    marginBottom: Spacing.xs,
  },
  subLabel: {
    fontSize: 15,
    fontWeight: '400',
    textAlign: 'center',
    opacity: 0.85,
    lineHeight: 20,
  },
  footer: {
    paddingHorizontal: Spacing.xl,
    paddingTop: Spacing.lg,
    gap: Spacing.lg,
  },
});
