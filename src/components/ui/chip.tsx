import { Pressable, StyleSheet } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { Icon, type IconName } from '@/components/ui/icon';
import { useTheme } from '@/hooks/use-theme';

type ChipProps = {
  label: string;
  icon: IconName;
  selected: boolean;
  onPress: () => void;
};

/** A 44 pt pill with an icon and a label. One chip of a radio group. */
export function Chip({ label, icon, selected, onPress }: ChipProps) {
  const colors = useTheme();
  const fg = selected ? colors.onAccent : colors.text;

  return (
    <Pressable
      role="radio"
      accessibilityRole="radio"
      accessibilityState={{ checked: selected }}
      aria-checked={selected}
      accessibilityLabel={label}
      onPress={onPress}
      style={({ pressed }) => [
        styles.chip,
        selected
          ? { backgroundColor: colors.accent, borderColor: colors.accent }
          : {
              backgroundColor: pressed ? colors.backgroundSelected : colors.backgroundElement,
              borderColor: colors.separator,
            },
      ]}>
      <Icon name={icon} size={17} color={selected ? colors.onAccent : colors.accent} />
      <ThemedText type="secondary" weight={700} style={{ color: fg }}>
        {label}
      </ThemedText>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  chip: {
    minHeight: 44,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 16,
    borderRadius: 999,
    borderWidth: 1,
  },
});
