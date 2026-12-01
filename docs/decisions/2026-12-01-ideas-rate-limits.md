# Per-IP and global token-bucket limits for /api/ideas

Date: 2026-12-01
Plan: [004 Rate limits for /api/ideas](../plans/004-ideas-rate-limit.md)

## Decision

`GET /api/ideas` uses the `@convex-dev/rate-limiter` component with two token-bucket limits:

- Per IP: 30 requests per minute, with the `X-Real-IP` header as the key. In development, the header is missing and all requests share one fallback key.
- Global: 1,000 requests per minute for all clients together, with no key and with shards.

A refused request gets status 429 with a `Retry-After` header.

## Context

The user asked for rate limits on `/api/ideas` with the Convex rate limiter component. The route is public at `https://my-home-app.expo.app/api/ideas`.

## Options considered

- Per IP only: many IPs together have no cap.
- A device ID header from the app, together with a per-IP limit: a script can send a new device ID with each request, so the IP limit does the real work, and the header adds code for no gain.
- A fixed window instead of a token bucket: a fixed window lets a client send the full rate at the end of one window and again at the start of the next. The invite-code limit uses a fixed window to show "try again in N minutes", but here the wait is seconds.

## Why this option

- Product call by the user: per IP and global.
- Expo Hosting adds `X-Real-IP` with the IP of the original request. Source: https://docs.expo.dev/eas/hosting/reference/responses-and-headers/
- The component supports keyed limits, a global limit, token buckets and shards. Source: https://github.com/get-convex/rate-limiter
- Cost: one attacker with many IPs can use up the global limit and block everyone for up to a minute.
