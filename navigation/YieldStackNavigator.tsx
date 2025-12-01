import React from "react";
import { createNativeStackNavigator } from "@react-navigation/native-stack";

import YieldScreen from "@/screens/YieldScreen";
import { getCommonScreenOptions } from "@/navigation/screenOptions";
import { useTheme } from "@/hooks/useTheme";

export type YieldStackParamList = {
  Yield: undefined;
};

const Stack = createNativeStackNavigator<YieldStackParamList>();

export default function YieldStackNavigator() {
  const { theme, isDark } = useTheme();

  return (
    <Stack.Navigator screenOptions={getCommonScreenOptions({ theme, isDark })}>
      <Stack.Screen
        name="Yield"
        component={YieldScreen}
        options={{ title: "Earn Yield" }}
      />
    </Stack.Navigator>
  );
}
