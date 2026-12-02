import {
  Canvas,
  Circle,
  DashPathEffect,
  Group,
  Paint,
  Path,
  Shadow,
  Skia,
  type SkFont,
  type SkPath,
  Text,
  useFont,
  vec,
} from '@shopify/react-native-skia';
import * as Haptics from 'expo-haptics';
import { useEffect, useImperativeHandle, useMemo, useRef, useState } from 'react';
import { type NativeSyntheticEvent, Platform, Pressable, Text as RNText, type TargetedEvent, View } from 'react-native';
import { GestureDetector, usePanGesture } from 'react-native-gesture-handler';
import {
  cancelAnimation,
  Easing,
  type SharedValue,
  useAnimatedReaction,
  useDerivedValue,
  useSharedValue,
  withSequence,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';

import { WheelConfettiBurst } from '@/components/decider/wheel-confetti-burst';
import { indexAtPointer, shortestRotation, sliceAngle, targetRotation } from '@/components/decider/wheel-math';
import type { WheelController, WheelProps, WheelSliceOption } from '@/components/decider/wheel-types';
import { type Colors, motion, size as sizes, type ThemeName, wheel, wheelSliceColor } from '@/constants/theme';
import { useReduceMotion } from '@/hooks/use-reduce-motion';
import { useAppearance } from '@/hooks/use-theme';

export type { WheelController, WheelProps } from '@/components/decider/wheel-types';

// The decider wheel, style A "Soft slices". See docs/design/handoff/docs/components.md and
// accessibility-and-motion.md (Decider wheel), docs/decisions/2026-12-02-wheel-skia-confetti.md
// and docs/decisions/2026-12-02-wheel-haptics-expo-haptics.md

// The label font is weight 600 of the current theme; the winner's label is bold.
const SEMIBOLD_FONT = {
  denim: require('@expo-google-fonts/instrument-sans/600SemiBold/InstrumentSans_600SemiBold.ttf'),
  terracotta: require('@expo-google-fonts/figtree/600SemiBold/Figtree_600SemiBold.ttf'),
  plum: require('@expo-google-fonts/manrope/600SemiBold/Manrope_600SemiBold.ttf'),
} satisfies Record<ThemeName, number>;

const BOLD_FONT = {
  denim: require('@expo-google-fonts/instrument-sans/700Bold/InstrumentSans_700Bold.ttf'),
  terracotta: require('@expo-google-fonts/figtree/700Bold/Figtree_700Bold.ttf'),
  plum: require('@expo-google-fonts/manrope/700Bold/Manrope_700Bold.ttf'),
} satisfies Record<ThemeName, number>;

// The designer's sizes are for the 300 pt phone wheel; other sizes scale from it.
const DESIGN_SIZE = sizes.wheel.phone;
const SEPARATOR = 2;
const SPIN_RING = 6;
// The pin of the pointer, in its own 40 x 46 box (from the design mockups).
const PIN_SVG = 'M20 43 C 16 36 6 22 6 15 A14 14 0 0 1 34 15 C 34 22 24 36 20 43 Z';
const PIN_BOX = { w: 40, tipY: 43, headY: 15 };
const PIN_OUTLINE = 4;
const LIGHT_FRAME_SHADOW = '0 12px 32px rgba(70,50,30,0.14)';
const SPIN_SHADOW = '0 6px 16px rgba(0,0,0,0.18)';
const spinEasing = Easing.bezier(...motion.spinEasing);

/** "Dinner wheel, 5 options". */
function wheelLabel(name: string | undefined, count: number) {
  const options = count === 1 ? '1 option' : `${count} options`;
  return name ? `${name} wheel, ${options}` : `Wheel, ${options}`;
}

/** The slice paths, with slice 0 centered at the top, and one path with all the separators. */
function slicePaths(count: number, cx: number, cy: number, radius: number) {
  const seg = sliceAngle(count);
  const oval = Skia.XYWHRect(cx - radius, cy - radius, radius * 2, radius * 2);
  const slices: SkPath[] = [];
  const separators = Skia.PathBuilder.Make();
  for (let i = 0; i < count; i++) {
    // Skia angles start at 3 o'clock and go clockwise.
    const start = -90 + (i - 0.5) * seg;
    // A single slice is the whole circle: a 360 degree arc draws nothing in Skia.
    slices.push(
      count === 1
        ? Skia.PathBuilder.Make().addCircle(cx, cy, radius).build()
        : Skia.PathBuilder.Make().moveTo(cx, cy).arcToOval(oval, start, seg, false).close().build(),
    );
    if (count === 1) continue;
    const rad = (start * Math.PI) / 180;
    separators.moveTo(cx, cy).lineTo(cx + Math.cos(rad) * radius, cy + Math.sin(rad) * radius);
  }
  return { slices, separators: separators.build() };
}

export function WheelCanvas(props: WheelProps) {
  return props.preview ? <WheelPreview {...props} /> : <FullWheel {...props} />;
}

/** The small static wheel of the wheel list (64) and the empty state (132). */
function WheelPreview({ options, size: diameter, name }: WheelProps) {
  const { colors } = useAppearance();
  const count = options.length;
  const c = diameter / 2;
  const radius = c - sizes.wheel.ring;
  const hub = Math.round(diameter * sizes.wheel.spinButtonRatio) / 2;
  const { slices, separators } = useMemo(() => slicePaths(count, c, c, radius), [count, c, radius]);

  return (
    <View
      accessible
      accessibilityRole="image"
      accessibilityLabel={wheelLabel(name, count)}
      style={{ width: diameter, height: diameter }}>
      <View
        style={{
          position: 'absolute',
          inset: 0,
          borderRadius: c,
          backgroundColor: colors.backgroundElement,
          boxShadow: `0 0 0 3px ${colors.backgroundElement}, 0 0 0 4px ${colors.separator}`,
        }}
      />
      <Canvas style={{ width: diameter, height: diameter }}>
        {count === 0 ? <Circle cx={c} cy={c} r={radius} color={colors.backgroundSelected} /> : null}
        {slices.map((path, i) => (
          <Path key={i} path={path} color={wheelSliceColor(colors, i, count)} />
        ))}
        {count > 1 ? (
          <Path path={separators} color={colors.backgroundElement} style="stroke" strokeWidth={SEPARATOR} />
        ) : null}
        <Circle cx={c} cy={c} r={hub + 2} color={colors.backgroundElement} />
        <Circle cx={c} cy={c} r={hub} color={colors.accent} />
      </Canvas>
    </View>
  );
}

function FullWheel({ options, size: diameter, name, controller, onSpinRequest, spinDisabled, onLanded }: WheelProps) {
  const { colors, fonts, theme, scheme } = useAppearance();
  const reduceMotion = useReduceMotion();
  const count = options.length;
  const ready = count >= wheel.minOptions;
  const scale = diameter / DESIGN_SIZE;

  // Geometry. The wheel box is `diameter`; the frame ring and its shadow draw outside it,
  // as in the design mockups. The canvas reaches above the box for the pointer.
  const ring = sizes.wheel.ring;
  const c = diameter / 2;
  const radius = c - ring;
  const button = Math.round(diameter * sizes.wheel.spinButtonRatio);
  const pinScale = (diameter * sizes.wheel.pointerRatio) / PIN_BOX.w;
  const pinTop = ring + 2 - PIN_BOX.tipY * pinScale; // The tip reaches 2 pt into the slices.
  const padTop = Math.max(0, Math.ceil(-pinTop)) + 6;
  const cy = c + padTop;
  const labelSize = Math.round((wheel.labelSize[count] ?? (count > wheel.maxOptions ? 12 : 19)) * scale);
  const labelEnd = radius * wheel.labelRadius;
  // Labels fit between the Spin button (with its ring and a little air) and 84% of the radius.
  const labelWidth = labelEnd - (button / 2 + SPIN_RING + 4);

  const font = useFont(SEMIBOLD_FONT[theme], labelSize);
  const boldFont = useFont(BOLD_FONT[theme], labelSize);

  const rotation = useSharedValue(0);
  const tilt = useSharedValue(0);
  const highlight = useSharedValue(0);
  const wheelOpacity = useSharedValue(1);
  const ticking = useSharedValue(false);
  const tickDirection = useSharedValue(1);
  const lastTick = useSharedValue(0);

  const [winner, setWinner] = useState<number | null>(null);
  const [animating, setAnimating] = useState(false);
  const [burst, setBurst] = useState<number | null>(null);
  const [focusVisible, setFocusVisible] = useState(false);

  // The latest callback, for a spin that lands 4 s after it started.
  const onLandedRef = useRef(onLanded);
  useEffect(() => {
    onLandedRef.current = onLanded;
  });

  const { slices, separators } = useMemo(() => slicePaths(count, c, cy, radius), [count, c, cy, radius]);
  const pin = useMemo(() => Skia.Path.MakeFromSVGString(PIN_SVG), []);

  // Ticks: when a separator passes the pointer, a light haptic and the pointer flick,
  // at most one every 40 ms. Only while the wheel spins for the person who spun.
  function tickHaptic() {
    Haptics.selectionAsync().catch(() => {});
  }
  useAnimatedReaction(
    () => indexAtPointer(rotation.get(), count),
    (current, previous) => {
      if (!ticking.get() || previous === null || current === previous) return;
      const now = Date.now();
      if (now - lastTick.get() < motion.tickMinIntervalMs) return;
      lastTick.set(now);
      // The pointer tilts against the turn, then springs back.
      tilt.set(
        withSequence(
          withTiming(-tickDirection.get() * motion.pointerFlickDeg, { duration: 16 }),
          withSpring(0, { duration: motion.pointerFlickMs, dampingRatio: 0.6 }),
        ),
      );
      scheduleOnRN(tickHaptic);
    },
  );

  function land(index: number, withConfetti: boolean) {
    setWinner(index);
    setAnimating(false);
    highlight.set(withTiming(1, { duration: reduceMotion ? motion.reduceMotionFadeMs : motion.winnerFadeMs }));
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
    if (withConfetti && !reduceMotion) setBurst(Date.now());
    onLandedRef.current?.(index);
  }

  /** Stops any turn and returns the current rotation, kept within one turn. */
  function stop() {
    cancelAnimation(rotation);
    ticking.set(false);
    tilt.set(0);
    wheelOpacity.set(1);
    const current = rotation.get() % 360;
    rotation.set(current);
    return current;
  }

  function clearWinner() {
    setWinner(null);
    highlight.set(0);
  }

  function randomOffset() {
    const [min, max] = motion.spinLandWithinSlice;
    return min + Math.random() * (max - min);
  }

  function spin(index: number, direction: 1 | -1 = 1) {
    if (!ready || index < 0 || index >= count) return;
    const current = stop();
    clearWinner();
    setBurst(null);
    setAnimating(true);
    const offset = randomOffset();

    if (reduceMotion) {
      // No spin: the slice moves under the pointer with a 200 ms fade.
      const target = shortestRotation(current, index, count, offset);
      const half = motion.standardMs / 2;
      wheelOpacity.set(
        withTiming(0, { duration: half }, (finished) => {
          if (!finished) return;
          rotation.set(target);
          wheelOpacity.set(
            withTiming(1, { duration: half }, (done) => {
              if (done) scheduleOnRN(land, index, false);
            }),
          );
        }),
      );
      return;
    }

    const turns = motion.spinTurnsMin + Math.floor(Math.random() * (motion.spinTurnsMax - motion.spinTurnsMin + 1));
    const target = targetRotation(current, index, count, turns, offset, direction);
    tickDirection.set(direction);
    ticking.set(true);
    rotation.set(
      withTiming(target, { duration: motion.spinMs, easing: spinEasing }, (finished) => {
        ticking.set(false);
        if (finished) scheduleOnRN(land, index, true);
      }),
    );
  }

  function reveal(index: number) {
    if (!ready || index < 0 || index >= count) return;
    const current = stop();
    clearWinner();
    setBurst(null);
    const target = shortestRotation(current, index, count, randomOffset());
    if (reduceMotion) {
      rotation.set(target);
      land(index, false);
      return;
    }
    setAnimating(true);
    rotation.set(
      withTiming(target, { duration: motion.remoteWheelTurnMs, easing: spinEasing }, (finished) => {
        if (finished) scheduleOnRN(land, index, false);
      }),
    );
  }

  function place(index: number) {
    const current = stop();
    clearWinner();
    setAnimating(false);
    if (index >= 0 && index < count) rotation.set(shortestRotation(current, index, count));
  }

  useImperativeHandle(controller, (): WheelController => ({ spin, reveal, place, clearWinner }));

  const disabled = !!spinDisabled || animating || !ready;

  // Flick to spin (phone): a fast release starts a spin in the flick's turning direction.
  // Only the part of the speed that turns the wheel counts, so a straight drag through the
  // center does nothing. A slow drag does nothing either.
  const pan = usePanGesture({
    enabled: !disabled && Platform.OS !== 'web',
    runOnJS: true,
    onDeactivate: (event) => {
      if (event.canceled) return;
      const rx = event.x - c;
      const ry = event.y - c;
      const distance = Math.max(1, Math.hypot(rx, ry));
      const turn = (rx * event.velocityY - ry * event.velocityX) / distance;
      if (Math.abs(turn) < motion.flickToSpinVelocity) return;
      onSpinRequest?.(turn > 0 ? 1 : -1);
    },
  });

  const wheelTransform = useDerivedValue(() => [{ rotate: (rotation.get() * Math.PI) / 180 }]);
  const pointerTransform = useDerivedValue(() => [{ rotate: (tilt.get() * Math.PI) / 180 }]);
  const outlineOpacity = useDerivedValue(() => highlight.get());

  const frameShadow =
    scheme === 'dark'
      ? `0 0 0 ${ring}px ${colors.backgroundElement}, 0 0 0 ${ring + 1}px ${colors.separator}`
      : `0 0 0 ${ring}px ${colors.backgroundElement}, ${LIGHT_FRAME_SHADOW}`;

  function onFocus(event: NativeSyntheticEvent<TargetedEvent>) {
    // Web: show the focus outline for the keyboard only, as :focus-visible does.
    const target = event.nativeEvent.target as unknown as { matches?: (selector: string) => boolean };
    setFocusVisible(Platform.OS === 'web' && !!target?.matches?.(':focus-visible'));
  }

  return (
    <GestureDetector gesture={pan}>
      <View style={{ width: diameter, height: diameter }}>
        <View
          accessible
          accessibilityRole="image"
          accessibilityLabel={wheelLabel(name, count)}
          style={{ position: 'absolute', inset: 0 }}>
          <View
            style={{
              position: 'absolute',
              inset: 0,
              borderRadius: c,
              backgroundColor: colors.backgroundElement,
              boxShadow: frameShadow,
            }}
          />
          <Canvas style={{ position: 'absolute', left: 0, top: -padTop, width: diameter, height: diameter + padTop }}>
            {ready ? (
              <Group transform={wheelTransform} origin={vec(c, cy)} opacity={wheelOpacity}>
                {slices.map((path, i) => (
                  <Slice
                    key={i}
                    path={path}
                    fill={wheelSliceColor(colors, i, count)}
                    option={options[i]}
                    angle={i * sliceAngle(count)}
                    font={winner === i ? boldFont : font}
                    textColor={colors.text}
                    center={{ x: c, y: cy }}
                    labelEnd={labelEnd}
                    labelWidth={labelWidth}
                    state={winner === null ? 'none' : winner === i ? 'winner' : 'faded'}
                    highlight={highlight}
                    rotation={rotation}
                  />
                ))}
                <Path path={separators} color={colors.backgroundElement} style="stroke" strokeWidth={SEPARATOR} />
                {winner !== null && slices[winner] ? (
                  <Path
                    path={slices[winner]}
                    color={colors.accent}
                    style="stroke"
                    strokeWidth={wheel.winnerOutline}
                    strokeJoin="round"
                    opacity={outlineOpacity}
                  />
                ) : null}
              </Group>
            ) : (
              <EmptyFace c={c} cy={cy} radius={radius} colors={colors} />
            )}
            {pin ? (
              <Group
                transform={pointerTransform}
                origin={vec(c, padTop + pinTop + PIN_BOX.headY * pinScale)}
                layer={
                  <Paint>
                    <Shadow dx={0} dy={2} blur={1.5} color="rgba(0,0,0,0.2)" />
                  </Paint>
                }>
                <Group
                  transform={[
                    { translateX: c - (PIN_BOX.w / 2) * pinScale },
                    { translateY: padTop + pinTop },
                    { scale: pinScale },
                  ]}>
                  <Path path={pin} color={colors.accent} />
                  <Path
                    path={pin}
                    color={colors.backgroundElement}
                    style="stroke"
                    strokeWidth={PIN_OUTLINE / pinScale}
                    strokeJoin="round"
                  />
                </Group>
              </Group>
            ) : null}
          </Canvas>
        </View>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Spin"
          accessibilityState={{ disabled }}
          disabled={disabled}
          onPress={() => onSpinRequest?.(1)}
          onFocus={onFocus}
          onBlur={() => setFocusVisible(false)}
          style={{
            position: 'absolute',
            left: c - button / 2,
            top: c - button / 2,
            width: button,
            height: button,
            borderRadius: button / 2,
            alignItems: 'center',
            justifyContent: 'center',
            backgroundColor: disabled ? colors.backgroundSelected : colors.accent,
            boxShadow: disabled
              ? `0 0 0 ${SPIN_RING}px ${colors.backgroundElement}`
              : `0 0 0 ${SPIN_RING}px ${colors.backgroundElement}, ${SPIN_SHADOW}`,
            outlineColor: colors.accent,
            outlineStyle: 'solid',
            outlineWidth: focusVisible ? 3 : 0,
            outlineOffset: 9,
          }}>
          <RNText
            maxFontSizeMultiplier={1.3}
            style={{
              fontFamily: fonts.bold,
              fontSize: Math.round(button * 0.22),
              color: disabled ? colors.textSecondary : colors.onAccent,
            }}>
            Spin
          </RNText>
        </Pressable>
        {burst !== null ? (
          <WheelConfettiBurst seed={burst} colors={colors.confetti} cx={c} cy={c} onDone={() => setBurst(null)} />
        ) : null}
      </View>
    </GestureDetector>
  );
}

/** Fewer than 2 options: a plain circle with a dashed edge. */
function EmptyFace({ c, cy, radius, colors }: { c: number; cy: number; radius: number; colors: Colors }) {
  return (
    <Group>
      <Circle cx={c} cy={cy} r={radius} color={colors.backgroundSelected} />
      <Circle cx={c} cy={cy} r={radius} color={colors.separator} style="stroke" strokeWidth={1.5}>
        <DashPathEffect intervals={[6, 6]} />
      </Circle>
    </Group>
  );
}

type SliceProps = {
  path: SkPath;
  fill: string;
  option: WheelSliceOption;
  /** The middle of the slice, in degrees clockwise from the top. */
  angle: number;
  font: SkFont | null;
  textColor: string;
  center: { x: number; y: number };
  labelEnd: number;
  labelWidth: number;
  state: 'none' | 'winner' | 'faded';
  highlight: SharedValue<number>;
  /** The wheel rotation, to keep the label readable where it is on the screen now. */
  rotation: SharedValue<number>;
};

function Slice({
  path,
  fill,
  option,
  angle,
  font,
  textColor,
  center,
  labelEnd,
  labelWidth,
  state,
  highlight,
  rotation,
}: SliceProps) {
  const sliceOpacity = useDerivedValue(() =>
    state === 'faded' ? 1 - (1 - wheel.fadeOpacity) * highlight.get() : 1,
  );
  const labelOpacity = useDerivedValue(() =>
    state === 'faded' ? 1 - (1 - wheel.fadeLabelOpacity) * highlight.get() : 1,
  );

  // Labels read along the radius and end at 84% of it. A label on the left half of the
  // screen turns 180° so that it is never upside down. "Left half" depends on the wheel's
  // rotation now, so each label is drawn both ways and only the readable one shows.
  const onRight = useDerivedValue(() => {
    const screenAngle = (((angle + rotation.get()) % 360) + 360) % 360;
    // Near the top (within 10° on the left too), labels read upward, as in the design.
    return screenAngle < 180 || screenAngle > 350 ? 1 : 0;
  });
  const rightOpacity = useDerivedValue(() => labelOpacity.get() * onRight.get());
  const leftOpacity = useDerivedValue(() => labelOpacity.get() * (1 - onRight.get()));

  let label = null;
  if (font) {
    const text = fit(option.label, font, labelWidth);
    const width = font.getTextWidth(text);
    const metrics = font.getMetrics();
    const baseline = center.y - (metrics.ascent + metrics.descent) / 2;
    const origin = vec(center.x, center.y);
    label = (
      <>
        <Group transform={[{ rotate: ((angle - 90) * Math.PI) / 180 }]} origin={origin} opacity={rightOpacity}>
          <Text font={font} x={center.x + labelEnd - width} y={baseline} text={text} color={textColor} />
        </Group>
        <Group transform={[{ rotate: ((angle - 270) * Math.PI) / 180 }]} origin={origin} opacity={leftOpacity}>
          <Text font={font} x={center.x - labelEnd} y={baseline} text={text} color={textColor} />
        </Group>
      </>
    );
  }

  return (
    <>
      <Path path={path} color={fill} opacity={sliceOpacity} />
      {label}
    </>
  );
}

/** Shortens a label with "…" so that it fits in `width`. */
function fit(label: string, font: SkFont, width: number) {
  if (font.getTextWidth(label) <= width) return label;
  let text = label;
  while (text.length > 1 && font.getTextWidth(`${text}…`) > width) text = text.slice(0, -1);
  return `${text.trimEnd()}…`;
}
