import React, { useState, useEffect } from 'react';
import { View, StyleSheet, Pressable, ActivityIndicator, Text } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { useTheme } from '@/hooks/useTheme';
import { Spacing, BorderRadius, BlueprintColors } from '@/constants/theme';
import AsyncStorage from '@react-native-async-storage/async-storage';

const POS_ONBOARDING_MODE_KEY = '@musd_pos_onboarding_mode';

interface POSPreferenceScreenProps {
  onContinue?: () => void;
}

export default function POSPreferenceScreen({ onContinue }: POSPreferenceScreenProps) {
  const { isDark } = useTheme();
  const [selectedMode, setSelectedMode] = useState<'stablecoin' | 'bch' | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const primaryTextColor = isDark ? BlueprintColors.paper : BlueprintColors.ink;
  const secondaryTextColor = isDark ? BlueprintColors.frost : BlueprintColors.graphite;
  const cardBackground = isDark ? 'rgba(26, 92, 149, 0.4)' : 'rgba(248, 251, 253, 0.85)';
  const cardBorder = isDark ? 'rgba(126, 200, 227, 0.25)' : 'rgba(74, 144, 217, 0.2)';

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
            backgroundColor: isSelected ? BlueprintColors.azure : cardBackground,
            borderColor: isSelected ? BlueprintColors.azure : cardBorder,
            borderWidth: 2,
            opacity: pressed ? 0.9 : 1,
          },
        ]}
      >
        <View style={[styles.iconContainer, { backgroundColor: isSelected ? 'rgba(255,255,255,0.2)' : 'rgba(74, 144, 217, 0.15)' }]}>
          <Feather name={icon as any} size={24} color={isSelected ? '#FFFFFF' : BlueprintColors.azure} />
        </View>
        
        <View style={styles.radioCircle}>
          <View
            style={[
              styles.radioOuter,
              { borderColor: isSelected ? '#FFFFFF' : cardBorder },
            ]}
          >
            {isSelected ? <View style={styles.radioInner} /> : null}
          </View>
        </View>
        
        <View style={styles.optionContent}>
          <Text style={[
            styles.optionTitle,
            { color: isSelected ? '#FFFFFF' : primaryTextColor }
          ]}>
            {title}
          </Text>
          <Text style={[
            styles.optionSubtitle,
            { color: isSelected ? 'rgba(255,255,255,0.8)' : secondaryTextColor }
          ]}>
            {subtitle}
          </Text>
        </View>
      </Pressable>
    );
  };

  if (isLoading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={BlueprintColors.azure} />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.content}>
        <View style={[styles.headerIcon, { backgroundColor: 'rgba(74, 144, 217, 0.15)' }]}>
          <Feather name="settings" size={32} color={BlueprintColors.azure} />
        </View>
        
        <Text style={[styles.title, { color: primaryTextColor }]}>How would you like to use your POS?</Text>
        <Text style={[styles.subtitle, { color: secondaryTextColor }]}>
          Choose how you want to view your business transactions
        </Text>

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

        <View style={[styles.infoBox, { backgroundColor: cardBackground, borderColor: cardBorder, borderWidth: 1 }]}>
          <Feather name="info" size={16} color={secondaryTextColor} />
          <Text style={[styles.infoText, { color: secondaryTextColor }]}>
            You can change this anytime in Settings
          </Text>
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
    fontWeight: '300',
    letterSpacing: 0, // Fixed: was negative, caused clipping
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
