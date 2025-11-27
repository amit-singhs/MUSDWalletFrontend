import React, { useEffect } from "react";
import { View, StyleSheet, Pressable } from "react-native";
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withRepeat,
  withSequence,
  withTiming,
  Easing,
} from "react-native-reanimated";
import { Feather } from "@expo/vector-icons";
import { useTheme } from "@/hooks/useTheme";
import { Card } from "@/components/Card";
import { ThemedText } from "@/components/ThemedText";
import { Spacing, BorderRadius, Colors } from "@/constants/theme";

interface QuickActionsProps {
  onReceive: () => void;
  onSend: () => void;
  highlightReceive?: boolean;
}

export function QuickActions({ onReceive, onSend, highlightReceive = false }: QuickActionsProps) {
  const { theme, isDark } = useTheme();
  const colors = isDark ? Colors.dark : Colors.light;
  
  const glowScale = useSharedValue(1);
  const glowOpacity = useSharedValue(0);

  useEffect(() => {
    if (highlightReceive) {
      glowScale.value = withRepeat(
        withSequence(
          withTiming(1.15, { duration: 1000, easing: Easing.inOut(Easing.ease) }),
          withTiming(1, { duration: 1000, easing: Easing.inOut(Easing.ease) })
        ),
        -1,
        true
      );
      glowOpacity.value = withRepeat(
        withSequence(
          withTiming(0.6, { duration: 1000, easing: Easing.inOut(Easing.ease) }),
          withTiming(0.2, { duration: 1000, easing: Easing.inOut(Easing.ease) })
        ),
        -1,
        true
      );
    } else {
      glowScale.value = 1;
      glowOpacity.value = 0;
    }
  }, [highlightReceive]);

  const glowAnimatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: glowScale.value }],
    opacity: glowOpacity.value,
  }));

  const actions = [
    { id: 'receive', icon: 'arrow-down-left', label: 'Receive', onPress: onReceive, color: colors.success },
    { id: 'send', icon: 'arrow-up-right', label: 'Send', onPress: onSend, color: colors.primary },
  ];

  return (
    <View style={styles.container}>
      {actions.map((action) => (
        <Pressable
          key={action.id}
          onPress={action.onPress}
          style={({ pressed }) => [
            styles.actionWrapper,
            { opacity: pressed ? 0.85 : 1, transform: [{ scale: pressed ? 0.97 : 1 }] }
          ]}
        >
          <View style={styles.cardContainer}>
            {action.id === 'receive' && highlightReceive && (
              <Animated.View 
                style={[
                  styles.glowRing, 
                  { backgroundColor: colors.success },
                  glowAnimatedStyle
                ]} 
              />
            )}
            <Card elevation="level1" style={styles.actionCard}>
              <View style={styles.actionContent}>
                <View style={[styles.iconContainer, { backgroundColor: action.color + '15' }]}>
                  <Feather name={action.icon as any} size={22} color={action.color} />
                </View>
                <ThemedText style={styles.label}>{action.label}</ThemedText>
              </View>
            </Card>
          </View>
        </Pressable>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    justifyContent: "space-between",
    gap: Spacing.sm,
  },
  actionWrapper: {
    flex: 1,
  },
  cardContainer: {
    position: 'relative',
  },
  glowRing: {
    position: 'absolute',
    top: -4,
    left: -4,
    right: -4,
    bottom: -4,
    borderRadius: BorderRadius.md + 4,
  },
  actionCard: {
    padding: 0,
  },
  actionContent: {
    alignItems: "center",
    paddingVertical: Spacing.lg,
    paddingHorizontal: Spacing.sm,
    gap: Spacing.sm,
  },
  iconContainer: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: "center",
    justifyContent: "center",
  },
  label: {
    fontSize: 14,
    fontWeight: "500",
  },
});
