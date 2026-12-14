/**
 * Tema do app mobile — espelha os tokens de `@pww/design-tokens`.
 * Claro por defeito; o utilizador pode escolher sistema, claro ou escuro (drawer).
 */

import { palette } from "@pww/design-tokens";

export const Colors = {
  light: {
    background: palette.white,
    surface: palette.softGrey,
    card: palette.white,
    text: palette.obsidian,
    textSecondary: "#6B7171",
    muted: palette.mutedGrey,
    border: "#E4E6E6",
    accent: palette.teal,
    accentInk: "#00897D",
    accentSoft: "#E8F9F7",
    ink: palette.obsidian,
    inkForeground: palette.white,
    /** Painéis escuros da marca (drawer, capas, cartão): no claro sem contorno. */
    panel: palette.obsidian,
    panelBorder: "transparent",
    danger: "#B3261E",
    // Compatibilidade com os primitivos antigos.
    backgroundElement: palette.softGrey,
    backgroundSelected: "#E4E6E6",
  },
  dark: {
    background: palette.obsidian,
    surface: "#171717",
    card: "#1A1A1A",
    text: "#F4F5F5",
    textSecondary: "#A3A9A9",
    muted: "#9AA0A0",
    border: "#2A2A2A",
    accent: palette.teal,
    accentInk: "#2FD8C9",
    accentSoft: "#123A38",
    ink: "#161616",
    inkForeground: palette.white,
    panel: "#1A1C1C",
    panelBorder: "#2E3232",
    danger: "#FF8A80",
    backgroundElement: "#252525",
    backgroundSelected: "#333333",
  },
} as const;

export type ThemeColor = keyof typeof Colors.light & keyof typeof Colors.dark;

/** Nomes registados por `useFonts` (ver `_layout.tsx`). */
export const Fonts = {
  heading: "Manrope_800ExtraBold",
  headingBold: "Manrope_700Bold",
  headingSemi: "Manrope_600SemiBold",
  body: "Inter_400Regular",
  bodyMedium: "Inter_500Medium",
  bodySemi: "Inter_600SemiBold",
  mono: "JetBrainsMono_500Medium",
} as const;

export const Spacing = {
  half: 2,
  one: 4,
  two: 8,
  three: 16,
  four: 24,
  five: 32,
  six: 48,
} as const;

export const Radius = {
  sm: 8,
  md: 12,
  lg: 16,
  xl: 22,
  pill: 999,
} as const;

/** Altura da barra de separadores flutuante, sem safe area. */
export const TabBarHeight = 66;
/** Distância da barra flutuante ao fundo (acima da safe area). */
export const TabBarFloat = 10;
/** Espaço total que a barra ocupa no fundo do ecrã, sem safe area. */
export const TabBarSpace = TabBarHeight + TabBarFloat;
export const ScreenGutter = 20;
