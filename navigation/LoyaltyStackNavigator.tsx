import React from "react";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import LoyaltyScreen from "@/screens/LoyaltyScreen";
import NFTDetailScreen from "@/screens/NFTDetailScreen";
import { useTheme } from "@/hooks/useTheme";
import { getCommonScreenOptions } from "@/navigation/screenOptions";

export type LoyaltyStackParamList = {
  Loyalty: undefined;
  NFTDetail: {
    type: 'receipt' | 'membership' | 'coupon';
    data: any;
  };
};

const Stack = createNativeStackNavigator<LoyaltyStackParamList>();

export default function LoyaltyStackNavigator() {
  const { theme, isDark } = useTheme();

  return (
    <Stack.Navigator screenOptions={getCommonScreenOptions({ theme, isDark })}>
      <Stack.Screen
        name="Loyalty"
        component={LoyaltyScreen}
        options={{ title: "Loyalty & Rewards" }}
      />
      <Stack.Screen
        name="NFTDetail"
        component={NFTDetailScreen}
        options={{ title: "NFT Details" }}
      />
    </Stack.Navigator>
  );
}
