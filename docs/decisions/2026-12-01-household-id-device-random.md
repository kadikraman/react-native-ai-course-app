# The device makes the household ID with expo-crypto

Date: 2026-12-01
Plan: [003 Shared household shopping list](../plans/003-shared-household-list.md)

## Decision

The household ID is 32 random bytes as a 64-character hex string. The device makes it with `getRandomValues` from `expo-crypto` and sends it to the `households.create` mutation. Convex stores it in a `secretId` field with an index, and every function that reads or changes household data takes it and finds the household with it. The Convex document `_id` is never sent to the app.

## Context

There is no sign-in, so the household ID is the only key to the data. Nobody must be able to guess it. Convex functions are public, so anyone with the deployment URL can call them with any ID.

## Options considered

- The Convex document `_id`: the docs do not say that it is hard to guess, so it is not safe to use as a secret.
- A random ID made in a Convex mutation with `Math.random()`: in mutations it is "seeded" and deterministic, and the docs do not say it is safe for secrets. Source: https://docs.convex.dev/functions/runtimes
- A random ID made in a Convex action: the docs say actions are not deterministic, but do not say which random source they use. The app would also need an action plus a mutation for one create.
- `Crypto.randomUUID()` from `expo-crypto`: also secure, but 122 random bits. 32 bytes give 256 bits for the same cost.
- `Crypto.getRandomBytes()`: the docs say it can fall back to `Math.random` in development.

## Why this option

- `getRandomValues` fills a typed array with "cryptographically secure random values", synchronously, and `expo-crypto` is "Included in Expo Go". Source: https://docs.expo.dev/versions/v58.0.0/sdk/crypto.md
- 256 random bits cannot be guessed.
- The server checks the format (64 hex characters) and refuses an ID that already exists.
