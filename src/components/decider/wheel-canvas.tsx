import { Canvas, Circle, Group, Path, Rect, Skia, type SkFont, Text, useFont, vec } from '@shopify/react-native-skia';
import * as Haptics from 'expo-haptics';
import { type RefObject, useImperativeHandle, useMemo, useRef, useState } from 'react';
import { View } from 'react-native';
import {
  Easing,
  type SharedValue,
  useAnimatedReaction,
  useDerivedValue,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';

import { indexAtPointer, sliceAngle, targetRotation } from '@/components/decider/wheel-math';
import type { Colors, ThemeName } from '@/constants/theme';
import { useReduceMotion } from '@/hooks/use-reduce-motion';
import { useAppearance } from '@/hooks/use-theme';

// See docs/decisions/2026-12-02-wheel-skia-confetti.md and 2026-12-02-wheel-haptics-expo-haptics.md

/** Starts a spin that lands on the slice `index`. */
export type WheelController = { spin: (index: number) => void };

export type WheelProps = {
  options: string[];
  /** The diameter of the wheel. The canvas adds room around it for the confetti. */
  size: number;
  /** The wheel puts its `spin` function here, for the Spin button to call. */
  controller: RefObject<WheelController | null>;
  /** Called when the wheel stops. */
  onLanded?: (index: number) => void;
};

const SPIN_MS = 4200;
const TURNS = 5;
// A tick at most every 45 ms, so that a fast spin does not feel like a buzz.
const MIN_TICK_MS = 45;
const CONFETTI_MS = 1600;
const CONFETTI_COUNT = 70;

const BOLD_FONT = {
  denim: require('@expo-google-fonts/instrument-sans/700Bold/InstrumentSans_700Bold.ttf'),
  terracotta: require('@expo-google-fonts/figtree/700Bold/Figtree_700Bold.ttf'),
  plum: require('@expo-google-fonts/manrope/700Bold/Manrope_700Bold.ttf'),
} satisfies Record<ThemeName, number>;

/**
 * Temporary slice colors until the designer delivers the wheel tokens (plan 007, step 6).
 * Each pair is [fill, text], from the current theme.
 */
function slicePalette(colors: Colors): [string, string][] {
  return [
    [colors.accent, colors.onAccent],
    [colors.accentTint, colors.text],
    [colors.sphereLiquid, colors.text],
    [colors.backgroundSelected, colors.text],
  ];
}

export function WheelCanvas({ options, size, controller, onLanded }: WheelProps) {
  const { colors, theme, scheme } = useAppearance();
  const reduceMotion = useReduceMotion();
  const count = options.length;
  const fontSize = count > 8 ? 13 : count > 5 ? 15 : 17;
  const font = useFont(BOLD_FONT[theme], fontSize);

  const pad = Math.round(size * 0.22);
  const stage = size + pad * 2;
  const c = stage / 2;
  const radius = size / 2;
  const hub = Math.round(size * 0.1);

  const palette = slicePalette(colors);
  const rotation = useSharedValue(0);
  const [winner, setWinner] = useState<number | null>(null);
  const confetti = useSharedValue(0);
  const [pieces, setPieces] = useState<ConfettiPiece[] | null>(null);

  // Ticks: a light haptic each time a slice passes the pointer.
  const lastTick = useRef(0);
  function tick() {
    const now = Date.now();
    if (now - lastTick.current < MIN_TICK_MS) return;
    lastTick.current = now;
    Haptics.selectionAsync().catch(() => {});
  }
  const spinning = useSharedValue(false);
  useAnimatedReaction(
    () => indexAtPointer(rotation.get(), count),
    (current, previous) => {
      if (spinning.get() && previous !== null && current !== previous) scheduleOnRN(tick);
    },
  );

  function land(index: number) {
    setWinner(index);
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
    if (!reduceMotion) {
      setPieces(makePieces(stage, palette.map(([fill]) => fill).concat(colors.danger)));
      confetti.set(0);
      confetti.set(withTiming(1, { duration: CONFETTI_MS, easing: Easing.linear }));
    }
    onLanded?.(index);
  }

  // A new spin: a few turns with an ease-out curve, or a jump with reduce motion.
  function spin(index: number) {
    if (count < 2 || spinning.get()) return;
    setWinner(null);
    setPieces(null);
    const offset = 0.25 + Math.random() * 0.5;
    const target = targetRotation(rotation.get(), index, count, reduceMotion ? 0 : TURNS, offset);
    if (reduceMotion) {
      rotation.set(target);
      land(index);
      return;
    }
    spinning.set(true);
    rotation.set(
      withTiming(target, { duration: SPIN_MS, easing: Easing.out(Easing.cubic) }, (finished) => {
        spinning.set(false);
        if (finished) scheduleOnRN(land, index);
      }),
    );
  }
  useImperativeHandle(controller, () => ({ spin }));

  const wheelTransform = useDerivedValue(() => [{ rotate: (rotation.get() * Math.PI) / 180 }]);

  const slices = useMemo(() => {
    const seg = sliceAngle(count);
    const oval = Skia.XYWHRect(c - radius, c - radius, radius * 2, radius * 2);
    return options.map((label, i) => {
      // Skia angles start at 3 o'clock and go clockwise; slice 0 starts at the top.
      const path = Skia.PathBuilder.Make()
        .moveTo(c, c)
        .arcToOval(oval, -90 + i * seg, seg, false)
        .close()
        .build();
      return { path, label, mid: -90 + (i + 0.5) * seg };
    });
  }, [options, count, c, radius]);

  const pointer = useMemo(() => {
    const w = Math.max(14, size * 0.06);
    const top = c - radius - 8;
    return Skia.PathBuilder.Make()
      .moveTo(c - w / 2, top)
      .lineTo(c + w / 2, top)
      .lineTo(c, top + w * 1.15)
      .close()
      .build();
  }, [c, radius, size]);

  return (
    <View
      accessible
      accessibilityRole="image"
      accessibilityLabel={`Wheel with ${count} options${winner !== null ? `. The wheel chose ${options[winner]}` : ''}`}
      style={{ width: stage, height: stage, alignSelf: 'center', marginVertical: -pad, marginHorizontal: -pad }}>
      <Canvas style={{ width: stage, height: stage }}>
        {/* The frame: a ring in the surface color. */}
        <Circle cx={c} cy={c} r={radius + 6} color={scheme === 'dark' ? colors.separator : colors.backgroundElement} />
        <Group transform={wheelTransform} origin={vec(c, c)}>
          {slices.map(({ path, mid, label }, i) => {
            const [fill, ink] = palette[i % palette.length];
            const dim = winner !== null && winner !== i;
            return (
              <Group key={i} opacity={dim ? 0.4 : 1}>
                <Path path={path} color={fill} />
                <Path path={path} color={colors.backgroundElement} style="stroke" strokeWidth={2} />
                {font ? (
                  <Group transform={[{ rotate: (mid * Math.PI) / 180 }]} origin={vec(c, c)}>
                    <Text
                      font={font}
                      x={c + hub + 10}
                      y={c + fontSize * 0.36}
                      text={fit(label, font, radius - hub - 22)}
                      color={ink}
                    />
                  </Group>
                ) : null}
              </Group>
            );
          })}
        </Group>
        <Circle cx={c} cy={c} r={hub} color={colors.backgroundElement} />
        <Circle cx={c} cy={c} r={hub * 0.45} color={colors.accent} />
        <Path path={pointer} color={colors.text} />
        {pieces ? <Confetti pieces={pieces} progress={confetti} c={c} stage={stage} /> : null}
      </Canvas>
    </View>
  );
}

/** Shortens a label with "…" so that it fits in `width`. */
function fit(label: string, font: SkFont, width: number) {
  if (font.getTextWidth(label) <= width) return label;
  let text = label;
  while (text.length > 1 && font.getTextWidth(`${text}…`) > width) text = text.slice(0, -1);
  return `${text.trimEnd()}…`;
}

type ConfettiPiece = { angle: number; speed: number; spin: number; w: number; h: number; color: string };

/** The pieces of one confetti burst, made when the wheel lands. */
function makePieces(stage: number, colors: string[]): ConfettiPiece[] {
  return Array.from({ length: CONFETTI_COUNT }, (_, i) => ({
    angle: Math.random() * Math.PI * 2,
    speed: stage * (0.35 + Math.random() * 0.45),
    spin: (Math.random() - 0.5) * 12,
    w: 5 + Math.random() * 5,
    h: 8 + Math.random() * 6,
    color: colors[i % colors.length],
  }));
}

type ConfettiProps = { pieces: ConfettiPiece[]; progress: SharedValue<number>; c: number; stage: number };

/** A burst of small pieces from the wheel center that fall and fade. */
function Confetti({ pieces, progress, c, stage }: ConfettiProps) {
  return (
    <>
      {pieces.map((piece, i) => (
        <Piece key={i} progress={progress} c={c} stage={stage} {...piece} />
      ))}
    </>
  );
}

type PieceProps = {
  progress: SharedValue<number>;
  c: number;
  stage: number;
  angle: number;
  speed: number;
  spin: number;
  w: number;
  h: number;
  color: string;
};

function Piece({ progress, c, stage, angle, speed, spin, w, h, color }: PieceProps) {
  const transform = useDerivedValue(() => {
    const t = progress.get();
    // Fast at first, then slower, with gravity pulling the pieces down.
    const travel = speed * (1 - (1 - t) * (1 - t));
    const x = c + Math.cos(angle) * travel;
    const y = c + Math.sin(angle) * travel + stage * 0.35 * t * t;
    return [{ translateX: x }, { translateY: y }, { rotate: spin * t }];
  });
  const opacity = useDerivedValue(() => {
    const t = progress.get();
    return t <= 0 || t >= 1 ? 0 : t > 0.7 ? (1 - t) / 0.3 : 1;
  });
  return (
    <Group transform={transform} opacity={opacity}>
      <Rect x={-w / 2} y={-h / 2} width={w} height={h} color={color} />
    </Group>
  );
}
