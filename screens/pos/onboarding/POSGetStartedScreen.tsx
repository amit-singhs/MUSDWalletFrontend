import React from 'react';
import { View, StyleSheet, Pressable, Text } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { useTheme } from '@/hooks/useTheme';
import { Spacing, BorderRadius, BlueprintColors, Elevation } from '@/constants/theme';

interface POSGetStartedScreenProps {
  role: 'owner' | 'employee';
  onGetStarted: () => void;
}

export default function POSGetStartedScreen({ role, onGetStarted }: POSGetStartedScreenProps) {
  const { isDark } = useTheme();

  const primaryTextColor = isDark ? BlueprintColors.paper : BlueprintColors.ink;
  const secondaryTextColor = isDark ? BlueprintColors.frost : BlueprintColors.graphite;
  const cardBackground = isDark ? 'rgba(26, 92, 149, 0.4)' : 'rgba(248, 251, 253, 0.85)';
  const cardBorder = isDark ? 'rgba(126, 200, 227, 0.25)' : 'rgba(74, 144, 217, 0.2)';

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
    <View style={styles.container}>
      <View style={styles.content}>
        <View style={[styles.successIcon, { backgroundColor: 'rgba(45, 157, 120, 0.15)' }]}>
          <Feather name="check-circle" size={48} color={BlueprintColors.success} />
        </View>
        
        <Text style={[styles.title, { color: primaryTextColor }]}>{content.title}</Text>
        <Text style={[styles.subtitle, { color: secondaryTextColor }]}>
          {content.subtitle}
        </Text>

        <View 
          style={[
            styles.featuresContainer, 
            { 
              backgroundColor: cardBackground,
              borderColor: cardBorder,
              borderWidth: 1,
            }
          ]}
        >
          {content.features.map((feature, index) => (
            <View key={index} style={styles.featureRow}>
              <View style={[styles.featureIcon, { backgroundColor: 'rgba(74, 144, 217, 0.15)' }]}>
                <Feather name={feature.icon as any} size={18} color={BlueprintColors.azure} />
              </View>
              <Text style={[styles.featureText, { color: primaryTextColor }]}>
                {feature.text}
              </Text>
            </View>
          ))}
        </View>

        <Pressable
          onPress={onGetStarted}
          style={({ pressed }) => [
            styles.button,
            {
              backgroundColor: BlueprintColors.success,
              opacity: pressed ? 0.9 : 1,
              transform: [{ scale: pressed ? 0.98 : 1 }],
            },
            Elevation.level3,
          ]}
        >
          <Text style={styles.buttonText}>{content.buttonText}</Text>
          <Feather name="arrow-right" size={20} color="#FFFFFF" />
        </Pressable>

        <Text style={[styles.footerText, { color: secondaryTextColor }]}>
          You can revisit this tutorial anytime from Settings
        </Text>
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
    fontWeight: '300',
    letterSpacing: 0, // Fixed: was negative, caused clipping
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
