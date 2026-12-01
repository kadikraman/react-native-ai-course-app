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

- [ ] 1. Build the Shopping screen with the list in memory only. Replace the template content in `src/app/index.tsx` with a screen built from universal `@expo/ui` components: a `TextInput` and an "Add" `Button` at the top, and a `List` of `ListItem` rows. Each row has a `Checkbox` in the `leading` slot and a remove `Button` in the `trailing` slot. Put the row in `src/components/shopping-list/shopping-list-item.tsx`. Evidence: `npx tsc --noEmit` passes. On the phone in Expo Go, I add three items, tick and untick one, and remove one. Each new item shows at the top. A ticked item moves to the bottom, and an unticked item moves back up. A tap on the checkbox does not remove the row, and a tap on the remove button does not tick it. The keyboard return key adds the item. Text is easy to read in light and dark mode.
- [ ] 2. Set up the checks. Run `npx expo lint` one time so that it creates the ESLint config, then fix any errors it reports. Run `npx expo-doctor`. Evidence: `npx expo lint`, `npx tsc --noEmit` and `npx expo-doctor` all pass.
- [ ] 3. Store the list on the phone. Install `expo-sqlite` with `npx expo install expo-sqlite`. Add `src/db/migrations.ts` with the `onInit` function that creates the `shopping_items` table (see the data model decision). Wrap the app in `SQLiteProvider` in `src/app/_layout.tsx`. Add `src/hooks/use-shopping-list.ts` that loads the items and does add, toggle and remove in the database. Change the Shopping screen to use the hook. Evidence: lint, type check and `expo-doctor` pass. On the phone, I add items, tick one, remove one, close Expo Go fully, open the project again, and the list is the same as before.
- [ ] 4. Make the Shopping tab the only tab. In `src/components/app-tabs.tsx`, rename the "Home" tab to "Shopping" and give it a cart icon. Remove the "Explore" tab, `src/app/explore.tsx`, and the template components that nothing uses after this change. Evidence: lint and type check pass. On the phone, the app opens on the Shopping tab, the tab bar shows "Shopping", and there is no "Explore" tab.
- [ ] 5. Run the "done when" check and the edge cases. Evidence: the "done when" check passes on the phone. An empty name or a name with only spaces adds nothing. A long name wraps or truncates and does not push the buttons off the screen. A list with no items shows a short empty message.

Each step ends with a commit when its checks pass.

## Risks

- A `Checkbox` and a `Button` inside one `ListItem` can catch each other's taps, or the row can catch them, on one platform. Handled in step 1. If it fails, the fallback is a `Pressable` row from React Native, or the SwiftUI `SwipeActions` on iOS only, and a new decision records the change.
- The universal `TextInput` uses `useNativeState`, so the code must read and clear the text in a way that is different from React Native's `TextInput`. Handled in step 1.
- A schema change later (for example, to add a quantity) can lose data on phones that already have the list. Handled in step 3: migrations use `PRAGMA user_version`, so each later change is a new numbered migration.
- `expo-sqlite` on web needs extra Metro and header setup, so the web version of the app can fail after step 3. Not handled in this plan because web is out of scope. A later plan for web must add the setup from the "Web setup" section of the `expo-sqlite` docs.
- With one tab, the tab bar can look empty. Handled in step 4: I check how it looks on the phone. The tab bar stays because more features come as more tabs.

## Assumptions and open questions

- Assumption: you check the app on one phone. If you have an iPhone and an Android phone, each device check in steps 1, 3 and 5 runs on both. Proved in step 1.
- Assumption: remove happens at once, with no "are you sure" prompt. Proved in step 1.
- Assumption: the same name can be on the list two times. Proved in step 5.
- Open question: a later plan will share the list with the household. The course moves data to a server in "Add a database". The local table in this plan is then a cache or a thing to migrate. This plan does not decide that.

## Decisions

- [Store the shopping list in expo-sqlite](../decisions/2026-12-01-local-storage-expo-sqlite.md)
- [Shopping items are rows in one SQLite table](../decisions/2026-12-01-shopping-item-data-model.md)
- [Ticked items go to the bottom, new items go to the top](../decisions/2026-12-01-shopping-list-order.md)
- [Build the shopping list UI with universal @expo/ui components](../decisions/2026-12-01-shopping-list-ui-expo-ui.md)
- [Each feature is a tab, and Shopping is the first tab](../decisions/2026-12-01-feature-tabs-navigation.md)
