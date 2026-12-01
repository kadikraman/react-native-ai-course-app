import { useEffect } from 'react';
import { Platform } from 'react-native';
import {
  SensorType,
  useAnimatedSensor,
  useFrameCallback,
  useSharedValue,
} from 'react-native-reanimated';

const G = 9.81;

// Sign that makes `x` positive when the phone accelerates to the right.
// Android: confirmed by the SensorEvent docs ("pushed ... toward the right, the x acceleration
// value is positive"). iOS: not confirmed by Apple's docs; the phone check proves it.
const X_SIGN = Platform.OS === 'ios' ? -1 : 1;

// Spring that pulls the surface toward level. Low damping so the liquid sloshes.
const OMEGA = 7; // rad/s, about 1.1 sloshes per second
const DAMPING_RATIO = 0.12;
const MAX_TILT = 0.9; // rad

/**
 * Simulates the liquid surface angle from the phone's accelerometer.
 * `tilt`: surface angle in radians on the screen. Positive means higher on the right.
 * `agitation`: 0 to 1, how much the phone is shaking.
 */
export function useSlosh(enabled: boolean) {
  const accelerometer = useAnimatedSensor(SensorType.ACCELEROMETER);
  const tilt = useSharedValue(0);
  const velocity = useSharedValue(0);
  const agitation = useSharedValue(0);

  const frame = useFrameCallback((info) => {
    const dt = Math.min(info.timeSincePreviousFrame ?? 16, 50) / 1000;
    const a = accelerometer.sensor.value;

    // The accelerometer reads the "effective gravity" (gravity minus the phone's own
    // acceleration). A liquid surface is level when it is at right angles to it.
    const sideways = Math.max(-1, Math.min(1, (-X_SIGN * a.x) / G));
    const target = Math.asin(sideways);

    const accel =
      OMEGA * OMEGA * (target - tilt.value) - 2 * DAMPING_RATIO * OMEGA * velocity.value;
    velocity.value += accel * dt;
    tilt.value = Math.max(-MAX_TILT, Math.min(MAX_TILT, tilt.value + velocity.value * dt));

    // Shake: how far the total acceleration is from plain gravity, plus slosh speed.
    const magnitude = Math.sqrt(a.x * a.x + a.y * a.y + a.z * a.z);
    const shake = Math.min(1, Math.abs(magnitude - G) / 4 + Math.abs(velocity.value) * 0.15);
    const rate = shake > agitation.value ? 0.05 : 0.8; // rise fast, settle slowly
    agitation.value += (shake - agitation.value) * (1 - Math.exp(-dt / rate));
  }, false);

  useEffect(() => {
    const active = enabled && accelerometer.isAvailable;
    frame.setActive(active);
    if (!active) {
      tilt.value = 0;
      velocity.value = 0;
      agitation.value = 0;
    }
  }, [enabled, accelerometer.isAvailable, frame, tilt, velocity, agitation]);

  return { tilt, agitation };
}
