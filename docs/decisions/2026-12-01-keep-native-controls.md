# Keep the native controls with the design style

Date: 2026-12-01
Plan: [006 App design](../plans/006-app-design.md)

## Decision

Buttons and text fields stay on the universal `@expo/ui` components. The app sets the design colors, heights, corner radius and font on them. Where a native control cannot take the design shape, the app keeps the native shape and the plan records the difference.

## Context

The design uses pill buttons and 16 pt fields in the theme font. The handoff asks the owner what to do if the native controls cannot take these shapes.

## Options considered

- Build the buttons and fields in React Native (`Pressable` and `TextInput`): an exact match on all platforms, but the controls lose the native look and behavior.

## Why this option

- Product call by the user.
- It keeps [Build the shopping list UI with universal @expo/ui components](2026-12-01-shopping-list-ui-expo-ui.md) for the add form.
- The universal types accept `borderRadius`, `backgroundColor`, `height` and, on `TextInput`, a `textStyle` with `fontFamily`. Source: `node_modules/@expo/ui/build/universal/`.
