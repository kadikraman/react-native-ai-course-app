# Icons come from expo-symbols

Date: 2026-12-01
Plan: [006 App design](../plans/006-app-design.md)

## Decision

All icons in the app use `SymbolView` from `expo-symbols`, with an SF Symbol name on iOS and a Material Symbol name on Android and web. One `Icon` component in `src/components/ui/` maps each icon of the design to its names.

## Context

The design uses stroke icons on all screens (house, light bulb, gear, people, trash, plus, refresh, jar, pot, sparkle, leaf, clock, check, alert, bag).

## Options considered

- Lucide with `react-native-svg`: closest to the stroke icons in the mockups, but it adds two packages, and AGENTS.md says to prefer Expo modules.
- The universal `@expo/ui` `Icon`: it takes an SF Symbol on iOS and an XML drawable on Android. The types give no web form.

## Why this option

- `expo-symbols` is already installed (58.0.5), works on Android, iOS and web, and is "Included in Expo Go". Source: https://docs.expo.dev/versions/v58.0.0/sdk/symbols/
- The native tab bar already uses SF Symbol and Material names (`sf` and `md`), so the icons match the tab bar.
- Cost: the icons are the platform icons, not exactly the mockup paths.
