# 004 Rate limits for /api/ideas

Status: in progress

## Done when

From one machine, fast requests go to `https://my-home-app.expo.app/api/ideas?topic=dinner`. About the first 30 return an idea. After that, most requests return status 429 with a `Retry-After` header, and about one request every 2 seconds returns an idea, as the token bucket refills. In Expo Go on the phone, against the dev server, very fast presses in the Idea jar show "Too many ideas. Try again in N seconds." instead of "Could not get an idea".

## Research

- Is the component installed? Yes. `@convex-dev/rate-limiter` 0.4.3 is in `package.json`, `convex/convex.config.ts` registers it with `app.use(rateLimiter)`, and `convex/rateLimits.ts` defines the invite-code limits. Source: the project files.
- Where can the limiter run? Only in a Convex mutation context (`rateLimiter.limit(ctx, name, { key })`). The API route is not a Convex function, so the route calls a Convex mutation over HTTP. Source: `node_modules/@convex-dev/rate-limiter/README.md`.
- What does a refusal look like? `limit()` returns `{ ok, retryAfter }` and does not throw unless `throws: true` is set. Source: the component README.
- How does the route get the client IP? Expo Hosting adds `X-Real-IP` with the IP of the original request to every request. Source: https://docs.expo.dev/eas/hosting/reference/responses-and-headers/. The dev server does not add it, so in development all requests share one fallback key.
- How does a high global rate stay fast? The component splits a limit into `shards`. Source: the component README, "Scaling rate limiting with shards".

## Steps

Step 1 was written in the git worktree `../my-home-app-ideas-rate-limit`, on the branch `ideas-rate-limit`, and then merged into `main` for its checks. Steps 2 and 3 happen in the main checkout. See the two worktree decisions.

- [x] 1. Prove that the route can call Convex and get a refusal. Add a public mutation `ideas.limit` in `convex/ideas.ts`. It takes the client key and a shared secret, compares the secret with the Convex env var `IDEAS_RATE_LIMIT_SECRET`, and runs two limits. Add the limits to `convex/rateLimits.ts`: `ideasPerIp` (token bucket, 30 per minute, keyed by IP) and `ideasGlobal` (token bucket, 1,000 per minute, with shards, no key). In `src/app/api/ideas+api.ts`, call the mutation with `ConvexHttpClient` from `convex/browser` before the route picks an idea. On a refusal, return 429 with `Retry-After` in seconds and the wait time in the JSON body. Put the secret in `.env.local` (one new line, no `eas env:pull`) and in the Convex dev deployment. Evidence: lint and type check pass. After the user commits the current work on `main`, the branch is rebased, pushed to the Convex dev deployment, and merged into `main`. The user restarts `npx expo start`, because the dev server reads `.env.local` only when it starts. A curl loop to the dev server gets an idea for about the first 35 requests, then 429 with `Retry-After` of 1 or 2 seconds, with one idea about every 2 seconds. A call to `ideas.limit` with a wrong secret fails with `badSecret`. (Passed on 2026-12-01.)
- [x] 2. Show the limit in the app. In `src/hooks/use-idea.ts`, read a 429 response and its wait time into the state. In `src/components/idea-jar/idea-card.tsx`, show "Too many ideas. Try again in N seconds." Evidence: lint and type check pass. On the iOS Simulator in Expo Go, checked with `agent-device` and screenshots in light and dark mode: a curl loop uses up the dev key, then a press in the app shows the message, and a press after the wait shows an idea. (Passed on 2026-12-01 on the iPhone 17 Pro simulator, light and dark.)
- [ ] 3. Skipped for now (user call on 2026-12-01). Deploy and run the "done when" check. Ask the user before each change to production. Set `IDEAS_RATE_LIMIT_SECRET` on the production Convex deployment and in the EAS `production` environment with secret visibility. Check the variable names with `eas env:list`. Run the two deploy commands from `AGENTS.md`. Evidence: the curl check against `https://my-home-app.expo.app/api/ideas` passes. The phone check passes.

Each step ends with a commit on `main` when its checks pass.

## Risks

- A push from the worktree to the shared Convex dev deployment removes the uncommitted functions of the work on `main` (for example `convex/members.ts`). Handled in step 1: no push until the user commits that work and the branch is rebased onto it.
- Someone calls `ideas.limit` directly and uses up the global limit or the limit of another IP. Handled in step 1 with the shared secret.
- Many people behind one IP (an office or a mobile carrier NAT) share one per-IP limit. Accepted: 30 per minute is far above what one person presses.
- One attacker with many IPs can use up the global limit and block everyone for up to a minute. Accepted, as with the invite-code limit.
- Parallel requests with the same key conflict in Convex: in a check of 20 parallel calls to `ideas.limit`, 6 failed with `OptimisticConcurrencyControlFailure`, and the route returned 503 for them. Found in step 2, and handled after it: the route now returns 429 for a write conflict. 3 rounds of 40 parallel requests got only 200 and 429.
- The extra call to Convex makes each idea slower. Checked in step 2: the idea still shows without a long wait on the simulator.

## Assumptions and open questions

- Assumption: `ConvexHttpClient` from `convex/browser` runs in the Expo Hosting worker runtime. Proved in step 3.
- Assumption: the EAS `production` environment has `EXPO_PUBLIC_CONVEX_URL` for a production Convex deployment. Proved in step 3.
- Assumption: `X-Real-IP` is always present on Expo Hosting. Proved in step 3: two machines on different networks each get 30 requests.
- Resolved: the checks run on the user's own dev server in the main checkout, not on a second one in the worktree.
- Open: the app still calls the route only through the dev server (see the dev server decision of plan 002). The phone check in the "done when" uses the dev server.

## Decisions

- [Per-IP and global token-bucket limits for /api/ideas](../decisions/2026-12-01-ideas-rate-limits.md)
- [The ideas limit mutation needs a shared secret](../decisions/2026-12-01-ideas-limit-shared-secret.md)
- [The worktree waits for a rebase before it pushes to Convex](../decisions/2026-12-01-worktree-convex-push-after-rebase.md)
- [Plan 004 is checked in the main checkout](../decisions/2026-12-01-ideas-rate-limit-check-in-main.md)
- [A write conflict in the ideas limit check returns 429](../decisions/2026-12-01-ideas-limit-conflict-429.md)
