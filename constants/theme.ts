import { Platform } from "react-native";

export const Colors = {
  light: {
    primary: "#0000EE",
    primaryContainer: "#E0E7FF",
    onPrimary: "#FFFFFF",
    onPrimaryContainer: "#0000AA",
    secondary: "#625B71",
    secondaryContainer: "#E8DEF8",
    onSecondary: "#FFFFFF",
    onSecondaryContainer: "#1E192B",
    accent: "#4F92FD",
    accentContainer: "#E8F2FF",
    background: "#FAFAFA",
    surface: "#FFFFFF",
    surfaceVariant: "#F5F5F7",
    onSurface: "#1C1B1F",
    onSurfaceVariant: "#49454F",
    text: "#1C1B1F",
    textSecondary: "#49454F",
    buttonText: "#FFFFFF",
    success: "#10B981",
    successContainer: "#D1FAE5",
    warning: "#F59E0B",
    warningContainer: "#FEF3C7",
    error: "#DC2626",
    errorContainer: "#FEE2E2",
    border: "#E5E7EB",
    outline: "#79747E",
    outlineVariant: "#CAC4D0",
    tabIconDefault: "#79747E",
    tabIconSelected: "#0000EE",
    link: "#0000EE",
    backgroundRoot: "#FAFAFA",
    backgroundDefault: "#FFFFFF",
    backgroundSecondary: "#F5F5F7",
    backgroundTertiary: "#EBEBEB",
  },
  dark: {
    primary: "#94B9FF",
    primaryContainer: "#0000AA",
    onPrimary: "#002266",
    onPrimaryContainer: "#D6E3FF",
    secondary: "#CCC2DC",
    secondaryContainer: "#4A4458",
    onSecondary: "#332D41",
    onSecondaryContainer: "#E8DEF8",
    accent: "#4F92FD",
    accentContainer: "#1E3A5F",
    background: "#121212",
    surface: "#1E1E1E",
    surfaceVariant: "#2A2A2A",
    onSurface: "#E6E1E5",
    onSurfaceVariant: "#CAC4D0",
    text: "#E6E1E5",
    textSecondary: "#CAC4D0",
    buttonText: "#FFFFFF",
    success: "#34D399",
    successContainer: "#064E3B",
    warning: "#FBBF24",
    warningContainer: "#78350F",
    error: "#F87171",
    errorContainer: "#7F1D1D",
    border: "#3A3A3A",
    outline: "#938F99",
    outlineVariant: "#49454F",
    tabIconDefault: "#938F99",
    tabIconSelected: "#94B9FF",
    link: "#94B9FF",
    backgroundRoot: "#121212",
    backgroundDefault: "#1E1E1E",
    backgroundSecondary: "#2A2A2A",
    backgroundTertiary: "#3A3A3A",
  },
};

export const Spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  "2xl": 32,
  "3xl": 48,
  inputHeight: 48,
  buttonHeight: 48,
};

export const BorderRadius = {
  xs: 8,
  sm: 12,
  md: 16,
  lg: 20,
  xl: 24,
  "2xl": 32,
  full: 9999,
};

export const Typography = {
  displayLarge: {
    fontSize: 32,
    fontWeight: "700" as const,
    lineHeight: 40,
  },
  displayMedium: {
    fontSize: 24,
    fontWeight: "600" as const,
    lineHeight: 32,
  },
  titleLarge: {
    fontSize: 20,
    fontWeight: "500" as const,
    lineHeight: 28,
  },
  h1: {
    fontSize: 20,
    fontWeight: "600" as const,
  },
  h2: {
    fontSize: 18,
    fontWeight: "600" as const,
  },
  h3: {
    fontSize: 17,
    fontWeight: "600" as const,
  },
  h4: {
    fontSize: 16,
    fontWeight: "600" as const,
  },
  bodyLarge: {
    fontSize: 16,
    fontWeight: "400" as const,
    lineHeight: 24,
  },
  body: {
    fontSize: 14,
    fontWeight: "400" as const,
    lineHeight: 20,
  },
  small: {
    fontSize: 13,
    fontWeight: "400" as const,
  },
  caption: {
    fontSize: 12,
    fontWeight: "400" as const,
    lineHeight: 16,
  },
  link: {
    fontSize: 14,
    fontWeight: "400" as const,
  },
  button: {
    fontSize: 16,
    fontWeight: "500" as const,
    lineHeight: 24,
  },
};

export const Fonts = Platform.select({
  ios: {
    sans: "system-ui",
    serif: "ui-serif",
    rounded: "ui-rounded",
    mono: "ui-monospace",
  },
  default: {
    sans: "normal",
    serif: "serif",
    rounded: "normal",
    mono: "monospace",
  },
  web: {
    sans: "system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif",
    serif: "Georgia, 'Times New Roman', serif",
    rounded: "'SF Pro Rounded', 'Hiragino Maru Gothic ProN', Meiryo, 'MS PGothic', sans-serif",
    mono: "SFMono-Regular, Menlo, Monaco, Consolas, 'Liberation Mono', 'Courier New', monospace",
  },
});

export const Elevation = {
  level1: {
    shadowColor: "#1C1B1F",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
  },
  level2: {
    shadowColor: "#1C1B1F",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
    elevation: 2,
  },
  level3: {
    shadowColor: "#1C1B1F",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.10,
    shadowRadius: 8,
    elevation: 4,
  },
  level4: {
    shadowColor: "#1C1B1F",
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.12,
    shadowRadius: 12,
    elevation: 6,
  },
};

export const Shadow = {
  small: Elevation.level1,
  medium: Elevation.level2,
  large: Elevation.level3,
};
