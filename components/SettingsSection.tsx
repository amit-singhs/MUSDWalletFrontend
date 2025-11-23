import React from "react";
import { View, StyleSheet, Text, Switch, Pressable } from "react-native";
import { Feather } from "@expo/vector-icons";
import { useTheme } from "@/hooks/useTheme";
import { Spacing, BorderRadius, Typography } from "@/constants/theme";

interface SettingItemProps {
  label: string;
  value?: string;
  icon?: string;
  type: "toggle" | "navigation" | "info";
  toggleValue?: boolean;
  onToggle?: (value: boolean) => void;
  onPress?: () => void;
}

export function SettingItem({
  label,
  value,
  icon,
  type,
  toggleValue,
  onToggle,
  onPress,
}: SettingItemProps) {
  const { theme } = useTheme();

  const content = (
    <View
      style={[
        styles.item,
        { backgroundColor: theme.surface },
      ]}
    >
      <View style={styles.left}>
        {icon && (
          <Feather
            name={icon as any}
            size={20}
            color={theme.textSecondary}
            style={{ marginRight: Spacing.md }}
          />
        )}
        <Text style={[styles.label, { color: theme.text }]}>{label}</Text>
      </View>

      {type === "toggle" && onToggle && (
        <Switch
          value={toggleValue}
          onValueChange={onToggle}
          trackColor={{ false: theme.border, true: theme.primary }}
          thumbColor="#FFFFFF"
        />
      )}

      {type === "navigation" && (
        <Feather name="chevron-right" size={20} color={theme.textSecondary} />
      )}

      {type === "info" && value && (
        <Text style={[styles.value, { color: theme.textSecondary }]}>
          {value}
        </Text>
      )}
    </View>
  );

  if (type === "navigation" && onPress) {
    return (
      <Pressable
        onPress={onPress}
        style={({ pressed }) => [pressed && styles.pressed]}
      >
        {content}
      </Pressable>
    );
  }

  return content;
}

interface SettingsSectionProps {
  title: string;
  children: React.ReactNode;
}

export function SettingsSection({ title, children }: SettingsSectionProps) {
  const { theme } = useTheme();

  return (
    <View style={styles.section}>
      <Text style={[styles.sectionTitle, { color: theme.textSecondary }]}>
        {title}
      </Text>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  section: {
    marginBottom: Spacing.xl,
  },
  sectionTitle: {
    fontSize: Typography.caption.fontSize,
    fontWeight: "700",
    textTransform: "uppercase",
    marginBottom: Spacing.sm,
    paddingHorizontal: Spacing.lg,
  },
  item: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    padding: Spacing.lg,
    borderRadius: BorderRadius.sm,
    marginBottom: Spacing.xs,
  },
  left: {
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
  },
  label: {
    fontSize: Typography.bodyLarge.fontSize,
    fontWeight: "400",
  },
  value: {
    fontSize: Typography.body.fontSize,
    fontWeight: "400",
  },
  pressed: {
    opacity: 0.7,
  },
});
