import { Canvas, Fill, Shader, Skia } from '@shopify/react-native-skia';
import { useEffect, useRef } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import {
  useDerivedValue,
  useFrameCallback,
  useSharedValue,
  withSequence,
  withSpring,
  withTiming,
} from 'react-native-reanimated';

import { liquidSphereEffect } from '@/components/shopping-list/liquid-sphere-shader';
import { useReduceMotion } from '@/hooks/use-reduce-motion';
import { useSlosh } from '@/hooks/use-slosh';
import { useTheme } from '@/hooks/use-theme';

const MIN_LEVEL = 0.01;

type LiquidSphereProps = {
  ticked: number;
  total: number;
  /** Goes up by one each time the last item gets ticked off. */
  celebration: number;
  size?: number;
};

function levelFor(ticked: number, total: number) {
  const ratio = total > 0 ? ticked / total : 0;
  return MIN_LEVEL + (1 - MIN_LEVEL) * ratio;
}

function labelFor(ticked: number, total: number) {
  if (total === 0) return 'No items on the list';
  return `${ticked} of ${total} ticked off`;
}

export function LiquidSphere({ ticked, total, celebration, size = 140 }: LiquidSphereProps) {
  const theme = useTheme();
  const reduceMotion = useReduceMotion();
  const target = levelFor(ticked, total);

  const level = useSharedValue(target);
  const time = useSharedValue(0);
  const bubbleTime = useSharedValue(0);
  const bubbleBoost = useSharedValue(0);

  // The surface tilts and sloshes when the phone moves. Off when reduce motion is on.
  const slosh = useSlosh(!reduceMotion);

  // Time and bubble time move on every frame, unless reduce motion is on.
  const frame = useFrameCallback((info) => {
    const dt = (info.timeSincePreviousFrame ?? 16) / 1000;
    time.value += dt;
    bubbleTime.value += dt * (1 + 4 * bubbleBoost.value);
  }, false);

  useEffect(() => {
    frame.setActive(!reduceMotion);
  }, [frame, reduceMotion]);

  // The level rises or falls with a spring, or jumps when reduce motion is on.
  useEffect(() => {
    level.value = reduceMotion ? target : withSpring(target, { damping: 14, stiffness: 90 });
  }, [level, target, reduceMotion]);

  // When the last item gets ticked off, the bubbles rise faster for a moment.
  // `celebration` changes only at that tick, not when the list opens fully ticked.
  const playedCelebration = useRef(celebration);
  useEffect(() => {
    if (celebration === playedCelebration.current) return;
    playedCelebration.current = celebration;
    if (reduceMotion) return;
    bubbleBoost.value = withSequence(
      withTiming(1, { duration: 200 }),
      withTiming(0, { duration: 1800 })
    );
  }, [celebration, bubbleBoost, reduceMotion]);

  const liquid = Array.from(Skia.Color(theme.accent));
  const empty = Array.from(Skia.Color(theme.backgroundElement));

  const uniforms = useDerivedValue(() => ({
    u_resolution: [size, size],
    u_time: time.value,
    u_bubbleTime: bubbleTime.value,
    u_level: level.value,
    u_tilt: slosh.tilt.value,
    u_agitation: slosh.agitation.value,
    u_liquid: liquid,
    u_empty: empty,
  }));

  const circle = { width: size, height: size, borderRadius: size / 2 };

  return (
    <View
      accessible
      accessibilityRole="image"
      accessibilityLabel={labelFor(ticked, total)}
      style={[styles.container, circle]}>
      {liquidSphereEffect ? (
        <Canvas style={circle}>
          <Fill>
            <Shader source={liquidSphereEffect} uniforms={uniforms} />
          </Fill>
        </Canvas>
      ) : (
        <View
          style={[
            circle,
            { backgroundColor: theme.backgroundElement, borderColor: theme.accent },
            styles.fallback,
          ]}
        />
      )}
      {/* The count, e.g. "2/5". The parent's accessibility label already reads it out. */}
      <View style={styles.countLayer}>
        <View style={[styles.countPill, { backgroundColor: theme.background }]}>
          <Text style={[styles.countText, { color: theme.text }]}>
            {ticked}/{total}
          </Text>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignSelf: 'center',
  },
  fallback: {
    borderWidth: 2,
  },
  countLayer: {
    ...StyleSheet.absoluteFill,
    alignItems: 'center',
    justifyContent: 'center',
    pointerEvents: 'none',
  },
  countPill: {
    borderRadius: 999,
    paddingHorizontal: 12,
    paddingVertical: 4,
    opacity: 0.9,
  },
  countText: {
    fontSize: 20,
    fontWeight: '700',
    fontVariant: ['tabular-nums'],
  },
});
