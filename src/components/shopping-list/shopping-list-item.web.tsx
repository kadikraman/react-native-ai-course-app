import { Pressable, StyleSheet, Text, View } from 'react-native';

import { Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

import { ShoppingListItemRow, type ShoppingListItemProps } from './shopping-list-item-row';

// On web, the row has no swipe. A Remove button sits at its right end.
// See docs/decisions/2026-12-01-web-remove-button.md
// The button is a sibling of the tick area, not inside it, so pressing
// Remove does not also tick the item.
export function ShoppingListItem({ item, onCheckedChange, onRemove }: ShoppingListItemProps) {
  const theme = useTheme();

  return (
    <View style={[styles.container, { backgroundColor: theme.background }]}>
      <ShoppingListItemRow item={item} onCheckedChange={onCheckedChange} style={styles.row} />
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`Remove ${item.name}`}
        onPress={onRemove}
        style={({ pressed }) => [styles.removeButton, pressed && styles.pressed]}>
        <Text style={[styles.removeText, { color: theme.danger }]}>Remove</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingRight: Spacing.two,
  },
  row: {
    flex: 1,
  },
  removeButton: {
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.two,
    borderRadius: Spacing.two,
    cursor: 'pointer',
  },
  pressed: {
    opacity: 0.6,
  },
  removeText: {
    fontSize: 15,
    fontWeight: '600',
  },
});
