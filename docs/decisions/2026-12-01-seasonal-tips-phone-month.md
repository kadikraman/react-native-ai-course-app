# Seasonal tips use the phone's month, northern hemisphere

Date: 2026-12-01
Plan: [002 Idea jar](../plans/002-idea-jar.md)

## Decision

The screen sends the phone's local month (1 to 12) as `month` to `/api/ideas`. The route picks a seasonal home care tip from the list for that month. The tips are written for the northern hemisphere only.

## Context

The user asked that seasonal tips fit the current month. Seasons are opposite in the two hemispheres. The user chose the northern hemisphere only.

## Options considered

- Tips for both hemispheres, with a setting to choose: more content and a settings screen. The user chose northern only.
- The server's month: the server runs in UTC, so near the start or end of a month it can be a different month from the phone's.

## Why this option

- Product call by the user for the hemisphere.
- The phone's month is the month the user sees, in any time zone.
- Tips per month, not per season, let each month have its own tips (for example, gutters in November and the boiler in September).
