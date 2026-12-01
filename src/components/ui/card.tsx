import { View, type ViewProps } from 'react-native';

import { cardShadow } from '@/constants/theme';
import { useAppearance } from '@/hooks/use-theme';

type CardProps = ViewProps & {
  radius?: number;
  /** 'tint' is the accent-tinted card with no shadow (the Join card). */
  tone?: 'element' | 'tint';
};

/**
 * A card: backgroundElement with the card shadow in light mode, or a 1 pt separator border
 * in dark mode. Padding comes from the caller.
 */
export function Card({ radius = 24, tone = 'element', style, ...rest }: CardProps) {
  const { colors, scheme } = useAppearance();
  const surface =
    tone === 'tint'
      ? { backgroundColor: colors.accentTint }
      : scheme === 'dark'
        ? { backgroundColor: colors.backgroundElement, borderWidth: 1, borderColor: colors.separator }
        : { backgroundColor: colors.backgroundElement, boxShadow: cardShadow };

  return <View style={[{ borderRadius: radius }, surface, style]} {...rest} />;
}
