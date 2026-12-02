# Build Android on the large EAS worker

Date: 2026-12-02
Plan: none (build failure fix)

## Decision

Each build profile in `eas.json` (`development`, `preview`, `production`) sets `"android": { "resourceClass": "large" }`. iOS builds keep the default worker.

## Context

The Android builds `2aa09b21` (preview) and `73fa5a87` (production) failed in the `Run gradlew` phase on the medium worker (4 vCPUs, 15.62 GB RAM). In the preview build, the compiler process for `RNSkManager.cpp` printed `Killed`. In the production build, the Gradle daemon disappeared.

`@shopify/react-native-skia` 2.14.0 has a known memory regression in its Android build. Three files compile in parallel and reach a peak of 9.63 GB. Source: https://github.com/wcandillon/react-native-skia/pull/4284

The fix is reported in version 2.15.2, but on 2026-12-02 the npm registry listed 2.14.0 as the latest version, and Expo SDK 58 expects 2.14.0.

## Options considered

- Go back to Skia 2.13.1: the pull request says it builds on the medium worker, but its support for React Native 0.88 was not checked, and Expo SDK 58 expects 2.14.0.
- Limit the parallel compile work (CMake job pool, fewer Gradle workers): other projects report that this works, but it needs a config plugin or Gradle properties, and it was not tested on this project.

## Why this option

It is a small change in `eas.json` and it keeps the Skia version that Expo SDK 58 expects. The large Android worker has 8 vCPUs and 32 GB RAM. Source: https://docs.expo.dev/build-reference/infrastructure.md The large class is not available on the free plan. Source: https://docs.expo.dev/eas/json.md

No source confirms that the large worker fixes the Skia failure. The next Android build is the check. When a Skia version with the fix is available on npm for SDK 58, upgrade and go back to the default worker.

## Later

The large worker is a temporary fix. We want to look at other options later, so that Android builds can go back to the default worker:

- Upgrade Skia to a version with the memory fix (2.15.2 or later), when one is on npm and works with Expo SDK 58.
- Downgrade Skia to 2.13.1, after a check that it supports React Native 0.88.
- Limit the parallel compile work for Skia (a CMake job pool or fewer Gradle workers), with a config plugin or Gradle properties.
