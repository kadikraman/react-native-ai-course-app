# Skia draws the wheel and the confetti

Date: 2026-12-02
Plan: [007 Decider wheel](../plans/007-decider-wheel.md)

## Decision

The wheel (slices, labels, pointer) and the confetti are drawn with `@shopify/react-native-skia`. `react-native-reanimated` drives the spin angle and the confetti particles.

## Context

The wheel needs slices with text, a smooth spin, and a confetti burst, on the phone and on web.

## Options considered

- `react-native-svg`: draws the wheel well, but it is a new package, and the confetti would need a second solution.
- A confetti package (for example one built on Skia): a new third-party dependency for one effect; AGENTS.md says to prefer what the project and Expo already have.

## Why this option

- Skia 2.14.0 is installed and included in Expo Go. Source: https://docs.expo.dev/versions/v58.0.0/sdk/skia/
- Skia already runs on web in this app (see [Load Skia on web with WithSkiaWeb](2026-12-01-skia-web-canvaskit.md)), and the sphere already uses Skia with Reanimated.
