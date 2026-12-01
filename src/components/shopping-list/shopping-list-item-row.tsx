import { Pressable, StyleSheet, Text, View, type StyleProp, type ViewStyle } from 'react-native';

import { Spacing } from '@/constants/theme';
import type { ShoppingItem } from '@/hooks/use-shopping-list';
import { useTheme } from '@/hooks/use-theme';

// The part of a shopping row that the phone and web share: the round checkbox,
// the name and the "Added by" line. Pressing it ticks or unticks the item.
// The phone wraps it in a swipe (shopping-list-item.tsx), and web puts a
// Remove button next to it (shopping-list-item.web.tsx).

export type ShoppingListItemProps = {
  item: ShoppingItem;
  onCheckedChange: (checked: boolean) => void;
  onRemove: () => void;
};

type ShoppingListItemRowProps = {
  item: ShoppingItem;
  onCheckedChange: (checked: boolean) => void;
  accessibilityHint?: string;
  style?: StyleProp<ViewStyle>;
};

// "Added by Kadi", and for a ticked item "Added by Kadi · Done by Sam".
// See docs/decisions/2026-12-01-item-attribution.md
function attribution(item: ShoppingItem) {
  const added = `Added by ${item.addedByName}`;
  return item.checked && item.checkedByName ? `${added} · Done by ${item.checkedByName}` : added;
}

export function ShoppingListItemRow({
  item,
  onCheckedChange,
  accessibilityHint,
  style,
}: ShoppingListItemRowProps) {
  const theme = useTheme();
  const byLine = attribution(item);

  return (
    <Pressable
      accessibilityRole="checkbox"
      accessibilityState={{ checked: item.checked }}
      accessibilityLabel={`${item.name}, ${byLine}`}
      accessibilityHint={accessibilityHint}
      onPress={() => onCheckedChange(!item.checked)}
      style={[styles.row, style]}>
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
});
