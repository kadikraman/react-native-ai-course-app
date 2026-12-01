# A top bar and two columns on wide web windows

Date: 2026-12-01
Plan: [006 App design](../plans/006-app-design.md)

## Decision

On web from 768 px wide, a top bar (app mark, "My Home", feature links, household menu) replaces the pill tab list, and each screen uses two columns that wrap, with content up to 1240 px wide. Below 768 px, the web app uses the phone layout with a tab bar at the bottom. The tab list comes from one array of features. This replaces [A centered column on wide windows](2026-12-01-web-centered-column.md).

## Context

The design spec asked for a layout that uses wide screens, and the handoff defines one with breakpoints at 768 and 1200 px.

## Options considered

- Keep the 600 px centered column: the design replaces it.
- A left sidebar: the designer chose a top bar.

## Why this option

- The handoff (`docs/design/handoff/docs/layout-and-navigation.md`) defines it.
