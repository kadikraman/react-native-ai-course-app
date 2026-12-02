# Haptics come from expo-haptics

Date: 2026-12-02
Plan: [007 Decider wheel](../plans/007-decider-wheel.md)

## Decision

The wheel uses `expo-haptics`: `selectionAsync()` for a light tick as each slice passes the pointer, with a limit on the tick rate, and `notificationAsync(Success)` when the wheel lands. On web, haptics use the Web Vibration API where the browser has it, and do nothing otherwise.

## Context

The user asked for haptics when the wheel spins.

## Options considered

- The Pulsar haptics SDK: custom patterns and haptics on worklets, but it is a third-party native library that Expo Go may not include.

## Why this option

- `expo-haptics` supports Android, iOS and web. Source: https://docs.expo.dev/versions/v58.0.0/sdk/haptics/
- Cost: no taps in iPhone Safari (no Vibration API), and none on iOS in Low Power Mode.
