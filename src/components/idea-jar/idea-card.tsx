import { useEffect, useState } from 'react';
import { AccessibilityInfo, StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Icon, type IconName } from '@/components/ui/icon';
import { Spinner } from '@/components/ui/spinner';
import type { IdeaState } from '@/hooks/use-idea';
import { useTheme } from '@/hooks/use-theme';
import type { Topic } from '@/lib/ideas';

// PROPOSED copy. See docs/decisions/2026-12-01-build-proposed-design-parts.md
const CARD_LABEL: Record<Topic, string> = {
  dinner: 'Dinner idea',
  kids: 'Idea for the kids',
  seasonal: 'Home care tip',
};

type IdeaCardProps = {
  state: IdeaState;
  onAnother: () => void;
  /** Desktop web: a larger card and idea text. */
  large?: boolean;
};

export function IdeaCard({ state, onAnother, large }: IdeaCardProps) {
  const colors = useTheme();
  const ideaText = state.status === 'ready' ? state.idea.text : undefined;
  const retryAfter = state.status === 'error' ? state.retryAfterSeconds : undefined;
  const secondsLeft = useCountdown(retryAfter);
  const errorText =
    state.status !== 'error'
      ? undefined
      : retryAfter === undefined
        ? 'Could not get an idea'
        : waitMessage(secondsLeft);

  // Screen readers read each new idea out loud.
  useEffect(() => {
    if (ideaText) AccessibilityInfo.announceForAccessibility(ideaText);
  }, [ideaText]);

  // Screen readers also read the error, so that a refused press is not silent.
  const announcedError = state.status === 'error' ? (retryAfter === undefined ? 'Could not get an idea' : waitMessage(retryAfter)) : undefined;
  useEffect(() => {
    if (announcedError) AccessibilityInfo.announceForAccessibility(announcedError);
  }, [announcedError]);

  return (
    <Card
      radius={large ? 32 : 28}
      style={[styles.card, large && styles.cardLarge]}
      accessibilityLiveRegion="polite"
      aria-live="polite">
      {state.status === 'idle' && (
        <>
          <StateIcon name="jar" />
          <ThemedText type="body" themeColor="textSecondary" style={styles.center}>
            Pick a topic to get an idea.
          </ThemedText>
        </>
      )}

      {state.status === 'loading' && <Spinner label="Getting an idea" />}

      {state.status === 'error' && (
        <>
          <StateIcon name={retryAfter === undefined ? 'alert' : 'clock'} />
          <ThemedText type="body" style={styles.center}>
            {errorText}
          </ThemedText>
          <Button label="Try again" kind="outlined" onPress={onAnother} />
        </>
      )}

      {state.status === 'ready' && (
        <>
          <ThemedText type="label" themeColor="textSecondary">
            {CARD_LABEL[state.topic]}
          </ThemedText>
          <View style={styles.ideaBox}>
            <ThemedText type={large ? 'ideaDesktop' : 'ideaPhone'} style={[styles.center, large && styles.ideaLarge]}>
              {state.idea.text}
            </ThemedText>
          </View>
          <Button label="Give me another one" size="large" fullWidth onPress={onAnother} />
        </>
      )}
    </Card>
  );

  function StateIcon({ name }: { name: IconName }) {
    return (
      <View style={[styles.circle, { backgroundColor: colors.backgroundSelected }]}>
        <Icon name={name} size={26} color={colors.textSecondary} />
      </View>
    );
  }
}

function waitMessage(seconds: number) {
  const unit = seconds === 1 ? 'second' : 'seconds';
  return `Too many ideas. Try again in ${seconds} ${unit}.`;
}

/** Counts down from `start` seconds, once per second, and stops at 1. */
function useCountdown(start: number | undefined) {
  const [left, setLeft] = useState({ start, value: start ?? 0 });
  if (left.start !== start) setLeft({ start, value: start ?? 0 });

  useEffect(() => {
    if (start === undefined) return;
    const timer = setInterval(() => {
      setLeft((current) => ({ ...current, value: Math.max(1, current.value - 1) }));
    }, 1000);
    return () => clearInterval(timer);
  }, [start]);

  return left.value;
}

const styles = StyleSheet.create({
  card: {
    minHeight: 360,
    paddingTop: 36,
    paddingHorizontal: 24,
    paddingBottom: 24,
    gap: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cardLarge: {
    minHeight: 520,
    padding: 48,
  },
  ideaBox: {
    flex: 1,
    justifyContent: 'center',
  },
  center: {
    textAlign: 'center',
  },
  ideaLarge: {
    maxWidth: 620,
  },
  circle: {
    width: 60,
    height: 60,
    borderRadius: 30,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
