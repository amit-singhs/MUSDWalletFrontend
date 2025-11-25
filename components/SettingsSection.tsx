import React from "react";
import { View, StyleSheet, Switch, Pressable } from "react-native";
import { Feather } from "@expo/vector-icons";
import { useTheme } from "@/hooks/useTheme";
import { Card } from "@/components/Card";
import { ThemedText } from "@/components/ThemedText";
import { Spacing, BorderRadius, Colors } from "@/constants/theme";

interface SettingItemProps {
  label: string;
  value?: string;
  icon?: string;
  type: "toggle" | "navigation" | "info";
  toggleValue?: boolean;
  onToggle?: (value: boolean) => void;
  onPress?: () => void;
  isLast?: boolean;
}

export function SettingItem({
  label,
  value,
  icon,
  type,
  toggleValue,
  onToggle,
  onPress,
  isLast = false,
}: SettingItemProps) {
  const { theme, isDark } = useTheme();
  const colors = isDark ? Colors.dark : Colors.light;

  const content = (
    <View style={styles.item}>
      <View style={styles.left}>
        {icon && (
          <View style={[styles.iconWrapper, { backgroundColor: colors.primary + '15' }]}>
            <Feather
              name={icon as any}
              size={20}
              color={colors.primary}
            />
          </View>
        )}
        <ThemedText style={styles.label}>{label}</ThemedText>
      </View>

      {type === "toggle" && onToggle && (
        <Switch
          value={toggleValue}
          onValueChange={onToggle}
          trackColor={{ false: theme.border, true: colors.primary }}
          thumbColor="#FFFFFF"
        />
      )}

      {type === "navigation" && (
        <Feather name="chevron-right" size={20} color={theme.textSecondary} />
      )}

      {type === "info" && value && (
        <ThemedText style={[styles.value, { color: theme.textSecondary }]}>
          {value}
        </ThemedText>
      )}
    </View>
  );

  if (type === "navigation" && onPress) {
    return (
      <>
        <Pressable
          onPress={onPress}
          style={({ pressed }) => [{ opacity: pressed ? 0.8 : 1 }]}
        >
          {content}
        </Pressable>
        {!isLast && <View style={[styles.divider, { backgroundColor: theme.border }]} />}
      </>
    );
  }

  return (
    <>
      {content}
      {!isLast && <View style={[styles.divider, { backgroundColor: theme.border }]} />}
    </>
  );
}

interface SettingsSectionProps {
  title: string;
  children: React.ReactNode;
}

export function SettingsSection({ title, children }: SettingsSectionProps) {
  const { theme } = useTheme();

  const childArray = React.Children.toArray(children);
  const childrenWithProps = childArray.map((child, index) => {
    if (React.isValidElement(child)) {
      return React.cloneElement(child as React.ReactElement<any>, {
        isLast: index === childArray.length - 1,
      });
    }
    return child;
  });

  return (
    <View style={styles.section}>
      <ThemedText style={[styles.sectionTitle, { color: theme.textSecondary }]}>
        {title}
      </ThemedText>
      <Card elevation="level1" style={styles.sectionCard}>
        {childrenWithProps}
      </Card>
    </View>
  );
}

const styles = StyleSheet.create({
  section: {
    marginBottom: Spacing.xl,
  },
  sectionTitle: {
    fontSize: 13,
    fontWeight: "600",
    textTransform: "uppercase",
    letterSpacing: 0.5,
    marginBottom: Spacing.sm,
  },
  sectionCard: {
    padding: 0,
    overflow: 'hidden',
  },
  item: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    padding: Spacing.lg,
  },
  left: {
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
    gap: Spacing.md,
  },
  iconWrapper: {
    width: 32,
    height: 32,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  label: {
    fontSize: 14,
    fontWeight: "500",
  },
  value: {
    fontSize: 14,
    fontWeight: "400",
  },
  divider: {
    height: 1,
    marginHorizontal: Spacing.lg,
  },
});
