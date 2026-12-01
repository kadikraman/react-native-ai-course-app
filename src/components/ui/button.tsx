import { Button as UIButton, Host, Text as UIText } from '@expo/ui';
import { fillMaxWidth } from '@expo/ui/jetpack-compose/modifiers';
import { frame } from '@expo/ui/swift-ui/modifiers';
import { StyleSheet, View } from 'react-native';

import { nativeFontName, radius, size as sizes, type } from '@/constants/theme';
import { useAppearance } from '@/hooks/use-theme';

export type ButtonKind = 'filled' | 'outlined' | 'text' | 'danger';

type ButtonProps = {
  label: string;
  onPress?: () => void;
  kind?: ButtonKind;
  /** 'large' (52) is for main actions, 'small' (44) for dense places. */
  size?: 'small' | 'medium' | 'large';
  disabled?: boolean;
  /** Stretches the button to the width of its parent. */
  fullWidth?: boolean;
  accessibilityLabel?: string;
};

const FULL_WIDTH_TEXT = [frame({ maxWidth: 10000, alignment: 'center' }), fillMaxWidth()];

const HEIGHT = { small: sizes.touchTarget, medium: sizes.button, large: sizes.buttonLarge };

/**
 * A pill button on the native @expo/ui Button, with the design colors, height and font.
 * The outline is drawn by a React Native view around the button, because a border on the
 * native button does not follow its radius on iOS.
 * See docs/decisions/2026-12-01-keep-native-controls.md
 */
export function Button({
  label,
  onPress,
  kind = 'filled',
  size = 'medium',
  disabled,
  fullWidth,
}: ButtonProps) {
  const { colors, fonts } = useAppearance();
  const height = HEIGHT[size];

  const fill =
    kind === 'filled' ? (disabled ? colors.backgroundSelected : colors.accent) : 'transparent';
  const textColor = disabled
    ? colors.textSecondary
    : kind === 'filled'
      ? colors.onAccent
      : kind === 'danger'
        ? colors.danger
        : colors.accent;

  return (
    <View
      style={[
        styles.frame,
        fullWidth && styles.fullWidth,
        kind === 'outlined' && {
          borderWidth: 1.5,
          borderColor: disabled ? colors.separator : colors.accent,
        },
      ]}>
      <Host matchContents={fullWidth ? { vertical: true } : true} style={fullWidth ? styles.fullWidth : undefined}>
        <UIButton
          variant="text"
          onPress={onPress}
          disabled={disabled}
          style={{
            height: kind === 'outlined' ? height - 3 : height,
            width: fullWidth ? '100%' : undefined,
            paddingHorizontal: kind === 'text' || kind === 'danger' ? 12 : 22,
            borderRadius: radius.pill,
            backgroundColor: fill,
          }}>
          <UIText
            // A full-width label fills the button, so that its text is centered.
            modifiers={fullWidth ? FULL_WIDTH_TEXT : undefined}
            textStyle={{
              fontFamily: nativeFontName(fonts.bold),
              fontSize: size === 'small' ? 16 : type.button.size,
              color: textColor,
              textAlign: 'center',
            }}>
            {label}
          </UIText>
        </UIButton>
      </Host>
    </View>
  );
}

const styles = StyleSheet.create({
  frame: {
    borderRadius: radius.pill,
    alignSelf: 'flex-start',
  },
  fullWidth: {
    width: '100%',
    alignSelf: 'stretch',
  },
});
