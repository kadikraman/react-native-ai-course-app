# The widget count comes from the app only

Date: 2026-12-02
Plan: [008 Shopping list widget](../plans/008-shopping-widget.md)

## Decision

The app sends the count to the widget with `updateSnapshot` while the app runs. There is no background refresh. If someone else changes the list while the app is closed, the widget shows the old count until the app opens again.

## Context

The widget code runs in an isolated runtime with no async work and no imports, so it cannot read Convex. Only the app can give it data. Source: https://docs.expo.dev/versions/v58.0.0/sdk/widgets/

## Options considered

- Also refresh with `expo-background-task`: iOS decides when the task runs (often overnight), so the gain is small, and it cannot be tested on a simulator. Source: https://docs.expo.dev/versions/v58.0.0/sdk/background-task/ The user chose not to add it (product call).

## Why this option

It needs no new package beyond `expo-widgets`, and the count is right each time the app is open. Product call by the user.
