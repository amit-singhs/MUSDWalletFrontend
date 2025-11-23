import React from "react";
import { View, StyleSheet, Text, Pressable } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { useTheme } from "@/hooks/useTheme";
import { Spacing, BorderRadius, Typography } from "@/constants/theme";

interface ProfileHeaderProps {
  name: string;
  onPress?: () => void;
}

export function ProfileHeader({ name, onPress }: ProfileHeaderProps) {
  const { theme } = useTheme();

  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.container,
        { backgroundColor: theme.surface },
        pressed && styles.pressed,
      ]}
    >
      <LinearGradient
        colors={[theme.primary, theme.primaryHover]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.avatar}
      >
        <Text style={styles.avatarText}>{name.charAt(0).toUpperCase()}</Text>
      </LinearGradient>

      <View style={styles.info}>
        <Text style={[styles.name, { color: theme.text }]}>{name}</Text>
        <Text style={[styles.subtitle, { color: theme.textSecondary }]}>
          Tap to edit profile
        </Text>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    alignItems: "center",
    padding: Spacing.lg,
    borderRadius: BorderRadius.sm,
  },
  pressed: {
    opacity: 0.7,
  },
  avatar: {
    width: 56,
    height: 56,
    borderRadius: 28,
    alignItems: "center",
    justifyContent: "center",
    marginRight: Spacing.md,
  },
  avatarText: {
    fontSize: 24,
    fontWeight: "700",
    color: "#FFFFFF",
  },
  info: {
    flex: 1,
  },
  name: {
    fontSize: Typography.h2.fontSize,
    fontWeight: "600",
    marginBottom: 2,
  },
  subtitle: {
    fontSize: Typography.caption.fontSize,
    fontWeight: "400",
  },
});
