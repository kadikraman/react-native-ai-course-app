import { createContext, type ReactNode, useCallback, useEffect, useMemo, useState } from 'react';
import { Appearance as RNAppearance, Platform } from 'react-native';

import {
  type Appearance,
  type Colors,
  DEFAULT_APPEARANCE,
  DEFAULT_THEME,
  fontFiles,
  getColors,
  resolveScheme,
  type Scheme,
  type ThemeFonts,
  type ThemeName,
} from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { loadAppearanceSettings, saveAppearance, saveTheme } from '@/lib/appearance-storage';

export type AppearanceState = {
  /** False until the saved settings are read. */
  loaded: boolean;
  appearance: Appearance;
  theme: ThemeName;
  scheme: Scheme;
  colors: Colors;
  fonts: ThemeFonts;
  setAppearance: (appearance: Appearance) => void;
  setTheme: (theme: ThemeName) => void;
};

const noop = () => {};

export const AppearanceContext = createContext<AppearanceState>({
  loaded: false,
  appearance: DEFAULT_APPEARANCE,
  theme: DEFAULT_THEME,
  scheme: 'light',
  colors: getColors(DEFAULT_THEME, 'light'),
  fonts: fontFiles[DEFAULT_THEME],
  setAppearance: noop,
  setTheme: noop,
});

/**
 * The Appearance settings of this device: the mode (automatic, light or dark) and the theme.
 * The mode also overrides the native color scheme, so that the tab bar, alerts and the
 * keyboard follow it. See docs/decisions/2026-12-01-theme-mode-device-settings.md
 */
export function AppearanceProvider({ children }: { children: ReactNode }) {
  const [loaded, setLoaded] = useState(false);
  const [appearance, setAppearanceState] = useState<Appearance>(DEFAULT_APPEARANCE);
  const [theme, setThemeState] = useState<ThemeName>(DEFAULT_THEME);
  // With an override active, this returns the forced scheme. "automatic" removes the
  // override, so then it is the device scheme.
  const deviceScheme = useColorScheme();

  useEffect(() => {
    let active = true;
    loadAppearanceSettings()
      .then((saved) => {
        if (!active) return;
        if (saved.appearance) setAppearanceState(saved.appearance);
        if (saved.theme) setThemeState(saved.theme);
      })
      .catch((error) => console.warn('Could not read the appearance settings', error))
      .finally(() => {
        if (active) setLoaded(true);
      });
    return () => {
      active = false;
    };
  }, []);

  // React Native 0.88: 'auto' removes the override. Web has no native UI to override.
  useEffect(() => {
    if (Platform.OS === 'web') return;
    RNAppearance.setColorScheme(appearance === 'automatic' ? 'auto' : appearance);
  }, [appearance]);

  const setAppearance = useCallback((next: Appearance) => {
    setAppearanceState(next);
    saveAppearance(next).catch((error) => console.warn('Could not save the mode', error));
  }, []);

  const setTheme = useCallback((next: ThemeName) => {
    setThemeState(next);
    saveTheme(next).catch((error) => console.warn('Could not save the theme', error));
  }, []);

  const scheme = resolveScheme(appearance, deviceScheme);

  // Web: the focus ring in src/global.css reads these CSS variables.
  useEffect(() => {
    if (Platform.OS !== 'web') return;
    const colors = getColors(theme, scheme);
    const root = document.documentElement.style;
    root.setProperty('--focus-ring', colors.accent);
    root.setProperty('--focus-gap', colors.background);
    root.setProperty('color-scheme', scheme);
  }, [theme, scheme]);

  const value = useMemo<AppearanceState>(
    () => ({
      loaded,
      appearance,
      theme,
      scheme,
      colors: getColors(theme, scheme),
      fonts: fontFiles[theme],
      setAppearance,
      setTheme,
    }),
    [loaded, appearance, theme, scheme, setAppearance, setTheme],
  );

  return <AppearanceContext.Provider value={value}>{children}</AppearanceContext.Provider>;
}
