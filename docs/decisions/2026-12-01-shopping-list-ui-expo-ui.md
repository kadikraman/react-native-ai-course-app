# Build the shopping list UI with universal @expo/ui components

Date: 2026-12-01
Plan: [001 Shopping list](../plans/001-shopping-list.md)

## Decision

The Shopping screen uses the universal `@expo/ui` components: `Host`, `TextInput`, `Button`, `List`, `ListItem` and `Checkbox`. Each row has a `Checkbox` in the `leading` slot and a remove `Button` in the `trailing` slot. Remove is a button, not a swipe. (The row part is replaced by [Shopping rows use React Native with swipe to remove](2026-12-01-shopping-rows-react-native-swipe.md).)

## Context

The screen needs a text field, a list of rows, a checkbox per row, and a way to remove a row. It must run in Expo Go on SDK 58, on iOS and Android. `@expo/ui` 58.0.30 is already a dependency.

## Options considered

- React Native core components (`TextInput`, `FlatList`, `Pressable`) with a custom checkbox: they work, but the checkbox must be drawn by hand, and the rows do not get native list styling. The Expo rules for this project say to check `@expo/ui` first.
- The platform layers `@expo/ui/swift-ui` and `@expo/ui/jetpack-compose`: they give swipe actions on iOS (`SwipeActions`), but they need two component trees, one for each platform.
- Swipe-to-delete: the universal `List` does not document it on SDK 58, so it would need the platform layers above.

## Why this option

- All of these components are "Included in Expo Go" on SDK 58 and run on Android, iOS and web from one tree. Sources: https://docs.expo.dev/versions/v58.0.0/sdk/ui.md and the `list`, `checkbox`, `textinput` and `button` pages under https://docs.expo.dev/versions/v58.0.0/sdk/ui/universal/
- On SDK 58 the universal `List` is virtualized (`LazyColumn` on Android, SwiftUI `List` on iOS), so a long list stays fast. Source: https://docs.expo.dev/versions/v58.0.0/sdk/ui/universal/list.md
- A visible remove button is easy to find and needs no gesture.
- Not yet proved: a `Checkbox` and a `Button` in one row each get only their own taps. Plan 001 step 1 proves this on the phone.
