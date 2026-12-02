# Security and logic review

Date: 2026-12-02
Commit: 74877b1
Method: two independent reviews (Claude Opus and Claude Sonnet), each as an app security expert, read only. Each finding below was then checked against the code. Findings that the code did not support were left out. No code was changed.

Column "Found by": O = Opus review, S = Sonnet review.

## Summary

| # | Finding | Severity | Found by |
| --- | --- | --- | --- |
| 1 | `/api/hello` returns a server-only environment variable | High | O, S |
| 2 | The household secret ID lets a former member rejoin without the invite code | Medium | O, S |
| 3 | `households.create` tells a caller which invite codes exist, with no rate limit | Medium | O, S |
| 4 | No way to remove a member or change the invite code; any member can delete the household | Medium | O, S |
| 5 | No count caps or rate limits on members, households and shopping items | Medium | O, S |
| 6 | One script can use up the global invite code limit and block all joins | Medium (accepted risk) | O, S |
| 7 | The web deploy reads `.env.local`, which points at the development Convex deployment | Medium (unconfirmed) | O |
| 8 | The ideas rate limit trusts the `X-Real-IP` header | Low (unconfirmed) | O, S |
| 9 | Data that is never cleaned up | Low | O, S |
| 10 | Member secret in AsyncStorage (localStorage on web) | Info | O, S |
| 11 | `ideas.limit` compares the shared secret with `!==` | Info | O, S |

## Findings

### 1. `/api/hello` returns a server-only environment variable (high)

- Where: `src/app/api/hello+api.ts:2-7`, added in commit 125624b.
- Code: `sensitive: process.env.MY_TEST_KEY`.
- Scenario: the deploy exports all API routes (AGENTS.md, "Deploying"). Anyone can send `GET https://my-home-app.expo.app/api/hello` and get the value of `MY_TEST_KEY` from the server environment. `.env.local` defines `MY_TEST_KEY` (only the name was read).
- Not confirmed: whether the EAS `production` environment sets `MY_TEST_KEY`, and whether its value is a real secret.
- Fix: delete the route, and remove `MY_TEST_KEY` and `EXPO_PUBLIC_MY_TEST_KEY`. If the value was ever a real key, rotate it.
- Status (2026-12-02): the route is deleted in the code. The live site keeps the route until the next deploy. Still to do: remove the two variables from `.env.local` and the EAS environments, and rotate the key if it was real.

### 2. The household secret ID lets a former member rejoin without the invite code (medium)

- Where: `convex/members.ts:36-39`.
- Code: `if (householdId) { const household = await findHousehold(ctx, householdId); if (household) await addMembership(ctx, household._id, memberId); }`
- Scenario: member A leaves a household. A already knows the household `secretId`, because `join` and `listMine` return it to every member (`convex/households.ts:182`, `:219`). A calls the public mutation `members.register` with `householdId` set to that `secretId`, and is a member again. A does not need the invite code, and the invite code rate limits do not apply. So the `secretId` is a permanent key to the household, and "leave" does not remove access.
- The app itself calls `register` with `householdId` only in `registerName` (`src/components/household-provider.tsx:142-149`), when the device has no member yet. So this is a path for a script, not for the app UI.
- Fix: remove the legacy `householdId` argument when old devices have moved to members (see `docs/decisions/2026-12-01-ask-name-first-open.md`). Until then, accept it only for a household that has no memberships.

### 3. `households.create` tells a caller which invite codes exist, with no rate limit (medium)

- Where: `convex/households.ts:20-49`, the check at lines 34-40.
- Code: `if (codeOwner) { throw new ConvexError({ kind: 'codeTaken' }); }`
- Scenario: a script registers a member (`members.register` has no limit), then calls `create` with a new random `secretId` and a guessed invite code. `codeTaken` means the code exists. Any other result creates a household. Neither path has a rate limit. The script then needs only one `join` try for each confirmed code, so the guessing work does not count against the invite code limits in `docs/decisions/2026-12-01-invite-code-rate-limits.md`. Each miss also adds a household row.
- Limit of the attack: the code space is 31^8 (about 8.5 × 10^11), so with few households a hit still needs many calls. It is no longer limited to 100 tries per hour.
- Fix: make the server generate the invite code (retry on a collision on the server), and rate limit `create` and `register`.

### 4. No way to remove a member or change the invite code; any member can delete the household (medium)

- Where: `convex/households.ts:108-119` (`remove`); no mutation changes `inviteCode` after `create`.
- Scenario: someone gets the invite code once, for example from a screenshot or a former housemate. They can join at any time, now or later, and no member can remove them. With finding 2, leaving does not end access either. Any member can call `households.remove` and delete the list and wheels for all members. `remove` checks only `findMemberHousehold`.
- Fix: add a "new invite code" mutation (code made on the server) and a "remove member" mutation. Think about a role, or a confirmation or grace period, for deleting the household.

### 5. No count caps or rate limits on members, households and shopping items (medium)

- Where: `convex/members.ts:14-42` (`register`), `convex/households.ts:20-49` (`create`), `convex/shoppingItems.ts:63-82` (`add`).
- Scenario: a script makes members with random 64-hex IDs, many households per member, and many 200-character items per household. Nothing limits the count or the rate. `shoppingItems.list` (`convex/shoppingItems.ts:38-41`) and `households.listMine` (`convex/households.ts:206-209`) read all rows with `.collect()`. Both are live queries, so each change sends the full list again to each device. A large household can go over the Convex read limits for one query, and the list then stops loading for every member. This costs storage and bandwidth. Wheels already have caps (`MAX_WHEELS`, `MAX_OPTIONS`); items do not.
- Fix: cap items per household and households per member, and rate limit `register`, `create` and `add` per member.

### 6. One script can use up the global invite code limit and block all joins (medium, accepted risk)

- Where: `convex/rateLimits.ts:8-11`, `convex/households.ts:161-168`.
- Scenario: `deviceId` is any string from the client (up to 64 characters), so a script sends a new one with each try. 100 tries use up `inviteCodeTryGlobal`, and every real user gets `tooManyTries` for the rest of the hour. The script needs one member, and `register` has no limit.
- Status: `docs/decisions/2026-12-01-invite-code-rate-limits.md` accepts this cost ("one person can use up the global limit and block all joins for up to one hour"). It is listed here because findings 3 and 5 make the attack cheaper.
- Fix, if the risk is no longer acceptable: add a limit per `member._id`, rate limit `register`, and add a per-IP limit through an API route or a Convex HTTP action.

### 7. The web deploy reads `.env.local`, which points at the development Convex deployment (medium, unconfirmed)

- Where: AGENTS.md ("Deploying"), `.env.local`, `app.config.ts:79-80`.
- Facts checked: `.env.local` sets `CONVEX_DEPLOYMENT` to a `dev:` deployment, and also sets `EXPO_PUBLIC_CONVEX_URL`, `APP_VARIANT` and `EXPO_PUBLIC_MY_TEST_KEY`. The comment in `app.config.ts:79-80` says that a local export reads `.env.local`. The deploy runs `npx expo export --platform web` locally, and `EXPO_PUBLIC_*` values go into the client bundle at export time.
- Scenario: the production web app can use the development Convex deployment and its data. The `IDEAS_RATE_LIMIT_SECRET` that the API route gets at run time (from the EAS `production` environment) may also not match the one on the Convex deployment that the bundle uses.
- Not confirmed: which Convex URL is in the deployed bundle. No `dist/` folder and no EAS environment values were checked.
- Fix: check the Convex URL in `dist/` before a deploy. Export with the production values, for example `npx eas-cli@latest env:exec production -- npx expo export --platform web`. Do not use `eas env:pull` (AGENTS.md).

### 8. The ideas rate limit trusts the `X-Real-IP` header (low, unconfirmed)

- Where: `src/lib/ideas-rate-limit.ts:18-20`.
- Code: `return request.headers.get('X-Real-IP')?.trim() || NO_IP_KEY;`
- Scenario: if Expo Hosting passes on an `X-Real-IP` that the client sends, a script can claim a new IP for each request, and the per-IP limit does nothing. If the header is missing in production, all clients share one `no-ip` bucket. Each request also runs one Convex mutation. `docs/decisions/2026-12-01-ideas-rate-limits.md` already accepts that many IPs can use up the global limit.
- Not confirmed: how Expo Hosting sets this header.
- Fix: check the Expo Hosting docs for the header that it sets and that a client cannot change, and use that header.

### 9. Data that is never cleaned up (low)

- `members` rows are never deleted, also after a member leaves the last household (`convex/households.ts:232-248`).
- `wheels.removeOption` (`convex/wheels.ts:157-165`) does not clear `lastResult` when it points at the removed option. Per the Opus review, the UI checks for this (not checked again here).
- `forgetHouseholdId` (`src/lib/household-storage.ts:17-19`) is never called, so after a leave or a delete the old `household.id` stays in AsyncStorage. The app then picks the first household in the list (`src/components/household-provider.tsx:86-87`), so this is not visible to the user.
- A name change updates the name on all old items and wheel options in all households, because the name is read when the list loads. This is display only.

### 10. Member secret in AsyncStorage (info)

- Where: `src/lib/household-storage.ts`.
- On native, AsyncStorage is not encrypted. On web, it is `localStorage`, so a script injected into the origin can read `member.secretId` and `household.id`. Both reviews found no `dangerouslySetInnerHTML` and no user HTML, so the XSS risk looks low.
- Fix, optional: keep the member secret in `expo-secure-store` on native.

### 11. `ideas.limit` compares the shared secret with `!==` (info)

- Where: `convex/ideas.ts:15-18`.
- The compare is not constant time. Over the network the time difference is very small. The mutation is public, but it refuses callers without the secret.
- Fix, optional: none needed now. If you change this route, consider an internal mutation behind a Convex HTTP action.

## Checked and found OK

- Every household query and mutation in `shoppingItems`, `wheels` and `households` (`leave`, `remove`) calls `findMemberHousehold`, which checks the household, the member and the membership (`convex/lib/access.ts:51-62`).
- Item and wheel IDs are checked against the caller's household (`findItem`, `findWheel`), so an ID from another household fails.
- `deleteHouseholdRows` and `removeByInviteCode` are internal mutations.
- Household IDs and member secrets are 32 random bytes from `expo-crypto`. All lookups check the 64-hex format first.
- `members.get` and `listMine` never return the member secret.
- Text lengths are checked: member names 40, items 200, wheel names and options 40, device ID 64, ideas key 64.
- Convex runs mutations as transactions, so the cap checks on wheels and options have no race.
- `/api/ideas` uses a static list, calls no LLM, checks `topic` and `month`, refuses requests when the limiter fails (503), and its errors do not show internal details. No CORS header is set.
- The widget data holds only a count, a flag and colors. No names, items or secrets.
- `app.config.ts` and `eas.json` contain no secrets. `.env.local` is gitignored (`.gitignore:34`) and is not in git history.
- Logs (`console.warn`, `console.error`) print errors only, not secrets.

## Not checked

- The values in the EAS environments and in the deployed web bundle (findings 1 and 7).
- How Expo Hosting sets `X-Real-IP` (finding 8).
- The UI components in detail.
