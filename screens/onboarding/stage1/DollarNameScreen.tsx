import React, { useState, useMemo } from 'react';
import { View, Text, StyleSheet, Pressable, TextInput, Platform, ScrollView } from 'react-native';
import Animated, { FadeInUp, FadeInDown, FadeIn } from 'react-native-reanimated';
import { Feather } from '@expo/vector-icons';
import { KeyboardAwareScrollView } from 'react-native-keyboard-controller';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Colors, BlueprintColors, Spacing, BorderRadius, Typography } from '@/constants/theme';

interface Props {
  onContinue: (dollarName: string) => void;
}

const EXAMPLE_NAMES = ['$grace', '$mama.emeka', '$firstnamelastname'];

export default function DollarNameScreen({ onContinue }: Props) {
  const [dollarName, setDollarName] = useState('');
  const insets = useSafeAreaInsets();

  const Container = Platform.OS === 'web' ? ScrollView : KeyboardAwareScrollView;

  const colors = Colors.dark;
  const primaryTextColor = BlueprintColors.paper;
  const secondaryTextColor = BlueprintColors.frost;
  const accentColor = BlueprintColors.cyan;
  const cardBg = `${BlueprintColors.midnight}CC`;
  const cardBorder = `${BlueprintColors.cyan}30`;
  const inputBg = `${BlueprintColors.midnight}`;

  const validation = useMemo(() => {
    const trimmed = dollarName.trim().toLowerCase();
    
    if (trimmed.length === 0) {
      return { isValid: false, message: '' };
    }
    
    if (trimmed.length < 3) {
      return { isValid: false, message: 'At least 3 characters' };
    }
    
    if (trimmed.length > 20) {
      return { isValid: false, message: 'Maximum 20 characters' };
    }
    
    const validPattern = /^[a-z0-9.]+$/;
    if (!validPattern.test(trimmed)) {
      return { isValid: false, message: 'Only lowercase letters, numbers, and dots' };
    }
    
    if (trimmed.startsWith('.') || trimmed.endsWith('.')) {
      return { isValid: false, message: 'Cannot start or end with a dot' };
    }
    
    if (trimmed.includes('..')) {
      return { isValid: false, message: 'Cannot have consecutive dots' };
    }
    
    return { isValid: true, message: 'Available' };
  }, [dollarName]);

  const handleInputChange = (text: string) => {
    const cleaned = text.toLowerCase().replace(/[^a-z0-9.]/g, '');
    setDollarName(cleaned);
  };

  const handleContinue = () => {
    if (validation.isValid) {
      onContinue(dollarName.trim().toLowerCase());
    }
  };

  const handleSuggestionPress = (suggestion: string) => {
    const name = suggestion.replace('$', '');
    setDollarName(name);
  };

  return (
    <Container
      style={{ flex: 1, backgroundColor: 'transparent' }}
      contentContainerStyle={[
        styles.contentContainer,
        {
          paddingTop: insets.top + Spacing.xl,
          paddingBottom: insets.bottom + Spacing.xl,
        }
      ]}
      keyboardShouldPersistTaps="handled"
    >
      <Animated.View 
        entering={FadeInDown.delay(100).springify()}
        style={styles.headerContainer}
      >
        <Text style={[styles.headline, { color: primaryTextColor }]}>
          Pick your dollar name
        </Text>
        <Text style={[styles.subtext, { color: secondaryTextColor }]}>
          This is how family will send you money. Make it memorable!
        </Text>
      </Animated.View>

      <Animated.View 
        entering={FadeInUp.delay(200).springify()}
        style={styles.inputSection}
      >
        <View style={[styles.inputContainer, { backgroundColor: inputBg, borderColor: cardBorder }]}>
          <Text style={[styles.dollarPrefix, { color: accentColor }]}>$</Text>
          <TextInput
            style={[styles.input, { color: primaryTextColor }]}
            placeholder="yourname"
            placeholderTextColor={secondaryTextColor}
            value={dollarName}
            onChangeText={handleInputChange}
            autoCapitalize="none"
            autoCorrect={false}
            maxLength={20}
          />
        </View>

        {dollarName.length > 0 ? (
          <Animated.View 
            entering={FadeIn.duration(200)}
            style={styles.feedbackContainer}
          >
            <View style={styles.feedbackRow}>
              <Feather 
                name={validation.isValid ? 'check-circle' : 'info'} 
                size={16} 
                color={validation.isValid ? colors.success : secondaryTextColor} 
              />
              <Text 
                style={[
                  styles.feedbackText, 
                  { color: validation.isValid ? colors.success : secondaryTextColor },
                ]}
              >
                {validation.message}
              </Text>
            </View>
            
            {validation.isValid ? (
              <Animated.View 
                entering={FadeIn.duration(300)}
                style={[styles.previewCard, { backgroundColor: cardBg, borderColor: colors.primary }]}
              >
                <Text style={[styles.previewLabel, { color: secondaryTextColor }]}>
                  Your dollar name
                </Text>
                <Text style={[styles.previewName, { color: accentColor }]}>
                  ${dollarName}
                </Text>
              </Animated.View>
            ) : null}
          </Animated.View>
        ) : null}

        <Animated.View 
          entering={FadeInUp.delay(300).springify()}
          style={styles.suggestionsContainer}
        >
          <Text style={[styles.suggestionsLabel, { color: secondaryTextColor }]}>
            Examples
          </Text>
          <View style={styles.suggestionsList}>
            {EXAMPLE_NAMES.map((name, index) => (
              <Pressable
                key={index}
                style={[styles.suggestionChip, { backgroundColor: cardBg, borderColor: cardBorder }]}
                onPress={() => handleSuggestionPress(name)}
              >
                <Text style={[styles.suggestionText, { color: accentColor }]}>
                  {name}
                </Text>
              </Pressable>
            ))}
          </View>
        </Animated.View>
      </Animated.View>

      <Animated.View 
        entering={FadeInUp.delay(400).springify()}
        style={styles.buttonContainer}
      >
        <Pressable
          style={[
            styles.button, 
            { 
              backgroundColor: validation.isValid ? colors.primary : `${colors.primary}40`,
            },
          ]}
          onPress={handleContinue}
          disabled={!validation.isValid}
        >
          <Text style={[styles.buttonText, { opacity: validation.isValid ? 1 : 0.6 }]}>
            Claim this name
          </Text>
          <Feather 
            name="check" 
            size={20} 
            color="#FFFFFF" 
            style={{ opacity: validation.isValid ? 1 : 0.6 }}
          />
        </Pressable>
      </Animated.View>
    </Container>
  );
}

const styles = StyleSheet.create({
  contentContainer: {
    paddingHorizontal: Spacing.xl,
  },
  headerContainer: {
    marginBottom: Spacing.xl,
    gap: Spacing.sm,
  },
  headline: {
    ...Typography.displayMedium,
    fontSize: 28,
    lineHeight: 36,
    textAlign: 'left',
  },
  subtext: {
    ...Typography.bodyLarge,
    lineHeight: 26,
  },
  inputSection: {
    gap: Spacing.lg,
    marginBottom: Spacing.xl,
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.lg,
    borderRadius: BorderRadius.lg,
    borderWidth: 1,
    gap: Spacing.xs,
  },
  dollarPrefix: {
    ...Typography.displayMedium,
    fontSize: 24,
    fontWeight: '600',
  },
  input: {
    flex: 1,
    ...Typography.bodyLarge,
    fontSize: 20,
  },
  feedbackContainer: {
    gap: Spacing.md,
  },
  feedbackRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  feedbackText: {
    ...Typography.body,
  },
  previewCard: {
    paddingVertical: Spacing.lg,
    paddingHorizontal: Spacing.xl,
    borderRadius: BorderRadius.lg,
    borderWidth: 1,
    alignItems: 'center',
    gap: Spacing.xs,
  },
  previewLabel: {
    ...Typography.caption,
    textTransform: 'uppercase',
    letterSpacing: 0.8,
  },
  previewName: {
    ...Typography.displayMedium,
    fontSize: 32,
    fontWeight: '500',
  },
  suggestionsContainer: {
    gap: Spacing.sm,
  },
  suggestionsLabel: {
    ...Typography.caption,
    textTransform: 'uppercase',
    letterSpacing: 0.8,
  },
  suggestionsList: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.sm,
  },
  suggestionChip: {
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    borderRadius: BorderRadius.full,
    borderWidth: 1,
  },
  suggestionText: {
    ...Typography.body,
    fontWeight: '500',
  },
  buttonContainer: {
    paddingTop: Spacing.xl,
  },
  button: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: Spacing.lg,
    borderRadius: BorderRadius.lg,
    gap: Spacing.sm,
  },
  buttonText: {
    ...Typography.button,
    color: '#FFFFFF',
  },
});
