# Shopping items are rows in one SQLite table

Date: 2026-12-01
Plan: [001 Shopping list](../plans/001-shopping-list.md)

## Decision

Each shopping item is one row in a `shopping_items` table with four columns: `id` (integer primary key), `name` (text, not empty), `checked` (integer, 0 or 1), and `created_at` (integer, Unix time in milliseconds). The list shows items in `created_at` order. (Sort order replaced by [Ticked items go to the bottom, new items go to the top](2026-12-01-shopping-list-order.md).) Migration 1 creates the table, and `PRAGMA user_version` records which migrations ran. (Replaced by [Shopping items are Convex documents linked to a household](2026-12-01-shopping-items-convex-model.md).)

## Context

The first version needs add, tick and remove, and the list must stay after a restart. Later versions can add quantities, categories or more than one list.

## Options considered

- The whole list as one JSON value in `expo-sqlite/kv-store`: each change must rewrite the whole list, and a later field such as quantity has no migration path.
- A `lists` table plus a `list_id` column now, for more than one list: no feature in plan 001 needs it. A later migration can add it.
- `checked` as a timestamp of when the item was ticked: no feature in plan 001 needs the time.

## Why this option

- Add, tick and remove each change one row with one statement.
- `created_at` keeps the order in which items were added, so the list does not depend on the order of `id` values.
- New columns or tables come later as numbered migrations, as the `expo-sqlite` docs show with `PRAGMA user_version`. Source: https://docs.expo.dev/versions/v58.0.0/sdk/sqlite.md
