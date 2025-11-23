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

  const renderModeOption = (
    mode: 'simple' | 'advanced',
    icon: string,
    title: string,
    description: string,
    features: string[]
  ) => {
    const isSelected = selectedMode === mode;
    
    return (
      <Pressable
        onPress={() => handleModeSelect(mode)}
        style={({ pressed }) => [
          styles.modeCard,
          {
            backgroundColor: theme.surface,
            borderColor: isSelected ? '#4F92FD' : theme.border,
            borderWidth: isSelected ? 2 : 1,
            opacity: pressed ? 0.9 : 1,
          },
        ]}
      >
        <View style={styles.modeHeader}>
          <View style={styles.radioContainer}>
            <View
              style={[
                styles.radioButton,
                {
                  borderColor: isSelected ? '#4F92FD' : theme.border,
                  borderWidth: isSelected ? 2 : 1,
                },
              ]}
            >
              {isSelected && (
                <View style={[styles.radioInner, { backgroundColor: '#4F92FD' }]} />
              )}
            </View>
          </View>
          
          <View style={styles.modeContent}>
            <View style={styles.modeTitleRow}>
              <View
                style={[
                  styles.iconCircle,
                  { 
                    backgroundColor: isSelected ? '#4F92FD' : theme.border,
                  }
                ]}
              >
                <Feather name={icon as any} size={20} color="#FFFFFF" />
              </View>
              <ThemedText style={[styles.modeTitle, isSelected && { color: '#4F92FD' }]}>
                {title}
              </ThemedText>
            </View>
            
            <ThemedText style={[styles.modeDescription, { color: theme.textSecondary }]}>
              {description}
            </ThemedText>
            
            <View style={styles.featuresContainer}>
              {features.map((feature, index) => (
                <View key={index} style={styles.featureRow}>
                  <Feather 
                    name="check" 
                    size={14} 
                    color={isSelected ? '#4F92FD' : theme.textSecondary} 
                  />
                  <ThemedText style={[styles.featureText, { color: theme.textSecondary }]}>
                    {feature}
                  </ThemedText>
                </View>
              ))}
            </View>
          </View>
        </View>
      </Pressable>
    );
  };

  return (
    <View style={[styles.container, { backgroundColor: theme.background }]}>
      <View style={styles.content}>
        <View style={styles.iconContainer}>
          <View style={[styles.mainIconCircle, { backgroundColor: '#4F92FD' }]}>
            <Feather name="settings" size={32} color="#FFFFFF" />
          </View>
        </View>

        <ThemedText style={styles.title}>Choose Your Experience</ThemedText>
        
        <ThemedText style={[styles.subtitle, { color: theme.textSecondary }]}>
          Select how you want to interact with your wallet
        </ThemedText>

        <View style={styles.optionsContainer}>
          {renderModeOption(
            'simple',
            'dollar-sign',
            'Simple Mode',
            'Perfect for beginners. See your balance in dollars only.',
            [
              'Digital dollar balance',
              'Easy transactions',
              'NFT receipts',
              'Simple interface'
            ]
          )}
          
          {renderModeOption(
            'advanced',
            'layers',
            'Advanced Mode',
            'For crypto users. See BCH values and blockchain details.',
            [
              'BCH balance display',
              'Transaction details',
              'Token IDs & contracts',
              'Advanced settings'
            ]
          )}
        </View>

        <View style={[styles.infoBox, { backgroundColor: theme.surface, borderColor: theme.border }]}>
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
  content: {
    flex: 1,
    width: '100%',
    paddingHorizontal: Spacing.xl,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconContainer: {
    marginBottom: Spacing.xl,
  },
  mainIconCircle: {
    width: 80,
    height: 80,
    borderRadius: 40,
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
    marginBottom: Spacing['2xl'],
  },
  optionsContainer: {
    width: '100%',
    gap: Spacing.lg,
    marginBottom: Spacing.xl,
  },
  modeCard: {
    borderRadius: BorderRadius.md,
    padding: Spacing.lg,
  },
  modeHeader: {
    flexDirection: 'row',
  },
  radioContainer: {
    marginRight: Spacing.md,
    paddingTop: 2,
  },
  radioButton: {
    width: 20,
    height: 20,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  radioInner: {
    width: 10,
    height: 10,
    borderRadius: 5,
  },
  modeContent: {
    flex: 1,
  },
  modeTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: Spacing.sm,
  },
  iconCircle: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: Spacing.sm,
  },
  modeTitle: {
    fontSize: 18,
    fontWeight: '600',
  },
  modeDescription: {
    fontSize: 14,
    lineHeight: 20,
    marginBottom: Spacing.md,
  },
  featuresContainer: {
    gap: Spacing.xs,
  },
  featureRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  featureText: {
    fontSize: 13,
    marginLeft: Spacing.sm,
  },
  infoBox: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: Spacing.md,
    borderRadius: BorderRadius.sm,
    borderWidth: 1,
    width: '100%',
  },
  infoText: {
    flex: 1,
    marginLeft: Spacing.sm,
    fontSize: 14,
  },
});