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

/**
 * Per theme: accent family, danger, sphere liquid, font, the decider wheel slices
 * (wheelSlice1 to wheelSlice6; the label color is `text`) and the confetti colors.
 */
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
      wheelSlice1: '#D0DCEC',
      wheelSlice2: '#B0BCDD',
      wheelSlice3: '#DEEAF2',
      wheelSlice4: '#A1A7D3',
      wheelSlice5: '#C2DBE5',
      wheelSlice6: '#95A7CB',
      confetti: ['#3D5E8C', '#8FAAD0', '#E4EBF5', '#B0BCDD', '#A1A7D3', '#95A7CB'],
    },
    dark: {
      accent: '#A2BCE3',
      accentPressed: '#B9CCEA',
      onAccent: '#0F1C2E',
      accentTint: '#1E2633',
      danger: '#F0907E',
      onDanger: '#2A0F0A',
      sphereLiquid: '#4F6C96',
      wheelSlice1: '#2A3547',
      wheelSlice2: '#38405C',
      wheelSlice3: '#23323E',
      wheelSlice4: '#424567',
      wheelSlice5: '#304650',
      wheelSlice6: '#485470',
      confetti: ['#A2BCE3', '#4F6C96', '#1E2633', '#38405C', '#424567', '#485470'],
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
      wheelSlice1: '#ECD6D0',
      wheelSlice2: '#DDC2B0',
      wheelSlice3: '#F2DFDE',
      wheelSlice4: '#D3BCA1',
      wheelSlice5: '#E5C2C5',
      wheelSlice6: '#CBA695',
      confetti: ['#A3492E', '#DA9478', '#F7E3DA', '#DDC2B0', '#D3BCA1', '#CBA695'],
    },
    dark: {
      accent: '#EFA587',
      accentPressed: '#F3BBA4',
      onAccent: '#2A140C',
      accentTint: '#33231D',
      danger: '#F58CA6',
      onDanger: '#2A0610',
      sphereLiquid: '#9A5640',
      wheelSlice1: '#47322A',
      wheelSlice2: '#5C4838',
      wheelSlice3: '#3E2623',
      wheelSlice4: '#675742',
      wheelSlice5: '#503030',
      wheelSlice6: '#705748',
      confetti: ['#EFA587', '#9A5640', '#33231D', '#5C4838', '#675742', '#705748'],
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
      wheelSlice1: '#ECD0E5',
      wheelSlice2: '#DDB0CA',
      wheelSlice3: '#F2DEF1',
      wheelSlice4: '#D3A1B7',
      wheelSlice5: '#E3C2E5',
      wheelSlice6: '#CB95B9',
      confetti: ['#7B3C6B', '#C08BB2', '#F2E2EE', '#DDB0CA', '#D3A1B7', '#CB95B9'],
    },
    dark: {
      accent: '#DBA6CC',
      accentPressed: '#E5BDDA',
      onAccent: '#2B0F24',
      accentTint: '#2D1F2A',
      danger: '#F0907E',
      onDanger: '#2A0F0A',
      sphereLiquid: '#83507A',
      wheelSlice1: '#472A3E',
      wheelSlice2: '#5C384C',
      wheelSlice3: '#3E233B',
      wheelSlice4: '#674251',
      wheelSlice5: '#4F3050',
      wheelSlice6: '#704861',
      confetti: ['#DBA6CC', '#83507A', '#2D1F2A', '#5C384C', '#674251', '#704861'],
    },
  },
} as const;

type BaseColors = { [K in keyof (typeof base)['light']]: string };
type ThemeColors = { [K in Exclude<keyof (typeof themes)['denim']['light'], 'confetti'>]: string } & {
  confetti: readonly string[];
};
export type Colors = BaseColors & ThemeColors;
/** A color token name (the confetti list is not a single color). */
export type ThemeColor = Exclude<keyof Colors, 'confetti'>;

export function getColors(theme: ThemeName, scheme: Scheme): Colors {
  return { ...base[scheme], ...themes[theme][scheme] };
}

/** Slice color for option index i of n. If the last slice would match the first, it uses wheelSlice4. */
export function wheelSliceColor(colors: Colors, i: number, n: number): string {
  let k = i % 6;
  if (i === n - 1 && n > 1 && k === 0) k = 3;
  return colors[`wheelSlice${k + 1}` as 'wheelSlice1'];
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
  wheel: {
    phone: 300,
    tablet: 320,
    desktop: 380,
    preview: 64,
    empty: 132,
    spinButtonRatio: 0.26,
    pointerRatio: 0.1,
    ring: 10,
  },
  sphere: { phone: 108, compact: 44, desktop: 220 },
  sphereRing: 5,
  contentMaxWidth: 1240,
  dialogWidth: 440,
} as const;

/** The decider wheel. See docs/design/handoff/docs/components.md, Decider wheel. */
export const wheel = {
  minOptions: 2,
  maxOptions: 12,
  maxOptionLength: 40,
  labelSize: { 2: 19, 3: 18, 4: 17, 5: 16, 6: 16, 7: 15, 8: 14, 9: 13, 10: 13, 11: 12, 12: 12 } as Record<number, number>,
  labelRadius: 0.84,
  fadeOpacity: 0.32,
  fadeLabelOpacity: 0.45,
  winnerOutline: 3.5,
} as const;

export const motion = {
  standardMs: 200,
  dialogInMs: 250,
  dialogOutMs: 180,
  tickMs: 150,
  moveToDoneDelayMs: 400,
  reduceMotionFadeMs: 150,
  // Decider wheel. See docs/design/handoff/docs/accessibility-and-motion.md
  spinMs: 4200,
  spinTurnsMin: 5,
  spinTurnsMax: 6,
  /** cubic-bezier(0.12, 0.8, 0.2, 1), for Reanimated's Easing.bezier. */
  spinEasing: [0.12, 0.8, 0.2, 1] as const,
  spinLandWithinSlice: [0.25, 0.75] as const,
  tickMinIntervalMs: 40,
  pointerFlickDeg: 14,
  pointerFlickMs: 90,
  winnerFadeMs: 300,
  confettiMs: 1500,
  confettiPieces: 40,
  confettiFadeOutMs: 300,
  remoteResultMs: 250,
  remoteWheelTurnMs: 600,
  flickToSpinVelocity: 800,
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
