import React, { useState, useEffect } from 'react';
import { View, StyleSheet, Pressable, ActivityIndicator } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { ThemedText } from '@/components/ThemedText';
import { useTheme } from '@/hooks/useTheme';
import { Spacing, BorderRadius, Colors } from '@/constants/theme';
import AsyncStorage from '@react-native-async-storage/async-storage';

const POS_ONBOARDING_MODE_KEY = '@musd_pos_onboarding_mode';

interface POSPreferenceScreenProps {
  onContinue?: () => void;
}

export default function POSPreferenceScreen({ onContinue }: POSPreferenceScreenProps) {
  const { theme, isDark } = useTheme();
  const colors = isDark ? Colors.dark : Colors.light;
  const [selectedMode, setSelectedMode] = useState<'stablecoin' | 'bch' | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const loadSavedMode = async () => {
      try {
        const saved = await AsyncStorage.getItem(POS_ONBOARDING_MODE_KEY);
        if (saved && (saved === 'stablecoin' || saved === 'bch')) {
          setSelectedMode(saved);
        } else {
          setSelectedMode('stablecoin');
        }
      } catch (error) {
        console.error('Error loading POS onboarding mode:', error);
        setSelectedMode('stablecoin');
      } finally {
        setIsLoading(false);
      }
    };
    loadSavedMode();
  }, []);

  const handleModeSelect = async (mode: 'stablecoin' | 'bch') => {
    setSelectedMode(mode);
    try {
      await AsyncStorage.setItem(POS_ONBOARDING_MODE_KEY, mode);
    } catch (error) {
      console.error('Error saving POS onboarding mode:', error);
    }
  };

  const renderOption = (
    mode: 'stablecoin' | 'bch',
    title: string,
    subtitle: string,
    icon: string
  ) => {
    const isSelected = selectedMode === mode;
    
    return (
      <Pressable
        onPress={() => handleModeSelect(mode)}
        style={({ pressed }) => [
          styles.optionCard,
          {
            backgroundColor: isSelected ? colors.primary : theme.surface,
            borderColor: isSelected ? colors.primary : theme.border,
            borderWidth: 2,
            opacity: pressed ? 0.9 : 1,
          },
        ]}
      >
        <View style={[styles.iconContainer, { backgroundColor: isSelected ? 'rgba(255,255,255,0.2)' : colors.primaryContainer }]}>
          <Feather name={icon as any} size={24} color={isSelected ? '#FFFFFF' : colors.primary} />
        </View>
        
        <View style={styles.radioCircle}>
          <View
            style={[
              styles.radioOuter,
              { borderColor: isSelected ? '#FFFFFF' : theme.border },
            ]}
          >
            {isSelected ? <View style={styles.radioInner} /> : null}
          </View>
        </View>
        
        <View style={styles.optionContent}>
          <ThemedText style={[
            styles.optionTitle,
            { color: isSelected ? '#FFFFFF' : theme.text }
          ]}>
            {title}
          </ThemedText>
          <ThemedText style={[
            styles.optionSubtitle,
            { color: isSelected ? 'rgba(255,255,255,0.8)' : theme.textSecondary }
          ]}>
            {subtitle}
          </ThemedText>
        </View>
      </Pressable>
    );
  };

  if (isLoading) {
    return (
      <View style={[styles.loadingContainer, { backgroundColor: theme.background }]}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  return (
    <View style={[styles.container, { backgroundColor: theme.background }]}>
      <View style={styles.content}>
        <View style={[styles.headerIcon, { backgroundColor: colors.primaryContainer }]}>
          <Feather name="settings" size={32} color={colors.primary} />
        </View>
        
        <ThemedText style={styles.title}>How would you like to use your POS?</ThemedText>
        <ThemedText style={[styles.subtitle, { color: theme.textSecondary }]}>
          Choose how you want to view your business transactions
        </ThemedText>

        <View style={styles.optionsContainer}>
          {renderOption(
            'stablecoin',
            'Accept Digital Dollars',
            'Simple view focused on USD payments. Best for most businesses.',
            'dollar-sign'
          )}
          
          {renderOption(
            'bch',
            'Full Blockchain Details',
            'See all Bitcoin Cash technical details and addresses.',
            'code'
          )}
        </View>

        <View style={[styles.infoBox, { backgroundColor: theme.surface }]}>
          <Feather name="info" size={16} color={theme.textSecondary} />
          <ThemedText style={[styles.infoText, { color: theme.textSecondary }]}>
            You can change this anytime in Settings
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
  loadingContainer: {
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
  headerIcon: {
    width: 72,
    height: 72,
    borderRadius: 36,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.xl,
  },
  title: {
    fontSize: 26,
    fontWeight: '700',
    textAlign: 'center',
    marginBottom: Spacing.sm,
    lineHeight: 34,
  },
  subtitle: {
    fontSize: 16,
    textAlign: 'center',
    marginBottom: Spacing['3xl'],
    lineHeight: 24,
  },
  optionsContainer: {
    width: '100%',
    gap: Spacing.lg,
    marginBottom: Spacing['3xl'],
  },
  optionCard: {
    borderRadius: BorderRadius.lg,
    padding: Spacing.lg,
    flexDirection: 'row',
    alignItems: 'center',
  },
  iconContainer: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: Spacing.md,
  },
  radioCircle: {
    position: 'absolute',
    right: Spacing.lg,
  },
  radioOuter: {
    width: 24,
    height: 24,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
  },
  radioInner: {
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: '#FFFFFF',
  },
  optionContent: {
    flex: 1,
    paddingRight: Spacing['3xl'],
  },
  optionTitle: {
    fontSize: 17,
    fontWeight: '600',
    marginBottom: Spacing.xs,
  },
  optionSubtitle: {
    fontSize: 13,
    lineHeight: 18,
  },
  infoBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.md,
    borderRadius: BorderRadius.md,
    width: '100%',
    justifyContent: 'center',
  },
  infoText: {
    fontSize: 14,
    textAlign: 'center',
  },
});
