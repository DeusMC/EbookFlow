import { Platform } from "react-native";

const tintColorLight = "#4A90E2";
const tintColorDark = "#5A9AEC";

export const Colors = {
  light: {
    text: "#1A1A1A",
    buttonText: "#FFFFFF",
    tabIconDefault: "#687076",
    tabIconSelected: tintColorLight,
    link: "#4A90E2",
    backgroundRoot: "#FFFFFF",
    backgroundDefault: "#F5F5F5",
    backgroundSecondary: "#EBEBEB",
    backgroundTertiary: "#E0E0E0",
  },
  dark: {
    text: "#E8E8E8",
    buttonText: "#FFFFFF",
    tabIconDefault: "#9BA1A6",
    tabIconSelected: tintColorDark,
    link: "#5A9AEC",
    backgroundRoot: "#1A1A1A",
    backgroundDefault: "#2A2A2A",
    backgroundSecondary: "#353535",
    backgroundTertiary: "#404040",
  },
  sepia: {
    text: "#5C4A2F",
    buttonText: "#FFFFFF",
    tabIconDefault: "#8A7A5F",
    tabIconSelected: "#7A6A4F",
    link: "#6B5B3F",
    backgroundRoot: "#F4ECD8",
    backgroundDefault: "#E8DCC0",
    backgroundSecondary: "#DDD0B4",
    backgroundTertiary: "#D2C4A8",
  },
};

export const ReadingThemes = {
  light: {
    background: "#FFFFFF",
    text: "#1A1A1A",
    ui: "#F5F5F5",
  },
  sepia: {
    background: "#F4ECD8",
    text: "#5C4A2F",
    ui: "#E8DCC0",
  },
  dark: {
    background: "#1A1A1A",
    text: "#E8E8E8",
    ui: "#2A2A2A",
  },
};

export const AccentColors = {
  primary: "#4A90E2",
  success: "#6FCF97",
  warning: "#F2C94C",
  error: "#EB5757",
};

export const HighlightColors = {
  yellow: "rgba(255, 245, 157, 0.4)",
  green: "rgba(165, 214, 167, 0.4)",
  blue: "rgba(144, 202, 249, 0.4)",
  pink: "rgba(244, 143, 177, 0.4)",
};

export const Spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  "2xl": 24,
  "3xl": 32,
  "4xl": 40,
  "5xl": 48,
  inputHeight: 48,
  buttonHeight: 52,
};

export const BorderRadius = {
  xs: 8,
  sm: 12,
  md: 18,
  lg: 24,
  xl: 30,
  "2xl": 40,
  "3xl": 50,
  full: 9999,
};

export const Typography = {
  h1: {
    fontSize: 32,
    fontWeight: "700" as const,
  },
  h2: {
    fontSize: 28,
    fontWeight: "700" as const,
  },
  h3: {
    fontSize: 24,
    fontWeight: "600" as const,
  },
  h4: {
    fontSize: 20,
    fontWeight: "600" as const,
  },
  body: {
    fontSize: 16,
    fontWeight: "400" as const,
  },
  small: {
    fontSize: 14,
    fontWeight: "400" as const,
  },
  link: {
    fontSize: 16,
    fontWeight: "400" as const,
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
    rounded:
      "'SF Pro Rounded', 'Hiragino Maru Gothic ProN', Meiryo, 'MS PGothic', sans-serif",
    mono: "SFMono-Regular, Menlo, Monaco, Consolas, 'Liberation Mono', 'Courier New', monospace",
  },
});

export const Shadows = {
  card: {
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  fab: {
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 3,
  },
};
