import React from "react";
import { View, StyleSheet, Pressable, Text } from "react-native";
import { Feather } from "@expo/vector-icons";
import { useTheme } from "@/hooks/useTheme";
import { Spacing, BorderRadius, Typography } from "@/constants/theme";

interface QuickActionsProps {
  onReceive: () => void;
  onSend: () => void;
  onScan: () => void;
}

export function QuickActions({ onReceive, onSend, onScan }: QuickActionsProps) {
  const { theme } = useTheme();

  const ActionButton = ({
    icon,
    label,
    onPress,
  }: {
    icon: string;
    label: string;
    onPress: () => void;
  }) => (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.actionButton,
        { backgroundColor: theme.surface },
        pressed && styles.pressed,
      ]}
    >
      <View
        style={[
          styles.iconContainer,
          { backgroundColor: theme.primary + "20" },
        ]}
      >
        <Feather name={icon as any} size={24} color={theme.primary} />
      </View>
      <Text style={[styles.label, { color: theme.text }]}>{label}</Text>
    </Pressable>
  );

  return (
    <View style={styles.container}>
      <ActionButton icon="arrow-down" label="Receive" onPress={onReceive} />
      <ActionButton icon="arrow-up" label="Send" onPress={onSend} />
      <ActionButton icon="camera" label="Scan" onPress={onScan} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    justifyContent: "space-between",
    gap: Spacing.md,
  },
  actionButton: {
    flex: 1,
    alignItems: "center",
    padding: Spacing.lg,
    borderRadius: BorderRadius.sm,
  },
  pressed: {
    opacity: 0.7,
  },
  iconContainer: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: Spacing.sm,
  },
  label: {
    fontSize: Typography.body.fontSize,
    fontWeight: "600",
  },
});
