// The confetti pieces, shared by the burst from the wheel (wheel-confetti-burst.tsx) and the
// rain from the top (confetti-rain.tsx). See docs/design/handoff/docs/components.md, Confetti.
// The pieces come from a seeded random function, so that they can be made during render
// (React Compiler forbids Math.random there) and stay the same for one burst.

export type ConfettiShape = 'tall' | 'wide' | 'dot';

/** Rounded rectangles 7 x 12 and 12 x 5, and 8 pt dots. */
export const CONFETTI_SIZES: Record<ConfettiShape, { w: number; h: number; r: number }> = {
  tall: { w: 7, h: 12, r: 2 },
  wide: { w: 12, h: 5, r: 2 },
  dot: { w: 8, h: 8, r: 4 },
};

const SHAPES: ConfettiShape[] = ['tall', 'wide', 'dot'];

export type ConfettiPiece = {
  shape: ConfettiShape;
  color: string;
  /** Random numbers from 0 to 1, each piece uses them for its own path. */
  a: number;
  b: number;
  c: number;
  d: number;
};

/** A small seeded random number generator (mulberry32). */
function seededRandom(seed: number) {
  let t = seed >>> 0;
  return () => {
    t = (t + 0x6d2b79f5) >>> 0;
    let x = t;
    x = Math.imul(x ^ (x >>> 15), x | 1);
    x ^= x + Math.imul(x ^ (x >>> 7), x | 61);
    return ((x ^ (x >>> 14)) >>> 0) / 4294967296;
  };
}

export function makeConfetti(seed: number, count: number, colors: readonly string[]): ConfettiPiece[] {
  const random = seededRandom(seed * 7919 + 17);
  return Array.from({ length: count }, (_, i) => ({
    shape: SHAPES[i % SHAPES.length],
    color: colors[i % Math.max(1, colors.length)],
    a: random(),
    b: random(),
    c: random(),
    d: random(),
  }));
}

/** The opacity of a piece at progress t (0 to 1): full, then a fade out at the end. */
export function confettiOpacity(t: number, fadeFrom: number) {
  'worklet';
  if (t <= 0 || t >= 1) return 0;
  return t > fadeFrom ? (1 - t) / (1 - fadeFrom) : 1;
}
