import React from "react";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { View } from "react-native";
import HomeStackNavigator from "@/navigation/HomeStackNavigator";
import ReceiptsStackNavigator from "@/navigation/ReceiptsStackNavigator";
import YieldStackNavigator from "@/navigation/YieldStackNavigator";
import SettingsStackNavigator from "@/navigation/SettingsStackNavigator";
import { FloatingAppSwitcher } from "@/components/FloatingAppSwitcher";
import { VenmoTabBar } from "@/components/VenmoTabBar";

export type MainTabParamList = {
  HomeTab: undefined;
  ReceiptsTab: undefined;
  YieldTab: undefined;
  SettingsTab: undefined;
};

const Tab = createBottomTabNavigator<MainTabParamList>();

export default function MainTabNavigator() {
  return (
    <View style={{ flex: 1, backgroundColor: 'transparent' }} pointerEvents="box-none">
      <FloatingAppSwitcher currentApp="wallet" />
      <Tab.Navigator
        initialRouteName="HomeTab"
        tabBar={(props) => <VenmoTabBar {...props} />}
        screenOptions={{
          headerShown: false,
          sceneStyle: { backgroundColor: 'transparent' },
        }}
      >
        <Tab.Screen
          name="HomeTab"
          component={HomeStackNavigator}
          options={{ title: "Home" }}
        />
        <Tab.Screen
          name="ReceiptsTab"
          component={ReceiptsStackNavigator}
          options={{ title: "Receipts" }}
        />
        <Tab.Screen
          name="YieldTab"
          component={YieldStackNavigator}
          options={{ title: "Yield" }}
        />
        <Tab.Screen
          name="SettingsTab"
          component={SettingsStackNavigator}
          options={{ title: "Settings" }}
        />
      </Tab.Navigator>
    </View>
  );
}

