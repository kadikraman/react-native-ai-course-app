# The widget shows the current household

Date: 2026-12-02
Plan: [008 Shopping list widget](../plans/008-shopping-widget.md)

## Decision

The widget shows the count of the device's current household, the same household that the Shopping tab shows. When the user switches household in Settings, the app sends the new count.

## Context

A device can be in several households (see [A device can be in several households](2026-12-01-several-households-per-device.md)), so the widget needs a rule for which list it counts.

## Options considered

- A configurable widget with a household picker (`ios.configuration` with a dynamic enum): configurable widgets are iOS only, so Android would still need another rule, and it adds scope. Source: https://docs.expo.dev/versions/v58.0.0/sdk/widgets/ ("Configurable widgets", "Features available only on iOS").

## Why this option

It works the same on both platforms and matches what the Shopping tab shows, so the widget and the app never disagree.
