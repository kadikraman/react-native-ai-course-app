import { Host, TextInput, type TextInputProps, type TextInputRef } from '@expo/ui';
import { type Ref, useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { nativeFontName, radius as radii } from '@/constants/theme';
import { useAppearance } from '@/hooks/use-theme';

type TextFieldProps = Omit<TextInputProps, 'style' | 'textStyle' | 'onFocus' | 'onBlur'> & {
  ref?: Ref<TextInputRef>;
  /** 48 by default, 52 to 56 for main fields. */
  height?: number;
  fontSize?: number;
  weight?: 'medium' | 'semibold' | 'bold';
  letterSpacing?: number;
  /** 'plain' has the background color and a separator border; 'element' has no border. */
  tone?: 'plain' | 'element';
  error?: boolean;
};

/**
 * A text field on the native @expo/ui TextInput. A React Native view around it draws the
 * radius, the border, the focus ring and the error border.
 * See docs/decisions/2026-12-01-keep-native-controls.md
 */
export function TextField({
  ref,
  height = 48,
  fontSize = 17,
  weight = 'semibold',
  letterSpacing,
  tone = 'plain',
  error,
  ...rest
}: TextFieldProps) {
  const { colors, fonts } = useAppearance();
  const [focused, setFocused] = useState(false);

  const borderColor = error
    ? colors.danger
    : focused
      ? colors.accent
      : tone === 'plain'
        ? colors.separator
        : 'transparent';
  const borderWidth = error || focused ? 2 : tone === 'plain' ? 1 : 2;

  return (
    <View
      style={[
        styles.frame,
        {
          // minHeight, so that the field grows with large text.
          minHeight: height,
          paddingVertical: 6,
          backgroundColor: tone === 'plain' ? colors.background : colors.backgroundElement,
          borderColor,
          borderWidth,
          // The 4 pt ring of accent at 20% opacity while the field has focus.
          boxShadow: focused && !error ? `0 0 0 4px ${colors.accent}33` : undefined,
        },
      ]}>
      <Host matchContents={{ vertical: true }} style={styles.host}>
        <TextInput
          ref={ref}
          {...rest}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          placeholderTextColor={colors.textSecondary}
          cursorColor={colors.accent}
          textStyle={{
            fontFamily: nativeFontName(fonts[weight]),
            fontSize,
            color: colors.text,
            letterSpacing,
          }}
          style={{ width: '100%', backgroundColor: 'transparent', borderWidth: 0 }}
        />
      </Host>
    </View>
  );
}

const styles = StyleSheet.create({
  frame: {
    borderRadius: radii.field,
    justifyContent: 'center',
    paddingHorizontal: 14,
  },
  host: {
    width: '100%',
  },
});
