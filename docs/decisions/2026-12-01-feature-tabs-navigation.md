# Each feature is a tab, and Shopping is the first tab

Date: 2026-12-01
Plan: [001 Shopping list](../plans/001-shopping-list.md)

## Decision

The app keeps the `NativeTabs` layout from the template. Each household feature gets its own tab. The shopping list is the first tab, named "Shopping", in `src/app/index.tsx`. The template "Explore" tab is removed.

## Context

The app starts with one feature and grows into a home superapp. The template from `create-expo-app` has two tabs, "Home" and "Explore", with demo content.

## Options considered

- A home screen with a grid of features that opens each feature in a stack: one more tap to reach the shopping list, which is the feature people open most often.
- Keep the template "Explore" tab: it shows only demo content, so it is not useful in the app.
- Remove the tab bar until there is a second feature: a later change to the layout is then needed, and the tab bar is already set up.

## Why this option

- `NativeTabs` from Expo Router is already set up in `src/components/app-tabs.tsx`, so each new feature is one more `NativeTabs.Trigger` and one more route file.
- The shopping list opens with no extra tap.
