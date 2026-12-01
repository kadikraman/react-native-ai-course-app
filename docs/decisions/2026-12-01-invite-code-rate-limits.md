# Invite codes are 8 characters, with a per-device and a global rate limit

Date: 2026-12-01
Plan: [003 Shared household shopping list](../plans/003-shared-household-list.md)

## Decision

An invite code is 8 characters from a 31-character alphabet: the digits 2 to 9 and the letters A to Z with no I, L or O (about 8.5 × 10^11 codes). The device makes it with `expo-crypto` when it creates the household, and the server refuses a code that already exists. The app shows it in groups of four, for example `K7QM-4XTR`. A typed code is changed to upper case, and spaces and dashes are removed.

The `households.join` mutation uses the `@convex-dev/rate-limiter` component with two fixed-window limits:

- Per device: 10 tries per hour, with the device ID as the key. The device ID is random, made with `expo-crypto`, and saved in AsyncStorage.
- Global: 100 tries per hour for all devices together, with no key.

A wrong code returns a result and does not throw, so that the try counts.

## Context

Product call by the user: someone types a short code to join a household, and nobody must be able to guess a code. Convex functions are public, so a script can call `join` directly.

## Options considered

- Only a per-device limit: a script can send a new device ID with each try, so this limit alone does not stop a guesser.
- Only a global limit: one person who types a code wrong a few times uses up tries for everyone, with no per-device stop first.
- A 6-digit number: 10^6 codes. At 100 tries per hour, a guesser finds one of 1,000 households in about 10 hours.
- A token bucket instead of a fixed window: it lets tries come back slowly. The fixed window is simpler to show as "try again in N minutes", and both are in the component.
- Throw a `ConvexError` for a wrong code: "all rate limit changes will roll back if your mutation fails", so the wrong try would not count. Source: https://github.com/get-convex/rate-limiter

## Why this option

- At the global limit, a guesser makes at most 876,000 tries a year. With 1,000 households, the chance to hit any code in a year is about 0.1%.
- 8 characters with no look-alike characters are easy to read out and type.
- The component supports a keyed limit and "One global / singleton rate limit", and returns `retryAfter` for the message. Source: https://github.com/get-convex/rate-limiter
- Cost: one person can use up the global limit and block all joins for up to one hour. The app shows the wait time.
