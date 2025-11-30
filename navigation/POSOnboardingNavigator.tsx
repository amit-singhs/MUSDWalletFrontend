import React, { useRef, useState, useEffect } from 'react';
import { View, StyleSheet, Dimensions, Pressable, ScrollView, Text } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useTheme } from '@/hooks/useTheme';
import { Spacing, BorderRadius, BlueprintColors } from '@/constants/theme';
import { BlueprintBackground } from '@/components/BlueprintBackground';

import POSPreferenceScreen from '@/screens/pos/onboarding/POSPreferenceScreen';
import POSRoleScreen from '@/screens/pos/onboarding/POSRoleScreen';
import POSOwnerPaymentsScreen from '@/screens/pos/onboarding/POSOwnerPaymentsScreen';
import POSOwnerRecordsScreen from '@/screens/pos/onboarding/POSOwnerRecordsScreen';
import POSOwnerMarketingScreen from '@/screens/pos/onboarding/POSOwnerMarketingScreen';
import POSEmployeePaymentsScreen from '@/screens/pos/onboarding/POSEmployeePaymentsScreen';
import POSEmployeeRefundsScreen from '@/screens/pos/onboarding/POSEmployeeRefundsScreen';
import POSGetStartedScreen from '@/screens/pos/onboarding/POSGetStartedScreen';

const { width } = Dimensions.get('window');
const POS_ONBOARDING_MODE_KEY = '@musd_pos_onboarding_mode';
const POS_ONBOARDING_ROLE_KEY = '@musd_pos_onboarding_role';
const POS_ONBOARDING_COMPLETE_KEY = '@musd_pos_onboarding_complete';

interface POSOnboardingNavigatorProps {
  onComplete: () => void;
}

export default function POSOnboardingNavigator({ onComplete }: POSOnboardingNavigatorProps) {
  const { theme, isDark } = useTheme();
  const insets = useSafeAreaInsets();
  const scrollRef = useRef<ScrollView>(null);
  const [currentPage, setCurrentPage] = useState(0);
  const [mode, setMode] = useState<'stablecoin' | 'bch'>('stablecoin');
  const [role, setRole] = useState<'owner' | 'employee'>('owner');
  const [isLoading, setIsLoading] = useState(true);

  const slides = React.useMemo(() => {
    const baseSlides = ['preference', 'role'];
    
    if (role === 'owner') {
      return [...baseSlides, 'ownerPayments', 'ownerRecords', 'ownerMarketing', 'getStarted'];
    } else {
      return [...baseSlides, 'employeePayments', 'employeeRefunds', 'getStarted'];
    }
  }, [role]);

  const TOTAL_SCREENS = slides.length;
  const isLastScreen = currentPage === TOTAL_SCREENS - 1;

  useEffect(() => {
    const checkSettings = async () => {
      try {
        const savedMode = await AsyncStorage.getItem(POS_ONBOARDING_MODE_KEY);
        const savedRole = await AsyncStorage.getItem(POS_ONBOARDING_ROLE_KEY);
        
        if (savedMode === 'stablecoin' || savedMode === 'bch') {
          setMode(savedMode);
        }
        if (savedRole === 'owner' || savedRole === 'employee') {
          setRole(savedRole);
        }
      } catch (error) {
        console.error('Error loading POS onboarding settings:', error);
      }
      setIsLoading(false);
    };

    if (currentPage <= 1) {
      const interval = setInterval(checkSettings, 200);
      return () => clearInterval(interval);
    } else {
      checkSettings();
    }
  }, [currentPage]);

  const handleNext = () => {
    if (currentPage < TOTAL_SCREENS - 1) {
      const nextPage = currentPage + 1;
      scrollRef.current?.scrollTo({ x: nextPage * width, animated: true });
      setCurrentPage(nextPage);
    }
  };

  const handleSkip = async () => {
    await AsyncStorage.setItem(POS_ONBOARDING_COMPLETE_KEY, 'true');
    onComplete();
  };

  const handleGetStarted = async () => {
    await AsyncStorage.setItem(POS_ONBOARDING_COMPLETE_KEY, 'true');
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

  const renderScreen = (slideType: string, index: number) => {
    switch (slideType) {
      case 'preference':
        return <POSPreferenceScreen />;
      case 'role':
        return <POSRoleScreen />;
      case 'ownerPayments':
        return <POSOwnerPaymentsScreen mode={mode} />;
      case 'ownerRecords':
        return <POSOwnerRecordsScreen mode={mode} />;
      case 'ownerMarketing':
        return <POSOwnerMarketingScreen mode={mode} />;
      case 'employeePayments':
        return <POSEmployeePaymentsScreen mode={mode} />;
      case 'employeeRefunds':
        return <POSEmployeeRefundsScreen mode={mode} />;
      case 'getStarted':
        return <POSGetStartedScreen role={role} onGetStarted={handleGetStarted} />;
      default:
        return null;
    }
  };

  if (isLoading) {
    return <BlueprintBackground intensity="subtle" />;
  }

  return (
    <BlueprintBackground intensity="subtle">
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

      <ScrollView
        key={`${mode}-${role}`}
        ref={scrollRef}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        onScroll={handleScroll}
        scrollEventThrottle={16}
        bounces={false}
        style={styles.scrollView}
      >
        {slides.map((slideType, index) => (
          <View key={`${slideType}-${index}`} style={[styles.page, { width }]}>
            {renderScreen(slideType, index)}
          </View>
        ))}
      </ScrollView>

      {!isLastScreen ? (
        <View style={[styles.footer, { paddingBottom: insets.bottom + Spacing.xl }]}>
          {renderProgressDots()}
          <Pressable
            onPress={handleNext}
            style={({ pressed }) => [
              styles.nextButton,
              { backgroundColor: BlueprintColors.azure, opacity: pressed ? 0.8 : 1 },
            ]}
          >
            <Text style={styles.nextText}>Next</Text>
          </Pressable>
        </View>
      ) : (
        <View 
          style={[styles.footer, { paddingBottom: insets.bottom + Spacing.xl }]}
          pointerEvents="none"
        >
          {renderProgressDots()}
        </View>
      )}
    </BlueprintBackground>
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

export async function isPOSOnboardingComplete(): Promise<boolean> {
  try {
    const complete = await AsyncStorage.getItem(POS_ONBOARDING_COMPLETE_KEY);
    return complete === 'true';
  } catch {
    return false;
  }
}

export async function resetPOSOnboarding(): Promise<void> {
  try {
    await AsyncStorage.removeItem(POS_ONBOARDING_COMPLETE_KEY);
  } catch (error) {
    console.error('Error resetting POS onboarding:', error);
  }
}
