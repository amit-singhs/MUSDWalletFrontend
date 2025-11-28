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
import { useApp } from "@/contexts/AppContext";
import { ThemedText } from "@/components/ThemedText";
import { Spacing } from "@/constants/theme";
import type { BottomTabBarProps } from "@react-navigation/bottom-tabs";

const { width: SCREEN_WIDTH } = Dimensions.get("window");
const SCAN_BUTTON_SIZE = 64;
const SCAN_BUTTON_BORDER = 4;
const TAB_BAR_HEIGHT = 56;

export function VenmoTabBar({
  state,
  descriptors,
  navigation,
}: BottomTabBarProps) {
  const { theme, isDark } = useTheme();
  const { viewMode, themePreference } = useApp();
  const isBlueDolla = themePreference === 'blueDolla';
  const insets = useSafeAreaInsets();
  const buttonScale = useSharedValue(1);
  const isBeginnerMode = viewMode === 'beginner';

  // Detect if this is POS or Wallet based on available routes
  const isPOS = state.routes.some(r => r.name === "DashboardTab");

  const handleCenterButtonPress = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    buttonScale.value = withSpring(0.92, { damping: 15 }, () => {
      buttonScale.value = withSpring(1);
    });
    if (isPOS) {
      // Navigate to new transaction/payment screen
      navigation.navigate("PaymentTab");
    } else {
      // Navigate to scan screen for wallet
      navigation.navigate("HomeTab", {
        screen: "Scan",
      });
    }
  };

  const buttonAnimatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: buttonScale.value }],
  }));

  const tabBarHeight = TAB_BAR_HEIGHT + insets.bottom;
  const scanButtonColor = isBlueDolla ? "#3B82F6" : theme.primary;
  const tabBarBackground = isDark ? theme.backgroundRoot : "#FFFFFF";
  const borderColor = isDark ? theme.surfaceVariant : "#E5E5E5";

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
    // Wallet routes
    if (route.name === "HomeTab") iconName = "home";
    else if (route.name === "ReceiptsTab") iconName = "file-text";
    else if (route.name === "LoyaltyTab") iconName = "award";
    // POS routes
    else if (route.name === "DashboardTab") iconName = "grid";
    else if (route.name === "PaymentTab") iconName = "dollar-sign";
    else if (route.name === "TransactionsTab") iconName = "list";
    // Settings for both
    else if (route.name === "SettingsTab") iconName = "settings";

    let label =
      typeof options.tabBarLabel === "string"
        ? options.tabBarLabel
        : typeof options.title === "string"
          ? options.title
          : route.name.replace("Tab", "");
    
    if (route.name === "ReceiptsTab" && isBeginnerMode && !isPOS) {
      label = "Activity";
    }

    return (
      <Pressable
        key={route.key}
        onPress={onPress}
        style={styles.tabItem}
      >
        <Feather
          name={iconName}
          size={24}
          color={isFocused ? theme.tabIconSelected : theme.tabIconDefault}
        />
        <ThemedText
          style={[
            styles.tabLabel,
            {
              color: isFocused
                ? theme.tabIconSelected
                : theme.tabIconDefault,
              fontWeight: isFocused ? "600" : "500",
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
          intensity={95}
          tint={isDark ? "dark" : "light"}
          style={StyleSheet.absoluteFill}
        />
      ) : (
        <View
          style={[
            StyleSheet.absoluteFill,
            { backgroundColor: tabBarBackground },
          ]}
        />
      )}

      <View
        style={[
          styles.topBorder,
          { backgroundColor: borderColor },
        ]}
      />

      <View style={styles.tabsContainer}>
        {leftTabs.map((route, index) => renderTab(route, index))}
        
        <View style={styles.centerButtonArea}>
          <Animated.View 
            style={[
              styles.scanButtonWrapper,
              buttonAnimatedStyle,
            ]}
          >
            <View
              style={[
                styles.scanButtonShadow,
                {
                  shadowColor: "#000",
                },
              ]}
            >
              <View
                style={[
                  styles.scanButtonRing,
                  {
                    backgroundColor: "#FFFFFF",
                    borderColor: isDark ? "rgba(255,255,255,0.2)" : "#E5E5E5",
                  },
                ]}
              >
                <Pressable
                  onPress={handleCenterButtonPress}
                  style={[
                    styles.scanButton,
                    {
                      backgroundColor: scanButtonColor,
                    },
                  ]}
                >
                  {isPOS ? (
                    <Feather name="plus" size={28} color="#FFFFFF" />
                  ) : (
                    <View style={styles.qrIconContainer}>
                      <View style={[styles.qrCorner, styles.qrTopLeft, { borderColor: "#FFFFFF" }]} />
                      <View style={[styles.qrCorner, styles.qrTopRight, { borderColor: "#FFFFFF" }]} />
                      <View style={[styles.qrCorner, styles.qrBottomLeft, { borderColor: "#FFFFFF" }]} />
                      <View style={[styles.qrCorner, styles.qrBottomRight, { borderColor: "#FFFFFF" }]} />
                      <View style={[styles.qrCenter, { backgroundColor: "#FFFFFF" }]} />
                    </View>
                  )}
                </Pressable>
              </View>
            </View>
          </Animated.View>
          <ThemedText
            style={[
              styles.scanLabel,
              { color: theme.tabIconDefault },
            ]}
          >
            {isPOS ? "New" : "Scan"}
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
    paddingBottom: 4,
    gap: 2,
  },
  tabLabel: {
    fontSize: 11,
  },
  centerButtonArea: {
    alignItems: "center",
    justifyContent: "flex-end",
    paddingBottom: 4,
    width: 80,
  },
  scanButtonWrapper: {
    position: "absolute",
    bottom: 20,
  },
  scanButtonShadow: {
    ...Platform.select({
      ios: {
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.15,
        shadowRadius: 8,
      },
      android: {
        elevation: 8,
      },
      web: {
        boxShadow: "0px 4px 12px rgba(0, 0, 0, 0.15)",
      },
    }),
  },
  scanButtonRing: {
    width: SCAN_BUTTON_SIZE + SCAN_BUTTON_BORDER * 2,
    height: SCAN_BUTTON_SIZE + SCAN_BUTTON_BORDER * 2,
    borderRadius: (SCAN_BUTTON_SIZE + SCAN_BUTTON_BORDER * 2) / 2,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: StyleSheet.hairlineWidth,
  },
  scanButton: {
    width: SCAN_BUTTON_SIZE,
    height: SCAN_BUTTON_SIZE,
    borderRadius: SCAN_BUTTON_SIZE / 2,
    alignItems: "center",
    justifyContent: "center",
  },
  scanLabel: {
    fontSize: 11,
    fontWeight: "500",
  },
  qrIconContainer: {
    width: 26,
    height: 26,
    position: "relative",
  },
  qrCorner: {
    position: "absolute",
    width: 9,
    height: 9,
    borderWidth: 2.5,
  },
  qrTopLeft: {
    top: 0,
    left: 0,
    borderRightWidth: 0,
    borderBottomWidth: 0,
    borderTopLeftRadius: 2,
  },
  qrTopRight: {
    top: 0,
    right: 0,
    borderLeftWidth: 0,
    borderBottomWidth: 0,
    borderTopRightRadius: 2,
  },
  qrBottomLeft: {
    bottom: 0,
    left: 0,
    borderRightWidth: 0,
    borderTopWidth: 0,
    borderBottomLeftRadius: 2,
  },
  qrBottomRight: {
    bottom: 0,
    right: 0,
    borderLeftWidth: 0,
    borderTopWidth: 0,
    borderBottomRightRadius: 2,
  },
  qrCenter: {
    position: "absolute",
    top: 9,
    left: 9,
    width: 8,
    height: 8,
    borderRadius: 1.5,
  },
});
