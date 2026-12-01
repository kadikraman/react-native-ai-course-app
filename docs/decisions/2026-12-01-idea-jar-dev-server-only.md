# The Idea jar uses the dev server only for now

Date: 2026-12-01
Plan: [002 Idea jar](../plans/002-idea-jar.md)

## Decision

In plan 002, the app calls `/api/ideas` with a relative URL through the dev server in Expo Go. The deploy to EAS Hosting and the `origin` setting in `app.json` come in a later plan.

## Context

A native app resolves a relative fetch against the dev server only in development. A production build needs the server deployed and `origin` set on the `expo-router` config plugin. Source: https://docs.expo.dev/router/web/api-routes.md

## Options considered

- Include the deploy in plan 002 (`npx expo export --platform web`, `eas deploy`, set `origin`, then check against the deployed route): the user chose to leave it for later.

## Why this option

- Product call by the user.
- The route and the screen do not change for the deploy. Only `app.json` and the deploy commands change.
- Cost: until the deploy, a build without the dev server cannot get ideas.
