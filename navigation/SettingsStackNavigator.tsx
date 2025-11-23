import React from "react";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import SettingsScreen from "@/screens/SettingsScreen";
import MerchantRefundScreen from "@/screens/MerchantRefundScreen";
import { MerchantRefundQRScreen } from "@/screens/MerchantRefundQRScreen";
import { useTheme } from "@/hooks/useTheme";
import { getCommonScreenOptions } from "@/navigation/screenOptions";

export type SettingsStackParamList = {
  Settings: undefined;
  MerchantRefunds: undefined;
  MerchantRefundQR: undefined;
};

const Stack = createNativeStackNavigator<SettingsStackParamList>();

export default function SettingsStackNavigator() {
  const { theme, isDark } = useTheme();

  return (
    <Stack.Navigator screenOptions={getCommonScreenOptions({ theme, isDark })}>
      <Stack.Screen
        name="Settings"
        component={SettingsScreen}
        options={{ title: "Settings" }}
      />
      <Stack.Screen
        name="MerchantRefunds"
        component={MerchantRefundScreen}
        options={{ title: "Merchant Refunds" }}
      />
      <Stack.Screen
        name="MerchantRefundQR"
        component={MerchantRefundQRScreen}
        options={{ title: "Generate Refund QR" }}
      />
    </Stack.Navigator>
  );
}
