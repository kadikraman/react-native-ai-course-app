# Check the widget in EAS development builds

Date: 2026-12-02
Plan: [008 Shopping list widget](../plans/008-shopping-widget.md)

## Decision

The widget is checked on the user's iPhone and Android phone in development builds made with `eas build --profile development`. The rest of the app keeps working in Expo Go, where the widget code does nothing. (Replaced by [Check the widget in local development builds](2026-12-02-widget-local-development-builds.md).)

## Context

`expo-widgets` is not available in Expo Go. Source: https://docs.expo.dev/versions/v58.0.0/sdk/widgets/ The AGENTS.md workflow checks UI in Expo Go on the simulator, which cannot show this feature.

## Options considered

- Local builds with `npx expo run:ios` and `npx expo run:android`: they need local Xcode and Android Studio signing for the widget extension and the app group, and AGENTS.md prefers EAS for builds.

## Why this option

`eas.json` already has a `development` profile, EAS handles the signing in the cloud, and the build installs on the user's phones. Source: https://docs.expo.dev/eas/index.md
