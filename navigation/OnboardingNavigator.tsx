import React, { useRef, useState, useEffect } from 'react';
import { View, StyleSheet, Dimensions, Pressable, ScrollView } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import AsyncStorage from '@react-native-async-storage/async-storage';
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
import PurchaseFlowScreen from '@/screens/onboarding/PurchaseFlowScreen';
import CouponRewardsScreen from '@/screens/onboarding/CouponRewardsScreen';
import GetStartedScreen from '@/screens/onboarding/GetStartedScreen';

const { width } = Dimensions.get('window');
const DISPLAY_MODE_KEY = 'display_mode';

interface OnboardingNavigatorProps {
  onComplete: () => void;
}

const HEADER_OVERLAY_HEIGHT = 60;

export default function OnboardingNavigator({ onComplete }: OnboardingNavigatorProps) {
  const { theme } = useTheme();
  const insets = useSafeAreaInsets();
  const scrollRef = useRef<ScrollView>(null);
  const [currentPage, setCurrentPage] = useState(0);
  const [displayMode, setDisplayMode] = useState<'simple' | 'advanced' | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  
  const pageTopPadding = insets.top + HEADER_OVERLAY_HEIGHT;
  
  // Diagnostic logging for text clipping issue
  console.log('[Onboarding Layout] === LAYOUT VALUES ===');
  console.log('[Onboarding Layout] insets.top:', insets.top);
  console.log('[Onboarding Layout] insets.bottom:', insets.bottom);
  console.log('[Onboarding Layout] HEADER_OVERLAY_HEIGHT:', HEADER_OVERLAY_HEIGHT);
  console.log('[Onboarding Layout] Spacing.lg:', Spacing.lg);
  console.log('[Onboarding Layout] Spacing.sm:', Spacing.sm);
  console.log('[Onboarding Layout] pageTopPadding (content offset):', pageTopPadding);
  console.log('[Onboarding Layout] Header paddingTop (insets.top + Spacing.lg):', insets.top + Spacing.lg);
  console.log('[Onboarding Layout] Skip button approx height (paddingVertical * 2 + fontSize):', Spacing.sm * 2 + 16);
  console.log('[Onboarding Layout] Estimated actual header height:', insets.top + Spacing.lg + Spacing.sm * 2 + 16);
  console.log('[Onboarding Layout] Gap (header height - content offset):', (insets.top + Spacing.lg + Spacing.sm * 2 + 16) - pageTopPadding);
  
  // Build the actual slides array based on display mode
  const slides = React.useMemo(() => {
    const baseSlides = ['preference', 'welcome'];
    
    if (displayMode === 'simple') {
      return [...baseSlides, 'purchaseFlow', 'couponRewards', 'getStarted'];
    } else if (displayMode === 'advanced') {
      return [...baseSlides, 'seedPhrase', 'seedVerify', 'digitalDollars', 'nftReceipts', 'getStarted'];
    }
    
    // Default to simple flow if display mode is not set
    return [...baseSlides, 'purchaseFlow', 'couponRewards', 'getStarted'];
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
    return (
      <View style={styles.progressContainer} pointerEvents="none">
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
      <View style={[styles.header, { paddingTop: insets.top + Spacing.lg, backgroundColor: theme.background }]}>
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
          <PreferenceScreen topPadding={pageTopPadding} />
        </View>
        
        {/* Second screen is always WelcomeScreen */}
        <View style={[styles.page, { width }]}>
          <WelcomeScreen topPadding={pageTopPadding} />
        </View>
        
        {/* Dynamic screens based on display mode */}
        {displayMode === 'simple' ? (
          <>
            {/* Simplified flow: Purchase & Receipt Management */}
            <View style={[styles.page, { width }]}>
              <PurchaseFlowScreen topPadding={pageTopPadding} />
            </View>
            
            {/* Simplified flow: Coupons & Rewards */}
            <View style={[styles.page, { width }]}>
              <CouponRewardsScreen topPadding={pageTopPadding} />
            </View>
          </>
        ) : (
          <>
            {/* Crypto flow: Seed Phrase */}
            <View style={[styles.page, { width }]}>
              <SeedPhraseScreen onContinue={handleSeedPhraseContinue} topPadding={pageTopPadding} />
            </View>
            
            {/* Crypto flow: Seed Phrase Verification */}
            <View style={[styles.page, { width }]}>
              <SeedPhraseVerifyScreen onVerified={handleSeedPhraseVerified} topPadding={pageTopPadding} />
            </View>
            
            {/* Crypto flow: Digital Dollars Education */}
            <View style={[styles.page, { width }]}>
              <DigitalDollarsScreen topPadding={pageTopPadding} />
            </View>
            
            {/* Crypto flow: NFT Receipts */}
            <View style={[styles.page, { width }]}>
              <NFTReceiptsScreen topPadding={pageTopPadding} />
            </View>
          </>
        )}
        
        {/* Last screen is always GetStartedScreen */}
        <View style={[styles.page, { width }]}>
          <GetStartedScreen onGetStarted={handleGetStarted} topPadding={pageTopPadding} />
        </View>
      </ScrollView>

      {!isLastScreen && (
        <View style={[styles.footer, { paddingBottom: insets.bottom + Spacing.xl }]}>
          {renderProgressDots()}
          <Pressable
            onPress={handleNext}
            style={({ pressed }) => [
              styles.nextButton,
              { backgroundColor: '#4F92FD', opacity: pressed ? 0.8 : 1 },
            ]}
          >
            <ThemedText style={styles.nextText}>Next</ThemedText>
          </Pressable>
        </View>
      )}
      {isLastScreen && (
        <View 
          style={[styles.footer, { paddingBottom: insets.bottom + Spacing.xl }]}
          pointerEvents="none"
        >
          {renderProgressDots()}
        </View>
      )}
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