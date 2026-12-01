# Shopping items are Convex documents linked to a household

Date: 2026-12-01
Plan: [003 Shared household shopping list](../plans/003-shared-household-list.md)

## Decision

Convex has two tables:

- `households`: `secretId` (string, 64 hex characters), `inviteCode` (string), `createdAt` (number). Indexes `by_secretId` and `by_inviteCode`.
- `shoppingItems`: `householdId` (the household document ID), `name` (string, not empty), `checked` (boolean), `createdAt` (number, Unix time in milliseconds). Index `by_household`.

A household has one shopping list, so items link straight to the household. The app sorts the items as before: not ticked first, then newest first (see [Ticked items go to the bottom, new items go to the top](2026-12-01-shopping-list-order.md)). The item ID in the app is the Convex document ID, a string. This replaces [Shopping items are rows in one SQLite table](2026-12-01-shopping-item-data-model.md).

(Changed by [Items record who added them and who ticked them](2026-12-01-item-attribution.md): items also store `addedBy` and `checkedBy`.)

## Context

The list moves from the phone to Convex (see [Store household data in Convex](2026-12-01-household-data-convex.md)). Each function must find the household first, then only touch items of that household.

## Options considered

- The items as one array in the household document: each change rewrites the whole list, and two devices that change the list at the same time conflict on one document.
- A `lists` table between households and items: the user asked for one list for each household. A later migration can add it.
- `householdId` as the secret ID string: the secret would then be copied into every item. With the document ID, only `households` stores the secret.

## Why this option

- Add, tick and remove each change one document.
- The `by_household` index reads one household's items without a scan of the table. Source: https://docs.convex.dev/database/reading-data/indexes/
- The fields are the same as in the old table, so the screen and the sort order do not change.
