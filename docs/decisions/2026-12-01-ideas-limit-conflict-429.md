# A write conflict in the ideas limit check returns 429

Date: 2026-12-01
Plan: [004 Rate limits for /api/ideas](../plans/004-ideas-rate-limit.md)

## Decision

When the call to `ideas.limit` fails with the Convex error `OptimisticConcurrencyControlFailure`, `/api/ideas` refuses the request with status 429 and `Retry-After: 1`. Other failures of the limit check still return 503.

## Context

In step 2, 40 parallel requests to the dev server got 16 responses with status 503. In a check of 20 parallel calls to `ideas.limit` with one key, 6 failed with `OptimisticConcurrencyControlFailure`: the calls write the same rate limit row, and they still conflicted after the Convex retries.

## Options considered

- Keep 503: a client that sends many requests at once gets a server error instead of a refusal, and the app shows "Could not get an idea".
- Shards on the per-IP limit: fewer conflicts, but each shard has a part of the 30 per minute, so one IP can be refused before it uses all 30. The conflicts can still happen.

## Why this option

- Product call by the user: "Yes, return 429".
- A conflict on one key happens only when one client sends many requests at once, which is what the limit is for.
- After the change, 3 rounds of 40 parallel requests to the dev server got only 200 and 429.
- Cost: a conflict on the global limit, from many clients at the same time, also refuses a request for 1 second. The global limit has 10 shards, which makes this less likely.
