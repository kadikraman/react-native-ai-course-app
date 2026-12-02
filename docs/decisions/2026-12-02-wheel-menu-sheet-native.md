# Native menu and sheet for the wheel screens

Date: 2026-12-02
Plan: [007 Decider wheel](../plans/007-decider-wheel.md)

## Decision

The New wheel and Rename form is a native bottom sheet on the phone: the `@expo/ui` universal `BottomSheet`, with the React Native form inside an `RNHostView`. On web it is a dialog in the style of the custom confirmation dialog. The wheel menu (Rename, Delete wheel) is the SwiftUI `Menu` from `@expo/ui/swift-ui` on iOS, an `Alert` with buttons on Android, and a popover on web.

## Context

The design asks for a native bottom sheet and a native menu (`docs/design/handoff/docs/screens.md`, 7.2 and 7.3).

## Options considered

- A React Native `Modal` styled as a sheet on the phone: not native, and the `@expo/ui` sheet works.
- The Jetpack Compose `DropdownMenu` on Android: it needs a Compose trigger and an XML vector icon that the app does not have.
- `ActionSheetIOS` on iOS: a native action sheet, but the design shows a menu that opens from the button.

## Why this option

- The SDK 58 docs show React Native content in the universal `BottomSheet` inside `RNHostView`. Source: https://docs.expo.dev/versions/v58.0.0/sdk/ui/universal/bottomsheet/
- The SwiftUI `Menu` is in Expo Go. Source: https://docs.expo.dev/versions/v58.0.0/sdk/ui/swift-ui/menu/
- Cost: the screen that opens after Create must wait until the sheet has closed (about 450 ms), because a Skia canvas that mounts during the dismiss animation can miss its first paint (seen on the iOS Simulator).
