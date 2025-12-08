import React, { useState, useCallback } from 'react';
import { View, StyleSheet } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Animated, { FadeIn, SlideInRight, SlideOutLeft } from 'react-native-reanimated';
import { BlueprintBackground } from '@/components/BlueprintBackground';
import {
  RemittanceFrequency,
  ReceiveMethod,
  FeeAwareness,
  RemittanceOnboardingData,
  saveRemittanceOnboardingData,
  saveDollarName,
  ONBOARDING_STAGE1_COMPLETE_KEY,
} from '@/utils/onboardingData';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useApp } from '@/contexts/AppContext';

import ReceiveFrequencyScreen from '@/screens/onboarding/stage1/ReceiveFrequencyScreen';
import ReceiveMethodScreen from '@/screens/onboarding/stage1/ReceiveMethodScreen';
import FeeAwarenessScreen from '@/screens/onboarding/stage1/FeeAwarenessScreen';
import FeeLossScreen from '@/screens/onboarding/stage1/FeeLossScreen';
import TheCallScreen from '@/screens/onboarding/stage1/TheCallScreen';
import SolutionScreen from '@/screens/onboarding/stage1/SolutionScreen';
import FAQScreen from '@/screens/onboarding/stage1/FAQScreen';
import PhoneInputScreen from '@/screens/onboarding/stage1/PhoneInputScreen';
import DollarNameScreen from '@/screens/onboarding/stage1/DollarNameScreen';
import WelcomeScreen from '@/screens/onboarding/stage1/WelcomeScreen';

type Stage1Screen = 
  | 'receiveFrequency'
  | 'receiveMethod'
  | 'feeAwareness'
  | 'feeLoss'
  | 'theCall'
  | 'solution'
  | 'faq'
  | 'phoneInput'
  | 'dollarName'
  | 'welcome';

interface Props {
  onComplete: () => void;
}

export default function Stage1OnboardingNavigator({ onComplete }: Props) {
  const insets = useSafeAreaInsets();
  const { setDollarName, setRemittanceProfile } = useApp();
  
  const [currentScreen, setCurrentScreen] = useState<Stage1Screen>('receiveFrequency');
  const [remittanceFrequency, setRemittanceFrequency] = useState<RemittanceFrequency>('sometimes');
  const [receiveMethod, setReceiveMethod] = useState<ReceiveMethod | undefined>(undefined);
  const [feeAwareness, setFeeAwareness] = useState<FeeAwareness>('not_sure');
  const [phoneNumber, setPhoneNumber] = useState<string>('');
  const [chosenDollarName, setChosenDollarName] = useState<string>('');

  const handleReceiveFrequencySelect = useCallback((frequency: RemittanceFrequency) => {
    setRemittanceFrequency(frequency);
    
    if (frequency === 'not_yet') {
      setCurrentScreen('theCall');
    } else {
      setCurrentScreen('receiveMethod');
    }
  }, []);

  const handleReceiveMethodSelect = useCallback((method: ReceiveMethod) => {
    setReceiveMethod(method);
    setCurrentScreen('feeAwareness');
  }, []);

  const handleFeeAwarenessSelect = useCallback((awareness: FeeAwareness) => {
    setFeeAwareness(awareness);
    
    if (awareness === 'full_amount') {
      setCurrentScreen('theCall');
    } else {
      setCurrentScreen('feeLoss');
    }
  }, []);

  const handleFeeLossContinue = useCallback(() => {
    setCurrentScreen('theCall');
  }, []);

  const handleTheCallContinue = useCallback(() => {
    setCurrentScreen('solution');
  }, []);

  const handleWantThis = useCallback(() => {
    setCurrentScreen('phoneInput');
  }, []);

  const handleHaveQuestions = useCallback(() => {
    setCurrentScreen('faq');
  }, []);

  const handleFAQContinue = useCallback(() => {
    setCurrentScreen('phoneInput');
  }, []);

  const handlePhoneInputContinue = useCallback((phone: string) => {
    setPhoneNumber(phone);
    setCurrentScreen('dollarName');
  }, []);

  const handleDollarNameContinue = useCallback((name: string) => {
    setChosenDollarName(name);
    setCurrentScreen('welcome');
  }, []);

  const handleWelcomeContinue = useCallback(async () => {
    const data: RemittanceOnboardingData = {
      remittance_frequency: remittanceFrequency,
      receive_method: receiveMethod,
      fee_awareness: feeAwareness,
      phone_number: phoneNumber,
      dollar_name: chosenDollarName,
      completed_at: new Date().toISOString(),
    };

    try {
      await saveRemittanceOnboardingData(data);
      await saveDollarName(chosenDollarName);
      await AsyncStorage.setItem(ONBOARDING_STAGE1_COMPLETE_KEY, 'true');
      
      setDollarName(chosenDollarName);
      setRemittanceProfile(data);
      
      onComplete();
    } catch (error) {
      console.error('[Stage1Onboarding] Error saving data:', error);
      onComplete();
    }
  }, [
    remittanceFrequency, 
    receiveMethod, 
    feeAwareness, 
    phoneNumber, 
    chosenDollarName, 
    setDollarName,
    setRemittanceProfile,
    onComplete
  ]);

  const renderScreen = () => {
    switch (currentScreen) {
      case 'receiveFrequency':
        return (
          <Animated.View 
            key="receiveFrequency"
            entering={FadeIn.duration(300)}
            exiting={SlideOutLeft.duration(250)}
            style={styles.screenContainer}
          >
            <ReceiveFrequencyScreen onSelect={handleReceiveFrequencySelect} />
          </Animated.View>
        );
      case 'receiveMethod':
        return (
          <Animated.View 
            key="receiveMethod"
            entering={SlideInRight.duration(300)}
            exiting={SlideOutLeft.duration(250)}
            style={styles.screenContainer}
          >
            <ReceiveMethodScreen onSelect={handleReceiveMethodSelect} />
          </Animated.View>
        );
      case 'feeAwareness':
        return (
          <Animated.View 
            key="feeAwareness"
            entering={SlideInRight.duration(300)}
            exiting={SlideOutLeft.duration(250)}
            style={styles.screenContainer}
          >
            <FeeAwarenessScreen onSelect={handleFeeAwarenessSelect} />
          </Animated.View>
        );
      case 'feeLoss':
        return (
          <Animated.View 
            key="feeLoss"
            entering={SlideInRight.duration(300)}
            exiting={SlideOutLeft.duration(250)}
            style={styles.screenContainer}
          >
            <FeeLossScreen 
              feeAwareness={feeAwareness}
              onContinue={handleFeeLossContinue}
            />
          </Animated.View>
        );
      case 'theCall':
        return (
          <Animated.View 
            key="theCall"
            entering={SlideInRight.duration(300)}
            exiting={SlideOutLeft.duration(250)}
            style={styles.screenContainer}
          >
            <TheCallScreen onContinue={handleTheCallContinue} />
          </Animated.View>
        );
      case 'solution':
        return (
          <Animated.View 
            key="solution"
            entering={SlideInRight.duration(300)}
            exiting={SlideOutLeft.duration(250)}
            style={styles.screenContainer}
          >
            <SolutionScreen 
              onWantThis={handleWantThis}
              onHaveQuestions={handleHaveQuestions}
            />
          </Animated.View>
        );
      case 'faq':
        return (
          <Animated.View 
            key="faq"
            entering={SlideInRight.duration(300)}
            exiting={SlideOutLeft.duration(250)}
            style={styles.screenContainer}
          >
            <FAQScreen onContinue={handleFAQContinue} />
          </Animated.View>
        );
      case 'phoneInput':
        return (
          <Animated.View 
            key="phoneInput"
            entering={SlideInRight.duration(300)}
            exiting={SlideOutLeft.duration(250)}
            style={styles.screenContainer}
          >
            <PhoneInputScreen onContinue={handlePhoneInputContinue} />
          </Animated.View>
        );
      case 'dollarName':
        return (
          <Animated.View 
            key="dollarName"
            entering={SlideInRight.duration(300)}
            exiting={SlideOutLeft.duration(250)}
            style={styles.screenContainer}
          >
            <DollarNameScreen onContinue={handleDollarNameContinue} />
          </Animated.View>
        );
      case 'welcome':
        return (
          <Animated.View 
            key="welcome"
            entering={SlideInRight.duration(300)}
            style={styles.screenContainer}
          >
            <WelcomeScreen 
              dollarName={chosenDollarName}
              onContinue={handleWelcomeContinue}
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
