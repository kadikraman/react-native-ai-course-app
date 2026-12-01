import { useEffect } from 'react';
import Animated, {
  cancelAnimation,
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withTiming,
} from 'react-native-reanimated';

import { useReduceMotion } from '@/hooks/use-reduce-motion';
import { useTheme } from '@/hooks/use-theme';

/**
 * A ring in the separator color with a 90 degree arc in the accent color. It spins, or pulses
 * its opacity when reduce motion is on.
 */
export function Spinner({ size = 36, label }: { size?: number; label: string }) {
  const colors = useTheme();
  const reduceMotion = useReduceMotion();
  const progress = useSharedValue(0);

  useEffect(() => {
    progress.set(0);
    progress.set(
      withRepeat(
        withTiming(1, { duration: reduceMotion ? 1200 : 900, easing: Easing.linear }),
        -1,
        reduceMotion,
      ),
    );
    return () => cancelAnimation(progress);
  }, [progress, reduceMotion]);

  const animated = useAnimatedStyle(() =>
    reduceMotion
      ? { opacity: 0.35 + 0.65 * progress.get() }
      : { transform: [{ rotate: `${progress.get() * 360}deg` }] },
  );

  const stroke = Math.max(3, Math.round(size / 10));

  return (
    <Animated.View
      accessible
      accessibilityRole="progressbar"
      accessibilityLabel={label}
      style={[
        {
          width: size,
          height: size,
          borderRadius: size / 2,
          borderWidth: stroke,
          borderColor: colors.separator,
          borderTopColor: colors.accent,
          alignSelf: 'center',
        },
        animated,
      ]}
    />
  );
}
