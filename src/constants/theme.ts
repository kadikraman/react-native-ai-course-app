/**
 * Design tokens. Source: docs/design/handoff/tokens/theme.ts (plan 006).
 * Colors = base[scheme] + themes[theme][scheme]. The scheme comes from the Appearance setting.
 * See docs/design/handoff/docs/appearance-and-themes.md and
 * docs/decisions/2026-12-01-theme-mode-device-settings.md
 */

import '@/global.css';

import { Platform } from 'react-native';

export type ThemeName = 'denim' | 'terracotta' | 'plum';
export type Appearance = 'automatic' | 'light' | 'dark';
export type Scheme = 'light' | 'dark';

export const DEFAULT_THEME: ThemeName = 'denim';
export const DEFAULT_APPEARANCE: Appearance = 'automatic';
export const THEME_NAMES: ThemeName[] = ['denim', 'terracotta', 'plum'];

/** Shared by all themes. */
export const base = {
  light: {
    background: '#F6F1E9',
    backgroundElement: '#FFFDF8',
    backgroundSelected: '#ECE4D6',
    text: '#2B2621',
    textSecondary: '#6B6056',
    separator: '#E4DACB',
    sphereEmpty: '#EFE7DA',
  },
  dark: {
    background: '#1B1815',
    backgroundElement: '#262220',
    backgroundSelected: '#342E28',
    text: '#F3ECE2',
    textSecondary: '#B8AB9A',
    separator: '#3B342D',
    sphereEmpty: '#2E2924',
  },
} as const;

/** Per theme: accent family, danger, sphere liquid and font. */
export const themes = {
  denim: {
    label: 'Denim',
    fontFamily: 'Instrument Sans',
    light: {
      accent: '#3D5E8C',
      accentPressed: '#324E75',
      onAccent: '#FFFFFF',
      accentTint: '#E4EBF5',
      danger: '#B0392C',
      onDanger: '#FFFFFF',
      sphereLiquid: '#8FAAD0',
    },
    dark: {
      accent: '#A2BCE3',
      accentPressed: '#B9CCEA',
      onAccent: '#0F1C2E',
      accentTint: '#1E2633',
      danger: '#F0907E',
      onDanger: '#2A0F0A',
      sphereLiquid: '#4F6C96',
    },
  },
  terracotta: {
    label: 'Terracotta',
    fontFamily: 'Figtree',
    light: {
      accent: '#A3492E',
      accentPressed: '#8A3C26',
      onAccent: '#FFFFFF',
      accentTint: '#F7E3DA',
      danger: '#A21F45',
      onDanger: '#FFFFFF',
      sphereLiquid: '#DA9478',
    },
    dark: {
      accent: '#EFA587',
      accentPressed: '#F3BBA4',
      onAccent: '#2A140C',
      accentTint: '#33231D',
      danger: '#F58CA6',
      onDanger: '#2A0610',
      sphereLiquid: '#9A5640',
    },
  },
  plum: {
    label: 'Plum',
    fontFamily: 'Manrope',
    light: {
      accent: '#7B3C6B',
      accentPressed: '#66315A',
      onAccent: '#FFFFFF',
      accentTint: '#F2E2EE',
      danger: '#B0392C',
      onDanger: '#FFFFFF',
      sphereLiquid: '#C08BB2',
    },
    dark: {
      accent: '#DBA6CC',
      accentPressed: '#E5BDDA',
      onAccent: '#2B0F24',
      accentTint: '#2D1F2A',
      danger: '#F0907E',
      onDanger: '#2A0F0A',
      sphereLiquid: '#83507A',
    },
  },
} as const;

type BaseColors = { [K in keyof (typeof base)['light']]: string };
type ThemeColors = { [K in keyof (typeof themes)['denim']['light']]: string };
export type Colors = BaseColors & ThemeColors;
export type ThemeColor = keyof Colors;

export function getColors(theme: ThemeName, scheme: Scheme): Colors {
  return { ...base[scheme], ...themes[theme][scheme] };
}

export function resolveScheme(appearance: Appearance, deviceScheme: string | null | undefined): Scheme {
  if (appearance !== 'automatic') return appearance;
  return deviceScheme === 'dark' ? 'dark' : 'light';
}

/**
 * Font family names per theme and weight, as loaded with useFonts in the root layout.
 * React Native needs one family name per weight, so styles set the family, not fontWeight.
 * See docs/decisions/2026-12-01-fonts-google-fonts-usefonts.md
 */
export const fontFiles = {
  denim: {
    regular: 'InstrumentSans_400Regular',
    medium: 'InstrumentSans_500Medium',
    semibold: 'InstrumentSans_600SemiBold',
    bold: 'InstrumentSans_700Bold',
  },
  terracotta: {
    regular: 'Figtree_400Regular',
    medium: 'Figtree_500Medium',
    semibold: 'Figtree_600SemiBold',
    bold: 'Figtree_700Bold',
  },
  plum: {
    regular: 'Manrope_400Regular',
    medium: 'Manrope_500Medium',
    semibold: 'Manrope_600SemiBold',
    bold: 'Manrope_700Bold',
  },
} as const;

export type FontWeightName = keyof (typeof fontFiles)['denim'];
export type ThemeFonts = { [K in FontWeightName]: string };

/**
 * The font name for native @expo/ui controls. On iOS, SwiftUI's Font.custom needs the
 * PostScript name of the file ("InstrumentSans_700Bold" is "InstrumentSans-Bold"). Android
 * and web find the font by the name that useFonts loaded it with.
 */
export function nativeFontName(family: string) {
  if (Platform.OS !== 'ios') return family;
  return family.replace(/_\d00(\w+)$/, '-$1');
}

export function weightName(weight: number): FontWeightName {
  if (weight >= 700) return 'bold';
  if (weight >= 600) return 'semibold';
  if (weight >= 500) return 'medium';
  return 'regular';
}

export const type = {
  titleDesktop: { size: 56, lineHeight: 60, weight: 700, letterSpacing: -1.2 },
  titlePhone: { size: 30, lineHeight: 36, weight: 700, letterSpacing: -0.3 },
  ideaDesktop: { size: 40, lineHeight: 50, weight: 700, letterSpacing: -0.6 },
  inviteCode: { size: 32, lineHeight: 38, weight: 700, letterSpacing: 5 },
  ideaPhone: { size: 25, lineHeight: 33, weight: 700 },
  dialogTitle: { size: 22, lineHeight: 28, weight: 700 },
  sectionHeader: { size: 17, lineHeight: 22, weight: 700 },
  body: { size: 17, lineHeight: 22, weight: 600 },
  button: { size: 17, lineHeight: 22, weight: 700 },
  secondary: { size: 15, lineHeight: 22, weight: 500 },
  caption: { size: 13, lineHeight: 18, weight: 400 },
  label: { size: 12, lineHeight: 16, weight: 700, letterSpacing: 1.2, textTransform: 'uppercase' },
} as const;

export type TypeName = keyof typeof type;

export const spacing = { xxs: 4, xs: 8, sm: 12, md: 16, screen: 22, lg: 32, xl: 48, xxl: 56 } as const;

export const radius = { field: 16, row: 20, card: 24, bigCard: 28, dialog: 28, pill: 999 } as const;

export const size = {
  touchTarget: 44,
  button: 48,
  buttonLarge: 52,
  field: 48,
  fieldLarge: 56,
  checkbox: 26,
  avatar: 28,
  sphere: { phone: 108, compact: 44, desktop: 220 },
  sphereRing: 5,
  contentMaxWidth: 1240,
  dialogWidth: 440,
} as const;

export const motion = {
  standardMs: 200,
  dialogInMs: 250,
  dialogOutMs: 180,
  tickMs: 150,
  moveToDoneDelayMs: 400,
  reduceMotionFadeMs: 150,
} as const;

export const breakpoints = { tablet: 768, desktop: 1200 } as const;

/** Card shadow in light mode. In dark mode, cards use a 1 pt separator border instead. */
export const cardShadow = '0 1px 2px rgba(70,50,30,0.06), 0 6px 18px rgba(70,50,30,0.06)';
export const sphereShadow = '0 8px 24px rgba(70,50,30,0.12)';

// Older spacing scale, still used by screens that plan 006 has not restyled yet.
export const Spacing = {
  half: 2,
  one: 4,
  two: 8,
  three: 16,
  four: 24,
  five: 32,
  six: 64,
} as const;

/** Space under the scroll content, so that the last item scrolls above the floating tab bar. */
export const BottomTabInset = (Platform.select({ ios: 50, android: 80, web: 80 }) ?? 0) + spacing.md;
