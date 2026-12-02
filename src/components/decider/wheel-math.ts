// The angle math of the decider wheel. Angles are in degrees.
// Slice 0 starts at the top and the slices go clockwise. The pointer is at the top.
// A wheel rotation of r degrees (clockwise) puts the wheel angle (360 - r) under the pointer.

/** The angle of one slice. */
export function sliceAngle(count: number) {
  'worklet';
  return 360 / Math.max(1, count);
}

/** The slice under the pointer for a wheel rotation. */
export function indexAtPointer(rotation: number, count: number) {
  'worklet';
  if (count <= 0) return -1;
  const underPointer = (((360 - (rotation % 360)) % 360) + 360) % 360;
  return Math.min(count - 1, Math.floor(underPointer / sliceAngle(count)));
}

/**
 * The rotation to end on: after `turns` full turns from `current`, slice `index` sits under
 * the pointer. `offset` (0 to 1) is where in the slice it stops; 0.5 is the middle. A value
 * between 0.2 and 0.8 keeps the stop clearly inside the slice.
 */
export function targetRotation(current: number, index: number, count: number, turns: number, offset = 0.5) {
  const seg = sliceAngle(count);
  const wheelAngle = index * seg + offset * seg;
  // The rotation r (0 to 360) that puts wheelAngle under the pointer.
  const base = (360 - wheelAngle + 360) % 360;
  const currentBase = ((current % 360) + 360) % 360;
  let delta = base - currentBase;
  if (delta < 0) delta += 360;
  return current + turns * 360 + delta;
}
