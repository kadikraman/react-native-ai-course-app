import { SymbolView } from 'expo-symbols';
import type { ColorValue } from 'react-native';

/**
 * The icons of the design, as SF Symbols on iOS and Material Symbols on Android and web.
 * See docs/decisions/2026-12-01-icons-expo-symbols.md
 */
const ICONS = {
  house: { ios: 'house', android: 'home', web: 'home' },
  lightbulb: { ios: 'lightbulb', android: 'lightbulb', web: 'lightbulb' },
  gear: { ios: 'gearshape', android: 'settings', web: 'settings' },
  people: { ios: 'person.2', android: 'group', web: 'group' },
  trash: { ios: 'trash', android: 'delete', web: 'delete' },
  plus: { ios: 'plus', android: 'add', web: 'add' },
  refresh: { ios: 'arrow.clockwise', android: 'refresh', web: 'refresh' },
  jar: { ios: 'lightbulb.max', android: 'emoji_objects', web: 'emoji_objects' },
  pot: { ios: 'frying.pan', android: 'skillet', web: 'skillet' },
  sparkle: { ios: 'sparkles', android: 'auto_awesome', web: 'auto_awesome' },
  leaf: { ios: 'leaf', android: 'eco', web: 'eco' },
  clock: { ios: 'clock', android: 'schedule', web: 'schedule' },
  check: { ios: 'checkmark', android: 'check', web: 'check' },
  checkCircle: { ios: 'checkmark.circle', android: 'check_circle', web: 'check_circle' },
  alert: { ios: 'exclamationmark.circle', android: 'error', web: 'error' },
  bag: { ios: 'bag', android: 'shopping_bag', web: 'shopping_bag' },
  chevronDown: { ios: 'chevron.down', android: 'expand_more', web: 'expand_more' },
  copy: { ios: 'doc.on.doc', android: 'content_copy', web: 'content_copy' },
  share: { ios: 'square.and.arrow.up', android: 'share', web: 'share' },
  sun: { ios: 'sun.max', android: 'light_mode', web: 'light_mode' },
  moon: { ios: 'moon', android: 'dark_mode', web: 'dark_mode' },
  automatic: { ios: 'circle.lefthalf.filled', android: 'contrast', web: 'contrast' },
  dice: { ios: 'die.face.5', android: 'casino', web: 'casino' },
  chevronLeft: { ios: 'chevron.left', android: 'chevron_left', web: 'chevron_left' },
  chevronRight: { ios: 'chevron.right', android: 'chevron_right', web: 'chevron_right' },
  dots: { ios: 'ellipsis', android: 'more_horiz', web: 'more_horiz' },
  pencil: { ios: 'pencil', android: 'edit', web: 'edit' },
} as const;

export type IconName = keyof typeof ICONS;

type IconProps = {
  name: IconName;
  size?: number;
  color: ColorValue;
};

export function Icon({ name, size = 20, color }: IconProps) {
  return (
    <SymbolView
      name={ICONS[name]}
      size={size}
      tintColor={color}
      weight="medium"
      style={{ width: size, height: size }}
      accessible={false}
      importantForAccessibility="no"
    />
  );
}
