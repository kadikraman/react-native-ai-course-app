import AsyncStorage from '@react-native-async-storage/async-storage';

import { type Appearance, THEME_NAMES, type ThemeName } from '@/constants/theme';

// Device settings, not household data.
// See docs/decisions/2026-12-01-theme-mode-device-settings.md
const APPEARANCE_KEY = 'settings.appearance';
const THEME_KEY = 'settings.theme';

const APPEARANCES: Appearance[] = ['automatic', 'light', 'dark'];

export async function loadAppearanceSettings(): Promise<{
  appearance: Appearance | null;
  theme: ThemeName | null;
}> {
  const [appearance, theme] = await Promise.all([
    AsyncStorage.getItem(APPEARANCE_KEY),
    AsyncStorage.getItem(THEME_KEY),
  ]);
  return {
    appearance: APPEARANCES.includes(appearance as Appearance) ? (appearance as Appearance) : null,
    theme: THEME_NAMES.includes(theme as ThemeName) ? (theme as ThemeName) : null,
  };
}

export function saveAppearance(appearance: Appearance) {
  return AsyncStorage.setItem(APPEARANCE_KEY, appearance);
}

export function saveTheme(theme: ThemeName) {
  return AsyncStorage.setItem(THEME_KEY, theme);
}
