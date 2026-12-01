# The app asks for the name on first open

Date: 2026-12-01
Plan: [003 Shared household shopping list](../plans/003-shared-household-list.md)

## Decision

When the device has no member name, the app shows a screen "What is your name?" before the Shopping list. The device registers the member, then creates its first household. Settings lets the user change the name later.

## Context

Each item shows who added it and who ticked it (see [Each device is one member with one name](2026-12-01-member-per-device.md)).

## Options considered

- Ask only in Settings, and show "Someone" until a name is set: items added before the name is set keep no useful name, and a new user may never find the setting.

## Why this option

- Product call by the user.
- Every item has a real name from the first item.
- Devices that had a household before this change also see the screen once, and then add their membership.
