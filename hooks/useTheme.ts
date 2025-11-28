import { Colors } from "@/constants/theme";
import { useColorScheme } from "@/hooks/useColorScheme";
import { useApp } from "@/contexts/AppContext";

export function useTheme() {
  const systemColorScheme = useColorScheme();
  const { themePreference } = useApp();

  let effectiveColorScheme: 'light' | 'dark';
  
  if (themePreference === 'system') {
    effectiveColorScheme = systemColorScheme ?? 'light';
  } else if (themePreference === 'light' || themePreference === 'blueDolla') {
    effectiveColorScheme = 'light';
  } else if (themePreference === 'dark') {
    effectiveColorScheme = 'dark';
  } else {
    effectiveColorScheme = 'light';
  }

  const isDark = effectiveColorScheme === 'dark';
  const theme = Colors[effectiveColorScheme];

  return {
    theme,
    isDark,
  };
}
