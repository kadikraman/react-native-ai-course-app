# Store household data in Convex

Date: 2026-12-01
Plan: [003 Shared household shopping list](../plans/003-shared-household-list.md)

## Decision

The shopping list is stored in Convex, not on the phone. Each device finds its household with a household ID that it saves in AsyncStorage. There is no sign-in. This replaces [Store the shopping list in expo-sqlite](2026-12-01-local-storage-expo-sqlite.md).

## Context

Product call by the user: everyone in a household must see the same list, and changes must show up straight away. A list on the phone cannot do that. The user does not want sign-in. Step 3 of plan 001 (expo-sqlite) was not built, so no data on the phone needs a migration. The shared list starts empty (product call by the user).

## Options considered

- expo-sqlite on the phone (the old decision): it cannot share a list between devices.
- Convex with sign-in: the user asked for no sign-in.
- Our own API routes on Expo Hosting with a database: the app must then poll or build its own live updates, and the project has no database yet.
- expo-sqlite as a local cache that syncs to Convex: offline support is not in scope (product call by the user), so the cache adds work and gives nothing now.

## Why this option

- Convex is "automatically realtime": each `useQuery` updates when the data changes, on all devices. Source: https://docs.convex.dev/realtime
- The project is already connected: `.env.local` has `EXPO_PUBLIC_CONVEX_URL` and `CONVEX_DEPLOY_KEY`, from the Expo Convex integration. Source: https://docs.expo.dev/guides/using-convex.md
- The Convex client is JavaScript only, so it runs in Expo Go. Source: https://docs.convex.dev/quickstart/react-native
- AsyncStorage is enough on the phone, because the phone keeps only two small values (the household ID and a device ID). It is "Included in Expo Go". Source: https://docs.expo.dev/versions/v58.0.0/sdk/async-storage.md
- Cost: Convex functions are public, so each function must check the household ID itself. Source: https://docs.convex.dev/functions/internal-functions
