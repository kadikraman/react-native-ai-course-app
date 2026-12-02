# Check the widget in local development builds

Date: 2026-12-02
Plan: [008 Shopping list widget](../plans/008-shopping-widget.md)

## Decision

The user checks the widget in local development builds, made with `npx expo run:ios` and `npx expo run:android`. Agents do not start EAS builds for this plan. The rest of the app keeps working in Expo Go, where the widget code does nothing. This replaces [Check the widget in EAS development builds](2026-12-02-widget-eas-development-builds.md).

## Context

`expo-widgets` is not available in Expo Go, so the widget needs a development build. Source: https://docs.expo.dev/versions/v58.0.0/sdk/widgets/ An EAS development build was tried on 2026-12-02: the iOS build stopped because the widget extension `com.expokadi.my-home-app.ExpoWidgetsTarget` needs its own provisioning profile, which EAS cannot make in non-interactive mode.

## Options considered

- EAS development builds (the old decision): the user wants to test locally (product call), and the iOS build needs an interactive credentials setup first.

## Why this option

Product call by the user. The local `ios/` and `android/` folders already exist from earlier local runs, and a local build gives a faster loop while the widget layout changes.
