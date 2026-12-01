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

export function ShoppingListItem({ item, onCheckedChange, onRemove }: ShoppingListItemProps) {
  const theme = useTheme();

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
        accessibilityLabel={item.name}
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
        <Text
          numberOfLines={2}
          style={[
            styles.name,
            { color: theme.text },
            item.checked && { color: theme.textSecondary, textDecorationLine: 'line-through' },
          ]}>
          {item.name}
        </Text>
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
  name: {
    flex: 1,
    fontSize: 17,
    lineHeight: 22,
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
