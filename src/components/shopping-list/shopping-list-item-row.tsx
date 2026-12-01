import { Pressable, type StyleProp, StyleSheet, View, type ViewStyle } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { Icon } from '@/components/ui/icon';
import { cardShadow, radius, size } from '@/constants/theme';
import type { ShoppingItem } from '@/hooks/use-shopping-list';
import { useAppearance } from '@/hooks/use-theme';

// The part of a shopping row that the phone and web share: the round checkbox,
// the name and the "Added by" line. Pressing it ticks or unticks the item.
// The phone wraps it in a swipe (shopping-list-item.tsx), and web adds a
// Remove button (shopping-list-item.web.tsx).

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
  /** Space on the right, for the web Remove button. */
  trailingSpace?: number;
};

// "Added by Kadi", and for a ticked item "Added by Kadi · Done by Sam".
// See docs/decisions/2026-12-01-item-attribution.md
export function attribution(item: ShoppingItem) {
  const added = `Added by ${item.addedByName}`;
  return item.checked && item.checkedByName ? `${added} · Done by ${item.checkedByName}` : added;
}

/** The round checkbox: an empty ring, or the accent fill with a check mark. */
export function RoundCheckbox({ checked }: { checked: boolean }) {
  const { colors } = useAppearance();
  return (
    <View
      style={[
        styles.checkbox,
        checked
          ? { backgroundColor: colors.accent, borderColor: colors.accent }
          : { borderColor: colors.textSecondary },
      ]}>
      {checked ? <Icon name="check" size={15} color={colors.onAccent} /> : null}
    </View>
  );
}

/** The item card. */
export function ShoppingListItemRow({
  item,
  onCheckedChange,
  accessibilityHint,
  style,
  trailingSpace = 0,
}: ShoppingListItemRowProps) {
  const { colors, scheme } = useAppearance();
  const byLine = attribution(item);

  return (
    <Pressable
      role="checkbox"
      accessibilityRole="checkbox"
      accessibilityState={{ checked: item.checked }}
      aria-checked={item.checked}
      accessibilityLabel={item.name}
      accessibilityHint={accessibilityHint ? `${byLine}. ${accessibilityHint}` : byLine}
      onPress={() => onCheckedChange(!item.checked)}
      style={({ pressed }) => [
        styles.row,
        { backgroundColor: pressed ? colors.backgroundSelected : colors.backgroundElement },
        scheme === 'dark'
          ? { borderWidth: 1, borderColor: colors.separator }
          : { boxShadow: cardShadow },
        { paddingRight: 16 + trailingSpace },
        style,
      ]}>
      <RoundCheckbox checked={item.checked} />
      <View style={styles.text}>
        <ThemedText
          type="body"
          numberOfLines={2}
          style={
            item.checked && { color: colors.textSecondary, textDecorationLine: 'line-through' }
          }>
          {item.name}
        </ThemedText>
        <ThemedText type="caption" themeColor="textSecondary" numberOfLines={1}>
          {byLine}
        </ThemedText>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    paddingVertical: 12,
    paddingLeft: 16,
    minHeight: 56,
    borderRadius: radius.row,
  },
  checkbox: {
    width: size.checkbox,
    height: size.checkbox,
    borderRadius: size.checkbox / 2,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  text: {
    flex: 1,
    gap: 2,
  },
});
