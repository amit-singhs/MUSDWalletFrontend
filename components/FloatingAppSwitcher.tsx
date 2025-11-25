import React from 'react';
import { View, StyleSheet, Pressable, Alert } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useApp } from '@/contexts/AppContext';
import { Spacing, BorderRadius } from '@/constants/theme';
import { ThemedText } from '@/components/ThemedText';

interface FloatingAppSwitcherProps {
  currentApp: 'wallet' | 'pos';
}

export function FloatingAppSwitcher({ currentApp }: FloatingAppSwitcherProps) {
  const insets = useSafeAreaInsets();
  const { resetAppMode } = useApp();

  const handleSwitchApp = () => {
    console.log('[FloatingAppSwitcher] Button pressed! Current app:', currentApp);
    console.log('[FloatingAppSwitcher] Showing alert to switch apps');
    Alert.alert(
      'Switch App',
      `Switch to ${currentApp === 'wallet' ? 'Merchant POS' : 'Customer Wallet'}?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Switch',
          onPress: async () => {
            console.log('[FloatingAppSwitcher] User confirmed switch, calling resetAppMode');
            await resetAppMode();
            console.log('[FloatingAppSwitcher] resetAppMode completed');
          }
        }
      ]
    );
  };

  return (
    <View style={[styles.container, { top: insets.top + Spacing.md }]}>
      <Pressable
        style={({ pressed }) => [
          styles.button,
          { 
            opacity: pressed ? 0.8 : 1,
            transform: [{ scale: pressed ? 0.95 : 1 }],
            backgroundColor: currentApp === 'wallet' ? '#4F92FD' : '#0000EE',
          }
        ]}
        onPress={handleSwitchApp}
      >
        <Feather name="repeat" size={20} color="#FFFFFF" />
        <ThemedText style={styles.buttonText}>
          {currentApp === 'wallet' ? 'POS' : 'Wallet'}
        </ThemedText>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    right: Spacing.lg,
    zIndex: 1000,
  },
  button: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    borderRadius: BorderRadius.full,
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 4,
  },
  buttonText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '600',
  },
});