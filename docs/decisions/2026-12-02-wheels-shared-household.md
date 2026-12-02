# Decider wheels are shared with the household

Date: 2026-12-02
Plan: [007 Decider wheel](../plans/007-decider-wheel.md)

## Decision

Decider wheels and their options are stored in Convex for the current household. Every member can see the wheels, add and remove options, and spin from their own device. Every function takes the household ID and the member ID and checks the membership, as the shopping list does.

## Context

A household uses the wheel when its members cannot decide together, for example on dinner or a movie.

## Options considered

- Wheels on one device only: simpler, but the others cannot add options from their own phone or browser.

## Why this option

- Product call by the user.
- It reuses the household model and the access check from [Each device is one member](2026-12-01-member-per-device.md).
