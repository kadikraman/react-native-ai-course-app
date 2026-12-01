# The liquid sloshes from the accelerometer

Date: 2026-12-01
Plan: [001 Shopping list](../plans/001-shopping-list.md)

## Decision

The liquid in the sphere tilts and sloshes when the phone moves. `useAnimatedSensor(SensorType.ACCELEROMETER)` from `react-native-reanimated` reads the phone's motion. A damped spring in a frame callback (`src/hooks/use-slosh.ts`) pulls the surface angle toward level, and the shader gets two new uniforms: `u_tilt` (surface angle) and `u_agitation` (how much the phone shakes, which makes the waves taller). The tilt fades out near 0% and near 100% fill. When reduce motion is on, the slosh is off and the surface stays flat.

## Context

Product call by the user during step 1 of plan 001: "make the water in the sphere slosh when I move my physical phone based on how I move it".

## Options considered

- `expo-sensors`: a new dependency, and its values reach JavaScript on the JS thread. Reanimated is already installed, and its sensor values are shared values that the frame callback reads on the UI thread.
- Reanimated `SensorType.GRAVITY` plus a separate linear acceleration: Reanimated 4.7.1 has no linear acceleration sensor type. Also, the accelerometer alone already reads the "effective gravity" (gravity minus the phone's own acceleration), and a liquid surface is level when it is at right angles to it. So one sensor gives both the tilt and the slosh.
- `SensorType.ROTATION` (roll angle): it gives the tilt, but not the sideways push that makes the liquid slosh.
- No tilt fade at low fill: at 1% a tilted surface turns the thin layer into a big wedge (seen in a CanvasKit test render).

## Why this option

- Reanimated 4.7.1 is "Included in Expo Go" on SDK 58. Source: https://docs.expo.dev/versions/v58.0.0/sdk/reanimated.md
- Units: on iOS, Reanimated converts CoreMotion values from g to m/s² (`node_modules/react-native-reanimated/apple/reanimated/apple/sensor/ReanimatedSensor.m`), so both platforms report m/s². Reanimated does not change the signs; it only adjusts for screen rotation (`src/hook/useAnimatedSensor.ts`).
- Sign on Android: "When the device lies flat on a table and is pushed on its left side toward the right, the x acceleration value is positive." Source: https://developer.android.com/reference/android/hardware/SensorEvent
- Sign on iOS: not confirmed. The Apple CoreMotion pages fetched for this decision do not state it. `X_SIGN` in `use-slosh.ts` is -1 on iOS, and the step 1 phone check proves the direction. If the liquid tilts the wrong way on an iPhone, change that one constant.
- The shader with the new uniforms compiles in CanvasKit 0.41.0, and test renders at tilts of -0.5, 0 and +0.5, with shake, at 1% and 15%, and full show the expected surface.
- A 60 fps simulation of the spring (omega 7 rad/s, damping ratio 0.12) settles toward the tilt with a few sloshes, and a short push to the right throws the surface to the left and back.
