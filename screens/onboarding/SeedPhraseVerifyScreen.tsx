import React, { useState, useEffect } from 'react';
import { View, StyleSheet, Pressable, Alert, TextInput, Dimensions, ScrollView } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { ThemedText } from '@/components/ThemedText';
import { useTheme } from '@/hooks/useTheme';
import { Spacing, BorderRadius, Typography } from '@/constants/theme';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { KeyboardAwareScrollView } from 'react-native-keyboard-controller';
import type { FooterProps } from '@/navigation/OnboardingNavigator';

const { width } = Dimensions.get('window');
const SEED_PHRASE_KEY = '@musd_wallet_seed_phrase';

interface SeedPhraseVerifyScreenProps {
  onVerified?: () => void;
  topPadding?: number;
  footerProps?: FooterProps;
}

export default function SeedPhraseVerifyScreen({ onVerified, topPadding = 0, footerProps }: SeedPhraseVerifyScreenProps) {
  const { theme } = useTheme();
  const insets = useSafeAreaInsets();
  const [seedPhrase, setSeedPhrase] = useState<string[]>([]);
  const [verificationIndices, setVerificationIndices] = useState<number[]>([]);
  const [userInputs, setUserInputs] = useState<string[]>(['', '', '']);
  const [isVerifying, setIsVerifying] = useState(false);
  const [hasError, setHasError] = useState(false);

  useEffect(() => {
    loadSeedPhraseAndGenerateIndices();
  }, []);

  const loadSeedPhraseAndGenerateIndices = async () => {
    try {
      const storedSeed = await AsyncStorage.getItem(SEED_PHRASE_KEY);
      if (storedSeed) {
        const phrase = JSON.parse(storedSeed);
        setSeedPhrase(phrase);
        
        // Generate 3 random indices (0-11)
        const indices: number[] = [];
        while (indices.length < 3) {
          const randomIndex = Math.floor(Math.random() * 12);
          if (!indices.includes(randomIndex)) {
            indices.push(randomIndex);
          }
        }
        // Sort indices to present them in order
        indices.sort((a, b) => a - b);
        setVerificationIndices(indices);
      }
    } catch (error) {
      console.error('Error loading seed phrase:', error);
      Alert.alert('Error', 'Could not load seed phrase. Please go back and try again.');
    }
  };

  const handleInputChange = (index: number, text: string) => {
    const newInputs = [...userInputs];
    newInputs[index] = text.toLowerCase().trim();
    setUserInputs(newInputs);
    setHasError(false); // Clear error when user types
  };

  const handleVerify = () => {
    setIsVerifying(true);
    
    // Check if all inputs are filled
    if (userInputs.some(input => input === '')) {
      Alert.alert('Missing Words', 'Please enter all requested words from your seed phrase.');
      setIsVerifying(false);
      return;
    }

    // Verify each word matches
    let allCorrect = true;
    for (let i = 0; i < 3; i++) {
      const expectedWord = seedPhrase[verificationIndices[i]];
      if (userInputs[i] !== expectedWord.toLowerCase()) {
        allCorrect = false;
        break;
      }
    }

    setTimeout(() => {
      setIsVerifying(false);
      if (allCorrect) {
        // Success - navigate to next screen
        if (onVerified) {
          onVerified();
        }
      } else {
        // Error - show message
        setHasError(true);
        Alert.alert(
          'Incorrect Words',
          'The words you entered do not match your seed phrase. Please check your written backup and try again.',
          [{ text: 'OK', style: 'default' }]
        );
      }
    }, 500);
  };

  const isButtonDisabled = userInputs.some(input => input === '') || isVerifying;

  return (
    <KeyboardAwareScrollView 
      style={{ flex: 1 }}
      contentContainerStyle={{ 
        paddingTop: topPadding || (insets.top + Spacing.lg),
        paddingBottom: insets.bottom + Spacing.lg 
      }}
    >
      <View style={styles.container}>
        <View style={styles.iconContainer}>
          <View style={[styles.iconCircle, { backgroundColor: '#4F92FD' }]}>
            <Feather name="check-circle" size={32} color="#FFFFFF" />
          </View>
        </View>

        <ThemedText style={styles.title}>Verify Your Seed Phrase</ThemedText>
        
        <ThemedText style={[styles.description, { color: theme.textSecondary }]}>
          Please enter the following words from your seed phrase to confirm you have saved it correctly
        </ThemedText>

        <View style={styles.inputsContainer}>
          {verificationIndices.map((wordIndex, i) => (
            <View key={i} style={styles.inputRow}>
              <View style={[styles.labelContainer, { backgroundColor: theme.surface }]}>
                <ThemedText style={styles.labelText}>
                  Word #{wordIndex + 1}
                </ThemedText>
              </View>
              <TextInput
                style={[
                  styles.input,
                  { 
                    backgroundColor: theme.surface,
                    color: theme.text,
                    borderColor: hasError ? '#EF4444' : theme.border
                  }
                ]}
                value={userInputs[i]}
                onChangeText={(text) => handleInputChange(i, text)}
                placeholder="Enter word"
                placeholderTextColor={theme.textSecondary}
                autoCapitalize="none"
                autoCorrect={false}
                autoComplete="off"
              />
            </View>
          ))}
        </View>

        {hasError && (
          <View style={[styles.errorBox, { backgroundColor: '#FEE2E2', borderColor: '#EF4444' }]}>
            <Feather name="alert-circle" size={16} color="#EF4444" />
            <ThemedText style={[styles.errorText, { color: '#991B1B' }]}>
              Incorrect words. Please check your seed phrase and try again.
            </ThemedText>
          </View>
        )}

        <View style={styles.buttonContainer}>
          <Pressable
            onPress={handleVerify}
            disabled={isButtonDisabled}
            style={({ pressed }) => [
              styles.verifyButton,
              { 
                backgroundColor: '#4F92FD',
                opacity: isButtonDisabled ? 0.5 : (pressed ? 0.8 : 1)
              }
            ]}
          >
            {isVerifying ? (
              <>
                <Feather name="loader" size={20} color="#FFFFFF" />
                <ThemedText style={styles.verifyText}>Verifying...</ThemedText>
              </>
            ) : (
              <ThemedText style={styles.verifyText}>Verify Seed Phrase</ThemedText>
            )}
          </Pressable>
        </View>

        <View style={[styles.tipBox, { backgroundColor: theme.surface }]}>
          <Feather name="info" size={16} color={theme.textSecondary} />
          <ThemedText style={[styles.tipText, { color: theme.textSecondary }]}>
            Your seed phrase is the only way to recover your wallet. Make sure you have it written down and stored securely.
          </ThemedText>
        </View>

        {footerProps && (
          <View style={[styles.footer, { paddingBottom: footerProps.bottomPadding }]}>
            {footerProps.renderProgressDots()}
            {footerProps.renderNextButton && footerProps.renderNextButton()}
          </View>
        )}
      </View>
    </KeyboardAwareScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: Spacing.xl,
    alignItems: 'center',
  },
  footer: {
    alignItems: 'center',
    marginTop: Spacing.xl,
  },
  iconContainer: {
    marginBottom: Spacing.xl,
  },
  iconCircle: {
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
    marginBottom: Spacing.md,
  },
  description: {
    fontSize: 16,
    textAlign: 'center',
    marginBottom: Spacing['2xl'],
    lineHeight: 24,
  },
  inputsContainer: {
    width: '100%',
    marginBottom: Spacing.xl,
  },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: Spacing.md,
    gap: Spacing.md,
  },
  labelContainer: {
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    borderRadius: BorderRadius.sm,
    minWidth: 90,
    alignItems: 'center',
  },
  labelText: {
    fontSize: 14,
    fontWeight: '600',
  },
  input: {
    flex: 1,
    height: 48,
    paddingHorizontal: Spacing.md,
    borderRadius: BorderRadius.sm,
    borderWidth: 2,
    fontSize: 16,
  },
  errorBox: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: Spacing.md,
    borderRadius: BorderRadius.sm,
    borderWidth: 1,
    marginBottom: Spacing.xl,
    width: '100%',
    gap: Spacing.sm,
  },
  errorText: {
    flex: 1,
    fontSize: 14,
    lineHeight: 20,
  },
  buttonContainer: {
    width: '100%',
    alignItems: 'center',
    marginBottom: Spacing.xl,
  },
  verifyButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: Spacing['3xl'],
    paddingVertical: Spacing.md,
    borderRadius: BorderRadius.full,
    gap: Spacing.sm,
  },
  verifyText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
  tipBox: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    padding: Spacing.md,
    borderRadius: BorderRadius.sm,
    width: '100%',
    gap: Spacing.sm,
  },
  tipText: {
    flex: 1,
    fontSize: 14,
    lineHeight: 20,
  },
});