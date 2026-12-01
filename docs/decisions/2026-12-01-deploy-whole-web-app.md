# Deploy the whole web app

Date: 2026-12-01

## Decision

A deploy exports the whole web app, the screens and the API routes, with `npx expo export --platform web`, and uploads it to Expo Hosting with `eas deploy --prod --environment production`. The app and the API routes both run at https://my-home-app.expo.app. This replaces the deploy part of [Web is checked locally, and deployed later](2026-12-01-web-local-only.md) and the "API routes only" deploy rule in `AGENTS.md`.

## Context

Plan 005 made the app work on the web, and the exported build passed its checks with `npx expo serve`. Before, `AGENTS.md` said to export with `--api-only` and never deploy the web side.

## Options considered

- Keep the API-only deploy: the user chose to deploy the web screens too, now that they work.

## Why this option

- Product call by the user.
- One deploy serves the web app and the API routes that the phone app uses.
