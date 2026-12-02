import { Text, type TextProps, type TextStyle } from 'react-native';

import { type ThemeColor, type ThemeFonts, type, type TypeName, weightName } from '@/constants/theme';
import { useAppearance } from '@/hooks/use-theme';

// Older names, kept for the screens that plan 006 has not restyled yet.
type LegacyType = 'default' | 'title' | 'small' | 'smallBold' | 'subtitle' | 'link';

const legacy: Record<LegacyType, TypeName> = {
  default: 'secondary',
  title: 'inviteCode',
  small: 'caption',
  smallBold: 'sectionHeader',
  subtitle: 'titlePhone',
  link: 'button',
};

export type ThemedTextProps = TextProps & {
  type?: TypeName | LegacyType;
  themeColor?: ThemeColor;
  /** Overrides the weight of the type style. */
  weight?: 400 | 500 | 600 | 700;
};

/** The style of a design type in the font of the current theme. */
export function textStyle(fonts: ThemeFonts, name: TypeName, weight?: number): TextStyle {
  const t = type[name];
  return {
    fontFamily: fonts[weightName(weight ?? t.weight)],
    fontSize: t.size,
    lineHeight: t.lineHeight,
    letterSpacing: 'letterSpacing' in t ? t.letterSpacing : undefined,
    textTransform: 'textTransform' in t ? t.textTransform : undefined,
  };
}

// Large type grows less with the system text size, so that titles do not break inside words.
const DISPLAY: TypeName[] = ['titleDesktop', 'titlePhone', 'ideaDesktop', 'ideaPhone', 'inviteCode', 'dialogTitle'];

export function ThemedText({ style, type: name = 'secondary', themeColor, weight, ...rest }: ThemedTextProps) {
  const { colors, fonts } = useAppearance();
  const typeName = name in legacy ? legacy[name as LegacyType] : (name as TypeName);
  const color = colors[themeColor ?? (name === 'link' ? 'accent' : 'text')];

  return (
    <Text
      maxFontSizeMultiplier={DISPLAY.includes(typeName) ? 1.3 : 1.8}
      style={[textStyle(fonts, typeName, weight), { color }, style]}
      {...rest}
    />
  );
}
