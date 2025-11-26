import React from "react";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { View } from "react-native";
import HomeStackNavigator from "@/navigation/HomeStackNavigator";
import ReceiptsStackNavigator from "@/navigation/ReceiptsStackNavigator";
import LoyaltyStackNavigator from "@/navigation/LoyaltyStackNavigator";
import SettingsStackNavigator from "@/navigation/SettingsStackNavigator";
import { FloatingAppSwitcher } from "@/components/FloatingAppSwitcher";
import { VenmoTabBar } from "@/components/VenmoTabBar";

export type MainTabParamList = {
  HomeTab: undefined;
  ReceiptsTab: undefined;
  LoyaltyTab: undefined;
  SettingsTab: undefined;
};

const Tab = createBottomTabNavigator<MainTabParamList>();

export default function MainTabNavigator() {
  return (
    <View style={{ flex: 1 }} pointerEvents="box-none">
      <FloatingAppSwitcher currentApp="wallet" />
      <Tab.Navigator
        initialRouteName="HomeTab"
        tabBar={(props) => <VenmoTabBar {...props} />}
        screenOptions={{
          headerShown: false,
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
          name="LoyaltyTab"
          component={LoyaltyStackNavigator}
          options={{ title: "Loyalty" }}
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

