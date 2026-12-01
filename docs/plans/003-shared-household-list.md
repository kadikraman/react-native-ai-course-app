# 003 Shared household shopping list

Status: in progress

## Done when

Device A is my real phone in Expo Go. Device B is the iOS Simulator in Expo Go (or the Android Emulator).

1. On device A, I open the app for the first time. The Shopping list is empty. The Settings tab shows an invite code.
2. On device B, I open the Settings tab, type the code from device A, press "Join", and confirm. Device B shows the same (empty) list as device A.
3. On device A, I add "Milk". Device B shows "Milk" in a few seconds, with no refresh.
4. On device B, I tick "Milk". Device A shows it ticked and at the bottom.
5. I close Expo Go fully on both devices and open the project again. Both show the same list as before.
6. On device A, I press "Delete household data" and confirm. Device A shows an empty list and a new invite code. Device B also shows an empty list, with a different new invite code.
7. On device B, I type a wrong code 11 times. The 11th try shows "Too many tries. Try again in N minutes."

Scope: the Shopping tab keeps its screen and actions (add, tick, untick, remove). The list moves from the phone to Convex. One new tab: Settings, with the invite code, a "Join" form, and a "Delete household data" button. There is no sign-in.

The shared list starts empty. The app does not import items from the phone. (Today the list is in memory only, because step 3 of plan 001 was not built, so no items are stored on the phone.)

Not in scope: offline support (product call by the user), sign-in, more than one list for each household, a new invite code for a household that exists, a list of the devices in a household, and the web version of the app.

## Research

- Which Convex client and provider work in Expo? `ConvexReactClient` with `unsavedChangesWarning: false`, and `ConvexProvider` around the app, with the URL from `EXPO_PUBLIC_CONVEX_URL`. Sources: https://docs.convex.dev/quickstart/react-native and https://docs.expo.dev/guides/using-convex.md
- Does the project already have the Convex settings? `.env.local` has `EXPO_PUBLIC_CONVEX_URL` and `CONVEX_DEPLOY_KEY`. These are the names that the Expo guide says `eas integrations:convex:connect` writes. There is no `convex/` folder yet. The guide says `npx convex dev` creates it. Source: https://docs.expo.dev/guides/using-convex.md
- Does a change on one device show on the others without a refresh? Yes: "Convex is automatically realtime", and each `useQuery` subscription updates when its data changes. Source: https://docs.convex.dev/realtime
- Does `npx convex dev` push functions when they change? Yes: "When you change a function or the schema, the new versions are pushed to your dev deployment." Source: https://docs.convex.dev/cli
- Can any client call a Convex function? Yes: "By default your Convex functions are public and accessible to clients." Functions made with `internalMutation` can only be called by other functions. So each public function must check the household ID itself. Source: https://docs.convex.dev/functions/internal-functions
- Can a Convex mutation make a secret random ID? The docs do not say it is safe. In queries and mutations, `Math.random()` is "seeded" and the functions must be deterministic. The page does not say how `crypto.getRandomValues` behaves there. Source: https://docs.convex.dev/functions/runtimes
- Can the phone make a secret random ID in Expo Go? Yes. `expo-crypto` is "Included in Expo Go", and `getRandomValues` fills a typed array with "cryptographically secure random values", synchronously. (`getRandomBytes` can fall back to `Math.random` in development, so the plan does not use it.) Source: https://docs.expo.dev/versions/v58.0.0/sdk/crypto.md
- Does AsyncStorage run in Expo Go on SDK 58? Yes. `@react-native-async-storage/async-storage`, "Included in Expo Go", version 2.2.0. Source: https://docs.expo.dev/versions/v58.0.0/sdk/async-storage.md
- How does the Convex rate limiter work? Install `@convex-dev/rate-limiter`, and register it with `app.use(rateLimiter)` in `convex/convex.config.ts`. Limits are named, "fixed window" or "token bucket". `limit(ctx, name, { key })` limits one key, and a call with no key is "One global / singleton rate limit". Without `throws`, `limit` returns `{ ok, retryAfter }`. Source: https://github.com/get-convex/rate-limiter
- Does a failed mutation keep the rate limit count? No: "all rate limit changes will roll back if your mutation fails." So the join mutation must return a "wrong code" result, and must not throw, or the wrong try does not count. Source: https://github.com/get-convex/rate-limiter
- How many documents can one mutation delete? A mutation can write at most 16,000 documents and scan at most 32,000. For more, the docs delete in batches in an `internalMutation` that schedules itself with `ctx.scheduler.runAfter(0, ...)`. Sources: https://docs.convex.dev/production/state/limits and https://docs.convex.dev/database/writing-data
- What does `eas env:pull` write? The docs say it pulls variables into a `.env` file, and the sample output shows `.env.local`. The docs do not say if it overwrites the file. The user reports that it replaces `.env.local` and removes the Convex settings, so `AGENTS.md` forbids it. Source: https://docs.expo.dev/eas/environment-variables/manage.md
- What do the project files show? The list is in `useState` in `src/hooks/use-shopping-list.ts`, with a number `id`. `expo-sqlite` is not installed. `convex` 1.51.0 is in `package.json` (not committed yet). The tabs are in `src/components/app-tabs.tsx` (`NativeTabs`: Shopping as "Home", and Idea jar). npm is the package manager (`package-lock.json`).

## Steps

- [x] 1. Connect to Convex and create the household on first open. The user runs `npx convex dev` in their own terminal, so that it creates `convex/` and pushes each change. Install `@react-native-async-storage/async-storage`, `expo-crypto` and `@convex-dev/rate-limiter` with `npx expo install`. Add `convex/schema.ts` with the `households` and `shoppingItems` tables (see the data model decisions). Add `convex/convex.config.ts` with the rate limiter component. Add `convex/households.ts` with `create` (takes the household ID and the invite code, checks their format, refuses an ID or a code that is already used) and `get` (takes the household ID, returns the invite code, or nothing when the household does not exist). Wrap the app in `ConvexProvider` in `src/app/_layout.tsx`. Add `src/lib/household-storage.ts` (AsyncStorage keys for the household ID and the device ID) and `src/hooks/use-household.ts`: when no household ID is saved, the device makes one and an invite code with `expo-crypto`, calls `create`, and saves the ID only after `create` succeeds. When `get` returns nothing for the saved ID, the hook forgets it and creates a new household. Until the household is ready, the Shopping screen shows a loading state. Evidence: lint and type check pass. `npx convex run households:get` with a made-up ID returns nothing. On device A in Expo Go, the first open makes one household in the Convex dashboard. When I close and open the app 3 times, the dashboard still shows one household with the same ID.
- [ ] 2. Show the invite code and join a household, with rate limits. Add the Settings tab (`src/app/settings.tsx`, with a gear icon in `src/components/app-tabs.tsx`) that shows the invite code and a "Join a household" form with a code field and a "Join" button. Before it joins, the app asks for confirmation: "Join this household? The list of your current household is deleted, also on other devices in it." Add `households.join`: it takes the code, the device ID, and the current household ID. It normalizes the code (upper case, no spaces). It checks the per-device limit and then the global limit (see the invite code decision). When a limit is reached, it returns the wait time. When the code is wrong, it returns "wrong code" and does not throw, so the try counts. When the code is the device's own code, it returns "this is your household". When the code is right, it returns the household ID and deletes the current household and its items (see the join decision). The device then saves the new ID. Evidence: lint and type check pass. `npx convex run households:join` with a wrong code 11 times with the same device ID returns a wait time on the 11th call, and the dashboard shows the rate limiter tables. On device B, I join with the code from device A, and device B then shows the code from device A. A wrong code shows "No household has this code". A lowercase code also works. The old household of device B is gone from the dashboard.
- [ ] 3. Keep the shopping list in Convex. Add `convex/shoppingItems.ts` with `list`, `add`, `setChecked` and `remove`. Each one takes the household ID, finds the household, and stops before it reads or writes anything when the household does not exist. `setChecked` and `remove` also stop when the item does not belong to that household. `add` refuses an empty name. Change `src/hooks/use-shopping-list.ts` to use `useQuery` and `useMutation`, with the same sort order as now (see the order decision). The item `id` becomes the Convex document ID, a string. The rows, the sphere and the "last item ticked" burst keep working. Evidence: lint and type check pass. `npx convex run shoppingItems:list` with a made-up ID returns nothing and writes nothing. With device A and device B in one household, an add, a tick, an untick and a remove on one device show on the other in a few seconds. After a full close of Expo Go on both, the list is the same.
- [ ] 4. Delete household data. Add a "Delete household data" button on the Settings screen, with a confirmation: "Delete the list for everyone in this household? This cannot be undone." Add `households.remove`: it takes the household ID, checks that the household exists, deletes the household, and then deletes its items in batches with an `internalMutation` that schedules itself until no items are left. The device forgets the household ID and creates a new, empty household (the step 1 hook does this). Other devices see that `get` returns nothing, and also create a new, empty household. Evidence: lint and type check pass. Done-when check 6 passes. The dashboard shows no old household and no old items.
- [x] 5. Add the `eas env:pull` rule to `AGENTS.md`. Evidence: the line is in the "Rules" section.
- [ ] 6. Run the "done when" check and the edge cases. Evidence: the "done when" check passes on device A (real phone) and device B (simulator). An empty code does nothing. A code with spaces works. The device's own code shows "This is your household". An empty item name adds nothing. With Convex stopped or the network off, the app does not crash (it is not required to work offline).

Each step ends with a commit when its checks pass. The checks on two devices use my real phone and the iOS Simulator (or the Android Emulator) in Expo Go, because two people must share one list. Expo Go runs all parts of this plan, so no development build is needed.

## Risks

- A device can send any device ID, so the per-device limit alone does not stop a guesser. Handled in step 2: the global limit counts all tries together.
- One person can use up the global limit and block all joins for up to one hour. Handled in step 2: the app shows the wait time. This is acceptable for a household app.
- A thrown error rolls back the rate limit count. Handled in step 2: a wrong code returns a result and does not throw.
- If the device saves the household ID before `create` succeeds, `get` returns nothing and the device can create households in a loop. Handled in step 1: the device saves the ID only after `create` succeeds.
- Anyone with the household ID or the invite code has full access to the household. This is the cost of no sign-in. Handled in steps 1 and 2: the ID is 32 random bytes from `expo-crypto`, and the code tries are rate limited.
- A household with many items can be more than one mutation can delete. Handled in step 4: the items are deleted in scheduled batches after the household is gone.
- A join deletes the old household also for other devices in it. Handled in step 2: the confirmation says so.
- `eas env:pull` can remove the Convex settings from `.env.local`. Handled in step 5.

## Assumptions and open questions

- Assumption: the `@convex-dev/rate-limiter` component runs on the Convex dev deployment that `npx convex dev` pushes to. Proved in step 2 by `npx convex run`.
- Assumption: `ConvexReactClient` connects from Expo Go on a real phone with no native module. Proved in step 1 on device A.
- Assumption: a change shows on the other device in a few seconds. Proved in step 3.
- Assumption: an invite code never changes while the household exists. A later plan can add "new code".

## Decisions

- [Store household data in Convex](../decisions/2026-12-01-household-data-convex.md) (replaces [Store the shopping list in expo-sqlite](../decisions/2026-12-01-local-storage-expo-sqlite.md))
- [The device makes the household ID with expo-crypto](../decisions/2026-12-01-household-id-device-random.md)
- [Invite codes are 8 characters, with a per-device and a global rate limit](../decisions/2026-12-01-invite-code-rate-limits.md)
- [Shopping items are Convex documents linked to a household](../decisions/2026-12-01-shopping-items-convex-model.md) (replaces [Shopping items are rows in one SQLite table](../decisions/2026-12-01-shopping-item-data-model.md))
- [Settings is a tab](../decisions/2026-12-01-settings-tab.md)
- [Joining a household deletes the old household, after a confirmation](../decisions/2026-12-01-join-deletes-old-household.md)
