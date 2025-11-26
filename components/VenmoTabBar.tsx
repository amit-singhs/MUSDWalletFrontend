import React from "react";
import {
  View,
  Pressable,
  StyleSheet,
  Platform,
  Dimensions,
} from "react-native";
import { BlurView } from "expo-blur";
import { Feather } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from "react-native-reanimated";
import * as Haptics from "expo-haptics";
import { useTheme } from "@/hooks/useTheme";
import { ThemedText } from "@/components/ThemedText";
import { Spacing } from "@/constants/theme";
import type { BottomTabBarProps } from "@react-navigation/bottom-tabs";

const { width: SCREEN_WIDTH } = Dimensions.get("window");
const SCAN_BUTTON_SIZE = 56;
const TAB_BAR_HEIGHT = 60;

export function VenmoTabBar({
  state,
  descriptors,
  navigation,
}: BottomTabBarProps) {
  const { theme, isDark, isBlueDolla } = useTheme();
  const insets = useSafeAreaInsets();
  const buttonScale = useSharedValue(1);

  const handleScanPress = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    buttonScale.value = withSpring(0.9, { damping: 15 }, () => {
      buttonScale.value = withSpring(1);
    });
    navigation.navigate("HomeTab", {
      screen: "Scan",
    });
  };

  const buttonAnimatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: buttonScale.value }],
  }));

  const tabBarHeight = TAB_BAR_HEIGHT + insets.bottom;
  const scanButtonColor = isBlueDolla ? "#3B82F6" : theme.primary;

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
          intensity={80}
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

      <View
        style={[
          styles.topBorder,
          { backgroundColor: theme.outlineVariant },
        ]}
      />

      <View style={styles.tabsContainer}>
        {leftTabs.map((route, index) => renderTab(route, index))}
        
        <View style={styles.scanButtonContainer}>
          <Animated.View style={buttonAnimatedStyle}>
            <Pressable
              onPress={handleScanPress}
              style={[
                styles.scanButton,
                {
                  backgroundColor: scanButtonColor,
                  borderColor: isDark ? theme.backgroundRoot : "#FFFFFF",
                },
              ]}
            >
              <View style={styles.qrIconContainer}>
                <View style={[styles.qrCorner, styles.qrTopLeft, { borderColor: "#FFFFFF" }]} />
                <View style={[styles.qrCorner, styles.qrTopRight, { borderColor: "#FFFFFF" }]} />
                <View style={[styles.qrCorner, styles.qrBottomLeft, { borderColor: "#FFFFFF" }]} />
                <View style={[styles.qrCorner, styles.qrBottomRight, { borderColor: "#FFFFFF" }]} />
                <View style={[styles.qrCenter, { backgroundColor: "#FFFFFF" }]} />
              </View>
            </Pressable>
          </Animated.View>
          <ThemedText
            style={[
              styles.scanLabel,
              { color: theme.tabIconDefault },
            ]}
          >
            Scan
          </ThemedText>
        </View>

        {rightTabs.map((route, index) => renderTab(route, index + 2))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
  },
  topBorder: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    height: StyleSheet.hairlineWidth,
  },
  tabsContainer: {
    flexDirection: "row",
    alignItems: "flex-end",
    justifyContent: "space-around",
    height: TAB_BAR_HEIGHT,
    paddingHorizontal: Spacing.xs,
  },
  tabItem: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingBottom: 6,
    gap: 3,
  },
  tabLabel: {
    fontSize: 10,
    fontWeight: "500",
  },
  scanButtonContainer: {
    alignItems: "center",
    justifyContent: "flex-end",
    paddingBottom: 6,
    marginHorizontal: Spacing.xs,
  },
  scanButton: {
    width: SCAN_BUTTON_SIZE,
    height: SCAN_BUTTON_SIZE,
    borderRadius: SCAN_BUTTON_SIZE / 2,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 3,
    marginBottom: 3,
    ...Platform.select({
      ios: {
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.15,
        shadowRadius: 4,
      },
      android: {
        elevation: 4,
      },
    }),
  },
  scanLabel: {
    fontSize: 10,
    fontWeight: "500",
  },
  qrIconContainer: {
    width: 24,
    height: 24,
    position: "relative",
  },
  qrCorner: {
    position: "absolute",
    width: 8,
    height: 8,
    borderWidth: 2,
  },
  qrTopLeft: {
    top: 0,
    left: 0,
    borderRightWidth: 0,
    borderBottomWidth: 0,
  },
  qrTopRight: {
    top: 0,
    right: 0,
    borderLeftWidth: 0,
    borderBottomWidth: 0,
  },
  qrBottomLeft: {
    bottom: 0,
    left: 0,
    borderRightWidth: 0,
    borderTopWidth: 0,
  },
  qrBottomRight: {
    bottom: 0,
    right: 0,
    borderLeftWidth: 0,
    borderTopWidth: 0,
  },
  qrCenter: {
    position: "absolute",
    top: 8,
    left: 8,
    width: 8,
    height: 8,
    borderRadius: 1,
  },
});
