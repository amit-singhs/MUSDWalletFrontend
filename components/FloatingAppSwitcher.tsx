import React from 'react';
import { View, StyleSheet, Pressable } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useApp } from '@/contexts/AppContext';
import { Spacing, BorderRadius } from '@/constants/theme';
import { ThemedText } from '@/components/ThemedText';
import { Feather } from '@expo/vector-icons';

interface FloatingAppSwitcherProps {
  currentApp: 'wallet' | 'pos';
}

export function FloatingAppSwitcher({ currentApp }: FloatingAppSwitcherProps) {
  const insets = useSafeAreaInsets();
  const { setAppMode } = useApp();

  const handleSwitchApp = () => {
    const targetMode = currentApp === 'wallet' ? 'pos' : 'wallet';
    console.log('[FloatingAppSwitcher] Switching directly to:', targetMode);
    setAppMode(targetMode);
  };

  const targetAppName = currentApp === 'wallet' ? 'POS' : 'Wallet';

  return (
    <View 
      style={[styles.container, { top: insets.top + Spacing.sm }]}
      pointerEvents="box-none"
    >
      <Pressable
        onPress={handleSwitchApp}
        style={({ pressed }) => [
          styles.button,
          { 
            opacity: pressed ? 0.9 : 1,
            transform: [{ scale: pressed ? 0.95 : 1 }],
          }
        ]}
      >
        <View style={styles.devBadge}>
          <ThemedText style={styles.devBadgeText}>DEV</ThemedText>
        </View>
        <Feather name="repeat" size={14} color="#FFFFFF" />
        <ThemedText style={styles.buttonText}>
          {targetAppName}
        </ThemedText>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    right: Spacing.md,
    zIndex: 9999,
    elevation: 9999,
  },
  button: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
    paddingLeft: Spacing.xs,
    paddingRight: Spacing.md,
    paddingVertical: Spacing.xs,
    borderRadius: BorderRadius.full,
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    borderWidth: 1,
    borderColor: 'rgba(255, 165, 0, 0.6)',
    borderStyle: 'dashed',
  },
  devBadge: {
    backgroundColor: '#FFA500',
    paddingHorizontal: Spacing.xs,
    paddingVertical: 2,
    borderRadius: BorderRadius.xs,
  },
  devBadgeText: {
    color: '#000000',
    fontSize: 8,
    fontWeight: '800',
    letterSpacing: 0.5,
  },
  buttonText: {
    color: '#FFFFFF',
    fontSize: 11,
    fontWeight: '600',
  },
});
