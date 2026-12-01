# Settings is a tab

Date: 2026-12-01
Plan: [003 Shared household shopping list](../plans/003-shared-household-list.md)

## Decision

The settings screen is a third tab, "Settings", after Shopping and Idea jar, in `src/app/settings.tsx`. It shows the invite code, the "Join a household" form, and the "Delete household data" button.

## Context

The user asked for a settings screen. The app uses `NativeTabs` at the root, with no stack navigator (see [Each feature is a tab, and Shopping is the first tab](2026-12-01-feature-tabs-navigation.md)).

## Options considered

- A gear button in the Shopping header that opens a modal: the root has no stack, so the app needs a new Stack navigator around the tabs. The household is also not only a shopping setting.
- The invite code and the buttons on the Shopping screen: the screen already has the heading, the sphere, the form and the list.

## Why this option

- It is one more `NativeTabs.Trigger` and one route file, like each other tab.
- The household settings apply to all features that come later, not only to the shopping list.
