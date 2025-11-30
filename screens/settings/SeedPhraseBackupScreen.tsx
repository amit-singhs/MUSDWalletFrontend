import React, { useState, useEffect } from 'react';
import { View, StyleSheet, Pressable, Dimensions, Text } from 'react-native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Feather } from '@expo/vector-icons';
import { ScreenScrollView } from '@/components/ScreenScrollView';
import { useTheme } from '@/hooks/useTheme';
import { Spacing, BorderRadius, Colors, BlueprintColors } from '@/constants/theme';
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

  const primaryTextColor = isDark ? BlueprintColors.paper : BlueprintColors.ink;
  const secondaryTextColor = isDark ? BlueprintColors.frost : BlueprintColors.graphite;
  const cardBackground = isDark ? 'rgba(26, 92, 149, 0.4)' : 'rgba(248, 251, 253, 0.85)';
  const cardBorder = isDark ? 'rgba(126, 200, 227, 0.25)' : 'rgba(74, 144, 217, 0.2)';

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
        { backgroundColor: cardBackground, borderColor: cardBorder }
      ]}
    >
      <Text style={[styles.seedWordNumber, { color: secondaryTextColor }]}>
        {index + 1}.
      </Text>
      <Text style={[styles.seedWord, { color: primaryTextColor }]}>
        {isRevealed ? word : '••••••'}
      </Text>
    </View>
  );

  const handleContinue = () => {
    if (seedPhrase.length >= 12) {
      navigation.navigate('SeedPhraseVerifyBackup');
    }
  };

  if (isLoading) {
    return (
      <ScreenScrollView style={styles.screenContainer}>
        <View style={styles.loadingContainer}>
          <Text style={{ color: primaryTextColor }}>Loading...</Text>
        </View>
      </ScreenScrollView>
    );
  }

  if (seedPhrase.length < 12) {
    return (
      <ScreenScrollView style={styles.screenContainer}>
        <View style={styles.container}>
          <View style={styles.iconContainer}>
            <View style={[styles.iconCircle, { backgroundColor: colors.error }]}>
              <Feather name="alert-circle" size={32} color="#FFFFFF" />
            </View>
          </View>
          <Text style={[styles.title, { color: primaryTextColor }]}>No Seed Phrase Found</Text>
          <Text style={[styles.description, { color: secondaryTextColor }]}>
            Your wallet doesn't have a valid seed phrase yet. This may happen if you haven't completed the initial setup.
          </Text>
          <Pressable
            onPress={() => navigation.goBack()}
            style={({ pressed }) => [
              styles.continueButton,
              { backgroundColor: BlueprintColors.azure, opacity: pressed ? 0.8 : 1 }
            ]}
          >
            <Text style={[styles.continueText, { color: '#FFFFFF' }]}>
              Go Back
            </Text>
          </Pressable>
        </View>
      </ScreenScrollView>
    );
  }

  return (
    <ScreenScrollView style={styles.screenContainer}>
      <View style={styles.container}>
        <View style={styles.iconContainer}>
          <View style={[styles.iconCircle, { backgroundColor: BlueprintColors.azure }]}>
            <Feather name="shield" size={32} color="#FFFFFF" />
          </View>
        </View>

        <Text style={[styles.title, { color: primaryTextColor }]}>Back Up Your Seed Phrase</Text>
        
        <Text style={[styles.description, { color: secondaryTextColor }]}>
          Your seed phrase is the master key to your wallet. Write it down and store it safely.
        </Text>

        <View style={[styles.warningBox, { backgroundColor: isDark ? BlueprintColors.warningMuted : colors.warningContainer, borderColor: colors.warning }]}>
          <Feather name="alert-triangle" size={20} color={colors.warning} />
          <Text style={[styles.warningText, { color: isDark ? BlueprintColors.frost : BlueprintColors.ink }]}>
            Never share your seed phrase with anyone. Anyone with these words can access your funds.
          </Text>
        </View>

        {!isRevealed ? (
          <Pressable
            onPress={() => setIsRevealed(true)}
            style={({ pressed }) => [
              styles.revealButton,
              { backgroundColor: cardBackground, borderColor: cardBorder, opacity: pressed ? 0.8 : 1 }
            ]}
          >
            <View style={styles.revealContent}>
              <Feather name="eye" size={24} color={BlueprintColors.azure} />
              <Text style={[styles.revealText, { color: BlueprintColors.azure }]}>
                Tap to Reveal Seed Phrase
              </Text>
              <Text style={[styles.revealSubtext, { color: secondaryTextColor }]}>
                Make sure no one is watching your screen
              </Text>
            </View>
          </Pressable>
        ) : (
          <>
            <View style={[styles.warningBox, { backgroundColor: isDark ? BlueprintColors.errorMuted : colors.errorContainer, borderColor: colors.error }]}>
              <Feather name="camera-off" size={20} color={colors.error} />
              <Text style={[styles.warningText, { color: isDark ? BlueprintColors.frost : BlueprintColors.ink }]}>
                Do not take a screenshot. Write these words down on paper.
              </Text>
            </View>

            <View style={styles.seedPhraseGrid}>
              {seedPhrase.map((word, index) => renderSeedWord(word, index))}
            </View>

            <Pressable
              onPress={() => setIsRevealed(false)}
              style={styles.hideButton}
            >
              <Feather name="eye-off" size={16} color={BlueprintColors.azure} />
              <Text style={[styles.hideText, { color: BlueprintColors.azure }]}>
                Hide seed phrase
              </Text>
            </Pressable>

            <Pressable
              onPress={() => setHasConfirmed(!hasConfirmed)}
              style={styles.checkboxContainer}
            >
              <View 
                style={[
                  styles.checkbox,
                  { 
                    backgroundColor: hasConfirmed ? BlueprintColors.azure : cardBackground,
                    borderColor: hasConfirmed ? BlueprintColors.azure : cardBorder
                  }
                ]}
              >
                {hasConfirmed ? (
                  <Feather name="check" size={16} color="#FFFFFF" />
                ) : null}
              </View>
              <Text style={[styles.checkboxText, { color: primaryTextColor }]}>
                I have written down my seed phrase
              </Text>
            </Pressable>

            <Pressable
              onPress={handleContinue}
              disabled={!hasConfirmed}
              style={({ pressed }) => [
                styles.continueButton,
                { 
                  backgroundColor: BlueprintColors.azure,
                  opacity: !hasConfirmed ? 0.5 : (pressed ? 0.8 : 1)
                }
              ]}
            >
              <Text style={[styles.continueText, { color: '#FFFFFF' }]}>
                Verify Backup
              </Text>
              <Feather name="arrow-right" size={20} color="#FFFFFF" />
            </Pressable>
          </>
        )}
      </View>
    </ScreenScrollView>
  );
}

const styles = StyleSheet.create({
  screenContainer: {
    backgroundColor: 'transparent',
  },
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
    borderWidth: 1,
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
