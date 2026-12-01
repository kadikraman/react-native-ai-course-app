import { useContext } from 'react';

import { AppearanceContext } from '@/components/appearance-provider';

/** The colors of the current theme and scheme. */
export function useTheme() {
  return useContext(AppearanceContext).colors;
}

/** The whole Appearance state: mode, theme, scheme, colors, fonts and the setters. */
export function useAppearance() {
  return useContext(AppearanceContext);
}
