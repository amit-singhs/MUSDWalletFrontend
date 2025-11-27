import React from 'react';
import { View, StyleSheet, Pressable } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { ThemedText } from '@/components/ThemedText';
import { useTheme } from '@/hooks/useTheme';
import { Spacing, BorderRadius, Colors, Elevation } from '@/constants/theme';

interface POSGetStartedScreenProps {
  role: 'owner' | 'employee';
  onGetStarted: () => void;
}

export default function POSGetStartedScreen({ role, onGetStarted }: POSGetStartedScreenProps) {
  const { theme, isDark } = useTheme();
  const colors = isDark ? Colors.dark : Colors.light;

  const ownerContent = {
    title: 'You\'re All Set!',
    subtitle: 'Your POS is ready to accept digital dollar payments',
    features: [
      { icon: 'credit-card', text: 'Accept payments instantly' },
      { icon: 'file-text', text: 'Issue digital receipts' },
      { icon: 'rotate-ccw', text: 'Process refunds easily' },
      { icon: 'trending-up', text: 'Run marketing campaigns' },
    ],
    buttonText: 'Start Accepting Payments',
  };

  const employeeContent = {
    title: 'Ready to Go!',
    subtitle: 'You\'re trained and ready to help customers',
    features: [
      { icon: 'check-circle', text: 'Accept digital dollar payments' },
      { icon: 'maximize', text: 'Scan customer QR codes' },
      { icon: 'rotate-ccw', text: 'Process refunds within your limit' },
      { icon: 'shield', text: 'Your badge grants access' },
    ],
    buttonText: 'Get Started',
  };

  const content = role === 'owner' ? ownerContent : employeeContent;

  return (
    <View style={[styles.container, { backgroundColor: theme.background }]}>
      <View style={styles.content}>
        <View style={[styles.successIcon, { backgroundColor: colors.successContainer }]}>
          <Feather name="check-circle" size={48} color={colors.success} />
        </View>
        
        <ThemedText style={styles.title}>{content.title}</ThemedText>
        <ThemedText style={[styles.subtitle, { color: theme.textSecondary }]}>
          {content.subtitle}
        </ThemedText>

        <View style={[styles.featuresContainer, { backgroundColor: theme.surface }]}>
          {content.features.map((feature, index) => (
            <View key={index} style={styles.featureRow}>
              <View style={[styles.featureIcon, { backgroundColor: colors.primaryContainer }]}>
                <Feather name={feature.icon as any} size={18} color={colors.primary} />
              </View>
              <ThemedText style={[styles.featureText, { color: theme.text }]}>
                {feature.text}
              </ThemedText>
            </View>
          ))}
        </View>

        <Pressable
          onPress={onGetStarted}
          style={({ pressed }) => [
            styles.button,
            {
              backgroundColor: colors.success,
              opacity: pressed ? 0.9 : 1,
              transform: [{ scale: pressed ? 0.98 : 1 }],
            },
            Elevation.level3,
          ]}
        >
          <ThemedText style={styles.buttonText}>{content.buttonText}</ThemedText>
          <Feather name="arrow-right" size={20} color="#FFFFFF" />
        </Pressable>

        <ThemedText style={[styles.footerText, { color: theme.textSecondary }]}>
          You can revisit this tutorial anytime from Settings
        </ThemedText>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    flex: 1,
    width: '100%',
    paddingHorizontal: Spacing.xl,
    alignItems: 'center',
    justifyContent: 'center',
  },
  successIcon: {
    width: 96,
    height: 96,
    borderRadius: 48,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.xl,
  },
  title: {
    fontSize: 28,
    fontWeight: '700',
    textAlign: 'center',
    marginBottom: Spacing.sm,
    lineHeight: 36,
  },
  subtitle: {
    fontSize: 16,
    textAlign: 'center',
    marginBottom: Spacing['3xl'],
    lineHeight: 24,
    paddingHorizontal: Spacing.lg,
  },
  featuresContainer: {
    width: '100%',
    borderRadius: BorderRadius.lg,
    padding: Spacing.lg,
    gap: Spacing.md,
    marginBottom: Spacing['3xl'],
  },
  featureRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
  },
  featureIcon: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  featureText: {
    fontSize: 15,
    fontWeight: '500',
  },
  button: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.sm,
    paddingVertical: Spacing.lg,
    paddingHorizontal: Spacing['3xl'],
    borderRadius: BorderRadius.full,
    marginBottom: Spacing.xl,
  },
  buttonText: {
    color: '#FFFFFF',
    fontSize: 17,
    fontWeight: '600',
  },
  footerText: {
    fontSize: 13,
    textAlign: 'center',
  },
});
