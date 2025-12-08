import React, { useState, useEffect, useCallback } from "react";
import { StyleSheet, View, ActivityIndicator } from "react-native";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { KeyboardProvider } from "react-native-keyboard-controller";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { StatusBar } from "expo-status-bar";
import { LinearGradient } from "expo-linear-gradient";
import * as Font from "expo-font";
import * as SplashScreen from "expo-splash-screen";

import RootNavigator from "@/navigation/RootNavigator";
import { ErrorBoundary } from "@/components/ErrorBoundary";
import { BlueprintBackground } from "@/components/BlueprintBackground";
import { AppProvider } from "@/contexts/AppContext";
import { RefundProvider } from "@/contexts/RefundContext";
import { YieldProvider } from "@/contexts/YieldContext";
import { P2PMarketplaceProvider } from "@/contexts/P2PMarketplaceContext";
import { BlueprintColors } from "@/constants/theme";

SplashScreen.preventAutoHideAsync();

export default function App() {
  const [appIsReady, setAppIsReady] = useState(false);

  useEffect(() => {
    console.log('[App] === APP INITIALIZATION STARTED ===');
    initializeApp();
  }, []);

  const initializeApp = async () => {
    try {
      await Font.loadAsync({
        'Inter-Light': require('./assets/fonts/Inter-Light.ttf'),
        'Inter-Regular': require('./assets/fonts/Inter-Regular.ttf'),
      });
      console.log('[App] Fonts loaded successfully');
      setAppIsReady(true);
      console.log('[App] === APP INITIALIZATION COMPLETED ===');
    } catch (error) {
      console.error('[App] Error during initialization:', error);
      setAppIsReady(true);
    }
  };

  const onLayoutRootView = useCallback(async () => {
    if (appIsReady) {
      await SplashScreen.hideAsync();
    }
  }, [appIsReady]);

  if (!appIsReady) {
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

  return (
    <SafeAreaProvider>
      <AppProvider>
        <ErrorBoundary>
          <RefundProvider>
            <YieldProvider>
              <P2PMarketplaceProvider>
                <GestureHandlerRootView style={styles.root} onLayout={onLayoutRootView}>
                  <KeyboardProvider>
                    <BlueprintBackground intensity="subtle">
                      <RootNavigator />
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