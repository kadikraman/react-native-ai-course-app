# Confirm with window.confirm on web

Date: 2026-12-01
Plan: [005 Web support](../plans/005-web-support.md)

## Decision

A confirm helper in `src/lib/` uses `Alert.alert` on the phone and `window.confirm` and `window.alert` on web (a `.web.ts` version). Settings uses it for "Leave household", "Delete household data" and their error messages.

(The web part is replaced by [A custom confirmation dialog on web](2026-12-01-web-custom-dialog.md).)

## Context

In `react-native-web`, `Alert.alert()` is an empty function, so the Leave and Delete buttons do nothing on web. Source: `node_modules/react-native-web/dist/exports/Alert/index.js`.

## Options considered

- A custom modal component on all platforms: it needs more UI and code for the same result, and the phone already has native alerts.
- A universal `@expo/ui` `BottomSheet`: a sheet is a poor fit for a short yes or no question on a desktop window.

## Why this option

- The browser dialog is simple, accessible, and works with the keyboard.
- The phone keeps its native alert with no change.
