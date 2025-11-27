import React, { useState, useEffect } from 'react';
import { View, StyleSheet, Pressable, Alert, Dimensions, ScrollView } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { ThemedText } from '@/components/ThemedText';
import { useTheme } from '@/hooks/useTheme';
import { Spacing, BorderRadius } from '@/constants/theme';
import AsyncStorage from '@react-native-async-storage/async-storage';
import type { FooterProps } from '@/navigation/OnboardingNavigator';

const { width } = Dimensions.get('window');

const MOCK_WORD_LIST = [
  'abandon', 'ability', 'able', 'about', 'above', 'absent', 'absorb', 'abstract',
  'absurd', 'abuse', 'access', 'accident', 'account', 'accuse', 'achieve', 'acid',
  'acoustic', 'acquire', 'across', 'act', 'action', 'actor', 'actress', 'actual',
  'adapt', 'add', 'addict', 'address', 'adjust', 'admit', 'adult', 'advance',
  'advice', 'aerobic', 'affair', 'afford', 'afraid', 'again', 'age', 'agent',
  'agree', 'ahead', 'aim', 'air', 'airport', 'aisle', 'alarm', 'album',
  'alcohol', 'alert', 'alien', 'all', 'alley', 'allow', 'almost', 'alone',
  'alpha', 'already', 'also', 'alter', 'always', 'amateur', 'amazing', 'among',
  'amount', 'amused', 'analyst', 'anchor', 'ancient', 'anger', 'angle', 'angry',
  'animal', 'ankle', 'announce', 'annual', 'another', 'answer', 'antenna', 'antique',
  'anxiety', 'any', 'apart', 'apology', 'appear', 'apple', 'approve', 'april',
  'arch', 'arctic', 'area', 'arena', 'argue', 'arm', 'armed', 'armor',
  'army', 'around', 'arrange', 'arrest', 'arrive', 'arrow', 'art', 'artefact'
];

const SEED_PHRASE_KEY = '@musd_wallet_seed_phrase';

interface SeedPhraseScreenProps {
  onContinue?: () => void;
  topPadding?: number;
  footerProps?: FooterProps;
}

export default function SeedPhraseScreen({ onContinue, topPadding = 0, footerProps }: SeedPhraseScreenProps) {
  const { theme } = useTheme();
  const [seedPhrase, setSeedPhrase] = useState<string[]>([]);
  const [hasConfirmed, setHasConfirmed] = useState(false);
  const [isReady, setIsReady] = useState(false);

  useEffect(() => {
    generateSeedPhrase();
  }, []);

  const generateSeedPhrase = async () => {
    try {
      const existingSeed = await AsyncStorage.getItem(SEED_PHRASE_KEY);
      if (existingSeed) {
        setSeedPhrase(JSON.parse(existingSeed));
      } else {
        const newSeedPhrase: string[] = [];
        for (let i = 0; i < 12; i++) {
          const randomIndex = Math.floor(Math.random() * MOCK_WORD_LIST.length);
          newSeedPhrase.push(MOCK_WORD_LIST[randomIndex]);
        }
        setSeedPhrase(newSeedPhrase);
        await AsyncStorage.setItem(SEED_PHRASE_KEY, JSON.stringify(newSeedPhrase));
      }
      setIsReady(true);
    } catch (error) {
      console.error('Error generating seed phrase:', error);
      setIsReady(true);
    }
  };

  const handleCopyToClipboard = () => {
    Alert.alert(
      'Seed Phrase',
      seedPhrase.join(' '),
      [{ text: 'OK', style: 'default' }]
    );
  };

  const renderSeedWord = (word: string, index: number) => (
    <View 
      key={index} 
      style={[
        styles.seedWordContainer,
        { backgroundColor: theme.surface, borderColor: theme.border }
      ]}
    >
      <ThemedText style={styles.seedWordNumber}>{index + 1}.</ThemedText>
      <ThemedText style={styles.seedWord}>{word}</ThemedText>
    </View>
  );

  if (!isReady) {
    return (
      <View style={[styles.container, { backgroundColor: theme.background }]}>
        <View style={{ height: topPadding }} />
        <View style={styles.content}>
          <ThemedText style={styles.title}>Generating Seed Phrase...</ThemedText>
        </View>
      </View>
    );
  }

  return (
    <ScrollView 
      style={[styles.scrollContainer, { backgroundColor: theme.background }]}
      contentContainerStyle={[styles.scrollContent, { paddingTop: topPadding }]}
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.iconContainer}>
        <View style={[styles.iconCircle, { backgroundColor: '#4F92FD' }]}>
          <Feather name="shield" size={32} color="#FFFFFF" />
        </View>
      </View>

      <ThemedText style={styles.title}>Your Recovery Phrase</ThemedText>
      
      <View style={[styles.warningBox, { backgroundColor: '#FFF3CD', borderColor: '#FFC107' }]}>
        <Feather name="alert-triangle" size={20} color="#856404" />
        <ThemedText style={[styles.warningText, { color: '#856404' }]}>
          Write down these 12 words in order. This is your wallet backup - keep it safe and never share it with anyone.
        </ThemedText>
      </View>

      <View style={[styles.warningBox, { backgroundColor: '#FEE2E2', borderColor: '#EF4444' }]}>
        <Feather name="camera-off" size={20} color="#991B1B" />
        <ThemedText style={[styles.warningText, { color: '#991B1B' }]}>
          Do not take a screenshot of this screen. Write down your seed phrase on paper.
        </ThemedText>
      </View>

      <View style={styles.seedPhraseGrid}>
        {seedPhrase.map((word, index) => renderSeedWord(word, index))}
      </View>

      <Pressable
        onPress={handleCopyToClipboard}
        style={({ pressed }) => [
          styles.copyButton,
          { opacity: pressed ? 0.7 : 1 }
        ]}
      >
        <Feather name="copy" size={16} color="#4F92FD" />
        <ThemedText style={[styles.copyText, { color: '#4F92FD' }]}>
          Tap to view full phrase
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
              backgroundColor: hasConfirmed ? '#4F92FD' : theme.surface,
              borderColor: hasConfirmed ? '#4F92FD' : theme.border
            }
          ]}
        >
          {hasConfirmed ? (
            <Feather name="check" size={16} color="#FFFFFF" />
          ) : null}
        </View>
        <ThemedText style={[styles.checkboxText, { color: theme.text }]}>
          I have written down my seed phrase
        </ThemedText>
      </Pressable>

      <View style={styles.continueContainer}>
        <Pressable
          onPress={() => {
            if (hasConfirmed && onContinue) {
              onContinue();
            }
          }}
          disabled={!hasConfirmed}
          style={({ pressed }) => [
            styles.continueButton,
            { 
              backgroundColor: '#4F92FD',
              opacity: !hasConfirmed ? 0.5 : (pressed ? 0.8 : 1)
            }
          ]}
        >
          <ThemedText style={styles.continueText}>
            Continue
          </ThemedText>
        </Pressable>
      </View>

      {footerProps && (
        <View style={[styles.footer, { paddingBottom: footerProps.bottomPadding }]}>
          {footerProps.renderProgressDots()}
          {footerProps.renderNextButton && footerProps.renderNextButton()}
        </View>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    flex: 1,
    width: '100%',
    paddingHorizontal: Spacing.xl,
    alignItems: 'center',
  },
  scrollContainer: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: Spacing.xl,
    paddingBottom: 0,
    alignItems: 'center',
  },
  footer: {
    alignItems: 'center',
    paddingHorizontal: Spacing.xl,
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
    marginBottom: Spacing.lg,
    lineHeight: 36,
  },
  warningBox: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    padding: Spacing.md,
    borderRadius: BorderRadius.sm,
    borderWidth: 1,
    marginBottom: Spacing.md,
    width: '100%',
  },
  warningText: {
    flex: 1,
    marginLeft: Spacing.sm,
    fontSize: 14,
    lineHeight: 20,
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
    opacity: 0.6,
  },
  seedWord: {
    fontSize: 14,
    fontWeight: '500',
  },
  copyButton: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: Spacing.sm,
    marginBottom: Spacing.xl,
  },
  copyText: {
    fontSize: 14,
    fontWeight: '500',
    marginLeft: Spacing.xs,
  },
  checkboxContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: Spacing['2xl'],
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
  },
  continueContainer: {
    width: '100%',
    alignItems: 'center',
  },
  continueButton: {
    paddingHorizontal: Spacing['3xl'],
    paddingVertical: Spacing.md,
    borderRadius: BorderRadius.full,
  },
  continueText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
});
