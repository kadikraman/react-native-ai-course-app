import { Pressable, StyleSheet, View } from 'react-native';

import type { HouseholdSummary } from '@/components/household-provider';
import { ThemedText } from '@/components/themed-text';
import { Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

type HouseholdListProps = {
  households: HouseholdSummary[];
  currentId: string;
  onSelect: (householdId: string) => void;
};

/**
 * The households of this device. A tap makes one current.
 * See docs/decisions/2026-12-01-switch-household-settings.md
 */
export function HouseholdList({ households, currentId, onSelect }: HouseholdListProps) {
  const theme = useTheme();

  return (
    <View style={[styles.list, { backgroundColor: theme.backgroundElement }]}>
      {households.map((household, index) => {
        const current = household.householdId === currentId;
        const names = household.memberNames.join(', ');
        return (
          <Pressable
            key={household.householdId}
            accessibilityRole="button"
            accessibilityState={{ selected: current }}
            accessibilityLabel={`Household with ${names}${current ? ', current' : ''}`}
            accessibilityHint={current ? undefined : 'Makes this the current household'}
            onPress={() => onSelect(household.householdId)}
            style={({ pressed }) => [
              styles.row,
              index > 0 && { borderTopColor: theme.backgroundSelected, ...styles.divider },
              pressed && { backgroundColor: theme.backgroundSelected },
            ]}>
            <View style={styles.text}>
              <ThemedText numberOfLines={2}>{names}</ThemedText>
            </View>
            {current ? (
              <ThemedText type="smallBold" style={{ color: theme.accent }}>
                Current
              </ThemedText>
            ) : null}
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  list: {
    borderRadius: Spacing.three,
    overflow: 'hidden',
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.two,
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.three,
    minHeight: 48,
  },
  divider: {
    borderTopWidth: StyleSheet.hairlineWidth,
  },
  text: {
    flex: 1,
  },
});
