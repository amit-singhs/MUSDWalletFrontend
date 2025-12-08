import React, { useState, useEffect } from 'react';
import { View, StyleSheet, Pressable, ScrollView, ActivityIndicator, Text } from 'react-native';
import { useTheme } from '@/hooks/useTheme';
import { Spacing, BorderRadius, BlueprintColors, Typography } from '@/constants/theme';
import { APP_NAME } from '@/constants/config';
import AsyncStorage from '@react-native-async-storage/async-storage';
import type { FooterProps } from '@/navigation/OnboardingNavigator';

const DISPLAY_MODE_KEY = 'display_mode';

interface PreferenceScreenProps {
  onContinue?: () => void;
  topPadding?: number;
  footerProps?: FooterProps;
}

export default function PreferenceScreen({ onContinue, topPadding = 0, footerProps }: PreferenceScreenProps) {
  const { isDark } = useTheme();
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

  const cardBg = isDark 
    ? 'rgba(26, 92, 149, 0.4)' 
    : 'rgba(248, 251, 253, 0.85)';
  const cardBorder = isDark 
    ? 'rgba(126, 200, 227, 0.25)' 
    : 'rgba(74, 144, 217, 0.2)';
  const selectedCardBg = BlueprintColors.azure;
  const textColor = isDark ? BlueprintColors.paper : BlueprintColors.ink;
  const secondaryText = isDark ? BlueprintColors.frost : BlueprintColors.graphite;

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
            backgroundColor: isSelected ? selectedCardBg : cardBg,
            borderColor: isSelected ? selectedCardBg : cardBorder,
            borderWidth: 1,
            opacity: pressed ? 0.9 : 1,
          },
        ]}
      >
        <View style={styles.radioCircle}>
          <View
            style={[
              styles.radioOuter,
              {
                borderColor: isSelected ? BlueprintColors.paper : cardBorder,
              },
            ]}
          >
            {isSelected ? <View style={styles.radioInner} /> : null}
          </View>
        </View>
        
        <View style={styles.optionContent}>
          <Text style={[
            styles.optionTitle,
            { color: isSelected ? BlueprintColors.paper : textColor }
          ]}>
            {title}
          </Text>
          <Text style={[
            styles.optionSubtitle,
            { color: isSelected ? 'rgba(255,255,255,0.8)' : secondaryText }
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
    <ScrollView 
      style={styles.container}
      contentContainerStyle={[styles.scrollContent, { paddingTop: topPadding }]}
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.content}>
        <Text style={[styles.title, { color: textColor }]}>
          How would you like to use {APP_NAME}?
        </Text>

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

        <View style={[styles.infoBox, { backgroundColor: cardBg, borderColor: cardBorder }]}>
          <Text style={[styles.infoText, { color: secondaryText }]}>
            You can change this later in Settings
          </Text>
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
    fontSize: 26,
    fontWeight: '300',
    textAlign: 'center',
    marginBottom: Spacing.xl,
    lineHeight: 34,
    letterSpacing: 0, // Fixed: was negative, caused clipping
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
    backgroundColor: BlueprintColors.paper,
  },
  optionContent: {
    flex: 1,
  },
  optionTitle: {
    fontSize: 17,
    fontWeight: '500',
    marginBottom: Spacing.xs,
    lineHeight: 24,
    letterSpacing: 0, // Fixed: was negative, caused clipping
  },
  optionSubtitle: {
    fontSize: 14,
    lineHeight: 20,
    letterSpacing: 0.1,
  },
  infoBox: {
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.lg,
    borderRadius: BorderRadius.md,
    width: '100%',
    alignItems: 'center',
    borderWidth: 1,
  },
  infoText: {
    fontSize: 14,
    textAlign: 'center',
    letterSpacing: 0.1,
  },
});
