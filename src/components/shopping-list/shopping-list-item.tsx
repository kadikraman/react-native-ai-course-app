import { Pressable, StyleSheet } from 'react-native';
import ReanimatedSwipeable from 'react-native-gesture-handler/ReanimatedSwipeable';

import { ThemedText } from '@/components/themed-text';
import { radius } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

import { ShoppingListItemRow, type ShoppingListItemProps } from './shopping-list-item-row';

// On the phone, a left swipe shows the Remove area (96 pt).
// See docs/decisions/2026-12-01-shopping-rows-react-native-swipe.md
// Web has its own file, shopping-list-item.web.tsx, with no swipe.
export function ShoppingListItem({ item, onCheckedChange, onRemove }: ShoppingListItemProps) {
  const colors = useTheme();

  return (
    <ReanimatedSwipeable
      friction={2}
      rightThreshold={48}
      overshootRight={false}
      containerStyle={styles.container}
      // The swipe only shows the button. The item goes away when the button is pressed.
      renderRightActions={() => (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`Remove ${item.name}`}
          onPress={onRemove}
          style={({ pressed }) => [
            styles.removeAction,
            { backgroundColor: colors.danger },
            pressed && styles.pressed,
          ]}>
          <ThemedText type="button" style={{ color: colors.onDanger }}>
            Remove
          </ThemedText>
        </Pressable>
      )}>
      <ShoppingListItemRow
        item={item}
        onCheckedChange={onCheckedChange}
        accessibilityHint="Swipe left to show the remove button"
      />
    </ReanimatedSwipeable>
  );
}

const styles = StyleSheet.create({
  container: {
    borderRadius: radius.row,
    overflow: 'visible',
  },
  removeAction: {
    justifyContent: 'center',
    alignItems: 'center',
    width: 96,
    marginLeft: 8,
    borderRadius: radius.row,
  },
  pressed: {
    opacity: 0.7,
  },
});
