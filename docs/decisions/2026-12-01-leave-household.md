# Leave a household, and the last member to leave deletes it

Date: 2026-12-01
Plan: [003 Shared household shopping list](../plans/003-shared-household-list.md)

## Decision

Settings has "Leave household" for the current household, with a confirmation. It removes this device's membership and removes the household from the device. Other members keep the household and its list. When the last member leaves, the household and its items are deleted. When a device leaves its last household, the app creates a new, empty household. "Delete household data" stays, and deletes the household for everyone.

## Context

A device can be in several households, so a user needs a way to drop one without deleting it for the others.

## Options considered

- Only "Delete household data": a user who wants to leave would delete the list for everyone.
- Keep a household with no members: nobody could reach or delete it.

## Why this option

- Product call by the user: leave and delete are both needed.
- No household stays in Convex with no member.
