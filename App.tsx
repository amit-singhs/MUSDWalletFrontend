import React, { useState, useEffect } from "react";
import { StyleSheet, View, ActivityIndicator } from "react-native";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { KeyboardProvider } from "react-native-keyboard-controller";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { StatusBar } from "expo-status-bar";

import RootNavigator from "@/navigation/RootNavigator";
import { ErrorBoundary } from "@/components/ErrorBoundary";
import { BlueprintBackground } from "@/components/BlueprintBackground";
import { AppProvider } from "@/contexts/AppContext";
import { RefundProvider } from "@/contexts/RefundContext";
import { hasCompletedOnboarding } from "@/utils/onboarding";

export default function App() {
  const [isLoading, setIsLoading] = useState(true);
  const [showOnboarding, setShowOnboarding] = useState(false);

  useEffect(() => {
    console.log('[App] === APP INITIALIZATION STARTED ===');
    checkOnboardingStatus();
  }, []);

  const checkOnboardingStatus = async () => {
    console.log('[App] Checking onboarding status...');
    try {
      const completed = await hasCompletedOnboarding();
      console.log('[App] Onboarding completed?:', completed);
      setShowOnboarding(!completed);
      console.log('[App] Will show onboarding?:', !completed);
    } catch (error) {
      console.error('[App] Error checking onboarding status:', error);
      setShowOnboarding(false); // Default to main app if error
    } finally {
      setIsLoading(false);
      console.log('[App] === APP INITIALIZATION COMPLETED ===');
    }
  };

  const handleOnboardingComplete = () => {
    console.log('[App] === ONBOARDING COMPLETED ===');
    console.log('[App] Hiding onboarding and showing main app');
    setShowOnboarding(false);
  };

  if (isLoading) {
    return (
      <View style={[styles.root, styles.loadingContainer]}>
        <ActivityIndicator size="large" color="#4F92FD" />
      </View>
    );
  }

  return (
    <SafeAreaProvider>
      <AppProvider>
        <ErrorBoundary>
          <RefundProvider>
            <GestureHandlerRootView style={styles.root}>
              <KeyboardProvider>
                <BlueprintBackground intensity="subtle">
                  <RootNavigator 
                    showOnboarding={showOnboarding}
                    onOnboardingComplete={handleOnboardingComplete}
                  />
                  <StatusBar style="auto" />
                </BlueprintBackground>
              </KeyboardProvider>
            </GestureHandlerRootView>
          </RefundProvider>
        </ErrorBoundary>
      </AppProvider>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
  loadingContainer: {
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
  },
});