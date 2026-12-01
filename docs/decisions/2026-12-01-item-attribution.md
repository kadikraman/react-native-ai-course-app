# Items record who added them and who ticked them

Date: 2026-12-01
Plan: [003 Shared household shopping list](../plans/003-shared-household-list.md)

## Decision

`shoppingItems` gets `addedBy` (a member) and `checkedBy` (an optional member). `add` saves `addedBy`. A tick saves `checkedBy`, and an untick clears it. `list` returns the names of these members. Each row shows "Added by Kadi", and a ticked row also shows "Done by Sam". This changes [Shopping items are Convex documents linked to a household](2026-12-01-shopping-items-convex-model.md); the other fields stay the same.

## Context

Product call by the user: show the name in the list, "added by x, done by y".

## Options considered

- Store the names as text on each item: a name change would not show on old items.
- Keep `checked` as a boolean and also keep `checkedBy` after an untick: the row would show who ticked an item that is no longer ticked.

## Why this option

- The user asked for it.
- A name change shows on all items, because `list` reads the current name.
- `checked` stays a boolean, so the sort order does not change.
