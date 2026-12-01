import { Pressable, StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { Icon, type IconName } from '@/components/ui/icon';
import { useTheme } from '@/hooks/use-theme';

/** An icon in a 60 pt circle, and a title. */
export function EmptyState({ icon, title }: { icon: IconName; title: string }) {
  const colors = useTheme();
  return (
    <View style={styles.center}>
      <View style={[styles.circle, { backgroundColor: colors.backgroundSelected }]}>
        <Icon name={icon} size={26} color={colors.textSecondary} />
      </View>
      <ThemedText type="sectionHeader" style={styles.title}>
        {title}
      </ThemedText>
    </View>
  );
}

/** An icon, the message and a "Try again" text button with a refresh icon. */
export function ErrorState({ message, onRetry }: { message: string; onRetry?: () => void }) {
  const colors = useTheme();
  return (
    <View style={styles.center}>
      <View style={[styles.circle, { backgroundColor: colors.backgroundSelected }]}>
        <Icon name="alert" size={26} color={colors.textSecondary} />
      </View>
      <ThemedText type="sectionHeader" style={styles.title}>
        {message}
      </ThemedText>
      {onRetry ? <RetryButton onPress={onRetry} /> : null}
    </View>
  );
}

export function RetryButton({ onPress }: { onPress: () => void }) {
  const colors = useTheme();
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => [styles.retry, pressed && { backgroundColor: colors.backgroundSelected }]}>
      <Icon name="refresh" size={18} color={colors.accent} />
      <ThemedText type="button" themeColor="accent">
        Try again
      </ThemedText>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  center: {
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
    paddingVertical: 32,
    paddingHorizontal: 22,
  },
  circle: {
    width: 60,
    height: 60,
    borderRadius: 30,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    fontSize: 18,
    lineHeight: 24,
    textAlign: 'center',
  },
  retry: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    minHeight: 44,
    paddingHorizontal: 16,
    borderRadius: 999,
  },
});
