# A custom confirmation dialog on web

Date: 2026-12-01
Plan: [006 App design](../plans/006-app-design.md)

## Decision

On web, "Leave household" and "Delete household data" open a custom dialog (440 px, radius 28, on a scrim) with Cancel and the danger action. Focus starts on Cancel, Escape and a click on the scrim cancel, focus is trapped and returns to the trigger. The phone keeps the native alert. This replaces the web part of [Confirm with window.confirm on web](2026-12-01-web-confirm-dialogs.md).

## Context

The design asks for a dialog in the app style.

## Options considered

- Keep `window.confirm`: it works, but it does not follow the theme or the dark mode.
- A React Native `Modal`: on web it gives no focus trap or Escape handling without the same extra code.

## Why this option

- The design defines the dialog, its focus rules and its motion.
