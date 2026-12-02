# A new Decide tab

Date: 2026-12-02
Plan: [007 Decider wheel](../plans/007-decider-wheel.md)

## Decision

The wheel is a 4th tab, "Decide", between Idea jar and Settings. It is one more entry in `src/constants/features.ts` and one more route.

## Context

The feature needs a place in the navigation.

## Options considered

- A section inside the Idea jar: the tab count stays at 3, but the Idea jar screen gets two unrelated jobs.

## Why this option

- Product call by the user.
- The design allows up to 5 tabs on the phone before a "More" tab. Source: `docs/design/handoff/docs/layout-and-navigation.md`.
- This follows [Each feature is a tab](2026-12-01-feature-tabs-navigation.md).
