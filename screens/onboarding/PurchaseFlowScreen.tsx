import React from 'react';
import { View, StyleSheet, ScrollView } from 'react-native';
import { ThemedText } from '@/components/ThemedText';
import { useTheme } from '@/hooks/useTheme';
import { Spacing, BorderRadius } from '@/constants/theme';
import { Feather } from '@expo/vector-icons';
import { Card } from '@/components/Card';

interface PurchaseFlowScreenProps {
  topPadding?: number;
}

export default function PurchaseFlowScreen({ topPadding = 0 }: PurchaseFlowScreenProps) {
  const { theme } = useTheme();

  const steps = [
    {
      icon: 'smartphone' as const,
      title: 'Scan to Pay',
      description: 'Point your camera at any merchant QR code to instantly pay with Digital Dollars',
      color: '#4F92FD',
    },
    {
      icon: 'file-text' as const,
      title: 'Get Digital Receipt',
      description: 'Every purchase creates a digital receipt stored safely in your wallet',
      color: '#22C55E',
    },
    {
      icon: 'search' as const,
      title: 'Find Receipts Easily',
      description: 'Search and filter your receipts by store, date, or amount',
      color: '#F59E0B',
    },
    {
      icon: 'shield' as const,
      title: 'Always Secure',
      description: 'Your receipts are protected and only you can access them',
      color: '#8B5CF6',
    },
  ];

  const DEBUG_LAYOUT = true; // Match the flag in OnboardingNavigator
  
  return (
    <ScrollView 
      style={[styles.container, { backgroundColor: theme.background }]}
      contentContainerStyle={[
        styles.content, 
        { 
          paddingTop: topPadding,
          // Add debug border at top to show where paddingTop ends
          borderTopWidth: DEBUG_LAYOUT ? 3 : 0,
          borderTopColor: DEBUG_LAYOUT ? 'rgba(0,0,255,1)' : 'transparent',
        }
      ]}
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.headerSection}>
        <View style={[styles.mainIcon, { backgroundColor: '#4F92FD' }]}>
          <Feather name="shopping-cart" size={32} color="#FFFFFF" />
        </View>
        
        <ThemedText style={styles.title}>
          Simple Digital Payments
        </ThemedText>
        
        <ThemedText style={[styles.subtitle, { color: theme.textSecondary }]}>
          Pay at stores and keep all your receipts organized in one place
        </ThemedText>
      </View>

      <View style={styles.stepsContainer}>
        {steps.map((step, index) => (
          <View key={index} style={styles.stepWrapper}>
            <Card elevation="small">
              <View style={styles.stepCard}>
                <View style={[styles.stepIcon, { backgroundColor: step.color + '20' }]}>
                  <Feather name={step.icon} size={24} color={step.color} />
                </View>
                
                <View style={styles.stepContent}>
                  <ThemedText style={styles.stepTitle}>
                    {step.title}
                  </ThemedText>
                  <ThemedText style={[styles.stepDescription, { color: theme.textSecondary }]}>
                    {step.description}
                  </ThemedText>
                </View>
              </View>
            </Card>
            {index < steps.length - 1 && (
              <View style={[styles.connector, { backgroundColor: theme.border }]} />
            )}
          </View>
        ))}
      </View>

      <View style={[styles.featureBox, { backgroundColor: theme.surface, borderColor: theme.border }]}>
        <Feather name="zap" size={20} color="#4F92FD" />
        <View style={styles.featureContent}>
          <ThemedText style={styles.featureTitle}>
            No Paper Receipts Needed
          </ThemedText>
          <ThemedText style={[styles.featureText, { color: theme.textSecondary }]}>
            Help the environment and never lose a receipt again
          </ThemedText>
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    paddingHorizontal: Spacing.lg,
    paddingBottom: Spacing['3xl'],
  },
  headerSection: {
    alignItems: 'center',
    marginBottom: Spacing['3xl'],
  },
  mainIcon: {
    width: 80,
    height: 80,
    borderRadius: 40,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.xl,
  },
  title: {
    fontSize: 28,
    fontWeight: '700',
    textAlign: 'center',
    marginBottom: Spacing.sm,
  },
  subtitle: {
    fontSize: 16,
    textAlign: 'center',
    lineHeight: 24,
  },
  stepsContainer: {
    marginBottom: Spacing['2xl'],
  },
  stepWrapper: {
    position: 'relative',
    marginBottom: Spacing.md,
  },
  stepCard: {
    flexDirection: 'column',
  },
  stepIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.md,
  },
  stepContent: {
    flex: 1,
  },
  stepTitle: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: Spacing.xs,
  },
  stepDescription: {
    fontSize: 14,
    lineHeight: 20,
  },
  connector: {
    position: 'absolute',
    bottom: -Spacing.lg,
    left: '50%',
    width: 2,
    height: Spacing.md,
    marginLeft: -1,
    zIndex: -1,
  },
  featureBox: {
    flexDirection: 'row',
    padding: Spacing.lg,
    borderRadius: BorderRadius.md,
    borderWidth: 1,
    alignItems: 'flex-start',
  },
  featureContent: {
    flex: 1,
    marginLeft: Spacing.md,
  },
  featureTitle: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: Spacing.xs,
  },
  featureText: {
    fontSize: 14,
    lineHeight: 20,
  },
});