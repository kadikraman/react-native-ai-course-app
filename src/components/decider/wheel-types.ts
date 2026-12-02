import type { RefObject } from 'react';

// The contract of the decider wheel component (wheel.tsx / wheel.web.tsx / wheel-canvas.tsx).
// The screens use only these types. See docs/design/handoff/docs/components.md, Decider wheel,
// and docs/design/handoff/docs/accessibility-and-motion.md, Decider wheel.

export type WheelSliceOption = { id: string; label: string };

export type WheelController = {
  /**
   * The full spin for the person who spun: 5 or 6 turns to a random point between 25% and 75%
   * of slice `index`, 4.2 s, with haptic ticks and the pointer flick, then the landing: success
   * haptic, the other slices fade, and a confetti burst from the wheel center.
   * `direction` is 1 (clockwise, the default) or -1 (a flick the other way).
   * With reduce motion: no spin; the slice moves under the pointer with a 200 ms fade.
   */
  spin: (index: number, direction?: 1 | -1) => void;
  /**
   * Someone else spun: the wheel turns the short way to slice `index` in 600 ms, the other
   * slices fade, and a success haptic. (The screen shows the confetti rain from the top with
   * <ConfettiRain />.) With reduce motion: a jump.
   */
  reveal: (index: number) => void;
  /** No animation and no effects: puts slice `index` under the pointer, with no highlight. */
  place: (index: number) => void;
  /** Removes the winner highlight (for example when the options change). */
  clearWinner: () => void;
};

export type WheelProps = {
  options: WheelSliceOption[];
  /** The wheel diameter (`size.wheel.phone` = 300, tablet 320, desktop 380, preview 64, empty 132). */
  size: number;
  /** The wheel name, for the screen reader label "{name} wheel, {n} options". */
  name?: string;
  controller?: RefObject<WheelController | null>;
  /**
   * The center Spin button was pressed, or the wheel was flicked faster than 800 pt/s.
   * The screen asks the server for the result, then calls `controller.spin(index, direction)`.
   */
  onSpinRequest?: (direction: 1 | -1) => void;
  /** The center Spin button is disabled (fewer than 2 options, or a spin is in progress). */
  spinDisabled?: boolean;
  /** Called when a spin or a reveal stops, with the slice under the pointer. */
  onLanded?: (index: number) => void;
  /**
   * A small static wheel: slice colors and a small accent hub only. No labels, no Spin button,
   * no pointer, no gestures, no haptics. Used in the wheel list (64) and the empty state (132).
   */
  preview?: boolean;
};

export type ConfettiRainProps = {
  /** A new value starts a new rain from the top edge (1.5 s). 0 shows nothing. */
  trigger: number;
};
