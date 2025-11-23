import { Platform } from "react-native";

export const Colors = {
  light: {
    primary: "#4F92FD", // Moria.money accent blue
    primaryHover: "#0000EE", // Moria.money primary blue
    accent: "#0000EE",
    background: "#FFFFFF",
    surface: "#FAFBFC",
    text: "#1A202C",
    textSecondary: "#4A5568",
    buttonText: "#FFFFFF",
    success: "#48BB78",
    warning: "#ED8936",
    error: "#F56565",
    border: "#E2E8F0",
    tabIconDefault: "#A0AEC0",
    tabIconSelected: "#4F92FD",
    link: "#4F92FD",
    backgroundRoot: "#FFFFFF",
    backgroundDefault: "#F7FAFC",
    backgroundSecondary: "#EDF2F7",
    backgroundTertiary: "#E2E8F0",
  },
  dark: {
    primary: "#4F92FD",
    primaryHover: "#6FA4FD",
    accent: "#94B9FF",
    background: "#0F172A",
    surface: "#1E293B",
    text: "#F1F5F9",
    textSecondary: "#94A3B8",
    buttonText: "#FFFFFF",
    success: "#48BB78",
    warning: "#ED8936",
    error: "#F56565",
    border: "#334155",
    tabIconDefault: "#64748B",
    tabIconSelected: "#4F92FD",
    link: "#4F92FD",
    backgroundRoot: "#0F172A",
    backgroundDefault: "#1E293B",
    backgroundSecondary: "#334155",
    backgroundTertiary: "#475569",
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
  },
  displayMedium: {
    fontSize: 24,
    fontWeight: "700" as const,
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
  },
  body: {
    fontSize: 14,
    fontWeight: "400" as const,
  },
  small: {
    fontSize: 13,
    fontWeight: "400" as const,
  },
  caption: {
    fontSize: 12,
    fontWeight: "400" as const,
  },
  link: {
    fontSize: 14,
    fontWeight: "400" as const,
  },
  button: {
    fontSize: 16,
    fontWeight: "600" as const,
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

export const Shadow = {
  small: {
    shadowColor: "#000000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  medium: {
    shadowColor: "#000000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 4,
  },
};
