import React from "react";
import { View, StyleSheet, Pressable } from "react-native";
import { Feather } from "@expo/vector-icons";
import { useTheme } from "@/hooks/useTheme";
import { Card } from "@/components/Card";
import { ThemedText } from "@/components/ThemedText";
import { Spacing, BorderRadius, Colors } from "@/constants/theme";

interface QuickActionsProps {
  onReceive: () => void;
  onSend: () => void;
  onScan: () => void;
}

export function QuickActions({ onReceive, onSend, onScan }: QuickActionsProps) {
  const { theme, isDark } = useTheme();
  const colors = isDark ? Colors.dark : Colors.light;

  const actions = [
    { id: 'receive', icon: 'arrow-down-left', label: 'Receive', onPress: onReceive, color: colors.success },
    { id: 'send', icon: 'arrow-up-right', label: 'Send', onPress: onSend, color: colors.primary },
    { id: 'scan', icon: 'maximize', label: 'Scan', onPress: onScan, color: colors.warning },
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
          <Card elevation="level1" style={styles.actionCard}>
            <View style={styles.actionContent}>
              <View style={[styles.iconContainer, { backgroundColor: action.color + '15' }]}>
                <Feather name={action.icon as any} size={22} color={action.color} />
              </View>
              <ThemedText style={styles.label}>{action.label}</ThemedText>
            </View>
          </Card>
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
