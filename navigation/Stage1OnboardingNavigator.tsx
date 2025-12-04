import React, { useState, useCallback } from 'react';
import { View, StyleSheet, Dimensions, Platform } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Animated, { FadeIn, FadeOut, SlideInRight, SlideOutLeft } from 'react-native-reanimated';
import { useTheme } from '@/hooks/useTheme';
import { BlueprintColors, Spacing } from '@/constants/theme';
import { BlueprintBackground } from '@/components/BlueprintBackground';
import {
  LocalCurrency,
  DevaluationAwareness,
  PainPoint,
  DollarNeedFrequency,
  CurrentDollarSource,
  OnboardingStage1Data,
  saveOnboardingStage1Data,
  shouldShowCurrentMethodScreen,
  shouldShowPivotVersionA,
} from '@/utils/onboardingData';

import CurrencySelectionScreen from '@/screens/onboarding/stage1/CurrencySelectionScreen';
import DevaluationScreen from '@/screens/onboarding/stage1/DevaluationScreen';
import PainPointsScreen from '@/screens/onboarding/stage1/PainPointsScreen';
import DollarFrequencyScreen from '@/screens/onboarding/stage1/DollarFrequencyScreen';
import CurrentMethodScreen from '@/screens/onboarding/stage1/CurrentMethodScreen';
import PivotScreen from '@/screens/onboarding/stage1/PivotScreen';

const { width } = Dimensions.get('window');

type Stage1Screen = 
  | 'currency'
  | 'devaluation'
  | 'painPoints'
  | 'dollarFrequency'
  | 'currentMethod'
  | 'pivot';

interface Props {
  onComplete: () => void;
}

export default function Stage1OnboardingNavigator({ onComplete }: Props) {
  const { isDark } = useTheme();
  const insets = useSafeAreaInsets();
  
  const [currentScreen, setCurrentScreen] = useState<Stage1Screen>('currency');
  const [currency, setCurrency] = useState<LocalCurrency>('NGN');
  const [devaluationAwareness, setDevaluationAwareness] = useState<DevaluationAwareness>('unaware');
  const [painPoints, setPainPoints] = useState<PainPoint[]>([]);
  const [dollarFrequency, setDollarFrequency] = useState<DollarNeedFrequency>('occasional');
  const [currentSource, setCurrentSource] = useState<CurrentDollarSource | undefined>(undefined);

  const handleCurrencySelect = useCallback((selectedCurrency: LocalCurrency) => {
    setCurrency(selectedCurrency);
    setCurrentScreen('devaluation');
  }, []);

  const handleDevaluationSelect = useCallback((awareness: DevaluationAwareness) => {
    setDevaluationAwareness(awareness);
    setCurrentScreen('painPoints');
  }, []);

  const handlePainPointsContinue = useCallback((points: PainPoint[]) => {
    setPainPoints(points);
    setCurrentScreen('dollarFrequency');
  }, []);

  const handleDollarFrequencySelect = useCallback((frequency: DollarNeedFrequency) => {
    setDollarFrequency(frequency);
    
    const shouldShowCurrentMethod = shouldShowCurrentMethodScreen(painPoints, frequency);
    
    if (shouldShowCurrentMethod) {
      setCurrentScreen('currentMethod');
    } else {
      setCurrentScreen('pivot');
    }
  }, [painPoints]);

  const handleCurrentMethodSelect = useCallback((source: CurrentDollarSource) => {
    setCurrentSource(source);
    setCurrentScreen('pivot');
  }, []);

  const handlePivotContinue = useCallback(async () => {
    const data: OnboardingStage1Data = {
      local_currency: currency,
      devaluation_awareness: devaluationAwareness,
      pain_points: painPoints,
      dollar_need_frequency: dollarFrequency,
      current_dollar_source: currentSource,
      completed_at: new Date().toISOString(),
    };

    try {
      await saveOnboardingStage1Data(data);
      onComplete();
    } catch (error) {
      console.error('[Stage1Onboarding] Error saving data:', error);
      onComplete();
    }
  }, [currency, devaluationAwareness, painPoints, dollarFrequency, currentSource, onComplete]);

  const showPivotVersionA = shouldShowPivotVersionA(painPoints, dollarFrequency);

  const renderScreen = () => {
    switch (currentScreen) {
      case 'currency':
        return (
          <Animated.View 
            key="currency"
            entering={FadeIn.duration(300)}
            exiting={SlideOutLeft.duration(250)}
            style={styles.screenContainer}
          >
            <CurrencySelectionScreen onSelect={handleCurrencySelect} />
          </Animated.View>
        );
      case 'devaluation':
        return (
          <Animated.View 
            key="devaluation"
            entering={SlideInRight.duration(300)}
            exiting={SlideOutLeft.duration(250)}
            style={styles.screenContainer}
          >
            <DevaluationScreen currency={currency} onSelect={handleDevaluationSelect} />
          </Animated.View>
        );
      case 'painPoints':
        return (
          <Animated.View 
            key="painPoints"
            entering={SlideInRight.duration(300)}
            exiting={SlideOutLeft.duration(250)}
            style={styles.screenContainer}
          >
            <PainPointsScreen onContinue={handlePainPointsContinue} />
          </Animated.View>
        );
      case 'dollarFrequency':
        return (
          <Animated.View 
            key="dollarFrequency"
            entering={SlideInRight.duration(300)}
            exiting={SlideOutLeft.duration(250)}
            style={styles.screenContainer}
          >
            <DollarFrequencyScreen onSelect={handleDollarFrequencySelect} />
          </Animated.View>
        );
      case 'currentMethod':
        return (
          <Animated.View 
            key="currentMethod"
            entering={SlideInRight.duration(300)}
            exiting={SlideOutLeft.duration(250)}
            style={styles.screenContainer}
          >
            <CurrentMethodScreen onSelect={handleCurrentMethodSelect} />
          </Animated.View>
        );
      case 'pivot':
        return (
          <Animated.View 
            key="pivot"
            entering={SlideInRight.duration(300)}
            style={styles.screenContainer}
          >
            <PivotScreen 
              currency={currency}
              showVersionA={showPivotVersionA}
              onContinue={handlePivotContinue}
            />
          </Animated.View>
        );
      default:
        return null;
    }
  };

  return (
    <View style={styles.container}>
      <BlueprintBackground>
        <View style={[
          styles.contentContainer,
          { paddingTop: insets.top, paddingBottom: insets.bottom }
        ]}>
          {renderScreen()}
        </View>
      </BlueprintBackground>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  contentContainer: {
    flex: 1,
  },
  screenContainer: {
    flex: 1,
  },
});
