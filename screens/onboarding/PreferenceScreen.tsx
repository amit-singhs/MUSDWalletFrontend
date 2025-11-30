import React, { useState, useEffect } from 'react';
import { View, StyleSheet, Pressable, ScrollView, ActivityIndicator } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { ThemedText } from '@/components/ThemedText';
import { useTheme } from '@/hooks/useTheme';
import { Spacing, BorderRadius } from '@/constants/theme';
import AsyncStorage from '@react-native-async-storage/async-storage';
import type { FooterProps } from '@/navigation/OnboardingNavigator';

const DISPLAY_MODE_KEY = 'display_mode';

interface PreferenceScreenProps {
  onContinue?: () => void;
  topPadding?: number;
  footerProps?: FooterProps;
}

export default function PreferenceScreen({ onContinue, topPadding = 0, footerProps }: PreferenceScreenProps) {
  const { theme } = useTheme();
  const [selectedMode, setSelectedMode] = useState<'simple' | 'advanced' | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const loadSavedMode = async () => {
      try {
        const saved = await AsyncStorage.getItem(DISPLAY_MODE_KEY);
        if (saved && (saved === 'simple' || saved === 'advanced')) {
          setSelectedMode(saved);
        } else {
          setSelectedMode('simple');
        }
      } catch (error) {
        console.error('Error loading display mode preference:', error);
        setSelectedMode('simple');
      } finally {
        setIsLoading(false);
      }
    };
    loadSavedMode();
  }, []);

  const handleModeSelect = async (mode: 'simple' | 'advanced') => {
    setSelectedMode(mode);
    try {
      await AsyncStorage.setItem(DISPLAY_MODE_KEY, mode);
    } catch (error) {
      console.error('Error saving display mode preference:', error);
    }
  };

  const renderOption = (
    mode: 'simple' | 'advanced',
    title: string,
    subtitle: string
  ) => {
    const isSelected = selectedMode === mode;
    
    return (
      <Pressable
        onPress={() => handleModeSelect(mode)}
        style={({ pressed }) => [
          styles.optionCard,
          {
            backgroundColor: isSelected ? '#4F92FD' : theme.surface,
            borderColor: isSelected ? '#4F92FD' : theme.border,
            borderWidth: 2,
            opacity: pressed ? 0.9 : 1,
          },
        ]}
      >
        <View style={styles.radioCircle}>
          <View
            style={[
              styles.radioOuter,
              {
                borderColor: isSelected ? '#FFFFFF' : theme.border,
              },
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
        <ActivityIndicator size="large" color={theme.primary} />
      </View>
    );
  }

  return (
    <ScrollView 
      style={[styles.container, { backgroundColor: theme.background }]}
      contentContainerStyle={[styles.scrollContent, { paddingTop: topPadding }]}
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.content}>
        <ThemedText style={styles.title}>How would you like to use MUSD?</ThemedText>

        <View style={styles.optionsContainer}>
          {renderOption(
            'simple',
            'I just want access to Digital Dollar',
            'choose this if unsure'
          )}
          
          {renderOption(
            'advanced',
            'I know what crypto is',
            'you can always change these to the previous option, later'
          )}
        </View>

        <View style={[styles.infoBox, { backgroundColor: theme.surface }]}>
          <ThemedText style={[styles.infoText, { color: theme.textSecondary }]}>
            You can change this later in Settings
          </ThemedText>
        </View>
      </View>

      {footerProps ? (
        <View style={[styles.footer, { paddingBottom: footerProps.bottomPadding }]}>
          {footerProps.renderProgressDots()}
          {footerProps.renderNextButton ? footerProps.renderNextButton() : null}
        </View>
      ) : null}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  scrollContent: {
    paddingHorizontal: Spacing.lg,
    paddingBottom: Spacing['3xl'],
  },
  content: {
    width: '100%',
    paddingHorizontal: 0,
    alignItems: 'center',
    paddingTop: Spacing.xl,
  },
  footer: {
    alignItems: 'center',
    marginTop: Spacing.xl,
  },
  title: {
    fontSize: 28,
    fontWeight: '700',
    textAlign: 'center',
    marginBottom: Spacing.sm,
    lineHeight: 36,
  },
  optionsContainer: {
    width: '100%',
    gap: Spacing.lg,
    marginBottom: Spacing['3xl'],
  },
  optionCard: {
    borderRadius: BorderRadius.lg,
    padding: Spacing.xl,
    flexDirection: 'row',
    alignItems: 'center',
  },
  radioCircle: {
    marginRight: Spacing.lg,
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
  },
  optionTitle: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: Spacing.xs,
    lineHeight: 24,
  },
  optionSubtitle: {
    fontSize: 14,
    lineHeight: 20,
  },
  infoBox: {
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.lg,
    borderRadius: BorderRadius.md,
    width: '100%',
    alignItems: 'center',
  },
  infoText: {
    fontSize: 14,
    textAlign: 'center',
  },
});
