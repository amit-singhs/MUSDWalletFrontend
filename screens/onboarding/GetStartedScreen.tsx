import React from 'react';
import { View, StyleSheet, Dimensions, Pressable } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ThemedText } from '@/components/ThemedText';
import { useTheme } from '@/hooks/useTheme';
import { Spacing, BorderRadius } from '@/constants/theme';
import { Feather } from '@expo/vector-icons';

const { width } = Dimensions.get('window');

interface GetStartedScreenProps {
  onGetStarted: () => void;
}

export default function GetStartedScreen({ onGetStarted }: GetStartedScreenProps) {
  const { theme } = useTheme();
  const insets = useSafeAreaInsets();

  return (
    <View style={[styles.container, { backgroundColor: theme.background, paddingTop: insets.top + Spacing['3xl'] }]}>
      <View style={styles.content}>
        <View style={styles.imageContainer}>
          <View style={[styles.iconCircle, { backgroundColor: '#10B981' }]}>
            <Feather name="check-circle" size={48} color="#FFFFFF" />
          </View>
        </View>
        
        <ThemedText style={styles.title}>Ready to Start!</ThemedText>
        
        <ThemedText style={[styles.description, { color: theme.textSecondary }]}>
          Join thousands of users already enjoying seamless digital dollar transactions
        </ThemedText>
        
        <View style={styles.featuresGrid}>
          <View style={[styles.featureCard, { backgroundColor: theme.surface }]}>
            <View style={[styles.featureIcon, { backgroundColor: '#E0F2FE' }]}>
              <Feather name="zap" size={24} color="#4F92FD" />
            </View>
            <ThemedText style={styles.featureTitle}>Fast</ThemedText>
            <ThemedText style={[styles.featureDesc, { color: theme.textSecondary }]}>
              Instant transfers
            </ThemedText>
          </View>
          
          <View style={[styles.featureCard, { backgroundColor: theme.surface }]}>
            <View style={[styles.featureIcon, { backgroundColor: '#E0F2FE' }]}>
              <Feather name="shield" size={24} color="#4F92FD" />
            </View>
            <ThemedText style={styles.featureTitle}>Secure</ThemedText>
            <ThemedText style={[styles.featureDesc, { color: theme.textSecondary }]}>
              Blockchain verified
            </ThemedText>
          </View>
          
          <View style={[styles.featureCard, { backgroundColor: theme.surface }]}>
            <View style={[styles.featureIcon, { backgroundColor: '#E0F2FE' }]}>
              <Feather name="trending-up" size={24} color="#4F92FD" />
            </View>
            <ThemedText style={styles.featureTitle}>Rewards</ThemedText>
            <ThemedText style={[styles.featureDesc, { color: theme.textSecondary }]}>
              Earn as you spend
            </ThemedText>
          </View>
          
          <View style={[styles.featureCard, { backgroundColor: theme.surface }]}>
            <View style={[styles.featureIcon, { backgroundColor: '#E0F2FE' }]}>
              <Feather name="users" size={24} color="#4F92FD" />
            </View>
            <ThemedText style={styles.featureTitle}>Simple</ThemedText>
            <ThemedText style={[styles.featureDesc, { color: theme.textSecondary }]}>
              Easy to use
            </ThemedText>
          </View>
        </View>
        
        <Pressable
          style={({ pressed }) => [
            styles.getStartedButton,
            { backgroundColor: '#4F92FD', opacity: pressed ? 0.8 : 1 },
          ]}
          onPress={onGetStarted}
        >
          <ThemedText style={styles.getStartedText}>Get Started</ThemedText>
          <Feather name="arrow-right" size={20} color="#FFFFFF" />
        </Pressable>
        
        <ThemedText style={[styles.disclaimer, { color: theme.textSecondary }]}>
          No account required • Start using immediately
        </ThemedText>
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
  description: {
    fontSize: 16,
    textAlign: 'center',
    lineHeight: 24,
    marginBottom: Spacing['2xl'],
  },
  featuresGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    width: '100%',
    marginBottom: Spacing['3xl'],
  },
  featureCard: {
    width: '48%',
    padding: Spacing.lg,
    borderRadius: BorderRadius.md,
    alignItems: 'center',
    marginBottom: Spacing.md,
  },
  featureIcon: {
    width: 48,
    height: 48,
    borderRadius: BorderRadius.full,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: Spacing.sm,
  },
  featureTitle: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: Spacing.xs,
  },
  featureDesc: {
    fontSize: 12,
    textAlign: 'center',
  },
  getStartedButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: Spacing['3xl'],
    paddingVertical: Spacing.lg,
    borderRadius: BorderRadius.full,
    gap: Spacing.sm,
    marginBottom: Spacing.lg,
  },
  getStartedText: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: '700',
  },
  disclaimer: {
    fontSize: 14,
    textAlign: 'center',
  },
});
