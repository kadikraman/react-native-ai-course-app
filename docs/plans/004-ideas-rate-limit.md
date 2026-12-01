# 004 Rate limits for /api/ideas

Status: planned

## Done when

From one machine, 31 fast requests go to `https://my-home-app.expo.app/api/ideas?topic=dinner`. Requests 1 to 30 return an idea. Request 31 returns status 429 with a `Retry-After` header. In Expo Go on the phone, against the dev server, very fast presses in the Idea jar show "Too many ideas. Try again in N seconds." instead of "Could not get an idea".

## Research

- Is the component installed? Yes. `@convex-dev/rate-limiter` 0.4.3 is in `package.json`, `convex/convex.config.ts` registers it with `app.use(rateLimiter)`, and `convex/rateLimits.ts` defines the invite-code limits. Source: the project files.
- Where can the limiter run? Only in a Convex mutation context (`rateLimiter.limit(ctx, name, { key })`). The API route is not a Convex function, so the route calls a Convex mutation over HTTP. Source: `node_modules/@convex-dev/rate-limiter/README.md`.
- What does a refusal look like? `limit()` returns `{ ok, retryAfter }` and does not throw unless `throws: true` is set. Source: the component README.
- How does the route get the client IP? Expo Hosting adds `X-Real-IP` with the IP of the original request to every request. Source: https://docs.expo.dev/eas/hosting/reference/responses-and-headers/. The dev server does not add it, so in development all requests share one fallback key.
- How does a high global rate stay fast? The component splits a limit into `shards`. Source: the component README, "Scaling rate limiting with shards".

## Steps

All work happens in the git worktree `../my-home-app-ideas-rate-limit`, on the branch `ideas-rate-limit`, made from `main` at `0b78e76`. See the worktree decision.

- [ ] 1. Prove that the route can call Convex and get a refusal. Add a public mutation `ideas.limit` in `convex/ideas.ts`. It takes the client key and a shared secret, compares the secret with the Convex env var `IDEAS_RATE_LIMIT_SECRET`, and runs two limits. Add the limits to `convex/rateLimits.ts`: `ideasPerIp` (token bucket, 30 per minute, keyed by IP) and `ideasGlobal` (token bucket, 1,000 per minute, with shards, no key). In `src/app/api/ideas+api.ts`, call the mutation with `ConvexHttpClient` from `convex/browser` before the route picks an idea. On a refusal, return 429 with `Retry-After` in seconds and the wait time in the JSON body. Put the secret in `.env.local` (one new line, no `eas env:pull`) and in the Convex dev deployment. Evidence: lint and type check pass in the worktree. Then, after the user commits the current work on `main` and the branch is rebased onto it, push the Convex functions to the dev deployment. The user starts a dev server in the worktree. A curl loop gets an idea for requests 1 to 30 and 429 for request 31. A call to `ideas.limit` with a wrong secret fails.
- [ ] 2. Show the limit in the app. In `src/hooks/use-idea.ts`, read a 429 response and its wait time into the state. In `src/components/idea-jar/idea-card.tsx`, show "Too many ideas. Try again in N seconds." Evidence: lint and type check pass. On the iOS Simulator in Expo Go, checked with `agent-device` and screenshots in light and dark mode: a curl loop uses up the dev key, then a press in the app shows the message, and a press after the wait shows an idea.
- [ ] 3. Deploy and run the "done when" check. Ask the user before each change to production. Set `IDEAS_RATE_LIMIT_SECRET` on the production Convex deployment and in the EAS `production` environment with secret visibility. Check the variable names with `eas env:list`. Run the two deploy commands from `AGENTS.md`. Evidence: the curl check against `https://my-home-app.expo.app/api/ideas` passes. The phone check passes.

Each step ends with a commit on `ideas-rate-limit` when its checks pass.

## Risks

- A push from the worktree to the shared Convex dev deployment removes the uncommitted functions of the work on `main` (for example `convex/members.ts`). Handled in step 1: no push until the user commits that work and the branch is rebased onto it.
- Someone calls `ideas.limit` directly and uses up the global limit or the limit of another IP. Handled in step 1 with the shared secret.
- Many people behind one IP (an office or a mobile carrier NAT) share one per-IP limit. Accepted: 30 per minute is far above what one person presses.
- One attacker with many IPs can use up the global limit and block everyone for up to a minute. Accepted, as with the invite-code limit.
- The extra call to Convex makes each idea slower. Checked in step 2: the idea still shows without a long wait on the simulator.

## Assumptions and open questions

- Assumption: `ConvexHttpClient` from `convex/browser` runs in the Expo Hosting worker runtime. Proved in step 3.
- Assumption: the EAS `production` environment has `EXPO_PUBLIC_CONVEX_URL` for a production Convex deployment. Proved in step 3.
- Assumption: `X-Real-IP` is always present on Expo Hosting. Proved in step 3: two machines on different networks each get 30 requests.
- Open: the user starts the dev server in the worktree for steps 1 and 2, because `AGENTS.md` says the agent must not.
- Open: the app still calls the route only through the dev server (see the dev server decision of plan 002). The phone check in the "done when" uses the dev server.

## Decisions

- [Per-IP and global token-bucket limits for /api/ideas](../decisions/2026-12-01-ideas-rate-limits.md)
- [The ideas limit mutation needs a shared secret](../decisions/2026-12-01-ideas-limit-shared-secret.md)
- [The worktree waits for a rebase before it pushes to Convex](../decisions/2026-12-01-worktree-convex-push-after-rebase.md)
