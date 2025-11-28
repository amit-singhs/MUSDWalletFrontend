import { Colors } from "@/constants/theme";
import { useColorScheme } from "@/hooks/useColorScheme";
import { useApp } from "@/contexts/AppContext";

export function useTheme() {
  const systemColorScheme = useColorScheme();
  const { themePreference } = useApp();

  let effectiveColorScheme: 'light' | 'dark';
  
  if (themePreference === 'system') {
    effectiveColorScheme = systemColorScheme ?? 'light';
  } else if (themePreference === 'light' || themePreference === 'dark') {
    effectiveColorScheme = themePreference;
  } else {
    effectiveColorScheme = 'dark';
  }

  const isDark = effectiveColorScheme === 'dark';
  const theme = Colors[effectiveColorScheme];

  return {
    theme,
    isDark,
  };
}
