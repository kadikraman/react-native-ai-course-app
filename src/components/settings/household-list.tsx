import { Pressable, StyleSheet, View } from 'react-native';

import type { HouseholdSummary } from '@/components/household-provider';
import { ThemedText } from '@/components/themed-text';
import { Icon } from '@/components/ui/icon';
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
  const colors = useTheme();

  return (
    <View style={styles.list}>
      {households.map((household) => {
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
            style={({ pressed, hovered }) => [
              styles.row,
              (current || pressed || hovered) && { backgroundColor: colors.backgroundSelected },
            ]}>
            <Icon name="people" size={20} color={colors.textSecondary} />
            <ThemedText type="body" numberOfLines={2} style={styles.text}>
              {names}
            </ThemedText>
            {current ? (
              <ThemedText type="caption" weight={700} themeColor="accent">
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
    gap: 4,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 14,
    paddingVertical: 10,
    minHeight: 52,
    borderRadius: 16,
  },
  text: {
    flex: 1,
  },
});
