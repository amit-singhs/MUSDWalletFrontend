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
import { useP2PMarketplace } from "@/contexts/P2PMarketplaceContext";
import { ThemedText } from "@/components/ThemedText";
import { Spacing, Colors, Typography, BlueprintColors, Shadow } from "@/constants/theme";
import type { BottomTabBarProps } from "@react-navigation/bottom-tabs";

const { width: SCREEN_WIDTH } = Dimensions.get("window");
const SCAN_BUTTON_SIZE = 56;
const SCAN_BUTTON_BORDER = 3;
const TAB_BAR_HEIGHT = 54;

interface VenmoTabBarProps extends BottomTabBarProps {
  pendingP2PCount?: number;
}

export function VenmoTabBar({
  state,
  descriptors,
  navigation,
  pendingP2PCount = 0,
}: VenmoTabBarProps) {
  const { theme, isDark } = useTheme();
  const colors = isDark ? Colors.dark : Colors.light;
  const { viewMode, themePreference } = useApp();
  const { getPendingActions } = useP2PMarketplace();
  const insets = useSafeAreaInsets();
  
  const actualPendingP2PCount = getPendingActions().length;
  const buttonScale = useSharedValue(1);
  const isBeginnerMode = viewMode === 'beginner';

  const isPOS = state.routes.some(r => r.name === "DashboardTab");

  const handleCenterButtonPress = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    buttonScale.value = withSpring(0.92, { damping: 15 }, () => {
      buttonScale.value = withSpring(1);
    });
    if (isPOS) {
      navigation.navigate("PaymentTab");
    } else {
      navigation.navigate("HomeTab", {
        screen: "Scan",
      });
    }
  };

  const buttonAnimatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: buttonScale.value }],
  }));

  const tabBarHeight = TAB_BAR_HEIGHT + insets.bottom;
  const scanButtonColor = colors.primary;

  const renderTab = (route: typeof state.routes[0], index: number, hasBadge: boolean = false) => {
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
    else if (route.name === "YieldTab") iconName = "trending-up";
    else if (route.name === "P2PTab") iconName = "users";
    else if (route.name === "LoyaltyTab") iconName = "award";
    else if (route.name === "DashboardTab") iconName = "grid";
    else if (route.name === "PaymentTab") iconName = "dollar-sign";
    else if (route.name === "TransactionsTab") iconName = "list";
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
    if (route.name === "YieldTab" && isBeginnerMode) {
      label = "Savings";
    }
    if (route.name === "P2PTab") {
      label = "Market";
    }

    return (
      <Pressable
        key={route.key}
        onPress={onPress}
        style={styles.tabItem}
      >
        <View style={[
          styles.iconContainer,
          isFocused && { backgroundColor: `${colors.primary}15` }
        ]}>
          <Feather
            name={iconName}
            size={22}
            color={isFocused ? colors.primary : colors.tabIconDefault}
          />
          {hasBadge ? (
            <View style={[styles.badge, { backgroundColor: colors.error }]}>
              {actualPendingP2PCount > 0 && actualPendingP2PCount <= 9 ? (
                <ThemedText style={styles.badgeText}>{actualPendingP2PCount}</ThemedText>
              ) : null}
            </View>
          ) : null}
        </View>
        <ThemedText
          style={[
            styles.tabLabel,
            {
              color: isFocused ? colors.primary : colors.tabIconDefault,
              fontWeight: isFocused ? "600" : "400",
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
            { backgroundColor: isDark ? `${BlueprintColors.navy}F5` : `${BlueprintColors.paper}F5` },
          ]}
        />
      )}

      <View
        style={[
          styles.topBorder,
          { backgroundColor: colors.border },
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
            <View style={[styles.scanButtonGlow, { shadowColor: colors.primary }]}>
              <View
                style={[
                  styles.scanButtonRing,
                  {
                    backgroundColor: isDark ? BlueprintColors.midnight : BlueprintColors.paper,
                    borderColor: colors.border,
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
                    <Feather name="plus" size={24} color="#FFFFFF" />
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
              { color: colors.tabIconDefault },
            ]}
          >
            {isPOS ? "New" : "Scan"}
          </ThemedText>
        </View>

        {rightTabs.map((route, index) => {
          const actualIndex = index + leftTabs.length;
          const hasBadge = route.name === "P2PTab" && actualPendingP2PCount > 0;
          return renderTab(route, actualIndex, hasBadge);
        })}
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
    gap: 3,
  },
  iconContainer: {
    width: 36,
    height: 28,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
  },
  badge: {
    position: 'absolute',
    top: -2,
    right: -2,
    minWidth: 8,
    height: 8,
    borderRadius: 4,
    justifyContent: 'center',
    alignItems: 'center',
  },
  badgeText: {
    color: '#FFFFFF',
    fontSize: 8,
    fontWeight: '700',
  },
  tabLabel: {
    ...Typography.caption,
    fontSize: 10,
    letterSpacing: 0.1,
  },
  centerButtonArea: {
    alignItems: "center",
    justifyContent: "flex-end",
    paddingBottom: 4,
    width: 76,
  },
  scanButtonWrapper: {
    position: "absolute",
    bottom: 18,
  },
  scanButtonGlow: {
    ...Platform.select({
      ios: {
        shadowOffset: { width: 0, height: 0 },
        shadowOpacity: 0.3,
        shadowRadius: 10,
      },
      android: {
        elevation: 6,
      },
      web: {
        boxShadow: "0px 0px 16px rgba(74, 144, 217, 0.3)",
      },
    }),
  },
  scanButtonRing: {
    width: SCAN_BUTTON_SIZE + SCAN_BUTTON_BORDER * 2,
    height: SCAN_BUTTON_SIZE + SCAN_BUTTON_BORDER * 2,
    borderRadius: (SCAN_BUTTON_SIZE + SCAN_BUTTON_BORDER * 2) / 2,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
  },
  scanButton: {
    width: SCAN_BUTTON_SIZE,
    height: SCAN_BUTTON_SIZE,
    borderRadius: SCAN_BUTTON_SIZE / 2,
    alignItems: "center",
    justifyContent: "center",
  },
  scanLabel: {
    ...Typography.caption,
    fontSize: 10,
  },
  qrIconContainer: {
    width: 22,
    height: 22,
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
    top: 7,
    left: 7,
    width: 8,
    height: 8,
    borderRadius: 1.5,
  },
});
