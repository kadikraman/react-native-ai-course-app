# A hover Remove icon on web

Date: 2026-12-01
Plan: [006 App design](../plans/006-app-design.md)

## Decision

On web, a 44 px round button with a trash icon shows at the right end of a shopping row on hover or keyboard focus. On touch screens it is always visible. Its label is "Remove <item name>". This replaces the text button in [A Remove button on web](2026-12-01-web-remove-button.md). The phone keeps the swipe.

(Updated on 2026-12-02: the desktop Shopping page now uses item cards with avatars, not a table. The Remove button on a card is 40 px with the `background` fill, and the card gets a 2 px `separator` outline on hover or focus.)

## Context

The design spec asked for a quieter Remove on web, and the handoff defines it.

## Options considered

- Keep the "Remove" text button on each row: it repeats on every row and adds noise.

## Why this option

- The handoff defines it, and the hover-or-focus rule keeps it usable with a keyboard and on touch screens.
