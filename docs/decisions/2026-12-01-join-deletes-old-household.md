# Joining a household deletes the old household, after a confirmation

Date: 2026-12-01
Plan: [003 Shared household shopping list](../plans/003-shared-household-list.md)

## Decision

(Replaced by [A device can be in several households](2026-12-01-several-households-per-device.md).) Before a device joins a household, the app asks for confirmation. When the join succeeds, the `households.join` mutation deletes the device's old household and its items. Other devices in the old household then start a new, empty household.

## Context

Each device has a household from its first open. After a join, no device knows the ID of the old household, so its data would stay in Convex with nobody able to reach it.

## Options considered

- Keep the old household: the data stays in Convex and nobody can reach it or delete it.
- Delete the old household with no confirmation: a wrong tap deletes a list, also for other devices in it.

## Why this option

- Product call by the user: "delete with confirm".
- No data stays in Convex that nobody can reach.
- The confirmation says that the list is deleted also on other devices in the old household.
