# The widget is on iOS and Android

Date: 2026-12-02
Plan: [008 Shopping list widget](../plans/008-shopping-widget.md)

## Decision

Plan 008 builds the widget for iOS (SwiftUI, `systemSmall`) and for Android (Jetpack Compose, 2x2), with `enableAndroid: true` in the `expo-widgets` config plugin.

## Context

`expo-widgets` supports both platforms, but Android widgets are opt-in, support only a subset of Compose components and modifiers, and need their own layout. Source: https://docs.expo.dev/versions/v58.0.0/sdk/widgets/ ("Android widgets").

## Options considered

- iOS only, Android in a later plan: less work and one build to check, but the user wants the widget on both platforms now (product call).

## Why this option

Product call by the user. The widget shows only a number and a label, which the Android subset (`Column`, `Text`, `background`) can draw.
