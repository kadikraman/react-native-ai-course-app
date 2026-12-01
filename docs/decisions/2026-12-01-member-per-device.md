# Each device is one member with one name

Date: 2026-12-01
Plan: [003 Shared household shopping list](../plans/003-shared-household-list.md)

## Decision

Each device is one member. The device makes a secret member ID (32 random bytes as hex, with `getRandomValues` from `expo-crypto`) and saves it in AsyncStorage. Convex has a `members` table (`secretId`, `name`) and a `memberships` table (`householdId`, `memberId`), with indexes for both directions. The member has one name for all its households. Every function that reads or changes household data takes the household ID and the member ID, and checks that the household exists and that the member is in it. The server returns member names, never member IDs.

## Context

Product call by the user: members of a household have a name, and the list shows who added an item and who ticked it. There is no sign-in, so the device is the only thing that can stand for a person.

## Options considered

- One name for each household: the user chose one name for each device.
- The device ID from the rate limit as the member ID: it is a UUID (122 random bits) and was made only as a rate limit key. A separate 256-bit secret follows the household ID decision.
- Only a name on each item, with no members table: a name change would not show on old items, and the server could not check who is in a household.
- No `memberships` table: Settings could then only show an invite code for each household, which is hard to tell apart, and the server could not check that a member is in a household.

## Why this option

- The user chose one name for each device.
- With memberships, Settings can show each household by its members, for example "Kadi, Sam".
- A name change shows on all items, because items store the member, and `list` reads the name.
- A person with the household ID cannot act as another member, because member IDs are secret and the server never returns them.
