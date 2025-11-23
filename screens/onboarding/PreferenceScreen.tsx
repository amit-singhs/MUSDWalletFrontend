import React, { useState } from 'react';
import { View, StyleSheet, Pressable, Dimensions } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { ThemedText } from '@/components/ThemedText';
import { useTheme } from '@/hooks/useTheme';
import { Spacing, BorderRadius } from '@/constants/theme';
import AsyncStorage from '@react-native-async-storage/async-storage';

const { width } = Dimensions.get('window');

const DISPLAY_MODE_KEY = '@musd_wallet_display_mode';

interface PreferenceScreenProps {
  onContinue?: () => void;
}

export default function PreferenceScreen({ onContinue }: PreferenceScreenProps) {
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

  return (
    <View style={[styles.container, { backgroundColor: theme.background }]}>
      <View style={styles.content}>
        <ThemedText style={styles.title}>How would you like to use MUSD?</ThemedText>
        
        <ThemedText style={[styles.subtitle, { color: theme.textSecondary }]}>
          This helps us show you the right information
        </ThemedText>

        <View style={styles.optionsContainer}>
          {renderOption(
            'simple',
            'Just Digital Dollars',
            'I want to send and receive money easily'
          )}
          
          {renderOption(
            'advanced',
            'Full Crypto View',
            'I understand blockchain and want technical details'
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
    justifyContent: 'center',
    alignItems: 'center',
  },
  content: {
    flex: 1,
    width: '100%',
    paddingHorizontal: Spacing.lg,
    alignItems: 'center',
    justifyContent: 'center',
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
    marginBottom: Spacing['3xl'],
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