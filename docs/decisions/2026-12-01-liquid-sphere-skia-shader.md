# A Skia shader draws the liquid sphere

Date: 2026-12-01
Plan: [001 Shopping list](../plans/001-shopping-list.md)

## Decision

A sphere at the top of the Shopping screen fills with liquid as items are ticked off. A custom SkSL shader draws it. `Skia.RuntimeEffect.Make` from `@shopify/react-native-skia` compiles the shader, and `react-native-reanimated` shared values drive its uniforms: time, bubble time, fill level, and two theme colors (`accent` for the liquid, `backgroundElement` for the empty part). The level goes from 1% of the height with nothing ticked to 100% with all items ticked, and it moves with a spring. The sphere shows no number (replaced by [The sphere shows the ticked count](2026-12-01-sphere-count.md)). Its accessibility label is "N of M ticked off", or "No items on the list" when the list is empty. When reduce motion is on, time stops and the level jumps with no spring. If the shader does not compile, the app logs an error and shows a plain circle.

(The colors are replaced by [The sphere uses its own theme colors](2026-12-01-sphere-theme-colors.md).)

## Context

Product call by the user during step 1 of plan 001, with the libraries, the shader language, and the behavior named in the request. The list gets its own count later, so the sphere has no number.

## Options considered

- Bubbles that speed up by a multiplier on `u_time`: a change of speed makes the bubbles jump, because their position is time multiplied by speed. A separate `u_bubbleTime` that adds `dt * (1 + 4 * boost)` on each frame changes speed with no jump.
- Skia's `useClock` for time: it does not stop for reduce motion. `useFrameCallback` from Reanimated can stop and start with `setActive`.
- Reanimated `useReducedMotion`: the hook reads the setting once. `AccessibilityInfo` with the `reduceMotionChanged` event follows a change while the app runs.

## Why this option

- Both packages are "Included in Expo Go" on SDK 58, with Skia 2.14.0 and Reanimated 4.7.1 as the recommended versions. Sources: https://docs.expo.dev/versions/v58.0.0/sdk/skia.md and https://docs.expo.dev/versions/v58.0.0/sdk/reanimated.md
- In Skia 2.14.0, `RuntimeEffect.Make` returns `null` when the shader fails, and Skia prints the compiler message with `console.log` (source: `node_modules/@shopify/react-native-skia/lib/typescript/src/skia/types/RuntimeEffect/RuntimeEffectFactory.d.ts`). The app adds its own `console.error` and shows the plain circle.
- The shader compiles in CanvasKit 0.41.0 (Skia's WebAssembly build, which is in `node_modules`). A test render at 1%, 40%, 75% and 100% in the light and dark colors shows the thin bottom layer, the two waves, the glow and the bubbles, and a full sphere.
- Cost: Skia adds a native dependency. Skia on web needs CanvasKit set up, which is out of scope because web is out of scope.
