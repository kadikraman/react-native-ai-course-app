import { Canvas, Fill, Shader, Skia } from '@shopify/react-native-skia';
import { useEffect, useRef } from 'react';
import {
  useDerivedValue,
  useFrameCallback,
  useSharedValue,
  withSequence,
  withSpring,
  withTiming,
} from 'react-native-reanimated';

import { getLiquidSphereEffect } from '@/components/shopping-list/liquid-sphere-shader';
import {
  DEFAULT_SPHERE_SIZE,
  type LiquidSphereProps,
  innerSize,
  SphereFrame,
} from '@/components/shopping-list/plain-sphere';
import { useReduceMotion } from '@/hooks/use-reduce-motion';
import { useSlosh } from '@/hooks/use-slosh';
import { useTheme } from '@/hooks/use-theme';

const MIN_LEVEL = 0.01;

function levelFor(ticked: number, total: number) {
  const ratio = total > 0 ? ticked / total : 0;
  return MIN_LEVEL + (1 - MIN_LEVEL) * ratio;
}

export function LiquidSphere({
  ticked,
  total,
  celebration,
  loading,
  compact,
  size = DEFAULT_SPHERE_SIZE,
}: LiquidSphereProps) {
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
    bubbleBoost.set(withSequence(withTiming(1, { duration: 200 }), withTiming(0, { duration: 1800 })));
  }, [celebration, bubbleBoost, reduceMotion]);

  // See docs/decisions/2026-12-01-sphere-theme-colors.md
  const liquid = Array.from(Skia.Color(theme.sphereLiquid));
  const empty = Array.from(Skia.Color(theme.sphereEmpty));
  const inner = innerSize(size, compact);

  const uniforms = useDerivedValue(() => ({
    u_resolution: [inner, inner],
    u_time: time.value,
    u_bubbleTime: bubbleTime.value,
    u_level: level.value,
    u_tilt: slosh.tilt.value,
    u_agitation: slosh.agitation.value,
    u_liquid: liquid,
    u_empty: empty,
  }));

  const effect = getLiquidSphereEffect();
  const circle = { width: inner, height: inner, borderRadius: inner / 2 };

  return (
    <SphereFrame ticked={ticked} total={total} size={size} loading={loading} compact={compact}>
      {effect ? (
        <Canvas style={circle}>
          <Fill>
            <Shader source={effect} uniforms={uniforms} />
          </Fill>
        </Canvas>
      ) : undefined}
    </SphereFrame>
  );
}
