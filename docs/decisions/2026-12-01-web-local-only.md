# Web is checked locally, and deployed later

Date: 2026-12-01
Plan: [005 Web support](../plans/005-web-support.md)

## Decision

Plan 005 checks the web app on the user's dev server and with `npx expo export --platform web` and `npx expo serve`. It does not deploy the web app. The deploy rules in `AGENTS.md` (API routes only) stay as they are until a later plan. (The deploy part is replaced by [Deploy the whole web app](2026-12-01-deploy-whole-web-app.md).)

## Context

`AGENTS.md` says to deploy only the API routes to https://my-home-app.expo.app and never the web side.

## Options considered

- Deploy the full web app to production at the end of plan 005: the user chose to keep the deploy for later. It would also change the deploy rules in `AGENTS.md`.

## Why this option

- Product call by the user.
- `npx expo serve` runs the exported server build locally, so the production build is still checked.
