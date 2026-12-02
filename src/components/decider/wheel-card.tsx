import { Pressable, StyleSheet, View } from 'react-native';

import { Wheel } from '@/components/decider/wheel';
import { ThemedText } from '@/components/themed-text';
import { Icon } from '@/components/ui/icon';
import { cardShadow, radius, size } from '@/constants/theme';
import type { DeciderWheel } from '@/hooks/use-wheels';
import { useAppearance } from '@/hooks/use-theme';

/** "5 options", or "1 option". */
export function optionCount(n: number) {
  return `${n} ${n === 1 ? 'option' : 'options'}`;
}

/**
 * A wheel in the Decide list: the 64 pt preview, the name, the option count, and the last
 * result or "Not spun yet", with a chevron. The whole card is one button that opens the wheel.
 * See docs/design/handoff/docs/screens.md, 7.1 Wheel list.
 */
export function WheelCard({ wheel, onPress }: { wheel: DeciderWheel; onPress: () => void }) {
  const { colors, scheme } = useAppearance();
  const count = optionCount(wheel.options.length);
  const last = wheel.lastResult?.label;
  const label = `${wheel.name}, ${count}, ${last ? `last: ${last}` : 'not spun yet'}`;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityHint="Opens the wheel"
      onPress={onPress}
      style={({ pressed, hovered }) => [
        styles.card,
        { backgroundColor: pressed ? colors.backgroundSelected : colors.backgroundElement },
        scheme === 'dark'
          ? { borderWidth: 1, borderColor: colors.separator }
          : { boxShadow: cardShadow },
        hovered && !pressed && styles.hover,
      ]}>
      {/* Decorative here: the card label already says what the wheel holds. */}
      <View
        aria-hidden
        accessibilityElementsHidden
        importantForAccessibility="no-hide-descendants"
        pointerEvents="none"
        style={styles.preview}>
        <Wheel options={wheel.options} size={size.wheel.preview} name={wheel.name} preview />
      </View>

      <View style={styles.text}>
        <ThemedText type="sectionHeader" numberOfLines={2} style={styles.name}>
          {wheel.name}
        </ThemedText>
        <ThemedText type="caption" weight={500} themeColor="textSecondary">
          {count}
        </ThemedText>
        {last ? (
          <View style={styles.lastRow}>
            <Icon name="sparkle" size={15} color={colors.accent} />
            <ThemedText type="secondary" weight={600} numberOfLines={1} style={[styles.last, styles.flex]}>
              Last: {last}
            </ThemedText>
          </View>
        ) : (
          <ThemedText type="secondary" weight={500} themeColor="textSecondary" style={styles.last}>
            Not spun yet
          </ThemedText>
        )}
      </View>

      <Icon name="chevronRight" size={18} color={colors.textSecondary} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
    paddingVertical: 14,
    paddingRight: 14,
    paddingLeft: 16,
    borderRadius: radius.card,
    cursor: 'pointer',
  },
  hover: {
    filter: 'brightness(0.98)',
  },
  preview: {
    width: size.wheel.preview,
    height: size.wheel.preview,
  },
  text: {
    flex: 1,
    minWidth: 0,
    gap: 3,
  },
  name: {
    fontSize: 18,
    lineHeight: 23,
  },
  lastRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  last: {
    fontSize: 14,
    lineHeight: 20,
  },
  flex: {
    flexShrink: 1,
  },
});
