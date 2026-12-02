import { useEffect, useMemo, useState } from 'react';
import { type LayoutChangeEvent, StyleSheet, View } from 'react-native';
import Animated, {
  Easing,
  type SharedValue,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';

import { CONFETTI_SIZES, type ConfettiPiece, confettiOpacity, makeConfetti } from '@/components/decider/confetti-pieces';
import type { ConfettiRainProps } from '@/components/decider/wheel-types';
import { motion } from '@/constants/theme';
import { useReduceMotion } from '@/hooks/use-reduce-motion';
import { useTheme } from '@/hooks/use-theme';

export type { ConfettiRainProps } from '@/components/decider/wheel-types';

// Someone else spun: confetti falls from the top edge for 1.5 s.
// See docs/design/handoff/docs/accessibility-and-motion.md, Result for others.
// Plain Reanimated views (no Skia), so the rain needs no CanvasKit loader on web.

const FADE_FROM = 1 - motion.confettiFadeOutMs / motion.confettiMs;

/** A full-size overlay. A new non-zero `trigger` starts a new rain. It never blocks touches. */
export function ConfettiRain({ trigger }: ConfettiRainProps) {
  const colors = useTheme();
  const reduceMotion = useReduceMotion();
  const [box, setBox] = useState({ width: 0, height: 0 });
  const progress = useSharedValue(0);

  const pieces = useMemo(
    () => (trigger ? makeConfetti(trigger, motion.confettiPieces, colors.confetti) : []),
    [trigger, colors.confetti],
  );

  useEffect(() => {
    if (!trigger || reduceMotion) return;
    progress.set(0);
    progress.set(withTiming(1, { duration: motion.confettiMs, easing: Easing.linear }));
  }, [trigger, reduceMotion, progress]);

  function onLayout(event: LayoutChangeEvent) {
    const { width, height } = event.nativeEvent.layout;
    setBox({ width, height });
  }

  const show = trigger !== 0 && !reduceMotion && box.width > 0;
  return (
    <View pointerEvents="none" style={StyleSheet.absoluteFill} onLayout={onLayout}>
      {show
        ? pieces.map((piece, i) => (
            <RainPiece key={`${trigger}-${i}`} piece={piece} progress={progress} width={box.width} height={box.height} />
          ))
        : null}
    </View>
  );
}

type RainPieceProps = { piece: ConfettiPiece; progress: SharedValue<number>; width: number; height: number };

function RainPiece({ piece, progress, width, height }: RainPieceProps) {
  const { w, h, r } = CONFETTI_SIZES[piece.shape];
  // Each piece starts a little later than the last, at its own x, and falls part of the
  // screen with a small sway and a slow turn.
  const delay = piece.a * 0.3;
  const x = piece.b * width;
  const fall = height * (0.45 + piece.c * 0.5);
  const sway = 10 + piece.d * 18;
  const turn = (piece.d - 0.5) * 720;

  const style = useAnimatedStyle(() => {
    const t = progress.get();
    const local = Math.min(1, Math.max(0, (t - delay) / (1 - delay)));
    // A soft fall: quick at first, then calmer.
    const eased = 1 - (1 - local) * (1 - local);
    return {
      opacity: local <= 0 ? 0 : confettiOpacity(t, FADE_FROM),
      transform: [
        { translateX: x + Math.sin(local * Math.PI * 2 + piece.a * 6) * sway },
        { translateY: -h - 4 + eased * fall },
        { rotate: `${turn * local}deg` },
      ],
    };
  });

  return (
    <Animated.View
      style={[
        { position: 'absolute', left: -w / 2, top: 0, width: w, height: h, borderRadius: r, backgroundColor: piece.color },
        style,
      ]}
    />
  );
}
