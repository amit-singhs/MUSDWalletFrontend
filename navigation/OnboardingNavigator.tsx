import React, { useRef, useState } from 'react';
import { View, StyleSheet, Dimensions, Pressable, ScrollView } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '@/hooks/useTheme';
import { ThemedText } from '@/components/ThemedText';
import { Spacing, BorderRadius } from '@/constants/theme';
import { setOnboardingComplete } from '@/utils/onboarding';

import WelcomeScreen from '@/screens/onboarding/WelcomeScreen';
import SeedPhraseScreen from '@/screens/onboarding/SeedPhraseScreen';
import SeedPhraseVerifyScreen from '@/screens/onboarding/SeedPhraseVerifyScreen';
import DigitalDollarsScreen from '@/screens/onboarding/DigitalDollarsScreen';
import NFTReceiptsScreen from '@/screens/onboarding/NFTReceiptsScreen';
import PreferenceScreen from '@/screens/onboarding/PreferenceScreen';
import GetStartedScreen from '@/screens/onboarding/GetStartedScreen';

const { width } = Dimensions.get('window');

interface OnboardingNavigatorProps {
  onComplete: () => void;
}

const TOTAL_SCREENS = 7;

export default function OnboardingNavigator({ onComplete }: OnboardingNavigatorProps) {
  const { theme } = useTheme();
  const insets = useSafeAreaInsets();
  const scrollRef = useRef<ScrollView>(null);
  const [currentPage, setCurrentPage] = useState(0);

  const handleNext = () => {
    if (currentPage < TOTAL_SCREENS - 1) {
      const nextPage = currentPage + 1;
      scrollRef.current?.scrollTo({ x: nextPage * width, animated: true });
      setCurrentPage(nextPage);
    }
  };

  const handleSeedPhraseContinue = () => {
    // Navigate from SeedPhraseScreen (index 1) to SeedPhraseVerifyScreen (index 2)
    if (currentPage === 1) {
      scrollRef.current?.scrollTo({ x: 2 * width, animated: true });
      setCurrentPage(2);
    }
  };

  const handleSeedPhraseVerified = () => {
    // Navigate from SeedPhraseVerifyScreen (index 2) to DigitalDollarsScreen (index 3)
    if (currentPage === 2) {
      scrollRef.current?.scrollTo({ x: 3 * width, animated: true });
      setCurrentPage(3);
    }
  };

  const handleSkip = () => {
    const lastPage = TOTAL_SCREENS - 1;
    scrollRef.current?.scrollTo({ x: lastPage * width, animated: true });
    setCurrentPage(lastPage);
  };

  const handleGetStarted = async () => {
    await setOnboardingComplete();
    onComplete();
  };

  const handleScroll = (event: any) => {
    const offsetX = event.nativeEvent.contentOffset.x;
    const page = Math.round(offsetX / width);
    if (page !== currentPage && page >= 0 && page < TOTAL_SCREENS) {
      setCurrentPage(page);
    }
  };

  const renderProgressDots = () => {
    return (
      <View style={styles.progressContainer}>
        {Array.from({ length: TOTAL_SCREENS }).map((_, index) => (
          <View
            key={index}
            style={[
              styles.progressDot,
              {
                backgroundColor: index === currentPage ? '#4F92FD' : theme.border,
                width: index === currentPage ? 24 : 8,
              },
            ]}
          />
        ))}
      </View>
    );
  };

  return (
    <View style={[styles.container, { backgroundColor: theme.background }]}>
      <View style={[styles.header, { paddingTop: insets.top + Spacing.lg }]}>
        {currentPage < TOTAL_SCREENS - 1 && (
          <Pressable
            onPress={handleSkip}
            style={({ pressed }) => [
              styles.skipButton,
              { opacity: pressed ? 0.6 : 1 },
            ]}
          >
            <ThemedText style={[styles.skipText, { color: theme.textSecondary }]}>
              Skip
            </ThemedText>
          </Pressable>
        )}
      </View>

      <ScrollView
        ref={scrollRef}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        onScroll={handleScroll}
        scrollEventThrottle={16}
        bounces={false}
        style={styles.scrollView}
      >
        <View style={[styles.page, { width }]}>
          <WelcomeScreen />
        </View>
        <View style={[styles.page, { width }]}>
          <SeedPhraseScreen onContinue={handleSeedPhraseContinue} />
        </View>
        <View style={[styles.page, { width }]}>
          <SeedPhraseVerifyScreen onVerified={handleSeedPhraseVerified} />
        </View>
        <View style={[styles.page, { width }]}>
          <DigitalDollarsScreen />
        </View>
        <View style={[styles.page, { width }]}>
          <NFTReceiptsScreen />
        </View>
        <View style={[styles.page, { width }]}>
          <PreferenceScreen />
        </View>
        <View style={[styles.page, { width }]}>
          <GetStartedScreen onGetStarted={handleGetStarted} />
        </View>
      </ScrollView>

      <View style={[styles.footer, { paddingBottom: insets.bottom + Spacing.xl }]}>
        {renderProgressDots()}
        {currentPage < TOTAL_SCREENS - 1 && (
          <Pressable
            onPress={handleNext}
            style={({ pressed }) => [
              styles.nextButton,
              { backgroundColor: '#4F92FD', opacity: pressed ? 0.8 : 1 },
            ]}
          >
            <ThemedText style={styles.nextText}>Next</ThemedText>
          </Pressable>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    position: 'absolute',
    top: 0,
    right: 0,
    left: 0,
    zIndex: 10,
    paddingHorizontal: Spacing.xl,
    flexDirection: 'row',
    justifyContent: 'flex-end',
  },
  skipButton: {
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.sm,
  },
  skipText: {
    fontSize: 16,
    fontWeight: '500',
  },
  scrollView: {
    flex: 1,
  },
  page: {
    flex: 1,
  },
  footer: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    alignItems: 'center',
  },
  progressContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.sm,
    marginBottom: Spacing.xl,
  },
  progressDot: {
    height: 8,
    borderRadius: BorderRadius.full,
  },
  nextButton: {
    paddingHorizontal: Spacing['3xl'],
    paddingVertical: Spacing.md,
    borderRadius: BorderRadius.full,
    marginBottom: Spacing.lg,
  },
  nextText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
});