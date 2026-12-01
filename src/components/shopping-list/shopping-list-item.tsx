import { Pressable, StyleSheet, Text } from 'react-native';
import ReanimatedSwipeable from 'react-native-gesture-handler/ReanimatedSwipeable';

import { useTheme } from '@/hooks/use-theme';

import { ShoppingListItemRow, type ShoppingListItemProps } from './shopping-list-item-row';

// On the phone, a left swipe shows the Remove button.
// See docs/decisions/2026-12-01-shopping-rows-react-native-swipe.md
// Web has its own file, shopping-list-item.web.tsx, with no swipe.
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
      <ShoppingListItemRow
        item={item}
        onCheckedChange={onCheckedChange}
        accessibilityHint="Swipe left to show the remove button"
        style={{ backgroundColor: theme.background }}
      />
    </ReanimatedSwipeable>
  );
}

const styles = StyleSheet.create({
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
