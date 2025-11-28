import { Text, type TextProps } from "react-native";

import { useTheme } from "@/hooks/useTheme";
import { Typography } from "@/constants/theme";

export type ThemedTextProps = TextProps & {
  lightColor?: string;
  darkColor?: string;
  colorOverride?: string;
  type?: 
    | "displayLarge" 
    | "displayMedium" 
    | "titleLarge" 
    | "titleMedium" 
    | "h1" 
    | "h2" 
    | "h3" 
    | "h4" 
    | "body" 
    | "bodyLarge" 
    | "bodySmall" 
    | "small" 
    | "caption" 
    | "label" 
    | "button" 
    | "buttonSmall" 
    | "link" 
    | "mono";
};

ThemedText.displayName = "ThemedText";

export function ThemedText({
  style,
  lightColor,
  darkColor,
  colorOverride,
  type = "body",
  ...rest
}: ThemedTextProps) {
  const { theme, isDark } = useTheme();

  const getColor = () => {
    if (colorOverride) {
      return colorOverride;
    }

    if (isDark && darkColor) {
      return darkColor;
    }

    if (!isDark && lightColor) {
      return lightColor;
    }

    if (type === "link") {
      return theme.link;
    }

    if (type === "label" || type === "caption") {
      return theme.textSecondary;
    }

    return theme.text;
  };

  const getTypeStyle = () => {
    switch (type) {
      case "displayLarge":
        return Typography.displayLarge;
      case "displayMedium":
        return Typography.displayMedium;
      case "titleLarge":
        return Typography.titleLarge;
      case "titleMedium":
        return Typography.titleMedium;
      case "h1":
        return Typography.h1;
      case "h2":
        return Typography.h2;
      case "h3":
        return Typography.h3;
      case "h4":
        return Typography.h4;
      case "bodyLarge":
        return Typography.bodyLarge;
      case "body":
        return Typography.body;
      case "bodySmall":
        return Typography.bodySmall;
      case "small":
        return Typography.small;
      case "caption":
        return Typography.caption;
      case "label":
        return Typography.label;
      case "button":
        return Typography.button;
      case "buttonSmall":
        return Typography.buttonSmall;
      case "link":
        return Typography.link;
      case "mono":
        return Typography.mono;
      default:
        return Typography.body;
    }
  };

  return (
    <Text style={[{ color: getColor() }, getTypeStyle(), style]} {...rest} />
  );
}
