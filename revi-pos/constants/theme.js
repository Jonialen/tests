/**
 * Below are the colors that are used in the app. The colors are defined in the light and dark mode.
 * There are many other ways to style your app. For example, [Nativewind](https://www.nativewind.dev/), [Tamagui](https://tamagui.dev/), [unistyles](https://reactnativeunistyles.vercel.app), etc.
 */

import { Platform } from "react-native";

const palette = {
  primary: "#202BF3",
  secondary: "#FF4D25",
  success: "#00C950",
  warning: "#FE9A00",
  error: "#D61020",
  primaryBlack: "#050D4B",
  textWhite: "#FFFFFF",
  textBlack: "#000000",
  cardSecondaryWhite: "#F8FAFC",
  cardSecondaryBlack: "#141454ff",
};

export const Colors = {
  palette,
  light: {
    text: palette.textBlack,
    background: palette.textWhite,
    tint: palette.primary,
    icon: palette.primaryBlack,
    tabIconDefault: palette.primaryBlack,
    tabIconSelected: palette.primary,
    secondary: palette.secondary,
    success: palette.success,
    warning: palette.warning,
    error: palette.error,
    border: palette.primaryBlack,
    card: palette.textWhite,
    cardSecondary: palette.cardSecondaryWhite,
  },
  dark: {
    text: palette.textWhite,
    background: palette.primaryBlack,
    tint: palette.primary,
    icon: palette.textWhite,
    tabIconDefault: palette.textWhite,
    tabIconSelected: palette.secondary,
    secondary: palette.secondary,
    success: palette.success,
    warning: palette.warning,
    error: palette.error,
    border: palette.textWhite,
    card: palette.primaryBlack,
    cardSecondary: palette.cardSecondaryBlack,
  },
};

export const Fonts = Platform.select({
  ios: {
    /** iOS `UIFontDescriptorSystemDesignDefault` */
    sans: "system-ui",
    /** iOS `UIFontDescriptorSystemDesignSerif` */
    serif: "ui-serif",
    /** iOS `UIFontDescriptorSystemDesignRounded` */
    rounded: "ui-rounded",
    /** iOS `UIFontDescriptorSystemDesignMonospaced` */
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
    rounded:
      "'SF Pro Rounded', 'Hiragino Maru Gothic ProN', Meiryo, 'MS PGothic', sans-serif",
    mono: "SFMono-Regular, Menlo, Monaco, Consolas, 'Liberation Mono', 'Courier New', monospace",
  },
});
