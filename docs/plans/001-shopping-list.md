# 001 Shopping list

Status: in progress

## Done when

On a phone with Expo Go, I open the app and see the Shopping tab. I add "Milk", "Bread" and "Eggs". I tick "Bread" and remove "Eggs". I close Expo Go fully (swipe it away in the app switcher), open it again, and open the project. The list shows "Milk" not ticked at the top and "Bread" ticked at the bottom, and "Eggs" is not there.

Scope: one screen (the Shopping tab) with three actions: add an item, tick or untick an item, and remove an item. The list is stored on the phone only. Not in scope: quantities, categories, sharing with other people, sync between phones, edit of an item name, reorder, and the web version of the app.

## Research

- Does `expo-sqlite` run in Expo Go on SDK 58, and does the data stay after a restart? Yes. The page lists "Included in Expo Go", and says "The database is persisted across restarts of your app". Source: https://docs.expo.dev/versions/v58.0.0/sdk/sqlite.md
- How do we create the table one time and change it later? `SQLiteProvider` with an `onInit` function that reads `PRAGMA user_version` and runs each migration once. Source: the `useSQLiteContext()` example in https://docs.expo.dev/versions/v58.0.0/sdk/sqlite.md
- Does `expo-sqlite` work on web without more setup? No. Web needs `wasm` support in `metro.config.js` and the COEP and COOP headers. Source: "Web setup" in https://docs.expo.dev/versions/v58.0.0/sdk/sqlite.md
- Does AsyncStorage run in Expo Go on SDK 58? Yes, "Included in Expo Go", version 2.2.0. Source: https://docs.expo.dev/versions/v58.0.0/sdk/async-storage.md
- Which UI components does the project already have for a list, a checkbox and a text field? `@expo/ui` 58.0.30 is installed. Its universal layer has `Host`, `List`, `ListItem` (with `leading` and `trailing` slots), `Checkbox`, `TextInput` (with `onSubmitEditing` and `returnKeyType`), `Button` and `Text`. All are "Included in Expo Go". Sources: https://docs.expo.dev/versions/v58.0.0/sdk/ui.md, and the `list`, `checkbox`, `textinput` and `button` pages under https://docs.expo.dev/versions/v58.0.0/sdk/ui/universal/
- Is the universal `List` virtualized? On SDK 58, yes: it uses `LazyColumn` on Android and SwiftUI `List` on iOS, and `List.ForEach` recycles rows. The expo-ui agent skill says the opposite, so the SDK 58 docs win. Source: https://docs.expo.dev/versions/v58.0.0/sdk/ui/universal/list.md
- Does the universal `List` have swipe-to-delete? Not in its documented props (`children`, `onRefresh`, `testID`, and `ListItem` slots). Swipe actions exist only in the SwiftUI layer (`SwipeActions`). Source: https://docs.expo.dev/versions/v58.0.0/sdk/ui.md
- What `TextInput` value type does the universal layer use? An observable from `useNativeState`, not a plain string. It can also run uncontrolled with a ref that has `clear()`. Source: https://docs.expo.dev/versions/v58.0.0/sdk/ui/universal/textinput.md
- What do the project files show? Expo SDK 58.1, Expo Router with `NativeTabs` in `src/components/app-tabs.tsx`, two template tabs (`src/app/index.tsx` and `src/app/explore.tsx`), the `@/` path alias, kebab-case file names, theme values in `src/constants/theme.ts`, npm (`package-lock.json`), no tests, and no ESLint config yet.

## Steps

- [ ] 1. Build the Shopping screen with the list in memory only. Replace the template content in `src/app/index.tsx`. The add form at the top uses universal `@expo/ui` (`TextInput` and an "Add" `Button`). The list is a React Native `FlatList`. Each row is a `Pressable` with a round checkbox, inside `ReanimatedSwipeable`. A swipe left shows a "Remove" button, and a press on that button removes the item (see the rows decision). Add the heading "Shopping list" at the top of the screen. Under the heading, add a sphere that fills with liquid as items are ticked off, drawn by an SkSL shader with `@shopify/react-native-skia` and driven by `react-native-reanimated` (see the liquid sphere decision; asked for by the user in step 1). The liquid tilts and sloshes when the phone moves, from the accelerometer (see the slosh decision). The sphere shows the ticked count, for example "2/5" (see the count decision). When the list is empty, it shows "Nothing on this list yet" (asked for by the user in step 1). Put the row in `src/components/shopping-list/shopping-list-item.tsx`. Remove the "Explore" tab and `src/app/explore.tsx` (asked for by the user in step 1). Evidence: `npx tsc --noEmit` passes. On the phone in Expo Go, I add three items, tick and untick one, and remove one. Each new item shows at the top. A ticked item shows a checkmark, its name is crossed out and grey, and it moves to the bottom. An unticked item moves back up. A swipe left shows the "Remove" button and removes nothing. A press on "Remove" removes the item. A tap on the row does not remove it. The heading "Shopping list" shows at the top. The sphere shows a thin layer of liquid with nothing ticked, rises and falls with a spring as items are ticked and unticked, is full when all items are ticked, and its bubbles speed up for a moment when the last item is ticked. The sphere shows "N/M" and VoiceOver or TalkBack reads "N of M ticked off" on it. An empty list shows "Nothing on this list yet". When I tilt the phone, the liquid surface stays level with the ground, and when I move the phone sideways or shake it, the liquid sloshes and then settles. With reduce motion on, the waves and the slosh stop and the level jumps. There is no "Explore" tab. The keyboard return key adds the item. Text is easy to read in light and dark mode.
- [ ] 2. Set up the checks. Run `npx expo lint` one time so that it creates the ESLint config, then fix any errors it reports. Run `npx expo-doctor`. Evidence: `npx expo lint`, `npx tsc --noEmit` and `npx expo-doctor` all pass.
- [ ] 3. ~~Store the list on the phone.~~ Replaced by [plan 003](003-shared-household-list.md): the list is stored in Convex. Not built. Old text: Store the list on the phone. Install `expo-sqlite` with `npx expo install expo-sqlite`. Add `src/db/migrations.ts` with the `onInit` function that creates the `shopping_items` table (see the data model decision). Wrap the app in `SQLiteProvider` in `src/app/_layout.tsx`. Add `src/hooks/use-shopping-list.ts` that loads the items and does add, toggle and remove in the database. Change the Shopping screen to use the hook. Evidence: lint, type check and `expo-doctor` pass. On the phone, I add items, tick one, remove one, close Expo Go fully, open the project again, and the list is the same as before.
- [ ] 4. Make the Shopping tab the only tab. In `src/components/app-tabs.tsx`, rename the "Home" tab to "Shopping" and give it a cart icon. Remove the template components that nothing uses after this change. (The "Explore" tab was removed in step 1.) Evidence: lint and type check pass. On the phone, the app opens on the Shopping tab, the tab bar shows "Shopping", and the tab bar has only that tab.
- [ ] 5. Run the "done when" check and the edge cases. Evidence: the "done when" check passes on the phone. An empty name or a name with only spaces adds nothing. A long name wraps to two lines and then truncates. A list with no items shows "Nothing on this list yet".

Each step ends with a commit when its checks pass.

## Risks

- A swipe on a row can conflict with the vertical scroll of the list. Handled in step 1: a swipe only shows the "Remove" button, so no item goes away without a press.
- A swipe is harder to find than a button. Handled in step 1: each row has the accessibility hint "Swipe left to show the remove button".
- The universal `TextInput` uses `useNativeState`, so the code must read and clear the text in a way that is different from React Native's `TextInput`. Handled in step 1.
- A schema change later (for example, to add a quantity) can lose data on phones that already have the list. Handled in step 3: migrations use `PRAGMA user_version`, so each later change is a new numbered migration.
- `expo-sqlite` on web needs extra Metro and header setup, so the web version of the app can fail after step 3. Not handled in this plan because web is out of scope. A later plan for web must add the setup from the "Web setup" section of the `expo-sqlite` docs.
- With one tab, the tab bar can look empty. Handled in step 4: I check how it looks on the phone. The tab bar stays because more features come as more tabs.

- Skia and Reanimated draw on every frame, which can cost battery and frame rate on older phones. Handled in step 1: the phone check scrolls the list while the sphere moves.

## Assumptions and open questions

- Assumption: on iOS, the accelerometer x value has the opposite sign to Android. Apple's docs did not confirm it. Proved in step 1 by the tilt check on an iPhone.

- The app must work on iPhone and Android (product call by the user). Each device check in steps 1, 3 and 5 runs on each phone you have.
- Assumption: remove happens at once, with no "are you sure" prompt. Proved in step 1.
- Assumption: the same name can be on the list two times. Proved in step 5.
- Settled by [plan 003](003-shared-household-list.md): the list moves to Convex and the shared list starts empty. Old question: a later plan will share the list with the household. The course moves data to a server in "Add a database". The local table in this plan is then a cache or a thing to migrate. This plan does not decide that.

## Decisions

- [Store the shopping list in expo-sqlite](../decisions/2026-12-01-local-storage-expo-sqlite.md)
- [Shopping items are rows in one SQLite table](../decisions/2026-12-01-shopping-item-data-model.md)
- [Ticked items go to the bottom, new items go to the top](../decisions/2026-12-01-shopping-list-order.md)
- [Build the shopping list UI with universal @expo/ui components](../decisions/2026-12-01-shopping-list-ui-expo-ui.md) (rows replaced by the next decision)
- [Shopping rows use React Native with swipe to remove](../decisions/2026-12-01-shopping-rows-react-native-swipe.md)
- [A Skia shader draws the liquid sphere](../decisions/2026-12-01-liquid-sphere-skia-shader.md)
- [The liquid sloshes from the accelerometer](../decisions/2026-12-01-liquid-slosh-accelerometer.md)
- [The sphere shows the ticked count](../decisions/2026-12-01-sphere-count.md)
- [Each feature is a tab, and Shopping is the first tab](../decisions/2026-12-01-feature-tabs-navigation.md)
