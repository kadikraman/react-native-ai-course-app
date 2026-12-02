import { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, { Easing, useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';

import { ThemedText } from '@/components/themed-text';
import { Card } from '@/components/ui/card';
import { Icon } from '@/components/ui/icon';
import { motion, radius } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

type ResultCardProps = {
  label: string;
  /** "Spun by {name} · {time}" */
  byLine: string;
  /**
   * 'rise': fades in and moves up 12 pt (a result from someone else). 'fade': a fade only
   * (reduce motion, or my own spin). Key the card by the spin time so that each spin animates.
   */
  enter: 'rise' | 'fade';
};

/**
 * The big result after a spin while the screen is open: accentTint, radius 24, padding 18/22.
 * See docs/design/handoff/docs/screens.md, 7.4, and accessibility-and-motion.md, Result for others.
 */
export function ResultCard({ label, byLine, enter }: ResultCardProps) {
  const colors = useTheme();
  const opacity = useSharedValue(0);
  const offset = useSharedValue(enter === 'rise' ? 12 : 0);

  useEffect(() => {
    const timing = {
      duration: enter === 'rise' ? motion.remoteResultMs : motion.standardMs,
      easing: Easing.out(Easing.cubic),
    };
    opacity.set(withTiming(1, timing));
    offset.set(withTiming(0, timing));
  }, [enter, opacity, offset]);

  const animated = useAnimatedStyle(() => ({
    opacity: opacity.get(),
    transform: [{ translateY: offset.get() }],
  }));

  return (
    <Animated.View
      accessible
      accessibilityLabel={`${label}. ${byLine}`}
      style={[styles.card, { backgroundColor: colors.accentTint }, animated]}>
      <View style={[styles.circle, { backgroundColor: colors.accent }]}>
        <Icon name="sparkle" size={22} color={colors.onAccent} />
      </View>
      <View style={styles.text}>
        <ThemedText type="titlePhone" numberOfLines={2}>
          {label}
        </ThemedText>
        <ThemedText type="secondary" themeColor="textSecondary" style={styles.byLine}>
          {byLine}
        </ThemedText>
      </View>
    </Animated.View>
  );
}

/** "Last result: **Pizza** · Spun by Kadi · Yesterday", before a new spin on this screen. */
export function LastResultRow({ label, byLine }: { label: string; byLine: string }) {
  const colors = useTheme();
  return (
    <Card radius={radius.row} style={styles.row} accessible accessibilityLabel={`Last result: ${label}. ${byLine}`}>
      <Icon name="sparkle" size={20} color={colors.accent} />
      <ThemedText type="secondary" themeColor="textSecondary" style={styles.rowText}>
        {'Last result: '}
        <ThemedText type="secondary" weight={700}>
          {label}
        </ThemedText>
        {` · ${byLine}`}
      </ThemedText>
    </Card>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    paddingVertical: 18,
    paddingHorizontal: 22,
    borderRadius: radius.card,
  },
  circle: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
  },
  text: {
    flex: 1,
    gap: 2,
  },
  byLine: {
    fontSize: 14,
    lineHeight: 20,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingVertical: 12,
    paddingHorizontal: 16,
  },
  rowText: {
    flex: 1,
    lineHeight: 20,
  },
});
