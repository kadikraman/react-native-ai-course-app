# The demo household is made through the public API

Date: 2026-12-02

## Decision

`scripts/seed-demo-household.mjs` makes a new demo household for marketing screenshots. It calls only the public Convex functions, as three new demo members (Maya, Sam and Leo) with new random secret IDs. It runs only against the dev deployment in `CONVEX_DEPLOYMENT`. It saves the secret IDs in `marketing/demo-household.local.json`, which git ignores, and the next run deletes the old demo household with them.

To show the demo household, the device's AsyncStorage gets Maya's member ID and the demo household ID for the time of the screenshots. The old values are saved first and put back after. No app code changes.

## Context

The user asked for sample data for every feature in a new demo household, and that no real household is touched.

## Options considered

- An internal Convex seed mutation: it can write any table, so a mistake could touch a real household. It also needs a push of the functions to the shared dev deployment.
- Join the demo household from the device's own member: the user's real name shows in the demo household, and Settings shows the real households.

## Why this option

- A member can change only a household that it is in, so the script cannot touch a real household.
- No Convex push and no change to the app.
- Cost: the timestamps are the time of the run ("2 min ago"), and the server picks each wheel's last result.
