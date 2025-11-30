import React from 'react';
import { NavigationContainer, DefaultTheme } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { useApp } from '@/contexts/AppContext';
import MainTabNavigator from '@/navigation/MainTabNavigator';
import POSNavigator from '@/navigation/POSNavigator';
import AppModeSelector from '@/screens/AppModeSelector';
import OnboardingNavigator from '@/navigation/OnboardingNavigator';

const Stack = createNativeStackNavigator();

const TransparentTheme = {
  ...DefaultTheme,
  colors: {
    ...DefaultTheme.colors,
    background: 'transparent',
    card: 'transparent',
  },
};

interface RootNavigatorProps {
  showOnboarding: boolean;
  onOnboardingComplete: () => void;
}

export default function RootNavigator({ showOnboarding, onOnboardingComplete }: RootNavigatorProps) {
  const { appMode } = useApp();
  
  console.log('[RootNavigator] === NAVIGATION DECISION ===');
  console.log('[RootNavigator] Current appMode:', appMode);
  console.log('[RootNavigator] Show onboarding?:', showOnboarding);

  // Show onboarding if needed (after mode selection) - special case without NavigationContainer
  if (appMode !== null && showOnboarding) {
    console.log('[RootNavigator] App mode selected:', appMode, '- showing onboarding');
    console.log('[RootNavigator] === RENDERING ONBOARDING ===');
    return <OnboardingNavigator onComplete={onOnboardingComplete} />;
  }

  // Determine which screen to show
  let initialRouteName = 'AppModeSelector';
  if (appMode !== null) {
    console.log('[RootNavigator] App mode selected:', appMode, '- showing main app');
    console.log('[RootNavigator] === RENDERING MAIN APP ===');
    initialRouteName = appMode === 'wallet' ? 'WalletApp' : 'POSApp';
  } else {
    console.log('[RootNavigator] No app mode selected - showing AppModeSelector');
    console.log('[RootNavigator] === RENDERING APP MODE SELECTOR ===');
  }

  console.log('[RootNavigator] Initial route:', initialRouteName);
  
  // Single NavigationContainer with conditional routing
  return (
    <NavigationContainer theme={TransparentTheme}>
      <Stack.Navigator 
        screenOptions={{ 
          headerShown: false,
          contentStyle: { backgroundColor: 'transparent' },
        }}
        initialRouteName={initialRouteName}
      >
        {appMode === null ? (
          <Stack.Screen name="AppModeSelector" component={AppModeSelector} />
        ) : appMode === 'wallet' ? (
          <Stack.Screen name="WalletApp" component={MainTabNavigator} />
        ) : (
          <Stack.Screen name="POSApp" component={POSNavigator} />
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
}