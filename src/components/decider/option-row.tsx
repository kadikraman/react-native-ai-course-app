import { Pressable, StyleSheet, View } from 'react-native';
import ReanimatedSwipeable from 'react-native-gesture-handler/ReanimatedSwipeable';

import { ThemedText } from '@/components/themed-text';
import { radius } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

import { OptionRowContent, type OptionRowProps } from './option-row-content';

// On the phone, a left swipe shows the Remove area, as on Shopping.
// See docs/decisions/2026-12-01-shopping-rows-react-native-swipe.md
// Web has its own file, option-row.web.tsx, with a hover Remove button.
export function OptionRow({ option, index, count, disabled, onRemove }: OptionRowProps) {
  const colors = useTheme();

  return (
    <ReanimatedSwipeable
      enabled={!disabled}
      friction={2}
      rightThreshold={48}
      overshootRight={false}
      containerStyle={styles.container}
      renderRightActions={() => (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`Remove ${option.label}`}
          onPress={onRemove}
          style={({ pressed }) => [styles.removeAction, { backgroundColor: colors.danger }, pressed && styles.pressed]}>
          <ThemedText type="button" style={{ color: colors.onDanger }}>
            Remove
          </ThemedText>
        </Pressable>
      )}>
      {/* A screen reader cannot swipe easily, so the row also has a Remove action. */}
      <View
        accessible
        accessibilityLabel={`${option.label}, added by ${option.addedByName}`}
        accessibilityHint={disabled ? undefined : 'Swipe left to show the remove button'}
        accessibilityActions={disabled ? [] : [{ name: 'remove', label: 'Remove' }]}
        onAccessibilityAction={(event) => {
          if (event.nativeEvent.actionName === 'remove') onRemove();
        }}>
        <OptionRowContent option={option} index={index} count={count} />
      </View>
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
