import { useState, useSyncExternalStore } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { Icon } from '@/components/ui/icon';
import { useAppearance } from '@/hooks/use-theme';

import { OptionRowContent, type OptionRowProps } from './option-row-content';

// On web, the row has no swipe. A round 40 px Remove button shows on hover or keyboard
// focus, and always on touch screens, as on the Shopping cards.
// See docs/decisions/2026-12-01-web-hover-remove.md
// The server and the first client render say "not touch", so that the HTML matches.
const noSubscribe = () => () => {};
const isTouch = () => window.matchMedia?.('(hover: none)').matches === true;
const notTouch = () => false;

export function OptionRow({ option, index, count, disabled, onRemove }: OptionRowProps) {
  const { colors } = useAppearance();
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const touch = useSyncExternalStore(noSubscribe, isTouch, notTouch);
  const active = !disabled && (hovered || focused);
  const visible = !disabled && (touch || active);

  return (
    <View
      style={[styles.container, active && { outlineWidth: 2, outlineStyle: 'solid', outlineColor: colors.separator }]}
      onPointerEnter={() => setHovered(true)}
      onPointerLeave={() => setHovered(false)}
      onFocus={() => setFocused(true)}
      onBlur={() => setFocused(false)}>
      <OptionRowContent option={option} index={index} count={count} trailingSpace={48} />
      {disabled ? null : (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`Remove ${option.label}`}
          onPress={onRemove}
          style={({ pressed }) => [
            styles.removeButton,
            {
              backgroundColor: pressed ? colors.backgroundSelected : colors.background,
              opacity: visible ? 1 : 0,
            },
          ]}>
          <Icon name="trash" size={18} color={colors.danger} />
        </Pressable>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    justifyContent: 'center',
    borderRadius: 20,
  },
  removeButton: {
    position: 'absolute',
    right: 14,
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    cursor: 'pointer',
  },
});
