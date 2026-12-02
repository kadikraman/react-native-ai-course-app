import type { ReactNode } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';

import { size } from '@/constants/theme';

type WebColumnsProps = {
  left: ReactNode;
  right: ReactNode;
  /** [min, max] width of the left column. */
  leftWidth: [number, number];
  /** The base width of the right column, before it grows. Default 520. */
  rightBasis?: number;
};

/**
 * The 2-column web layout from 768 px: content up to 1240 px wide, 56 px top padding,
 * 48 px side padding and a 56 px gap. The columns wrap when there is no space.
 * See docs/decisions/2026-12-01-web-top-bar-two-columns.md
 */
export function WebColumns({ left, right, leftWidth, rightBasis = 520 }: WebColumnsProps) {
  return (
    <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
      <View style={styles.row}>
        <View style={[styles.left, { flexBasis: leftWidth[0], maxWidth: leftWidth[1] }]}>{left}</View>
        <View style={[styles.right, { flexBasis: rightBasis }]}>{right}</View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scroll: {
    paddingTop: 56,
    paddingHorizontal: 48,
    paddingBottom: 56,
  },
  row: {
    width: '100%',
    maxWidth: size.contentMaxWidth,
    alignSelf: 'center',
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 56,
    alignItems: 'flex-start',
  },
  left: {
    flexGrow: 1,
    flexShrink: 1,
  },
  right: {
    flexGrow: 999,
    flexShrink: 1,
    minWidth: 0,
  },
});
