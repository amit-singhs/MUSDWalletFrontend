import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, Pressable, Dimensions, ScrollView } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { useTheme } from '@/hooks/useTheme';
import { Spacing, BorderRadius, BlueprintColors } from '@/constants/theme';
import AsyncStorage from '@react-native-async-storage/async-storage';
import type { FooterProps } from '@/navigation/OnboardingNavigator';
import { useConfirmationDialog } from '@/components/ConfirmationDialog';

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
  const { isDark } = useTheme();
  const { DialogComponent, showInfo } = useConfirmationDialog();
  const [seedPhrase, setSeedPhrase] = useState<string[]>([]);
  const [hasConfirmed, setHasConfirmed] = useState(false);
  const [isReady, setIsReady] = useState(false);

  const primaryTextColor = isDark ? BlueprintColors.paper : BlueprintColors.ink;
  const secondaryTextColor = isDark ? BlueprintColors.frost : BlueprintColors.graphite;
  const cardBg = isDark ? 'rgba(26, 92, 149, 0.4)' : 'rgba(248, 251, 253, 0.85)';
  const cardBorder = isDark ? 'rgba(126, 200, 227, 0.25)' : 'rgba(74, 144, 217, 0.2)';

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
    showInfo('Seed Phrase', seedPhrase.join(' '));
  };

  const renderSeedWord = (word: string, index: number) => (
    <View 
      key={index} 
      style={[
        styles.seedWordContainer,
        { backgroundColor: cardBg, borderColor: cardBorder }
      ]}
    >
      <Text style={[styles.seedWordNumber, { color: secondaryTextColor }]}>{index + 1}.</Text>
      <Text style={[styles.seedWord, { color: primaryTextColor }]}>{word}</Text>
    </View>
  );

  if (!isReady) {
    return (
      <>
        <View style={styles.container}>
          <View style={{ height: topPadding }} />
          <View style={styles.content}>
            <Text style={[styles.title, { color: primaryTextColor }]}>Generating Seed Phrase...</Text>
          </View>
        </View>
        <DialogComponent />
      </>
    );
  }

  return (
    <ScrollView 
      style={styles.scrollContainer}
      contentContainerStyle={[styles.scrollContent, { paddingTop: topPadding }]}
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.iconContainer}>
        <View style={[styles.iconCircle, { backgroundColor: BlueprintColors.azure }]}>
          <Feather name="shield" size={32} color="#FFFFFF" />
        </View>
      </View>

      <Text style={[styles.title, { color: primaryTextColor }]}>Your Recovery Phrase</Text>
      
      <View style={[
        styles.warningBox, 
        { 
          backgroundColor: isDark ? 'rgba(212, 168, 83, 0.15)' : '#FFF3CD', 
          borderColor: isDark ? 'rgba(212, 168, 83, 0.4)' : '#FFC107' 
        }
      ]}>
        <Feather name="alert-triangle" size={20} color={isDark ? BlueprintColors.warning : '#856404'} />
        <Text style={[styles.warningText, { color: isDark ? BlueprintColors.warning : '#856404' }]}>
          Write down these 12 words in order. This is your wallet backup - keep it safe and never share it with anyone.
        </Text>
      </View>

      <View style={[
        styles.warningBox, 
        { 
          backgroundColor: isDark ? 'rgba(199, 91, 91, 0.15)' : '#FEE2E2', 
          borderColor: isDark ? 'rgba(199, 91, 91, 0.4)' : '#EF4444' 
        }
      ]}>
        <Feather name="camera-off" size={20} color={isDark ? '#E08080' : '#991B1B'} />
        <Text style={[styles.warningText, { color: isDark ? '#E08080' : '#991B1B' }]}>
          Do not take a screenshot of this screen. Write down your seed phrase on paper.
        </Text>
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
        <Feather name="copy" size={16} color={BlueprintColors.azure} />
        <Text style={[styles.copyText, { color: BlueprintColors.azure }]}>
          Tap to view full phrase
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
              backgroundColor: hasConfirmed ? BlueprintColors.azure : cardBg,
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
              backgroundColor: BlueprintColors.azure,
              opacity: !hasConfirmed ? 0.5 : (pressed ? 0.8 : 1)
            }
          ]}
        >
          <Text style={styles.continueText}>
            Continue
          </Text>
        </Pressable>
      </View>

      {footerProps && (
        <View style={[styles.footer, { paddingBottom: footerProps.bottomPadding }]}>
          {footerProps.renderProgressDots()}
          {footerProps.renderNextButton && footerProps.renderNextButton()}
        </View>
      )}
      <DialogComponent />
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
    fontWeight: '300',
    textAlign: 'center',
    marginBottom: Spacing.lg,
    lineHeight: 36,
    letterSpacing: 0, // Fixed: was negative, caused clipping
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
