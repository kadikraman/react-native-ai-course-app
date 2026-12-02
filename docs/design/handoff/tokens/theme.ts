// My Home design tokens. Generated from the design package. Source of truth: tokens.json.
// Colors = base[scheme] + themes[theme][scheme]. The scheme comes from the Appearance setting.

export type ThemeName = 'denim' | 'terracotta' | 'plum';
export type Appearance = 'automatic' | 'light' | 'dark';
export type Scheme = 'light' | 'dark';

export const DEFAULT_THEME: ThemeName = 'denim';
export const DEFAULT_APPEARANCE: Appearance = 'automatic';

/** Shared by all themes. Names match the app's current tokens where they exist (spec section 8). */
export const base = {
  'light': {
    'background': '#F6F1E9',
    'backgroundElement': '#FFFDF8',
    'backgroundSelected': '#ECE4D6',
    'text': '#2B2621',
    'textSecondary': '#6B6056',
    'separator': '#E4DACB',
    'sphereEmpty': '#EFE7DA'
  },
  'dark': {
    'background': '#1B1815',
    'backgroundElement': '#262220',
    'backgroundSelected': '#342E28',
    'text': '#F3ECE2',
    'textSecondary': '#B8AB9A',
    'separator': '#3B342D',
    'sphereEmpty': '#2E2924'
  }
} as const;

/** Per theme: accent family, danger, sphere liquid and font. */
export const themes = {
  'denim': {
    'label': 'Denim',
    'fontFamily': 'Instrument Sans',
    'light': {
      'accent': '#3D5E8C',
      'accentPressed': '#324E75',
      'onAccent': '#FFFFFF',
      'accentTint': '#E4EBF5',
      'danger': '#B0392C',
      'onDanger': '#FFFFFF',
      'sphereLiquid': '#8FAAD0'
    },
    'dark': {
      'accent': '#A2BCE3',
      'accentPressed': '#B9CCEA',
      'onAccent': '#0F1C2E',
      'accentTint': '#1E2633',
      'danger': '#F0907E',
      'onDanger': '#2A0F0A',
      'sphereLiquid': '#4F6C96'
    }
  },
  'terracotta': {
    'label': 'Terracotta',
    'fontFamily': 'Figtree',
    'light': {
      'accent': '#A3492E',
      'accentPressed': '#8A3C26',
      'onAccent': '#FFFFFF',
      'accentTint': '#F7E3DA',
      'danger': '#A21F45',
      'onDanger': '#FFFFFF',
      'sphereLiquid': '#DA9478'
    },
    'dark': {
      'accent': '#EFA587',
      'accentPressed': '#F3BBA4',
      'onAccent': '#2A140C',
      'accentTint': '#33231D',
      'danger': '#F58CA6',
      'onDanger': '#2A0610',
      'sphereLiquid': '#9A5640'
    }
  },
  'plum': {
    'label': 'Plum',
    'fontFamily': 'Manrope',
    'light': {
      'accent': '#7B3C6B',
      'accentPressed': '#66315A',
      'onAccent': '#FFFFFF',
      'accentTint': '#F2E2EE',
      'danger': '#B0392C',
      'onDanger': '#FFFFFF',
      'sphereLiquid': '#C08BB2'
    },
    'dark': {
      'accent': '#DBA6CC',
      'accentPressed': '#E5BDDA',
      'onAccent': '#2B0F24',
      'accentTint': '#2D1F2A',
      'danger': '#F0907E',
      'onDanger': '#2A0F0A',
      'sphereLiquid': '#83507A'
    }
  }
} as const;

/**
 * Font file names per theme and weight, as loaded with expo-font.
 * These are the @expo-google-fonts export names. Check them against the installed packages:
 * @expo-google-fonts/instrument-sans, @expo-google-fonts/figtree, @expo-google-fonts/manrope.
 * React Native needs one family name per weight, so do not rely on fontWeight with custom fonts.
 */
export const fontFiles = {
  denim: { regular: 'InstrumentSans_400Regular', medium: 'InstrumentSans_500Medium', semibold: 'InstrumentSans_600SemiBold', bold: 'InstrumentSans_700Bold' },
  terracotta: { regular: 'Figtree_400Regular', medium: 'Figtree_500Medium', semibold: 'Figtree_600SemiBold', bold: 'Figtree_700Bold' },
  plum: { regular: 'Manrope_400Regular', medium: 'Manrope_500Medium', semibold: 'Manrope_600SemiBold', bold: 'Manrope_700Bold' },
} as const;

export type Colors = (typeof base)['light'] & (typeof themes)['denim']['light'];

export function getColors(theme: ThemeName, scheme: Scheme): Colors {
  return { ...base[scheme], ...themes[theme][scheme] } as Colors;
}

export function resolveScheme(appearance: Appearance, deviceScheme: Scheme | null | undefined): Scheme {
  return appearance === 'automatic' ? (deviceScheme ?? 'light') : appearance;
}

export const type = {
  'titleDesktop': {
    'size': 56,
    'lineHeight': 60,
    'weight': 700,
    'letterSpacing': -1.2
  },
  'titlePhone': {
    'size': 30,
    'lineHeight': 36,
    'weight': 700,
    'letterSpacing': -0.3
  },
  'ideaDesktop': {
    'size': 40,
    'lineHeight': 50,
    'weight': 700,
    'letterSpacing': -0.6
  },
  'inviteCode': {
    'size': 32,
    'lineHeight': 38,
    'weight': 700,
    'letterSpacing': 5
  },
  'ideaPhone': {
    'size': 25,
    'lineHeight': 33,
    'weight': 700
  },
  'dialogTitle': {
    'size': 22,
    'lineHeight': 28,
    'weight': 700
  },
  'sectionHeader': {
    'size': 17,
    'lineHeight': 22,
    'weight': 700
  },
  'body': {
    'size': 17,
    'lineHeight': 22,
    'weight': 600
  },
  'button': {
    'size': 17,
    'lineHeight': 22,
    'weight': 700
  },
  'secondary': {
    'size': 15,
    'lineHeight': 22,
    'weight': 500
  },
  'caption': {
    'size': 13,
    'lineHeight': 18,
    'weight': 400
  },
  'label': {
    'size': 12,
    'lineHeight': 16,
    'weight': 700,
    'letterSpacing': 1.2,
    'textTransform': 'uppercase'
  }
} as const;

export const spacing = { xxs: 4, xs: 8, sm: 12, md: 16, screen: 22, lg: 32, xl: 48, xxl: 56 } as const;

export const radius = {
  'field': 16,
  'row': 20,
  'card': 24,
  'bigCard': 28,
  'dialog': 28,
  'pill': 999
} as const;

export const size = {
  'touchTarget': 44,
  'button': 48,
  'buttonLarge': 52,
  'field': 48,
  'fieldLarge': 56,
  'checkbox': 26,
    'avatar': 28,
  'sphere': {
    'phone': 108,
    'compact': 44,
    'desktop': 220
  },
  'sphereRing': 5,
  'contentMaxWidth': 1240,
  'dialogWidth': 440
} as const;

export const motion = {
  'standardMs': 200,
  'dialogInMs': 250,
  'dialogOutMs': 180,
  'tickMs': 150,
  'moveToDoneDelayMs': 400,
  'reduceMotionFadeMs': 150
} as const;

export const breakpoints = {
  'tablet': 768,
  'desktop': 1200
} as const;
