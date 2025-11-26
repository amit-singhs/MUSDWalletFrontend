import { Colors } from "@/constants/theme";
import { useColorScheme } from "@/hooks/useColorScheme";
import { useApp } from "@/contexts/AppContext";

export function useTheme() {
  const systemColorScheme = useColorScheme();
  const { themePreference } = useApp();

  const isBlueDolla = themePreference === 'blueDolla' || themePreference === 'blueprint';
  
  let effectiveColorScheme: 'light' | 'dark' | 'blueDolla' | 'blueprint';
  
  if (themePreference === 'system') {
    effectiveColorScheme = systemColorScheme ?? 'light';
  } else if (themePreference === 'blueDolla') {
    effectiveColorScheme = 'blueDolla';
  } else if (themePreference === 'blueprint') {
    effectiveColorScheme = 'blueprint';
  } else {
    effectiveColorScheme = themePreference;
  }

  const isDark = effectiveColorScheme === 'dark' || effectiveColorScheme === 'blueDolla' || effectiveColorScheme === 'blueprint';
  const theme = Colors[effectiveColorScheme];

  return {
    theme,
    isDark,
    isBlueDolla,
  };
}
