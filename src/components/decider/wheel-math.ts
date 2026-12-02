// The angle math of the decider wheel. Angles are in degrees, clockwise from the top.
// Slice 0 is centered at the top (under the pointer at rotation 0), and the slices go
// clockwise: slice i covers the wheel angles (i - 0.5) * seg to (i + 0.5) * seg.
// A wheel rotation of r degrees (clockwise) puts the wheel angle (360 - r) under the pointer.

/** The angle of one slice. */
export function sliceAngle(count: number) {
  'worklet';
  return 360 / Math.max(1, count);
}

function mod360(angle: number) {
  'worklet';
  return ((angle % 360) + 360) % 360;
}

/** The slice under the pointer for a wheel rotation. */
export function indexAtPointer(rotation: number, count: number) {
  'worklet';
  if (count <= 0) return -1;
  const seg = sliceAngle(count);
  const underPointer = mod360(360 - rotation + seg / 2);
  return Math.min(count - 1, Math.floor(underPointer / seg));
}

/** The rotation (0 to 360) that puts the point `offset` (0 to 1) of slice `index` under the pointer. */
function baseRotation(index: number, count: number, offset: number) {
  const seg = sliceAngle(count);
  return mod360(360 - (index - 0.5 + offset) * seg);
}

/**
 * The rotation to end on: after `turns` full turns from `current`, slice `index` sits under
 * the pointer. `offset` (0 to 1) is where in the slice it stops; 0.5 is the middle. A value
 * between 0.25 and 0.75 keeps the stop clearly inside the slice. `direction` -1 turns
 * counter-clockwise (a flick the other way).
 */
export function targetRotation(
  current: number,
  index: number,
  count: number,
  turns: number,
  offset = 0.5,
  direction: 1 | -1 = 1,
) {
  const base = baseRotation(index, count, offset);
  const currentBase = mod360(current);
  if (direction === 1) return current + turns * 360 + mod360(base - currentBase);
  return current - turns * 360 - mod360(currentBase - base);
}

/** The rotation that puts slice `index` under the pointer the short way (at most half a turn). */
export function shortestRotation(current: number, index: number, count: number, offset = 0.5) {
  let delta = mod360(baseRotation(index, count, offset) - mod360(current));
  if (delta > 180) delta -= 360;
  return current + delta;
}
