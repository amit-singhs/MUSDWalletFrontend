import React, { useState, useEffect } from 'react';
import { View, StyleSheet, Pressable, Alert, TextInput, Platform } from 'react-native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Feather } from '@expo/vector-icons';
import { ScreenKeyboardAwareScrollView } from '@/components/ScreenKeyboardAwareScrollView';
import { ThemedText } from '@/components/ThemedText';
import { useTheme } from '@/hooks/useTheme';
import { useApp } from '@/contexts/AppContext';
import { Spacing, BorderRadius, Colors } from '@/constants/theme';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { SettingsStackParamList } from '@/navigation/SettingsStackNavigator';

const SEED_PHRASE_KEY = '@musd_wallet_seed_phrase';

type SeedPhraseVerifyBackupScreenProps = {
  navigation: NativeStackNavigationProp<SettingsStackParamList, 'SeedPhraseVerifyBackup'>;
};

export default function SeedPhraseVerifyBackupScreen({ navigation }: SeedPhraseVerifyBackupScreenProps) {
  const { theme, isDark } = useTheme();
  const colors = isDark ? Colors.dark : Colors.light;
  const { setHasBackedUpSeedPhrase } = useApp();
  
  const [seedPhrase, setSeedPhrase] = useState<string[]>([]);
  const [verificationIndices, setVerificationIndices] = useState<number[]>([]);
  const [userInputs, setUserInputs] = useState<string[]>(['', '', '']);
  const [isVerifying, setIsVerifying] = useState(false);
  const [hasError, setHasError] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);

  useEffect(() => {
    loadSeedPhraseAndGenerateIndices();
  }, []);

  useEffect(() => {
    if (!isLoading && (loadError || seedPhrase.length < 12 || verificationIndices.length < 3)) {
      if (Platform.OS === 'web') {
        alert('Unable to Verify\n\nCould not load your seed phrase for verification. Please try again.');
      } else {
        Alert.alert(
          'Unable to Verify',
          'Could not load your seed phrase for verification. Please try again.',
          [{ text: 'OK', style: 'default' }]
        );
      }
      navigation.goBack();
    }
  }, [isLoading, loadError, seedPhrase.length, verificationIndices.length, navigation]);

  const loadSeedPhraseAndGenerateIndices = async () => {
    try {
      const storedSeed = await AsyncStorage.getItem(SEED_PHRASE_KEY);
      if (storedSeed) {
        const phrase = JSON.parse(storedSeed);
        if (Array.isArray(phrase) && phrase.length >= 12) {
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
        } else {
          setLoadError(true);
        }
      } else {
        setLoadError(true);
      }
    } catch (error) {
      console.error('Error loading seed phrase:', error);
      setLoadError(true);
    } finally {
      setIsLoading(false);
    }
  };

  const handleInputChange = (index: number, text: string) => {
    const newInputs = [...userInputs];
    newInputs[index] = text.toLowerCase().trim();
    setUserInputs(newInputs);
    setHasError(false);
  };

  const showAlert = (title: string, message: string) => {
    if (Platform.OS === 'web') {
      alert(`${title}\n\n${message}`);
    } else {
      Alert.alert(title, message, [{ text: 'OK', style: 'default' }]);
    }
  };

  const handleVerify = () => {
    if (seedPhrase.length < 12 || verificationIndices.length < 3) {
      showAlert('Error', 'Unable to verify. Seed phrase data is missing or invalid.');
      return;
    }
    
    setIsVerifying(true);
    
    if (userInputs.some(input => input === '')) {
      showAlert('Missing Words', 'Please enter all requested words from your seed phrase.');
      setIsVerifying(false);
      return;
    }

    let allCorrect = true;
    for (let i = 0; i < 3; i++) {
      const expectedWord = seedPhrase[verificationIndices[i]];
      if (!expectedWord || userInputs[i] !== expectedWord.toLowerCase()) {
        allCorrect = false;
        break;
      }
    }

    setTimeout(() => {
      setIsVerifying(false);
      if (allCorrect) {
        setHasBackedUpSeedPhrase(true);
        
        if (Platform.OS === 'web') {
          alert('Backup Complete!\n\nYour seed phrase has been verified and your backup is confirmed.');
          navigation.goBack();
          navigation.goBack();
        } else {
          Alert.alert(
            'Backup Complete!',
            'Your seed phrase has been verified and your backup is confirmed.',
            [{
              text: 'Done',
              onPress: () => {
                navigation.goBack();
                navigation.goBack();
              }
            }]
          );
        }
      } else {
        setHasError(true);
        showAlert(
          'Incorrect Words',
          'The words you entered do not match your seed phrase. Please check your written backup and try again.'
        );
      }
    }, 500);
  };

  const isButtonDisabled = userInputs.some(input => input === '') || isVerifying || loadError || seedPhrase.length < 12 || verificationIndices.length < 3;

  if (isLoading) {
    return (
      <ScreenKeyboardAwareScrollView>
        <View style={styles.container}>
          <ThemedText>Loading...</ThemedText>
        </View>
      </ScreenKeyboardAwareScrollView>
    );
  }

  if (loadError || seedPhrase.length < 12 || verificationIndices.length < 3) {
    return (
      <ScreenKeyboardAwareScrollView>
        <View style={styles.container}>
          <ThemedText style={[styles.description, { color: theme.textSecondary }]}>
            Redirecting...
          </ThemedText>
        </View>
      </ScreenKeyboardAwareScrollView>
    );
  }

  return (
    <ScreenKeyboardAwareScrollView>
      <View style={styles.container}>
        <View style={styles.iconContainer}>
          <View style={[styles.iconCircle, { backgroundColor: colors.primary }]}>
            <Feather name="check-circle" size={32} color={colors.onPrimary} />
          </View>
        </View>

        <ThemedText style={styles.title}>Verify Your Backup</ThemedText>
        
        <ThemedText style={[styles.description, { color: theme.textSecondary }]}>
          Enter the following words from your seed phrase to confirm you saved it correctly
        </ThemedText>

        <View style={styles.inputsContainer}>
          {verificationIndices.map((wordIndex, i) => (
            <View key={i} style={styles.inputRow}>
              <View style={[styles.labelContainer, { backgroundColor: colors.primaryContainer }]}>
                <ThemedText style={[styles.labelText, { color: colors.primary }]}>
                  Word #{wordIndex + 1}
                </ThemedText>
              </View>
              <TextInput
                style={[
                  styles.input,
                  { 
                    backgroundColor: theme.surface,
                    color: theme.text,
                    borderColor: hasError ? colors.error : theme.border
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
          <View style={[styles.errorBox, { backgroundColor: '#FEE2E2', borderColor: colors.error }]}>
            <Feather name="alert-circle" size={16} color={colors.error} />
            <ThemedText style={[styles.errorText, { color: '#991B1B' }]}>
              Incorrect words. Please check your seed phrase and try again.
            </ThemedText>
          </View>
        )}

        <Pressable
          onPress={handleVerify}
          disabled={isButtonDisabled}
          style={({ pressed }) => [
            styles.verifyButton,
            { 
              backgroundColor: colors.primary,
              opacity: isButtonDisabled ? 0.5 : (pressed ? 0.8 : 1)
            }
          ]}
        >
          {isVerifying ? (
            <>
              <Feather name="loader" size={20} color={colors.onPrimary} />
              <ThemedText style={[styles.verifyText, { color: colors.onPrimary }]}>
                Verifying...
              </ThemedText>
            </>
          ) : (
            <ThemedText style={[styles.verifyText, { color: colors.onPrimary }]}>
              Verify and Complete Backup
            </ThemedText>
          )}
        </Pressable>

        <View style={[styles.tipBox, { backgroundColor: theme.surface }]}>
          <Feather name="info" size={16} color={theme.textSecondary} />
          <ThemedText style={[styles.tipText, { color: theme.textSecondary }]}>
            If you lose your seed phrase, you will not be able to recover your wallet. Store it in a safe place.
          </ThemedText>
        </View>
      </View>
    </ScreenKeyboardAwareScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: Spacing.xl,
    alignItems: 'center',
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
    fontSize: 24,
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
  verifyButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: Spacing['2xl'],
    paddingVertical: Spacing.md,
    borderRadius: BorderRadius.full,
    gap: Spacing.sm,
    width: '100%',
    marginBottom: Spacing.xl,
  },
  verifyText: {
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
