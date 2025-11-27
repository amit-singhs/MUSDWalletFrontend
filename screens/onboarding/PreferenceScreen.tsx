import React, { useState } from 'react';
import { View, StyleSheet, Pressable, Dimensions } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { ThemedText } from '@/components/ThemedText';
import { useTheme } from '@/hooks/useTheme';
import { Spacing, BorderRadius } from '@/constants/theme';
import AsyncStorage from '@react-native-async-storage/async-storage';

const { width } = Dimensions.get('window');

const DISPLAY_MODE_KEY = 'display_mode';

interface PreferenceScreenProps {
  onContinue?: () => void;
  topPadding?: number;
}

export default function PreferenceScreen({ onContinue, topPadding = 0 }: PreferenceScreenProps) {
  const { theme } = useTheme();
  const [selectedMode, setSelectedMode] = useState<'simple' | 'advanced'>('simple');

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
            {isSelected && <View style={styles.radioInner} />}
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

  const DEBUG_LAYOUT = true; // Match the flag in OnboardingNavigator
  
  return (
    <View style={[styles.container, { backgroundColor: theme.background }]}>
      {/* Content spacer - BLUE when debugging */}
      <View style={{ 
        height: topPadding, 
        backgroundColor: DEBUG_LAYOUT ? 'rgba(0,0,255,0.3)' : 'transparent' 
      }} />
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
    paddingHorizontal: Spacing.lg,
    alignItems: 'center',
    paddingTop: Spacing.xl,
  },
  title: {
    fontSize: 28,
    fontWeight: '700',
    textAlign: 'center',
    marginBottom: Spacing.sm,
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
  },
  optionSubtitle: {
    fontSize: 14,
    lineHeight: 20,
  },
  infoBox: {
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.md,
    borderRadius: BorderRadius.md,
    width: '100%',
    alignItems: 'center',
  },
  infoText: {
    fontSize: 14,
    textAlign: 'center',
  },
});