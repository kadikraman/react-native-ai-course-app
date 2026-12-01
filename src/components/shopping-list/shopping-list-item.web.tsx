import { useState, useSyncExternalStore } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { Icon } from '@/components/ui/icon';
import { useTheme } from '@/hooks/use-theme';

import { ShoppingListItemRow, type ShoppingListItemProps } from './shopping-list-item-row';

// On web, the row has no swipe. A round Remove button shows at its right end on hover or
// keyboard focus, and always on touch screens.
// See docs/decisions/2026-12-01-web-hover-remove.md
// The button is a sibling of the tick area, not inside it, so pressing
// Remove does not also tick the item.
// The server and the first client render say "not touch", so that the HTML matches.
const noSubscribe = () => () => {};
const isTouch = () => window.matchMedia?.('(hover: none)').matches === true;
const notTouch = () => false;

export function ShoppingListItem({ item, onCheckedChange, onRemove }: ShoppingListItemProps) {
  const colors = useTheme();
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const touch = useSyncExternalStore(noSubscribe, isTouch, notTouch);
  const visible = touch || hovered || focused;

  return (
    <View
      style={styles.container}
      onPointerEnter={() => setHovered(true)}
      onPointerLeave={() => setHovered(false)}
      onFocus={() => setFocused(true)}
      onBlur={() => setFocused(false)}>
      <ShoppingListItemRow item={item} onCheckedChange={onCheckedChange} trailingSpace={52} />
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`Remove ${item.name}`}
        onPress={onRemove}
        style={({ pressed }) => [
          styles.removeButton,
          {
            backgroundColor: pressed ? colors.backgroundSelected : colors.backgroundElement,
            opacity: visible ? 1 : 0,
          },
        ]}>
        <Icon name="trash" size={20} color={colors.danger} />
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    justifyContent: 'center',
  },
  removeButton: {
    position: 'absolute',
    right: 8,
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
    cursor: 'pointer',
  },
});
