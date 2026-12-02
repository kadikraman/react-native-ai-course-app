import { Canvas, Group, RoundedRect } from '@shopify/react-native-skia';
import { useEffect, useRef } from 'react';
import { View } from 'react-native';
import { Easing, type SharedValue, useDerivedValue, useSharedValue, withTiming } from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';

import { CONFETTI_SIZES, type ConfettiPiece, confettiOpacity, makeConfetti } from '@/components/decider/confetti-pieces';
import { motion } from '@/constants/theme';

// The burst for the person who spun: 40 pieces from the wheel center, 70 to 210 pt out, then a
// soft fall, 1.5 s with a fade out in the last 300 ms. Skia draws it, as the owner decided:
// docs/decisions/2026-12-02-wheel-skia-confetti.md. It never blocks touches.

const MIN_OUT = 70;
const MAX_OUT = 210;
const MAX_FALL = 120;
// Room around the center for the farthest piece, its size and its fall.
const EXTENT = MAX_OUT + 14;
const WIDTH = EXTENT * 2;
const HEIGHT = EXTENT * 2 + MAX_FALL;
const FADE_FROM = 1 - motion.confettiFadeOutMs / motion.confettiMs;

type Props = {
  /** A new number for each burst. */
  seed: number;
  colors: readonly string[];
  /** The wheel center, in the coordinates of the parent view. */
  cx: number;
  cy: number;
  onDone: () => void;
};

export function WheelConfettiBurst({ seed, colors, cx, cy, onDone }: Props) {
  const progress = useSharedValue(0);
  const pieces = makeConfetti(seed, motion.confettiPieces, colors);

  // The latest callback, so that a new `onDone` from a re-render does not restart the burst.
  const onDoneRef = useRef(onDone);
  useEffect(() => {
    onDoneRef.current = onDone;
  });

  useEffect(() => {
    const done = () => onDoneRef.current();
    progress.set(0);
    progress.set(
      withTiming(1, { duration: motion.confettiMs, easing: Easing.linear }, (finished) => {
        if (finished) scheduleOnRN(done);
      }),
    );
  }, [seed, progress]);

  return (
    <View
      pointerEvents="none"
      style={{ position: 'absolute', left: cx - EXTENT, top: cy - EXTENT, width: WIDTH, height: HEIGHT }}>
      <Canvas style={{ width: WIDTH, height: HEIGHT }}>
        {pieces.map((piece, i) => (
          <BurstPiece key={i} piece={piece} progress={progress} />
        ))}
      </Canvas>
    </View>
  );
}

function BurstPiece({ piece, progress }: { piece: ConfettiPiece; progress: SharedValue<number> }) {
  const { w, h, r } = CONFETTI_SIZES[piece.shape];
  const angle = piece.a * Math.PI * 2;
  const distance = MIN_OUT + piece.b * (MAX_OUT - MIN_OUT);
  const fall = 50 + piece.c * (MAX_FALL - 50);
  const turn = (piece.d - 0.5) * Math.PI * 4;

  const transform = useDerivedValue(() => {
    const t = progress.get();
    // Out fast in the first 40%, then a soft fall.
    const outT = Math.min(1, t / 0.4);
    const out = 1 - (1 - outT) * (1 - outT) * (1 - outT);
    const fallT = Math.max(0, t - 0.25) / 0.75;
    const x = EXTENT + Math.cos(angle) * distance * out;
    const y = EXTENT + Math.sin(angle) * distance * out + fall * fallT * fallT;
    return [{ translateX: x }, { translateY: y }, { rotate: turn * t }];
  });
  const opacity = useDerivedValue(() => confettiOpacity(progress.get(), FADE_FROM));

  return (
    <Group transform={transform} opacity={opacity}>
      <RoundedRect x={-w / 2} y={-h / 2} width={w} height={h} r={r} color={piece.color} />
    </Group>
  );
}
