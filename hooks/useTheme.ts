import { Colors } from "@/constants/theme";
import { useColorScheme } from "@/hooks/useColorScheme";
import { useApp } from "@/contexts/AppContext";

export function useTheme() {
  const systemColorScheme = useColorScheme();
  const { themePreference } = useApp();

  const isBlueDolla = themePreference === 'blueDolla' || themePreference === 'blueDolaLight';
  
  let effectiveColorScheme: 'light' | 'dark' | 'blueDolla' | 'blueDolaLight';
  
  if (themePreference === 'system') {
    effectiveColorScheme = systemColorScheme ?? 'light';
  } else if (themePreference === 'blueDolla') {
    effectiveColorScheme = 'blueDolla';
  } else if (themePreference === 'blueDolaLight') {
    effectiveColorScheme = 'blueDolaLight';
  } else {
    effectiveColorScheme = themePreference;
  }

  const isDark = effectiveColorScheme === 'dark' || effectiveColorScheme === 'blueDolla';
  const theme = Colors[effectiveColorScheme];

  return {
    theme,
    isDark,
    isBlueDolla,
  };
}
