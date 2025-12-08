import React, { useState, useEffect } from 'react';
import { NavigationContainer, DefaultTheme } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { useApp } from '@/contexts/AppContext';
import MainTabNavigator from '@/navigation/MainTabNavigator';
import POSNavigator from '@/navigation/POSNavigator';
import AppModeSelector from '@/screens/AppModeSelector';
import Stage1OnboardingNavigator from '@/navigation/Stage1OnboardingNavigator';
import { isStage1Complete } from '@/utils/onboardingData';

const Stack = createNativeStackNavigator();

const TransparentTheme = {
  ...DefaultTheme,
  colors: {
    ...DefaultTheme.colors,
    background: 'transparent',
    card: 'transparent',
  },
};

export default function RootNavigator() {
  const { appMode } = useApp();
  const [showStage1Onboarding, setShowStage1Onboarding] = useState(false);
  const [isCheckingStage1, setIsCheckingStage1] = useState(false);
  const [hasCheckedStage1, setHasCheckedStage1] = useState(false);
  
  useEffect(() => {
    if (appMode === 'wallet' && !hasCheckedStage1 && !isCheckingStage1) {
      checkStage1Status();
      setHasCheckedStage1(true);
    }
  }, [appMode, hasCheckedStage1, isCheckingStage1]);

  const checkStage1Status = async () => {
    setIsCheckingStage1(true);
    try {
      const stage1Complete = await isStage1Complete();
      console.log('[RootNavigator] Stage 1 onboarding completed?:', stage1Complete);
      setShowStage1Onboarding(!stage1Complete);
    } catch (error) {
      console.error('[RootNavigator] Error checking Stage 1 status:', error);
      setShowStage1Onboarding(false);
    } finally {
      setIsCheckingStage1(false);
    }
  };

  const handleStage1Complete = () => {
    console.log('[RootNavigator] === STAGE 1 ONBOARDING COMPLETED ===');
    setShowStage1Onboarding(false);
  };
  
  console.log('[RootNavigator] === NAVIGATION DECISION ===');
  console.log('[RootNavigator] Current appMode:', appMode);
  console.log('[RootNavigator] Show Stage1Onboarding:', showStage1Onboarding);

  // Show app mode selector if no mode selected
  if (appMode === null) {
    console.log('[RootNavigator] No app mode selected - showing AppModeSelector');
    console.log('[RootNavigator] === RENDERING APP MODE SELECTOR ===');
    return (
      <NavigationContainer theme={TransparentTheme}>
        <Stack.Navigator 
          screenOptions={{ 
            headerShown: false,
            contentStyle: { backgroundColor: 'transparent' },
          }}
          initialRouteName="AppModeSelector"
        >
          <Stack.Screen name="AppModeSelector" component={AppModeSelector} />
        </Stack.Navigator>
      </NavigationContainer>
    );
  }

  // Show Stage 1 onboarding only for wallet mode if Stage 1 not complete
  if (showStage1Onboarding && appMode === 'wallet') {
    console.log('[RootNavigator] App mode selected but Stage 1 incomplete - showing Stage1 onboarding');
    console.log('[RootNavigator] === RENDERING STAGE 1 ONBOARDING ===');
    return <Stage1OnboardingNavigator onComplete={handleStage1Complete} />;
  }

  // Show main app if mode selected and Stage 1 complete
  console.log('[RootNavigator] App mode selected and Stage 1 complete - showing main app');
  console.log('[RootNavigator] === RENDERING MAIN APP ===');
  const initialRouteName = appMode === 'wallet' ? 'WalletApp' : 'POSApp';
  
  return (
    <NavigationContainer theme={TransparentTheme}>
      <Stack.Navigator 
        screenOptions={{ 
          headerShown: false,
          contentStyle: { backgroundColor: 'transparent' },
        }}
        initialRouteName={initialRouteName}
      >
        {appMode === 'wallet' ? (
          <Stack.Screen name="WalletApp" component={MainTabNavigator} />
        ) : (
          <Stack.Screen name="POSApp" component={POSNavigator} />
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
}