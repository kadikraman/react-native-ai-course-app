# Copy and Share the invite code

Date: 2026-12-01
Plan: [006 App design](../plans/006-app-design.md)

## Decision

Settings shows "Copy" and "Share" under the invite code. Copy uses `setStringAsync` from `expo-clipboard` and shows "Copied". Share uses React Native's `Share.share` on the phone, and `navigator.share` on web when the browser has it (Share is hidden otherwise).

## Context

The design adds these buttons (PROPOSED, see [Build the PROPOSED parts](2026-12-01-build-proposed-design-parts.md)).

## Options considered

- Only a selectable code, as today: the design asks for the buttons.
- `@react-native-clipboard/clipboard`: a community package; AGENTS.md says to prefer Expo modules.

## Why this option

- `expo-clipboard` works on Android, iOS and web and is "Included in Expo Go". Source: https://docs.expo.dev/versions/v58.0.0/sdk/clipboard/
