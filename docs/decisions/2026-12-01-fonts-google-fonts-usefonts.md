# Fonts come from @expo-google-fonts with useFonts

Date: 2026-12-01
Plan: [006 App design](../plans/006-app-design.md)

## Decision

The app loads Instrument Sans, Figtree and Manrope (weights 400, 500, 600, 700) from the `@expo-google-fonts/instrument-sans`, `@expo-google-fonts/figtree` and `@expo-google-fonts/manrope` packages with the `useFonts` hook from `expo-font`, at start. The splash stays until the fonts load. Each weight is its own family name, from `fontFiles` in `src/constants/theme.ts`.

## Context

Each of the 3 themes uses its own font, and a theme change must be instant.

## Options considered

- Embed the fonts with the `expo-font` config plugin: fonts are ready at once, but it "Doesn't work with Expo Go", and the project checks in Expo Go.
- The variable TTF files in the handoff with `useFonts`: on iOS only the named instances of a variable font are reachable, which the handoff does not list. The static files from the packages give each weight for sure.

## Why this option

- `useFonts` "works with all Expo SDK versions and with Expo Go", and on web. Source: https://docs.expo.dev/develop/user-interface/fonts/
- The handoff names these packages and these export names.
