# A device can be in several households

Date: 2026-12-01
Plan: [003 Shared household shopping list](../plans/003-shared-household-list.md)

## Decision

A device keeps a list of household IDs in AsyncStorage, and one of them is the current household. A join adds the new household to the list and makes it current. It does not delete the old household. This replaces [Joining a household deletes the old household, after a confirmation](2026-12-01-join-deletes-old-household.md).

## Context

Product call by the user after step 2: "I want to not lose my current household when I join a new one", and one person can be part of more than one household.

## Options considered

- Keep one household per device, and delete the old one on join (the old decision): the user does not want to lose the old household.
- Keep one household per device, and keep the old one in Convex with no device that knows it: the data stays in Convex and nobody can reach it.

## Why this option

- The user asked for it.
- No household is lost: a device leaves or deletes a household only when the user asks.
- The join no longer needs a confirmation, because it deletes nothing.
