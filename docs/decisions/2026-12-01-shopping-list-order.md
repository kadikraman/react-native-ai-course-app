# Ticked items go to the bottom, new items go to the top

Date: 2026-12-01
Plan: [001 Shopping list](../plans/001-shopping-list.md)

## Decision

The list shows items that are not ticked first, then ticked items. In each group, the newest item is at the top. The app sorts by `checked` (0 first), then by `created_at` (newest first). This replaces the sort order in [Shopping items are rows in one SQLite table](2026-12-01-shopping-item-data-model.md), which showed items in the order they were added.

## Context

Product call by the user after plan 001 was written. In the shop, the items still to get should be at the top of the screen, and a new item should be easy to see after you add it.

## Options considered

- Items stay in the order they were added, and a ticked item stays in its place: the plan's first assumption. The user chose a different order.
- Ticked items in the order they were ticked: this needs a new column with the tick time. The user did not ask for it.

## Why this option

- The user asked for it.
- The order comes from the two columns that the table already has, so the data model needs no new column.
- When you untick an item, it goes back up into the group that is not ticked, in its `created_at` place.
