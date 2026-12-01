# Ideas come from a built-in list in an API route

Date: 2026-12-01
Plan: [002 Idea jar](../plans/002-idea-jar.md)

## Decision

The Idea jar gets its ideas from the Expo Router API route `GET /api/ideas` (`src/app/api/ideas+api.ts`). The route picks a random idea from built-in lists in `src/lib/ideas.ts`. No AI provider is used for now.

## Context

Product call by the user: "I don't want to use an AI provider at the moment, let's just return a randomised list", and "Add an Expo Router API route at /api/ideas". Before this, the user compared free AI providers, and Cloudflare Workers AI was the recommendation.

## Options considered

- An AI provider (Cloudflare Workers AI was the recommendation): the user does not want one now.
- The idea lists bundled in the app, with no API route: the user asked for the route. The route also keeps one place to change later, when an AI provider replaces the list.

## Why this option

- The user asked for it.
- The route returns `{ id, topic, text }`. An AI provider can later fill the same shape, so the screen does not change.
- API routes are on by default in SDK 58 with `web.output: "server"`, which `app.json` already has. Source: https://docs.expo.dev/router/web/api-routes.md
