# Shopping rows use React Native with swipe to remove

Date: 2026-12-01
Plan: [001 Shopping list](../plans/001-shopping-list.md)

## Decision

The rows of the shopping list use React Native: a `FlatList`, a `Pressable` row with a drawn round checkbox, and `ReanimatedSwipeable` from `react-native-gesture-handler`. A swipe left shows a "Remove" button, and the item goes away only when that button is pressed. The swipe alone removes nothing, as the user asked after the second phone check. A ticked item shows a checkmark, and its name gets a line through it and turns grey. The add form stays on universal `@expo/ui` (`TextInput` and `Button`). This replaces the row part of [Build the shopping list UI with universal @expo/ui components](2026-12-01-shopping-list-ui-expo-ui.md): the `List`, `ListItem`, `Checkbox` and the remove `Button`.

## Context

In the first phone check of step 1, the user asked for three changes: a checkbox that looks like a checkbox (not a switch), a crossed-out item when it is ticked, and swipe to remove (not a button). The list must work on iPhone and Android, which is a product call by the user.

## Options considered

- Universal `@expo/ui` `Checkbox`: on iOS it renders a SwiftUI `Toggle` (source: `node_modules/@expo/ui/build/universal/Checkbox/index.ios.js`), which shows as a switch on an iPhone.
- Universal `@expo/ui` `List` with swipe: the universal `List` has no swipe actions on SDK 58 (source: https://docs.expo.dev/versions/v58.0.0/sdk/ui/universal/list.md).
- SwiftUI `List` with `SwipeActions` and the `strikethrough` modifier from `@expo/ui/swift-ui`: native on iOS, but `@expo/ui/jetpack-compose` in 58.0.30 has no swipe component, so Android would need a second, different tree.
- Strikethrough with universal `@expo/ui` `Text`: `UniversalTextStyle` has no text decoration (source: `node_modules/@expo/ui/build/universal/Text/types.d.ts`).

## Why this option

- One component tree works on iPhone and Android.
- `react-native-gesture-handler` 3.3.0 is already a dependency and is "Included in Expo Go" on Android and iOS. Source: https://docs.expo.dev/versions/v58.0.0/sdk/gesture-handler.md
- React Native `Text` supports `textDecorationLine: 'line-through'` on both platforms.
- Cost: the app must wrap its root in `GestureHandlerRootView`. A swipe is harder to find than a button, so the row has the accessibility hint "Swipe left to show the remove button".
