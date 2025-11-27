import React, { useState, useEffect } from 'react';
import { View, StyleSheet, Pressable, Dimensions } from 'react-native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Feather } from '@expo/vector-icons';
import { ScreenScrollView } from '@/components/ScreenScrollView';
import { ThemedText } from '@/components/ThemedText';
import { useTheme } from '@/hooks/useTheme';
import { Spacing, BorderRadius, Colors } from '@/constants/theme';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { SettingsStackParamList } from '@/navigation/SettingsStackNavigator';

const { width } = Dimensions.get('window');
const SEED_PHRASE_KEY = '@musd_wallet_seed_phrase';

type SeedPhraseBackupScreenProps = {
  navigation: NativeStackNavigationProp<SettingsStackParamList, 'SeedPhraseBackup'>;
};

export default function SeedPhraseBackupScreen({ navigation }: SeedPhraseBackupScreenProps) {
  const { theme, isDark } = useTheme();
  const colors = isDark ? Colors.dark : Colors.light;
  const [seedPhrase, setSeedPhrase] = useState<string[]>([]);
  const [isRevealed, setIsRevealed] = useState(false);
  const [hasConfirmed, setHasConfirmed] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadSeedPhrase();
  }, []);

  const loadSeedPhrase = async () => {
    try {
      const storedSeed = await AsyncStorage.getItem(SEED_PHRASE_KEY);
      if (storedSeed) {
        setSeedPhrase(JSON.parse(storedSeed));
      } else {
        setSeedPhrase([]);
      }
    } catch (error) {
      console.error('Error loading seed phrase:', error);
      setSeedPhrase([]);
    } finally {
      setIsLoading(false);
    }
  };

  const renderSeedWord = (word: string, index: number) => (
    <View 
      key={index} 
      style={[
        styles.seedWordContainer,
        { backgroundColor: theme.surface, borderColor: theme.border }
      ]}
    >
      <ThemedText style={[styles.seedWordNumber, { color: theme.textSecondary }]}>
        {index + 1}.
      </ThemedText>
      <ThemedText style={styles.seedWord}>
        {isRevealed ? word : '••••••'}
      </ThemedText>
    </View>
  );

  const handleContinue = () => {
    if (seedPhrase.length >= 12) {
      navigation.navigate('SeedPhraseVerifyBackup');
    }
  };

  if (isLoading) {
    return (
      <ScreenScrollView>
        <View style={styles.loadingContainer}>
          <ThemedText>Loading...</ThemedText>
        </View>
      </ScreenScrollView>
    );
  }

  if (seedPhrase.length < 12) {
    return (
      <ScreenScrollView>
        <View style={styles.container}>
          <View style={styles.iconContainer}>
            <View style={[styles.iconCircle, { backgroundColor: colors.error }]}>
              <Feather name="alert-circle" size={32} color="#FFFFFF" />
            </View>
          </View>
          <ThemedText style={styles.title}>No Seed Phrase Found</ThemedText>
          <ThemedText style={[styles.description, { color: theme.textSecondary }]}>
            Your wallet doesn't have a valid seed phrase yet. This may happen if you haven't completed the initial setup.
          </ThemedText>
          <Pressable
            onPress={() => navigation.goBack()}
            style={({ pressed }) => [
              styles.continueButton,
              { backgroundColor: colors.primary, opacity: pressed ? 0.8 : 1 }
            ]}
          >
            <ThemedText style={[styles.continueText, { color: colors.onPrimary }]}>
              Go Back
            </ThemedText>
          </Pressable>
        </View>
      </ScreenScrollView>
    );
  }

  return (
    <ScreenScrollView>
      <View style={styles.container}>
        <View style={styles.iconContainer}>
          <View style={[styles.iconCircle, { backgroundColor: colors.primary }]}>
            <Feather name="shield" size={32} color={colors.onPrimary} />
          </View>
        </View>

        <ThemedText style={styles.title}>Back Up Your Seed Phrase</ThemedText>
        
        <ThemedText style={[styles.description, { color: theme.textSecondary }]}>
          Your seed phrase is the master key to your wallet. Write it down and store it safely.
        </ThemedText>

        <View style={[styles.warningBox, { backgroundColor: colors.warningContainer, borderColor: colors.warning }]}>
          <Feather name="alert-triangle" size={20} color={colors.warning} />
          <ThemedText style={[styles.warningText, { color: isDark ? '#FFF3CD' : '#856404' }]}>
            Never share your seed phrase with anyone. Anyone with these words can access your funds.
          </ThemedText>
        </View>

        {!isRevealed ? (
          <Pressable
            onPress={() => setIsRevealed(true)}
            style={({ pressed }) => [
              styles.revealButton,
              { backgroundColor: colors.primaryContainer, opacity: pressed ? 0.8 : 1 }
            ]}
          >
            <View style={styles.revealContent}>
              <Feather name="eye" size={24} color={colors.primary} />
              <ThemedText style={[styles.revealText, { color: colors.primary }]}>
                Tap to Reveal Seed Phrase
              </ThemedText>
              <ThemedText style={[styles.revealSubtext, { color: theme.textSecondary }]}>
                Make sure no one is watching your screen
              </ThemedText>
            </View>
          </Pressable>
        ) : (
          <>
            <View style={[styles.warningBox, { backgroundColor: '#FEE2E2', borderColor: '#EF4444' }]}>
              <Feather name="camera-off" size={20} color="#991B1B" />
              <ThemedText style={[styles.warningText, { color: '#991B1B' }]}>
                Do not take a screenshot. Write these words down on paper.
              </ThemedText>
            </View>

            <View style={styles.seedPhraseGrid}>
              {seedPhrase.map((word, index) => renderSeedWord(word, index))}
            </View>

            <Pressable
              onPress={() => setIsRevealed(false)}
              style={styles.hideButton}
            >
              <Feather name="eye-off" size={16} color={colors.primary} />
              <ThemedText style={[styles.hideText, { color: colors.primary }]}>
                Hide seed phrase
              </ThemedText>
            </Pressable>

            <Pressable
              onPress={() => setHasConfirmed(!hasConfirmed)}
              style={styles.checkboxContainer}
            >
              <View 
                style={[
                  styles.checkbox,
                  { 
                    backgroundColor: hasConfirmed ? colors.primary : theme.surface,
                    borderColor: hasConfirmed ? colors.primary : theme.border
                  }
                ]}
              >
                {hasConfirmed ? (
                  <Feather name="check" size={16} color={colors.onPrimary} />
                ) : null}
              </View>
              <ThemedText style={styles.checkboxText}>
                I have written down my seed phrase
              </ThemedText>
            </Pressable>

            <Pressable
              onPress={handleContinue}
              disabled={!hasConfirmed}
              style={({ pressed }) => [
                styles.continueButton,
                { 
                  backgroundColor: colors.primary,
                  opacity: !hasConfirmed ? 0.5 : (pressed ? 0.8 : 1)
                }
              ]}
            >
              <ThemedText style={[styles.continueText, { color: colors.onPrimary }]}>
                Verify Backup
              </ThemedText>
              <Feather name="arrow-right" size={20} color={colors.onPrimary} />
            </Pressable>
          </>
        )}
      </View>
    </ScreenScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: Spacing.xl,
    alignItems: 'center',
  },
  loadingContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: Spacing.xl,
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
    marginBottom: Spacing.xl,
    lineHeight: 24,
  },
  warningBox: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    padding: Spacing.md,
    borderRadius: BorderRadius.sm,
    borderWidth: 1,
    marginBottom: Spacing.lg,
    width: '100%',
    gap: Spacing.sm,
  },
  warningText: {
    flex: 1,
    fontSize: 14,
    lineHeight: 20,
  },
  revealButton: {
    width: '100%',
    padding: Spacing.xl,
    borderRadius: BorderRadius.md,
    marginBottom: Spacing.lg,
  },
  revealContent: {
    alignItems: 'center',
    gap: Spacing.sm,
  },
  revealText: {
    fontSize: 18,
    fontWeight: '600',
  },
  revealSubtext: {
    fontSize: 14,
  },
  seedPhraseGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    width: '100%',
    marginBottom: Spacing.lg,
  },
  seedWordContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    width: (width - Spacing.xl * 2 - Spacing.sm * 2) / 3,
    padding: Spacing.sm,
    marginBottom: Spacing.sm,
    borderRadius: BorderRadius.sm,
    borderWidth: 1,
  },
  seedWordNumber: {
    fontSize: 12,
    fontWeight: '600',
    marginRight: 4,
  },
  seedWord: {
    fontSize: 14,
    fontWeight: '500',
  },
  hideButton: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: Spacing.sm,
    marginBottom: Spacing.xl,
    gap: Spacing.xs,
  },
  hideText: {
    fontSize: 14,
    fontWeight: '500',
  },
  checkboxContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: Spacing.xl,
    width: '100%',
  },
  checkbox: {
    width: 24,
    height: 24,
    borderRadius: BorderRadius.sm,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: Spacing.md,
  },
  checkboxText: {
    fontSize: 16,
    flex: 1,
  },
  continueButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: Spacing['2xl'],
    paddingVertical: Spacing.md,
    borderRadius: BorderRadius.full,
    gap: Spacing.sm,
    width: '100%',
  },
  continueText: {
    fontSize: 16,
    fontWeight: '600',
  },
});
