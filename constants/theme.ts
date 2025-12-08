import { Platform } from "react-native";

/**
 * Blueprint Design System for BlueDollar
 * 
 * A refined, restrained color palette inspired by architectural blueprints.
 * Honors the "BlueDollar" name with precision typography and structural detailing.
 */

// Blueprint Color Palette - Strictly limited for cohesion
export const BlueprintColors = {
  // Primary Blues - The core of the blueprint aesthetic
  ink: "#0A1628",           // Deepest blue-black for primary text
  navy: "#0A4A7D",          // Blueprint paper color - true blueprint blue
  midnight: "#1A5C95",      // Mid-tone blue for surfaces
  steel: "#2B5278",         // Interactive elements base
  azure: "#4A90D9",         // Primary accent - the "BlueDollar" blue
  cyan: "#7EC8E3",          // Luminous highlight for emphasis
  frost: "#B8DCF0",         // Subtle glow effects
  
  // Neutrals - Blueprint paper tones
  paper: "#F8FBFD",         // Clean white with blue undertone
  vellum: "#EDF4F8",        // Tracing paper feel
  graphite: "#6B8299",      // Secondary text
  silver: "#94A7B8",        // Tertiary/disabled
  
  // Semantic - Blue-tinted variants for consistency
  success: "#2D9D78",       // Teal-blue success
  successMuted: "#1A4D42",  // Dark mode success bg
  warning: "#D4A853",       // Warm gold (sparingly)
  warningMuted: "#3D3520",  // Dark mode warning bg
  error: "#C75B5B",         // Muted red
  errorMuted: "#3D2020",    // Dark mode error bg
};

export const Colors = {
  light: {
    // Core palette
    primary: BlueprintColors.azure,
    primaryContainer: "#E8F4FC",
    onPrimary: "#FFFFFF",
    onPrimaryContainer: BlueprintColors.navy,
    
    secondary: BlueprintColors.steel,
    secondaryContainer: "#E0EBF5",
    onSecondary: "#FFFFFF",
    onSecondaryContainer: BlueprintColors.ink,
    
    accent: BlueprintColors.cyan,
    accentContainer: "#F0F9FC",
    
    // Surfaces
    background: BlueprintColors.vellum,
    surface: BlueprintColors.paper,
    surfaceVariant: "#F0F5F8",
    onSurface: BlueprintColors.ink,
    onSurfaceVariant: BlueprintColors.graphite,
    
    // Text
    text: BlueprintColors.ink,
    textSecondary: BlueprintColors.graphite,
    textTertiary: BlueprintColors.silver,
    buttonText: "#FFFFFF",
    
    // Semantic
    success: BlueprintColors.success,
    successContainer: "#E8F5F1",
    warning: BlueprintColors.warning,
    warningContainer: "#FDF8ED",
    error: BlueprintColors.error,
    errorContainer: "#FCF0F0",
    
    // Structural
    border: "#D4E0E8",
    borderStrong: BlueprintColors.steel,
    outline: "#B8C8D4",
    outlineVariant: "#D4E0E8",
    gridLine: "rgba(74, 144, 217, 0.08)", // Subtle blueprint grid
    
    // Navigation
    tabIconDefault: BlueprintColors.silver,
    tabIconSelected: BlueprintColors.azure,
    link: BlueprintColors.azure,
    
    // Backgrounds
    backgroundRoot: "#F4F8FA",
    backgroundDefault: BlueprintColors.vellum,
    backgroundSecondary: "#E8F0F4",
    backgroundTertiary: "#DDE8EE",
  },
  dark: {
    // Core palette
    primary: BlueprintColors.azure,
    primaryContainer: BlueprintColors.midnight,
    onPrimary: "#FFFFFF",
    onPrimaryContainer: BlueprintColors.frost,
    
    secondary: BlueprintColors.cyan,
    secondaryContainer: "#1A3A5C",
    onSecondary: BlueprintColors.ink,
    onSecondaryContainer: BlueprintColors.frost,
    
    accent: BlueprintColors.frost,
    accentContainer: BlueprintColors.steel,
    
    // Surfaces - Deep blueprint aesthetic
    background: BlueprintColors.navy,
    surface: BlueprintColors.midnight,
    surfaceVariant: "#1F4A6E",
    onSurface: BlueprintColors.paper,
    onSurfaceVariant: BlueprintColors.frost,
    
    // Text
    text: BlueprintColors.paper,
    textSecondary: BlueprintColors.frost,
    textTertiary: BlueprintColors.silver,
    buttonText: "#FFFFFF",
    
    // Semantic - Tinted for dark mode
    success: "#4ABA94",
    successContainer: BlueprintColors.successMuted,
    warning: "#E8C270",
    warningContainer: BlueprintColors.warningMuted,
    error: "#E08080",
    errorContainer: BlueprintColors.errorMuted,
    
    // Structural
    border: "rgba(126, 200, 227, 0.2)",
    borderStrong: BlueprintColors.azure,
    outline: "rgba(126, 200, 227, 0.3)",
    outlineVariant: "rgba(126, 200, 227, 0.15)",
    gridLine: "rgba(126, 200, 227, 0.06)", // Subtle blueprint grid
    
    // Navigation
    tabIconDefault: BlueprintColors.graphite,
    tabIconSelected: BlueprintColors.cyan,
    link: BlueprintColors.cyan,
    
    // Backgrounds
    backgroundRoot: BlueprintColors.ink,
    backgroundDefault: BlueprintColors.navy,
    backgroundSecondary: BlueprintColors.midnight,
    backgroundTertiary: "#1F4A6E",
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
  "4xl": 64,
  inputHeight: 52,
  buttonHeight: 52,
};

export const BorderRadius = {
  xs: 6,
  sm: 10,
  md: 14,
  lg: 18,
  xl: 22,
  "2xl": 28,
  full: 9999,
};

/**
 * Typography System - Precision Blueprint Style
 * 
 * NOTE: Negative letterSpacing causes text clipping on mobile (especially Android).
 * React Native calculates container width from contracted spacing but renders glyphs
 * at original width, causing first/last characters to be cut off.
 * All large text styles now use 0 letterSpacing to prevent clipping.
 */
export const Typography = {
  // Display - Hero numbers and headlines
  displayLarge: {
    fontSize: 40,
    fontWeight: "300" as const,  // Light weight for elegance
    lineHeight: 48,
    letterSpacing: 0,            // Was -1.5, changed to prevent clipping
  },
  displayMedium: {
    fontSize: 32,
    fontWeight: "300" as const,
    lineHeight: 40,
    letterSpacing: 0,            // Was -1, changed to prevent clipping
  },
  
  // Titles
  titleLarge: {
    fontSize: 22,
    fontWeight: "500" as const,
    lineHeight: 28,
    letterSpacing: 0,            // Was -0.5, changed to prevent clipping
  },
  titleMedium: {
    fontSize: 18,
    fontWeight: "500" as const,
    lineHeight: 24,
    letterSpacing: 0,            // Was -0.3, changed to prevent clipping
  },
  
  // Legacy heading names (for compatibility)
  h1: {
    fontSize: 22,
    fontWeight: "600" as const,
    lineHeight: 28,
    letterSpacing: 0,            // Was -0.5, changed to prevent clipping
  },
  h2: {
    fontSize: 18,
    fontWeight: "600" as const,
    lineHeight: 24,
    letterSpacing: 0,            // Was -0.3, changed to prevent clipping
  },
  h3: {
    fontSize: 16,
    fontWeight: "600" as const,
    lineHeight: 22,
    letterSpacing: 0,            // Was -0.2, changed to prevent clipping
  },
  h4: {
    fontSize: 15,
    fontWeight: "600" as const,
    lineHeight: 20,
    letterSpacing: 0,            // Was -0.1, changed to prevent clipping
  },
  
  // Body text
  bodyLarge: {
    fontSize: 17,
    fontWeight: "400" as const,
    lineHeight: 26,
    letterSpacing: 0,
  },
  body: {
    fontSize: 15,
    fontWeight: "400" as const,
    lineHeight: 22,
    letterSpacing: 0,
  },
  bodySmall: {
    fontSize: 14,
    fontWeight: "400" as const,
    lineHeight: 20,
    letterSpacing: 0.1,
  },
  
  // Small text & labels
  small: {
    fontSize: 13,
    fontWeight: "400" as const,
    lineHeight: 18,
    letterSpacing: 0.1,
  },
  caption: {
    fontSize: 12,
    fontWeight: "500" as const,
    lineHeight: 16,
    letterSpacing: 0.2,
  },
  
  // Blueprint annotations - uppercase technical labels
  label: {
    fontSize: 11,
    fontWeight: "600" as const,
    lineHeight: 14,
    letterSpacing: 0.8,          // Wide tracking for uppercase
    textTransform: "uppercase" as const,
  },
  
  // Interactive elements
  button: {
    fontSize: 16,
    fontWeight: "600" as const,
    lineHeight: 22,
    letterSpacing: 0.2,
  },
  buttonSmall: {
    fontSize: 14,
    fontWeight: "600" as const,
    lineHeight: 18,
    letterSpacing: 0.3,
  },
  
  link: {
    fontSize: 15,
    fontWeight: "500" as const,
    lineHeight: 22,
    letterSpacing: 0,
  },
  
  // Monospace for addresses/codes
  mono: {
    fontSize: 13,
    fontWeight: "400" as const,
    lineHeight: 18,
    letterSpacing: 0.5,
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
    sans: "-apple-system, BlinkMacSystemFont, 'SF Pro Display', 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif",
    serif: "Georgia, 'Times New Roman', serif",
    rounded: "'SF Pro Rounded', 'Hiragino Maru Gothic ProN', sans-serif",
    mono: "'SF Mono', SFMono-Regular, Menlo, Monaco, Consolas, 'Liberation Mono', monospace",
  },
});

/**
 * Elevation System - Subtle, glass-like
 * 
 * Blueprint aesthetic uses subtle depth, not heavy shadows.
 */
export const Elevation = {
  level0: {
    shadowColor: "transparent",
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0,
    shadowRadius: 0,
    elevation: 0,
  },
  level1: {
    shadowColor: BlueprintColors.ink,
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.04,
    shadowRadius: 3,
    elevation: 1,
  },
  level2: {
    shadowColor: BlueprintColors.ink,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 6,
    elevation: 2,
  },
  level3: {
    shadowColor: BlueprintColors.ink,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 12,
    elevation: 3,
  },
  level4: {
    shadowColor: BlueprintColors.ink,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.10,
    shadowRadius: 20,
    elevation: 4,
  },
  // Glass glow effect for special elements
  glow: {
    shadowColor: BlueprintColors.azure,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.25,
    shadowRadius: 12,
    elevation: 0,
  },
  glowSubtle: {
    shadowColor: BlueprintColors.azure,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 0,
  },
};

export const Shadow = {
  small: Elevation.level1,
  medium: Elevation.level2,
  large: Elevation.level3,
  glow: Elevation.glow,
  glowSubtle: Elevation.glowSubtle,
};

/**
 * Animation Constants - Spring-based for premium feel
 */
export const Animation = {
  spring: {
    damping: 15,
    stiffness: 150,
    mass: 0.8,
  },
  springGentle: {
    damping: 20,
    stiffness: 120,
    mass: 1,
  },
  springSnappy: {
    damping: 12,
    stiffness: 200,
    mass: 0.6,
  },
  timing: {
    fast: 150,
    normal: 250,
    slow: 400,
  },
};

/**
 * Glass Effects - For frosted glass UI elements
 */
export const GlassEffect = {
  light: {
    backgroundColor: "rgba(248, 251, 253, 0.85)",
    borderColor: "rgba(74, 144, 217, 0.12)",
    borderWidth: 1,
  },
  dark: {
    backgroundColor: "rgba(26, 58, 92, 0.85)",
    borderColor: "rgba(126, 200, 227, 0.15)",
    borderWidth: 1,
  },
};
