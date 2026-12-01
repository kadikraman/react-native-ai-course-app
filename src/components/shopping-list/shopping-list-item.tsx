import { Pressable, StyleSheet, Text, View } from 'react-native';
import ReanimatedSwipeable from 'react-native-gesture-handler/ReanimatedSwipeable';

import { Spacing } from '@/constants/theme';
import type { ShoppingItem } from '@/hooks/use-shopping-list';
import { useTheme } from '@/hooks/use-theme';

type ShoppingListItemProps = {
  item: ShoppingItem;
  onCheckedChange: (checked: boolean) => void;
  onRemove: () => void;
};

// "Added by Kadi", and for a ticked item "Added by Kadi · Done by Sam".
// See docs/decisions/2026-12-01-item-attribution.md
function attribution(item: ShoppingItem) {
  const added = `Added by ${item.addedByName}`;
  return item.checked && item.checkedByName ? `${added} · Done by ${item.checkedByName}` : added;
}

export function ShoppingListItem({ item, onCheckedChange, onRemove }: ShoppingListItemProps) {
  const theme = useTheme();
  const byLine = attribution(item);

  return (
    <ReanimatedSwipeable
      friction={2}
      rightThreshold={60}
      overshootRight={false}
      // The swipe only shows the button. The item goes away when the button is pressed.
      renderRightActions={() => (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`Remove ${item.name}`}
          onPress={onRemove}
          style={({ pressed }) => [
            styles.removeAction,
            { backgroundColor: theme.danger },
            pressed && styles.pressed,
          ]}>
          <Text style={[styles.removeText, { color: theme.onDanger }]}>Remove</Text>
        </Pressable>
      )}>
      <Pressable
        accessibilityRole="checkbox"
        accessibilityState={{ checked: item.checked }}
        accessibilityLabel={`${item.name}, ${byLine}`}
        accessibilityHint="Swipe left to show the remove button"
        onPress={() => onCheckedChange(!item.checked)}
        style={[styles.row, { backgroundColor: theme.background }]}>
        <View
          style={[
            styles.checkbox,
            { borderColor: item.checked ? theme.accent : theme.textSecondary },
            item.checked && { backgroundColor: theme.accent },
          ]}>
          {item.checked && <Text style={[styles.checkmark, { color: theme.onAccent }]}>✓</Text>}
        </View>
        <View style={styles.text}>
          <Text
            numberOfLines={2}
            style={[
              styles.name,
              { color: theme.text },
              item.checked && { color: theme.textSecondary, textDecorationLine: 'line-through' },
            ]}>
            {item.name}
          </Text>
          <Text numberOfLines={1} style={[styles.byLine, { color: theme.textSecondary }]}>
            {byLine}
          </Text>
        </View>
      </Pressable>
    </ReanimatedSwipeable>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.three,
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.three,
    minHeight: 56,
  },
  checkbox: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkmark: {
    fontSize: 14,
    fontWeight: '700',
    lineHeight: 16,
  },
  text: {
    flex: 1,
    gap: 2,
  },
  name: {
    fontSize: 17,
    lineHeight: 22,
  },
  byLine: {
    fontSize: 13,
    lineHeight: 18,
  },
  removeAction: {
    justifyContent: 'center',
    alignItems: 'center',
    width: 100,
  },
  pressed: {
    opacity: 0.7,
  },
  removeText: {
    fontSize: 16,
    fontWeight: '600',
  },
});
