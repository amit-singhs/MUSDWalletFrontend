import React from "react";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import SettingsScreen from "@/screens/SettingsScreen";
import SeedPhraseBackupScreen from "@/screens/settings/SeedPhraseBackupScreen";
import SeedPhraseVerifyBackupScreen from "@/screens/settings/SeedPhraseVerifyBackupScreen";
import { useTheme } from "@/hooks/useTheme";
import { getCommonScreenOptions } from "@/navigation/screenOptions";

export type SettingsStackParamList = {
  Settings: undefined;
  SeedPhraseBackup: undefined;
  SeedPhraseVerifyBackup: undefined;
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
        name="SeedPhraseBackup"
        component={SeedPhraseBackupScreen}
        options={{ title: "Backup Seed Phrase" }}
      />
      <Stack.Screen
        name="SeedPhraseVerifyBackup"
        component={SeedPhraseVerifyBackupScreen}
        options={{ title: "Verify Backup" }}
      />
    </Stack.Navigator>
  );
}
