import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, Pressable, TextInput, Dimensions } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { useTheme } from '@/hooks/useTheme';
import { Spacing, BorderRadius, Typography, BlueprintColors } from '@/constants/theme';
import { useConfirmationDialog } from '@/components/ConfirmationDialog';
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
  const { isDark } = useTheme();
  const insets = useSafeAreaInsets();
  const { DialogComponent, showSuccess, showError } = useConfirmationDialog();
  const [seedPhrase, setSeedPhrase] = useState<string[]>([]);
  const [verificationIndices, setVerificationIndices] = useState<number[]>([]);
  const [userInputs, setUserInputs] = useState<string[]>(['', '', '']);
  const [isVerifying, setIsVerifying] = useState(false);
  const [hasError, setHasError] = useState(false);

  const primaryTextColor = isDark ? BlueprintColors.paper : BlueprintColors.ink;
  const secondaryTextColor = isDark ? BlueprintColors.frost : BlueprintColors.graphite;
  const cardBg = isDark ? 'rgba(26, 92, 149, 0.4)' : 'rgba(248, 251, 253, 0.85)';
  const cardBorder = isDark ? 'rgba(126, 200, 227, 0.25)' : 'rgba(74, 144, 217, 0.2)';

  useEffect(() => {
    loadSeedPhraseAndGenerateIndices();
  }, []);

  const loadSeedPhraseAndGenerateIndices = async () => {
    try {
      const storedSeed = await AsyncStorage.getItem(SEED_PHRASE_KEY);
      if (storedSeed) {
        const phrase = JSON.parse(storedSeed);
        setSeedPhrase(phrase);
        
        const indices: number[] = [];
        while (indices.length < 3) {
          const randomIndex = Math.floor(Math.random() * 12);
          if (!indices.includes(randomIndex)) {
            indices.push(randomIndex);
          }
        }
        indices.sort((a, b) => a - b);
        setVerificationIndices(indices);
      }
    } catch (error) {
      console.error('Error loading seed phrase:', error);
      showError('Error', 'Could not load seed phrase. Please go back and try again.');
    }
  };

  const handleInputChange = (index: number, text: string) => {
    const newInputs = [...userInputs];
    newInputs[index] = text.toLowerCase().trim();
    setUserInputs(newInputs);
    setHasError(false);
  };

  const handleVerify = () => {
    setIsVerifying(true);
    
    if (userInputs.some(input => input === '')) {
      showError('Missing Words', 'Please enter all requested words from your seed phrase.');
      setIsVerifying(false);
      return;
    }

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
        if (onVerified) {
          onVerified();
        }
      } else {
        setHasError(true);
        showError(
          'Incorrect Words',
          'The words you entered do not match your seed phrase. Please check your written backup and try again.'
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
          <View style={[styles.iconCircle, { backgroundColor: BlueprintColors.azure }]}>
            <Feather name="check-circle" size={32} color="#FFFFFF" />
          </View>
        </View>

        <Text style={[styles.title, { color: primaryTextColor }]}>Verify Your Seed Phrase</Text>
        
        <Text style={[styles.description, { color: secondaryTextColor }]}>
          Please enter the following words from your seed phrase to confirm you have saved it correctly
        </Text>

        <View style={styles.inputsContainer}>
          {verificationIndices.map((wordIndex, i) => (
            <View key={i} style={styles.inputRow}>
              <View style={[styles.labelContainer, { backgroundColor: cardBg, borderColor: cardBorder, borderWidth: 1 }]}>
                <Text style={[styles.labelText, { color: primaryTextColor }]}>
                  Word #{wordIndex + 1}
                </Text>
              </View>
              <TextInput
                style={[
                  styles.input,
                  { 
                    backgroundColor: cardBg,
                    color: primaryTextColor,
                    borderColor: hasError ? '#EF4444' : cardBorder
                  }
                ]}
                value={userInputs[i]}
                onChangeText={(text) => handleInputChange(i, text)}
                placeholder="Enter word"
                placeholderTextColor={secondaryTextColor}
                autoCapitalize="none"
                autoCorrect={false}
                autoComplete="off"
              />
            </View>
          ))}
        </View>

        {hasError && (
          <View style={[
            styles.errorBox, 
            { 
              backgroundColor: isDark ? 'rgba(199, 91, 91, 0.15)' : '#FEE2E2', 
              borderColor: isDark ? 'rgba(199, 91, 91, 0.4)' : '#EF4444' 
            }
          ]}>
            <Feather name="alert-circle" size={16} color={isDark ? '#E08080' : '#EF4444'} />
            <Text style={[styles.errorText, { color: isDark ? '#E08080' : '#991B1B' }]}>
              Incorrect words. Please check your seed phrase and try again.
            </Text>
          </View>
        )}

        <View style={styles.buttonContainer}>
          <Pressable
            onPress={handleVerify}
            disabled={isButtonDisabled}
            style={({ pressed }) => [
              styles.verifyButton,
              { 
                backgroundColor: BlueprintColors.azure,
                opacity: isButtonDisabled ? 0.5 : (pressed ? 0.8 : 1)
              }
            ]}
          >
            {isVerifying ? (
              <>
                <Feather name="loader" size={20} color="#FFFFFF" />
                <Text style={styles.verifyText}>Verifying...</Text>
              </>
            ) : (
              <Text style={styles.verifyText}>Verify Seed Phrase</Text>
            )}
          </Pressable>
        </View>

        <View style={[styles.tipBox, { backgroundColor: cardBg, borderColor: cardBorder, borderWidth: 1 }]}>
          <Feather name="info" size={16} color={secondaryTextColor} />
          <Text style={[styles.tipText, { color: secondaryTextColor }]}>
            Your seed phrase is the only way to recover your wallet. Make sure you have it written down and stored securely.
          </Text>
        </View>

        {footerProps && (
          <View style={[styles.footer, { paddingBottom: footerProps.bottomPadding }]}>
            {footerProps.renderProgressDots()}
            {footerProps.renderNextButton && footerProps.renderNextButton()}
          </View>
        )}
      </View>
      <DialogComponent />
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
    fontWeight: '300',
    textAlign: 'center',
    marginBottom: Spacing.md,
    letterSpacing: 0, // Fixed: was negative, caused clipping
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
