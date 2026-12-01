# The ideas limit mutation needs a shared secret

Date: 2026-12-01
Plan: [004 Rate limits for /api/ideas](../plans/004-ideas-rate-limit.md)

## Decision

The API route calls the public Convex mutation `ideas.limit` with a secret. The mutation compares it with the Convex env var `IDEAS_RATE_LIMIT_SECRET` and refuses a call with a wrong secret. The route reads the same secret from its environment: `.env.local` in development, and the EAS `production` environment with secret visibility in production.

## Context

The rate limiter runs only in a Convex mutation, and the API route is not a Convex function, so the route calls a mutation over HTTP. Convex functions that the route can call over HTTP are public, so anyone can call them.

## Options considered

- A public mutation with no secret: anyone can call it with any key, use up the global limit, or use up the limit of another IP.
- An internal mutation called with a deploy key: the route then holds a key that can change the whole Convex deployment.

## Why this option

- Only the route knows the secret, so only the route can use up the limits.
- The secret gives access to one mutation that only counts requests, so a leak does less harm than a leaked deploy key.
- Cost: one more secret to set in Convex and in EAS for each environment.
