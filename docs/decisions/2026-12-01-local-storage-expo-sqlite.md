# Store the shopping list in expo-sqlite

Date: 2026-12-01
Plan: [001 Shopping list](../plans/001-shopping-list.md)

## Decision

The app stores its data on the phone in an SQLite database with `expo-sqlite`, opened with `SQLiteProvider` in the root layout. (Replaced by [Store household data in Convex](2026-12-01-household-data-convex.md). Step 3 of plan 001 was not built.)

## Context

The shopping list must stay after the app closes and opens again. It must run in Expo Go on SDK 58. The app will grow into a home superapp, so more features will store data in the same place.

## Options considered

- `@react-native-async-storage/async-storage`: it runs in Expo Go, but it is a key-value store. More features would mean more JSON values that the app must read and write as a whole, with no queries and no schema migrations.
- `expo-sqlite/kv-store`: the same key-value model as AsyncStorage. It is part of `expo-sqlite`, so the app can still use it later for small settings with no new dependency.
- `expo-file-system` with a JSON file: the app must write the whole file for each change, and it has no queries or migrations.
- `expo-secure-store`: made for small secrets such as tokens, not for app data.

## Why this option

- It is "Included in Expo Go", and "The database is persisted across restarts of your app". Source: https://docs.expo.dev/versions/v58.0.0/sdk/sqlite.md
- Tables and queries fit the features that come later, such as more lists, recipes or chores.
- `SQLiteProvider` with `onInit` and `PRAGMA user_version` gives numbered migrations, so a later schema change keeps the data that is already on the phone. Source: the same page.
- Cost: web needs extra Metro and header setup ("Web setup" on the same page). Web is out of scope for plan 001.
