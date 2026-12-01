import { useEffect } from 'react';
import { AccessibilityInfo, Platform, StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { Icon } from '@/components/ui/icon';
import { useTheme } from '@/hooks/use-theme';

export type MessageKind = 'success' | 'error' | 'neutral';

/** An icon and a short message. Screen readers announce it when it changes. */
export function InlineMessage({ kind, text }: { kind: MessageKind; text: string }) {
  const colors = useTheme();
  const textColor = kind === 'error' ? colors.danger : colors.textSecondary;
  const iconColor = kind === 'success' ? colors.accent : textColor;

  useEffect(() => {
    if (Platform.OS === 'ios') AccessibilityInfo.announceForAccessibility(text);
  }, [text]);

  return (
    <View
      style={styles.row}
      role={Platform.OS === 'web' ? 'status' : undefined}
      accessibilityLiveRegion="polite">
      <Icon name={kind === 'success' ? 'checkCircle' : 'alert'} size={18} color={iconColor} />
      <ThemedText type="secondary" weight={600} style={[styles.text, { color: textColor }]}>
        {text}
      </ThemedText>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 6,
  },
  text: {
    flex: 1,
    fontSize: 14,
    lineHeight: 20,
  },
});
