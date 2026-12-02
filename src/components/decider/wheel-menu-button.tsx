import { Pressable, StyleSheet, type ViewStyle } from 'react-native';

import { Icon, type IconName } from '@/components/ui/icon';
import { cardShadow, size } from '@/constants/theme';
import { useAppearance } from '@/hooks/use-theme';

/** The props of WheelMenu (wheel-menu.ios.tsx, wheel-menu.tsx and wheel-menu.web.tsx). */
export type WheelMenuProps = {
  wheelName: string;
  onRename: () => void;
  onDelete: () => void;
};

/** The 44 pt round surface of the back and menu buttons: the card shadow, or a border in dark mode. */
export function useRoundSurface(): ViewStyle {
  const { colors, scheme } = useAppearance();
  return {
    width: size.touchTarget,
    height: size.touchTarget,
    borderRadius: size.touchTarget / 2,
    backgroundColor: colors.backgroundElement,
    ...(scheme === 'dark' ? { borderWidth: 1, borderColor: colors.separator } : { boxShadow: cardShadow }),
  };
}

type RoundIconButtonProps = {
  icon: IconName;
  label: string;
  onPress: () => void;
  expanded?: boolean;
};

/** A 44 pt round button with an icon (back, menu). See docs/design/handoff/docs/screens.md, 7.3. */
export function RoundIconButton({ icon, label, onPress, expanded }: RoundIconButtonProps) {
  const { colors } = useAppearance();
  const surface = useRoundSurface();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      aria-expanded={expanded}
      aria-haspopup={expanded === undefined ? undefined : 'menu'}
      onPress={onPress}
      style={({ pressed, hovered }) => [
        surface,
        styles.center,
        (pressed || hovered) && { backgroundColor: colors.backgroundSelected },
      ]}>
      <Icon name={icon} size={20} color={colors.text} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  center: {
    alignItems: 'center',
    justifyContent: 'center',
  },
});
