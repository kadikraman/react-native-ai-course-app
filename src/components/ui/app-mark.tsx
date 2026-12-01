import { Image } from 'expo-image';

import { useAppearance } from '@/hooks/use-theme';

const LIGHT = require('@/assets/images/splash-icon.png');
const DARK = require('@/assets/images/splash-icon-dark.png');

/**
 * The "Under one roof" mark: the house and people from the app icon.
 * See docs/decisions/2026-12-01-under-one-roof-icon.md
 */
export function AppMark({ size }: { size: number }) {
  const { scheme } = useAppearance();
  return (
    <Image
      source={scheme === 'dark' ? DARK : LIGHT}
      style={{ width: size, height: size }}
      contentFit="contain"
      accessibilityIgnoresInvertColors
      accessible={false}
    />
  );
}
