import { StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { Card } from '@/components/ui/card';
import { radius, wheelSliceColor } from '@/constants/theme';
import type { WheelOption } from '@/hooks/use-wheels';
import { useTheme } from '@/hooks/use-theme';

export type OptionRowProps = {
  option: WheelOption;
  /** The option's place on the wheel, for its slice color. */
  index: number;
  count: number;
  /** While the wheel spins, the row cannot be used. */
  disabled?: boolean;
  onRemove: () => void;
};

/**
 * The card of an option row: a 16 pt dot in the slice color, the name (at most 2 lines) and
 * "Added by {name}". See docs/design/handoff/docs/components.md, Option row.
 */
export function OptionRowContent({
  option,
  index,
  count,
  trailingSpace = 0,
}: Pick<OptionRowProps, 'option' | 'index' | 'count'> & { trailingSpace?: number }) {
  const colors = useTheme();
  return (
    <Card radius={radius.row} style={[styles.card, { paddingRight: 14 + trailingSpace }]}>
      <View
        style={[
          styles.dot,
          { backgroundColor: wheelSliceColor(colors, index, count), borderColor: colors.separator },
        ]}
      />
      <View style={styles.text}>
        <ThemedText type="body" numberOfLines={2}>
          {option.label}
        </ThemedText>
        <ThemedText type="caption" weight={500} themeColor="textSecondary" numberOfLines={1}>
          {`Added by ${option.addedByName}`}
        </ThemedText>
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    minHeight: 60,
    paddingVertical: 10,
    paddingLeft: 16,
  },
  dot: {
    width: 16,
    height: 16,
    borderRadius: 8,
    borderWidth: 1,
  },
  text: {
    flex: 1,
    gap: 2,
  },
});
