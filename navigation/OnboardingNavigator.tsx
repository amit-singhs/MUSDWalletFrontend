import React, { useRef, useState, useEffect } from 'react';
import { View, StyleSheet, Dimensions, Pressable, ScrollView, Text } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

const DEBUG_LAYOUT = false; // Toggle this to show/hide debug overlays
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useTheme } from '@/hooks/useTheme';
import { ThemedText } from '@/components/ThemedText';
import { Spacing, BorderRadius, BlueprintColors } from '@/constants/theme';
import { BlueprintBackground } from '@/components/BlueprintBackground';
import { setOnboardingComplete } from '@/utils/onboarding';

import WelcomeScreen from '@/screens/onboarding/WelcomeScreen';
import SeedPhraseScreen from '@/screens/onboarding/SeedPhraseScreen';
import SeedPhraseVerifyScreen from '@/screens/onboarding/SeedPhraseVerifyScreen';
import DigitalDollarsScreen from '@/screens/onboarding/DigitalDollarsScreen';
import NFTReceiptsScreen from '@/screens/onboarding/NFTReceiptsScreen';
import PreferenceScreen from '@/screens/onboarding/PreferenceScreen';
import GetStartedScreen from '@/screens/onboarding/GetStartedScreen';
import StoryWhatIsDigitalDollar from '@/screens/onboarding/story/StoryWhatIsDigitalDollar';
import StoryWhereDoesItLive from '@/screens/onboarding/story/StoryWhereDoesItLive';
import StoryHowDoIGetSome from '@/screens/onboarding/story/StoryHowDoIGetSome';
import StoryHowDoISendIt from '@/screens/onboarding/story/StoryHowDoISendIt';
import StoryWhatIfILosePhone from '@/screens/onboarding/story/StoryWhatIfILosePhone';

const { width } = Dimensions.get('window');
const DISPLAY_MODE_KEY = 'display_mode';

interface OnboardingNavigatorProps {
  onComplete: () => void;
}

export interface FooterProps {
  renderProgressDots: () => React.ReactNode;
  renderNextButton?: () => React.ReactNode;
  isLastScreen: boolean;
  bottomPadding: number;
}

const HEADER_OVERLAY_HEIGHT = 60;

export default function OnboardingNavigator({ onComplete }: OnboardingNavigatorProps) {
  const { theme, isDark } = useTheme();
  const insets = useSafeAreaInsets();
  const scrollRef = useRef<ScrollView>(null);
  const [currentPage, setCurrentPage] = useState(0);
  const [displayMode, setDisplayMode] = useState<'simple' | 'advanced' | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  
  // Add Spacing.xl (24px) for breathing room between header and content
  const pageTopPadding = insets.top + HEADER_OVERLAY_HEIGHT + Spacing.xl;
  const footerBottomPadding = insets.bottom + Spacing.xl;
  
  // Calculate header dimensions for debug overlay
  const headerPaddingTop = insets.top + Spacing.lg;
  const skipButtonHeight = Spacing.sm * 2 + 16; // paddingVertical * 2 + fontSize
  const estimatedHeaderHeight = headerPaddingTop + skipButtonHeight;
  
  // Build the actual slides array based on display mode
  const slides = React.useMemo(() => {
    const baseSlides = ['preference', 'welcome'];
    
    if (displayMode === 'simple') {
      return [...baseSlides, 'storyDigitalDollar', 'storyWhereDoesItLive', 'storyHowDoIGetSome', 'storyHowDoISendIt', 'storyWhatIfILosePhone', 'getStarted'];
    } else if (displayMode === 'advanced') {
      return [...baseSlides, 'seedPhrase', 'seedVerify', 'digitalDollars', 'nftReceipts', 'getStarted'];
    }
    
    // Default to simple flow if display mode is not set
    return [...baseSlides, 'storyDigitalDollar', 'storyWhereDoesItLive', 'storyHowDoIGetSome', 'storyHowDoISendIt', 'storyWhatIfILosePhone', 'getStarted'];
  }, [displayMode]);
  
  // Derive total screens from actual slides
  const TOTAL_SCREENS = slides.length;
  
  // Check if we're on the GetStarted screen (last screen)
  const isLastScreen = currentPage === TOTAL_SCREENS - 1;
  
  // Debug logging
  console.log('OnboardingNavigator Debug:', {
    currentPage,
    displayMode,
    TOTAL_SCREENS,
    isLastScreen,
  });

  // Listen for display mode changes
  useEffect(() => {
    const checkDisplayMode = async () => {
      const mode = await AsyncStorage.getItem(DISPLAY_MODE_KEY);
      if (mode === 'simple' || mode === 'advanced') {
        setDisplayMode(mode);
      } else {
        // Default to simple if no mode is set
        setDisplayMode('simple');
      }
      setIsLoading(false);
    };
    
    // Check display mode periodically when on preference screen
    if (currentPage === 0) {
      const interval = setInterval(checkDisplayMode, 200);
      return () => clearInterval(interval);
    } else {
      checkDisplayMode();
    }
  }, [currentPage]);

  const handleNext = () => {
    if (currentPage < TOTAL_SCREENS - 1) {
      const nextPage = currentPage + 1;
      scrollRef.current?.scrollTo({ x: nextPage * width, animated: true });
      setCurrentPage(nextPage);
    }
  };

  const handleSeedPhraseContinue = () => {
    // Navigate from SeedPhraseScreen (index 2) to SeedPhraseVerifyScreen (index 3)
    if (currentPage === 2) {
      scrollRef.current?.scrollTo({ x: 3 * width, animated: true });
      setCurrentPage(3);
    }
  };

  const handleSeedPhraseVerified = () => {
    // Navigate from SeedPhraseVerifyScreen (index 3) to DigitalDollarsScreen (index 4)
    if (currentPage === 3) {
      scrollRef.current?.scrollTo({ x: 4 * width, animated: true });
      setCurrentPage(4);
    }
  };

  const handleSkip = async () => {
    // Skip directly to completing onboarding instead of navigating to last page
    await setOnboardingComplete();
    onComplete();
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
    const dotInactiveColor = isDark ? 'rgba(126, 200, 227, 0.25)' : 'rgba(74, 144, 217, 0.3)';
    return (
      <View style={styles.progressContainer} pointerEvents="none">
        {Array.from({ length: TOTAL_SCREENS }).map((_, index) => (
          <View
            key={index}
            style={[
              styles.progressDot,
              {
                backgroundColor: index === currentPage ? BlueprintColors.azure : dotInactiveColor,
                width: index === currentPage ? 24 : 8,
              },
            ]}
          />
        ))}
      </View>
    );
  };

  const renderNextButton = () => {
    return (
      <Pressable
        onPress={handleNext}
        style={({ pressed }) => [
          styles.nextButton,
          { backgroundColor: BlueprintColors.azure, opacity: pressed ? 0.8 : 1 },
        ]}
      >
        <Text style={styles.nextText}>Next</Text>
      </Pressable>
    );
  };

  const renderFooterContent = (): FooterProps => {
    return {
      renderProgressDots,
      renderNextButton: isLastScreen ? undefined : renderNextButton,
      isLastScreen,
      bottomPadding: footerBottomPadding,
    };
  };

  return (
    <BlueprintBackground intensity="subtle">
      {/* DEBUG OVERLAY - Shows layout values visually */}
      {DEBUG_LAYOUT ? (
        <View style={styles.debugOverlay}>
          {/* Safe area inset zone - YELLOW */}
          <View style={[styles.debugZone, { height: insets.top, backgroundColor: 'rgba(255,255,0,0.5)' }]}>
            <Text style={styles.debugText}>INSETS.TOP: {insets.top}px</Text>
          </View>
          
          {/* Header padding zone (Spacing.lg) - RED */}
          <View style={[styles.debugZone, { height: Spacing.lg, backgroundColor: 'rgba(255,0,0,0.4)' }]}>
            <Text style={styles.debugText}>+PADDING: {Spacing.lg}px</Text>
          </View>
          
          {/* Skip button zone - ORANGE */}
          <View style={[styles.debugZone, { height: skipButtonHeight, backgroundColor: 'rgba(255,165,0,0.4)' }]}>
            <Text style={styles.debugText}>SKIP BTN: {skipButtonHeight}px</Text>
          </View>
          
          {/* Gap/overlap indicator - GREEN if positive, RED if negative */}
          <View style={[styles.debugInfoBox, { backgroundColor: 'rgba(0,0,0,0.7)' }]}>
            <Text style={styles.debugInfoText}>
              Header Total: {estimatedHeaderHeight}px
            </Text>
            <Text style={styles.debugInfoText}>
              Content Offset: {pageTopPadding}px
            </Text>
            <Text style={[styles.debugInfoText, { color: pageTopPadding >= estimatedHeaderHeight ? '#00FF00' : '#FF0000' }]}>
              Gap: {pageTopPadding - estimatedHeaderHeight}px
            </Text>
          </View>
        </View>
      ) : null}
      
      <View style={[styles.header, { paddingTop: insets.top + Spacing.lg }]}>
        {currentPage < TOTAL_SCREENS - 1 ? (
          <Pressable
            onPress={handleSkip}
            style={({ pressed }) => [
              styles.skipButton,
              { opacity: pressed ? 0.6 : 1 },
            ]}
          >
            <Text style={[styles.skipText, { color: isDark ? BlueprintColors.frost : BlueprintColors.graphite }]}>
              Skip
            </Text>
          </Pressable>
        ) : null}
      </View>

      <View style={styles.contentWrapper}>
        <ScrollView
          key={displayMode || 'loading'} // Force re-render when display mode changes
          ref={scrollRef}
          horizontal
          pagingEnabled
          showsHorizontalScrollIndicator={false}
          onScroll={handleScroll}
          scrollEventThrottle={16}
          bounces={false}
          style={styles.scrollView}
        >
          {/* First screen is always PreferenceScreen */}
          <View style={[styles.page, { width }]}>
            <PreferenceScreen topPadding={pageTopPadding} footerProps={renderFooterContent()} />
          </View>
          
          {/* Second screen is always WelcomeScreen */}
          <View style={[styles.page, { width }]}>
            <WelcomeScreen topPadding={pageTopPadding} footerProps={renderFooterContent()} />
          </View>
          
          {/* Dynamic screens based on display mode */}
          {displayMode === 'simple' ? (
            <>
              {/* Story flow: What is a digital dollar? */}
              <View style={[styles.page, { width }]}>
                <StoryWhatIsDigitalDollar topPadding={pageTopPadding} footerProps={renderFooterContent()} />
              </View>
              
              {/* Story flow: Where does it live? */}
              <View style={[styles.page, { width }]}>
                <StoryWhereDoesItLive topPadding={pageTopPadding} footerProps={renderFooterContent()} />
              </View>
              
              {/* Story flow: How do I get some? */}
              <View style={[styles.page, { width }]}>
                <StoryHowDoIGetSome topPadding={pageTopPadding} footerProps={renderFooterContent()} />
              </View>
              
              {/* Story flow: How do I send it? */}
              <View style={[styles.page, { width }]}>
                <StoryHowDoISendIt topPadding={pageTopPadding} footerProps={renderFooterContent()} />
              </View>
              
              {/* Story flow: What if I lose my phone? */}
              <View style={[styles.page, { width }]}>
                <StoryWhatIfILosePhone topPadding={pageTopPadding} footerProps={renderFooterContent()} />
              </View>
            </>
          ) : (
            <>
              {/* Crypto flow: Seed Phrase */}
              <View style={[styles.page, { width }]}>
                <SeedPhraseScreen onContinue={handleSeedPhraseContinue} topPadding={pageTopPadding} footerProps={renderFooterContent()} />
              </View>
              
              {/* Crypto flow: Seed Phrase Verification */}
              <View style={[styles.page, { width }]}>
                <SeedPhraseVerifyScreen onVerified={handleSeedPhraseVerified} topPadding={pageTopPadding} footerProps={renderFooterContent()} />
              </View>
              
              {/* Crypto flow: Digital Dollars Education */}
              <View style={[styles.page, { width }]}>
                <DigitalDollarsScreen topPadding={pageTopPadding} footerProps={renderFooterContent()} />
              </View>
              
              {/* Crypto flow: NFT Receipts */}
              <View style={[styles.page, { width }]}>
                <NFTReceiptsScreen topPadding={pageTopPadding} footerProps={renderFooterContent()} />
              </View>
            </>
          )}
          
          {/* Last screen is always GetStartedScreen */}
          <View style={[styles.page, { width }]}>
            <GetStartedScreen onGetStarted={handleGetStarted} topPadding={pageTopPadding} footerProps={renderFooterContent()} />
          </View>
        </ScrollView>

      </View>
    </BlueprintBackground>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  debugOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    zIndex: 200,
  },
  debugZone: {
    justifyContent: 'center',
    alignItems: 'center',
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(0,0,0,0.3)',
  },
  debugText: {
    color: '#000',
    fontSize: 10,
    fontWeight: 'bold',
  },
  debugInfoBox: {
    padding: 8,
    marginHorizontal: 10,
    marginTop: 4,
    borderRadius: 4,
  },
  debugInfoText: {
    color: '#FFF',
    fontSize: 11,
    fontWeight: 'bold',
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
  contentWrapper: {
    flex: 1,
    flexDirection: 'column',
  },
  scrollView: {
    flex: 1,
  },
  page: {
    flex: 1,
  },
  footer: {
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