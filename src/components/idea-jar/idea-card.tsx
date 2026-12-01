import { Button, Host } from '@expo/ui';
import { useEffect } from 'react';
import { AccessibilityInfo, ActivityIndicator, StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { Spacing } from '@/constants/theme';
import type { IdeaState } from '@/hooks/use-idea';
import { useTheme } from '@/hooks/use-theme';

type IdeaCardProps = {
  state: IdeaState;
  onAnother: () => void;
};

export function IdeaCard({ state, onAnother }: IdeaCardProps) {
  const theme = useTheme();
  const ideaText = state.status === 'ready' ? state.idea.text : undefined;

  // Screen readers read each new idea out loud.
  useEffect(() => {
    if (ideaText) AccessibilityInfo.announceForAccessibility(ideaText);
  }, [ideaText]);

  return (
    <View style={[styles.card, { backgroundColor: theme.backgroundElement }]}>
      {state.status === 'idle' && (
        <ThemedText themeColor="textSecondary" style={styles.center}>
          Pick a topic to get an idea.
        </ThemedText>
      )}

      {state.status === 'loading' && (
        <ActivityIndicator accessibilityLabel="Getting an idea" color={theme.textSecondary} />
      )}

      {state.status === 'error' && (
        <>
          <ThemedText style={styles.center}>Could not get an idea</ThemedText>
          <Host matchContents>
            <Button label="Try again" variant="filled" onPress={onAnother} />
          </Host>
        </>
      )}

      {state.status === 'ready' && (
        <>
          <ThemedText style={styles.idea} accessibilityLiveRegion="polite">
            {state.idea.text}
          </ThemedText>
          <Host matchContents>
            <Button label="Give me another one" variant="filled" onPress={onAnother} />
          </Host>
        </>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    minHeight: 180,
    borderRadius: 20,
    padding: Spacing.four,
    gap: Spacing.four,
    alignItems: 'center',
    justifyContent: 'center',
  },
  center: {
    textAlign: 'center',
  },
  idea: {
    fontSize: 22,
    lineHeight: 30,
    fontWeight: 600,
    textAlign: 'center',
  },
});
