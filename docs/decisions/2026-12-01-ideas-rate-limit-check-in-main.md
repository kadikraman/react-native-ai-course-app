# Plan 004 is checked in the main checkout

Date: 2026-12-01
Plan: [004 Rate limits for /api/ideas](../plans/004-ideas-rate-limit.md)

## Decision

The branch `ideas-rate-limit` is merged into `main` after step 1 is written, and the checks run on the user's own dev server in the main checkout. Steps 2 and 3 happen in the main checkout. This replaces the part of [The worktree waits for a rebase before it pushes to Convex](2026-12-01-worktree-convex-push-after-rebase.md) that said the user starts a dev server in the worktree.

## Context

The curl checks of step 1 need a dev server that serves the new route. The plan said the user starts a second dev server in the worktree. The user did not want to do that.

## Options considered

- A second dev server in the worktree on another port: the user did not want to run it.

## Why this option

- Product call by the user: "pull the code in the main checkout now and test there".
- After the merge, the user's `convex dev` watcher in the main checkout pushes the same functions as the worktree, so it can no longer remove `ideas.limit` from the dev deployment.
- Cost: the dev server reads non-public variables such as `IDEAS_RATE_LIMIT_SECRET` from `.env.local` only when it starts, so the user restarted `npx expo start`.
