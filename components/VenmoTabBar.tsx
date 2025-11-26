import React, { useState } from "react";
import {
  View,
  Pressable,
  StyleSheet,
  Platform,
  Modal,
  Dimensions,
} from "react-native";
import { BlurView } from "expo-blur";
import { Feather } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withTiming,
  interpolate,
} from "react-native-reanimated";
import * as Haptics from "expo-haptics";
import { useTheme } from "@/hooks/useTheme";
import { ThemedText } from "@/components/ThemedText";
import { Spacing, BorderRadius } from "@/constants/theme";
import type { BottomTabBarProps } from "@react-navigation/bottom-tabs";

const { width: SCREEN_WIDTH } = Dimensions.get("window");
const FAB_SIZE = 60;

interface ActionItem {
  icon: keyof typeof Feather.glyphMap;
  label: string;
  onPress: () => void;
  color?: string;
}

export function VenmoTabBar({
  state,
  descriptors,
  navigation,
}: BottomTabBarProps) {
  const { theme, isDark, isBlueDolla } = useTheme();
  const insets = useSafeAreaInsets();
  const [showActions, setShowActions] = useState(false);
  const fabScale = useSharedValue(1);
  const modalProgress = useSharedValue(0);

  const handleFabPress = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    fabScale.value = withSpring(0.9, { damping: 15 }, () => {
      fabScale.value = withSpring(1);
    });
    setShowActions(true);
    modalProgress.value = withSpring(1, { damping: 20 });
  };

  const closeActions = () => {
    modalProgress.value = withTiming(0, { duration: 200 });
    setTimeout(() => setShowActions(false), 200);
  };

  const handleAction = (action: () => void) => {
    closeActions();
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setTimeout(action, 250);
  };

  const navigateToScreen = (screenName: string) => {
    navigation.navigate("HomeTab", {
      screen: screenName,
    });
  };

  const actionItems: ActionItem[] = [
    {
      icon: "send",
      label: "Pay",
      onPress: () => navigateToScreen("Send"),
      color: theme.primary,
    },
    {
      icon: "download",
      label: "Receive",
      onPress: () => navigateToScreen("Receive"),
      color: theme.success,
    },
    {
      icon: "camera",
      label: "Scan",
      onPress: () => navigateToScreen("Scan"),
      color: theme.accent,
    },
  ];

  const fabAnimatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: fabScale.value }],
  }));

  const overlayStyle = useAnimatedStyle(() => ({
    opacity: modalProgress.value * 0.6,
  }));

  const actionSheetStyle = useAnimatedStyle(() => ({
    transform: [
      {
        translateY: interpolate(modalProgress.value, [0, 1], [300, 0]),
      },
    ],
    opacity: modalProgress.value,
  }));

  const tabBarHeight = 56 + insets.bottom;

  const fabBackgroundColor = isBlueDolla ? "#3B82F6" : theme.primary;

  const renderTab = (route: typeof state.routes[0], index: number) => {
    const { options } = descriptors[route.key];
    const isFocused = state.index === index;

    const onPress = () => {
      const event = navigation.emit({
        type: "tabPress",
        target: route.key,
        canPreventDefault: true,
      });

      if (!isFocused && !event.defaultPrevented) {
        navigation.navigate(route.name);
      }
    };

    let iconName: keyof typeof Feather.glyphMap = "circle";
    if (route.name === "HomeTab") iconName = "home";
    else if (route.name === "ReceiptsTab") iconName = "file-text";
    else if (route.name === "LoyaltyTab") iconName = "award";
    else if (route.name === "SettingsTab") iconName = "settings";

    const label =
      typeof options.tabBarLabel === "string"
        ? options.tabBarLabel
        : typeof options.title === "string"
          ? options.title
          : route.name.replace("Tab", "");

    return (
      <Pressable
        key={route.key}
        onPress={onPress}
        style={styles.tabItem}
      >
        <Feather
          name={iconName}
          size={22}
          color={isFocused ? theme.tabIconSelected : theme.tabIconDefault}
        />
        <ThemedText
          style={[
            styles.tabLabel,
            {
              color: isFocused
                ? theme.tabIconSelected
                : theme.tabIconDefault,
            },
          ]}
        >
          {label}
        </ThemedText>
      </Pressable>
    );
  };

  const leftTabs = state.routes.slice(0, 2);
  const rightTabs = state.routes.slice(2);

  return (
    <>
      <View
        style={[
          styles.container,
          {
            height: tabBarHeight,
            paddingBottom: insets.bottom,
          },
        ]}
      >
        {Platform.OS === "ios" ? (
          <BlurView
            intensity={100}
            tint={isDark ? "dark" : "light"}
            style={StyleSheet.absoluteFill}
          />
        ) : (
          <View
            style={[
              StyleSheet.absoluteFill,
              { backgroundColor: theme.backgroundRoot },
            ]}
          />
        )}

        <View style={styles.tabsContainer}>
          {leftTabs.map((route, index) => renderTab(route, index))}
          <View style={styles.fabSpacer} />
          {rightTabs.map((route, index) => renderTab(route, index + 2))}
        </View>

        <Animated.View
          style={[
            styles.fabContainer,
            {
              bottom: insets.bottom + 16,
            },
            fabAnimatedStyle,
          ]}
        >
          <Pressable
            onPress={handleFabPress}
            style={[
              styles.fab,
              {
                backgroundColor: fabBackgroundColor,
                shadowColor: fabBackgroundColor,
              },
            ]}
          >
            <Feather name="dollar-sign" size={28} color="#FFFFFF" />
          </Pressable>
        </Animated.View>
      </View>

      <Modal
        visible={showActions}
        transparent
        animationType="none"
        statusBarTranslucent
        onRequestClose={closeActions}
      >
        <View style={styles.modalContainer}>
          <Pressable style={StyleSheet.absoluteFill} onPress={closeActions}>
            <Animated.View
              style={[
                StyleSheet.absoluteFill,
                { backgroundColor: "#000" },
                overlayStyle,
              ]}
            />
          </Pressable>

          <Animated.View
            style={[
              styles.actionSheet,
              {
                backgroundColor: theme.surface,
                paddingBottom: insets.bottom + Spacing.lg,
              },
              actionSheetStyle,
            ]}
          >
            <View style={styles.actionSheetHandle}>
              <View
                style={[
                  styles.handle,
                  { backgroundColor: theme.outlineVariant },
                ]}
              />
            </View>

            <ThemedText style={styles.actionSheetTitle}>
              What would you like to do?
            </ThemedText>

            <View style={styles.actionsGrid}>
              {actionItems.map((item, index) => (
                <Pressable
                  key={index}
                  onPress={() => handleAction(item.onPress)}
                  style={({ pressed }) => [
                    styles.actionItem,
                    {
                      backgroundColor: pressed
                        ? theme.surfaceVariant
                        : theme.backgroundSecondary,
                    },
                  ]}
                >
                  <View
                    style={[
                      styles.actionIconContainer,
                      { backgroundColor: item.color || theme.primary },
                    ]}
                  >
                    <Feather name={item.icon} size={24} color="#FFFFFF" />
                  </View>
                  <ThemedText style={styles.actionLabel}>{item.label}</ThemedText>
                </Pressable>
              ))}
            </View>

            <Pressable
              onPress={closeActions}
              style={[
                styles.cancelButton,
                { backgroundColor: theme.surfaceVariant },
              ]}
            >
              <ThemedText style={styles.cancelText}>Cancel</ThemedText>
            </Pressable>
          </Animated.View>
        </View>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  container: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
  },
  tabsContainer: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-around",
    height: 56,
    paddingHorizontal: Spacing.sm,
  },
  tabItem: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: 2,
  },
  tabLabel: {
    fontSize: 10,
    fontWeight: "500",
  },
  fabSpacer: {
    width: FAB_SIZE + 16,
  },
  fabContainer: {
    position: "absolute",
    left: (SCREEN_WIDTH - FAB_SIZE) / 2,
  },
  fab: {
    width: FAB_SIZE,
    height: FAB_SIZE,
    borderRadius: FAB_SIZE / 2,
    alignItems: "center",
    justifyContent: "center",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  modalContainer: {
    flex: 1,
    justifyContent: "flex-end",
  },
  actionSheet: {
    borderTopLeftRadius: BorderRadius.xl,
    borderTopRightRadius: BorderRadius.xl,
    paddingHorizontal: Spacing.lg,
  },
  actionSheetHandle: {
    alignItems: "center",
    paddingVertical: Spacing.md,
  },
  handle: {
    width: 36,
    height: 4,
    borderRadius: 2,
  },
  actionSheetTitle: {
    fontSize: 18,
    fontWeight: "600",
    textAlign: "center",
    marginBottom: Spacing.xl,
    lineHeight: 26,
  },
  actionsGrid: {
    flexDirection: "row",
    justifyContent: "space-around",
    marginBottom: Spacing.xl,
  },
  actionItem: {
    alignItems: "center",
    padding: Spacing.lg,
    borderRadius: BorderRadius.md,
    minWidth: 90,
  },
  actionIconContainer: {
    width: 56,
    height: 56,
    borderRadius: 28,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: Spacing.sm,
  },
  actionLabel: {
    fontSize: 14,
    fontWeight: "500",
  },
  cancelButton: {
    alignItems: "center",
    paddingVertical: Spacing.lg,
    borderRadius: BorderRadius.md,
    marginTop: Spacing.sm,
  },
  cancelText: {
    fontSize: 16,
    fontWeight: "600",
  },
});
