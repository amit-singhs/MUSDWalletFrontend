import { Platform } from "react-native";

export const Colors = {
  light: {
    primary: "#1D6FFF",
    primaryContainer: "#DDE8FF",
    onPrimary: "#FFFFFF",
    onPrimaryContainer: "#0A3178",
    secondary: "#4AA0FF",
    secondaryContainer: "#E8F1FF",
    onSecondary: "#0A245C",
    onSecondaryContainer: "#0A245C",
    accent: "#5BA9FF",
    accentContainer: "#E7F2FF",
    background: "#E9F3EE",
    surface: "#FFFFFF",
    surfaceVariant: "#F3F7F5",
    onSurface: "#0F172A",
    onSurfaceVariant: "#4F6B5B",
    text: "#0F172A",
    textSecondary: "#4F6B5B",
    buttonText: "#FFFFFF",
    success: "#16A34A",
    successContainer: "#D9FBE3",
    warning: "#EA580C",
    warningContainer: "#FFEAD5",
    error: "#DC2626",
    errorContainer: "#FEE2E2",
    border: "#C7D8CF",
    outline: "#94B1A4",
    outlineVariant: "#B7CCC1",
    tabIconDefault: "#869A92",
    tabIconSelected: "#1D6FFF",
    link: "#1D6FFF",
    backgroundRoot: "#E7F1EC",
    backgroundDefault: "#ECF5F0",
    backgroundSecondary: "#E1ECE6",
    backgroundTertiary: "#D7E5DE",
  },
  dark: {
    primary: "#2B8CFF",
    primaryContainer: "#0C2F6B",
    onPrimary: "#FFFFFF",
    onPrimaryContainer: "#D7E8FF",
    secondary: "#69D0FF",
    secondaryContainer: "#0B2F45",
    onSecondary: "#00131F",
    onSecondaryContainer: "#BDEEFF",
    accent: "#9AD4FF",
    accentContainer: "#123E6F",
    background: "#0C2F6B",
    surface: "#113A80",
    surfaceVariant: "#154892",
    onSurface: "#E9F2FF",
    onSurfaceVariant: "#B1C9FF",
    text: "#EAF3FF",
    textSecondary: "#A8C1EE",
    buttonText: "#FFFFFF",
    success: "#10B981",
    successContainer: "#0E3A27",
    warning: "#F59E0B",
    warningContainer: "#3A2505",
    error: "#EF4444",
    errorContainer: "#3A0A0A",
    border: "#2C5FB2",
    outline: "#3F7CDC",
    outlineVariant: "#2B67C6",
    tabIconDefault: "#89A6E6",
    tabIconSelected: "#2B8CFF",
    link: "#9FCBFF",
    backgroundRoot: "#0C2F6B",
    backgroundDefault: "#0E3576",
    backgroundSecondary: "#103E8C",
    backgroundTertiary: "#13499F",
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
