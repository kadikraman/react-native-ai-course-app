# Switch households in Settings

Date: 2026-12-01
Plan: [003 Shared household shopping list](../plans/003-shared-household-list.md)

## Decision

Settings shows "Your households". Each row shows the member names of one household, and the current household has a checkmark. A tap on a row makes that household current. The Shopping tab shows the current household.

## Context

A device can be in several households (see [A device can be in several households](2026-12-01-several-households-per-device.md)), so the app needs a way to choose the household that the list shows.

## Options considered

- A household menu at the top of the Shopping screen: faster to switch, but the screen already has the heading, the sphere, the form and the list.

## Why this option

- Product call by the user.
- Most people use one household most of the time, so the switch can be one tab away.
- Settings is the tab for household settings (see [Settings is a tab](2026-12-01-settings-tab.md)).
