import React, { useState, useEffect } from "react";
import { StyleSheet, View, ActivityIndicator } from "react-native";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { KeyboardProvider } from "react-native-keyboard-controller";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { StatusBar } from "expo-status-bar";
import { LinearGradient } from "expo-linear-gradient";

import RootNavigator from "@/navigation/RootNavigator";
import Stage1OnboardingNavigator from "@/navigation/Stage1OnboardingNavigator";
import { ErrorBoundary } from "@/components/ErrorBoundary";
import { BlueprintBackground } from "@/components/BlueprintBackground";
import { AppProvider } from "@/contexts/AppContext";
import { RefundProvider } from "@/contexts/RefundContext";
import { YieldProvider } from "@/contexts/YieldContext";
import { P2PMarketplaceProvider } from "@/contexts/P2PMarketplaceContext";
import { hasCompletedOnboarding } from "@/utils/onboarding";
import { isStage1Complete } from "@/utils/onboardingData";
import { BlueprintColors } from "@/constants/theme";

export default function App() {
  const [isLoading, setIsLoading] = useState(true);
  const [showStage1Onboarding, setShowStage1Onboarding] = useState(false);
  const [showOnboarding, setShowOnboarding] = useState(false);

  useEffect(() => {
    console.log('[App] === APP INITIALIZATION STARTED ===');
    checkOnboardingStatus();
  }, []);

  const checkOnboardingStatus = async () => {
    console.log('[App] Checking onboarding status...');
    try {
      const stage1Complete = await isStage1Complete();
      console.log('[App] Stage 1 onboarding completed?:', stage1Complete);
      
      if (!stage1Complete) {
        console.log('[App] Showing Stage 1 onboarding (conversational questions)');
        setShowStage1Onboarding(true);
        setShowOnboarding(false);
      } else {
        const walletOnboardingComplete = await hasCompletedOnboarding();
        console.log('[App] Wallet onboarding completed?:', walletOnboardingComplete);
        setShowStage1Onboarding(false);
        setShowOnboarding(!walletOnboardingComplete);
      }
    } catch (error) {
      console.error('[App] Error checking onboarding status:', error);
      setShowStage1Onboarding(false);
      setShowOnboarding(false);
    } finally {
      setIsLoading(false);
      console.log('[App] === APP INITIALIZATION COMPLETED ===');
    }
  };

  const handleStage1Complete = async () => {
    console.log('[App] === STAGE 1 ONBOARDING COMPLETED ===');
    setShowStage1Onboarding(false);
    
    const walletOnboardingComplete = await hasCompletedOnboarding();
    console.log('[App] Wallet onboarding completed?:', walletOnboardingComplete);
    setShowOnboarding(!walletOnboardingComplete);
  };

  const handleOnboardingComplete = () => {
    console.log('[App] === WALLET ONBOARDING COMPLETED ===');
    console.log('[App] Hiding onboarding and showing main app');
    setShowOnboarding(false);
  };

  if (isLoading) {
    return (
      <SafeAreaProvider>
        <GestureHandlerRootView style={styles.root}>
          <LinearGradient
            colors={[BlueprintColors.ink, BlueprintColors.navy, BlueprintColors.midnight]}
            style={StyleSheet.absoluteFill}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
          />
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color={BlueprintColors.azure} />
          </View>
        </GestureHandlerRootView>
      </SafeAreaProvider>
    );
  }

  if (showStage1Onboarding) {
    return (
      <SafeAreaProvider>
        <AppProvider>
          <ErrorBoundary>
            <GestureHandlerRootView style={styles.root}>
              <Stage1OnboardingNavigator onComplete={handleStage1Complete} />
              <StatusBar style="light" />
            </GestureHandlerRootView>
          </ErrorBoundary>
        </AppProvider>
      </SafeAreaProvider>
    );
  }

  return (
    <SafeAreaProvider>
      <AppProvider>
        <ErrorBoundary>
          <RefundProvider>
            <YieldProvider>
              <P2PMarketplaceProvider>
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
              </P2PMarketplaceProvider>
            </YieldProvider>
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
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
});