# The worktree waits for a rebase before it pushes to Convex

Date: 2026-12-01
Plan: [004 Rate limits for /api/ideas](../plans/004-ideas-rate-limit.md)

## Decision

Plan 004 is built in the git worktree `../my-home-app-ideas-rate-limit` on the branch `ideas-rate-limit`. The worktree runs lint and the type check at any time. It pushes Convex functions to the shared dev deployment only after the user commits the current work on `main` and the branch is rebased onto it.

## Context

The user asked for a worktree so that the uncommitted work on `main` stays undisturbed. That work changes Convex functions (for example `convex/members.ts`). A Convex push sends the functions of one folder, so a push from the worktree removes the uncommitted functions from the shared dev deployment.

## Options considered

- A separate Convex dev deployment for the worktree: more setup, and the setup needs a check of the Convex CLI docs.
- Push from the worktree anyway: the uncommitted functions of `main` disappear from the dev deployment until the next push from `main`.

## Why this option

- Product call by the user.
- The shared dev deployment always has the functions of the work in progress on `main`.
- Cost: steps 1 and 2 of plan 004 cannot finish their device checks until the work on `main` is committed.
