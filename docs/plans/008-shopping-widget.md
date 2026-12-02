# 008 Shopping list widget

Status: in progress

## Done when

On an iPhone and on an Android phone, Kadi adds the "My Home" widget to the home screen. It shows "3 items left" for the current household. Kadi ticks one item in the app and goes to the home screen: the widget shows "2 items left". When Kadi ticks the last item, the widget shows "All done". A tap on the widget opens the app on the Shopping tab. After Kadi switches household in Settings, the widget shows the count of the new household.

Scope: one small widget on iOS (`systemSmall`) and one on Android (2x2). It shows the number of unticked items in the current household, with a label. Not in scope: Lock Screen widgets, item names, buttons in the widget, and updates while the app is closed (product call).

## Research

- Does expo-widgets work in Expo Go? No. It needs a development build. Source: https://docs.expo.dev/versions/v58.0.0/sdk/widgets/
- Can the widget get the count itself? No. Widget code runs in an isolated runtime, with no hooks, no async work and no imports. All data comes from the app through `updateSnapshot`. The widget cannot read Convex or AsyncStorage. Source: https://docs.expo.dev/versions/v58.0.0/sdk/widgets/ ("The 'widget' directive").
- What does each platform need? iOS uses `@expo/ui/swift-ui`, and on iOS 17 and later the root view needs `containerBackground(..., 'widget')`. Android needs `enableAndroid: true` and `android.package` (already in the uncommitted `app.json` change), and supports only a subset of `@expo/ui/jetpack-compose` (for example `Column`, `Text`, `background`). The widget function cannot use constants declared outside the function. Source: https://docs.expo.dev/versions/v58.0.0/sdk/widgets/
- Does the widget show before the first app launch? Yes, when `initialLayout` points to the widget file, for each platform. Source: https://docs.expo.dev/versions/v58.0.0/sdk/widgets/ (configurable properties).
- Can the count refresh while the app is closed? Only with `expo-background-task`, and iOS decides when it runs (often overnight). It cannot run on a simulator. The user decided that updates from the app are enough. Source: https://docs.expo.dev/versions/v58.0.0/sdk/background-task/
- Where does the count come from? From the `shoppingItems.list` query that `useShoppingList` (`src/hooks/use-shopping-list.ts`) already uses. Today only the Shopping tab (`src/app/index.tsx`) runs it, and other tabs can be open, so a sync component in the root layout runs the query and counts the unticked items.
- Is a build setup already there? Yes, uncommitted: `expo-dev-client`, `eas.json` with a `development` profile, and the bundle ID and package in `app.json`. The local `ios/` and `android/` folders exist and are gitignored.

## Steps

- [ ] 1. Prove the widget on both phones. Install `expo-widgets` with `npx expo install`. Add its config plugin with one widget, `ShoppingLeft`, with `initialLayout` for each platform. Add the widget layouts in `src/widgets/` (a SwiftUI layout for iOS and a Jetpack Compose layout for Android). Add a temporary button that sends a test number with `updateSnapshot`. Make a local development build for each platform with `npx expo run:ios` and `npx expo run:android` (the user runs them; see [Check the widget in local development builds](../decisions/2026-12-02-widget-local-development-builds.md)). Evidence: the user adds the widget on both phones and sees the number change after each tap on the test button, and a tap on the widget opens the app. This also proves the app group signing on EAS. (Built on 2026-12-02, together with step 2, because the user asked for parallel work: the real count replaces the test button, so there is no test button. `expo-widgets` 58.0.31 is installed and configured in the app config (now `app.config.ts`, see [Three app variants](../decisions/2026-12-02-app-variants.md)). `@expo/ui` went to 58.1.0, because `expo-widgets` brought its own copy of 58.1.0 and a native build can have only one. The layouts are `src/widgets/shopping-left-widget.ios.tsx` (SwiftUI) and `src/widgets/shopping-left-widget.android.tsx` (Compose), with the props in `src/widgets/shopping-left-types.ts`. Checked: `npx tsc --noEmit`, and `npx expo export` for iOS, Android and web. An EAS development build was started and then canceled, because the user wants to test with local builds. The EAS try showed that the widget extension `com.expokadi.my-home-app.ExpoWidgetsTarget` needs its own provisioning profile, which EAS cannot make in non-interactive mode. Not checked yet: the user's check on both phones.)
- [ ] 2. Sync the real count. Add `src/lib/shopping-widget.ts`, which does nothing on web (a `.web.ts` file) and in Expo Go (no native module). Add a `ShoppingWidgetSync` component inside `HouseholdProvider` in `src/app/_layout.tsx` that sends the count only when it changes. Remove the test button. Evidence: on the user's phones, add and tick items and go to the home screen; a change from a second device shows on the widget the next time the app is open. The app still opens in Expo Go on the simulator, and the web build still works. (Built on 2026-12-02: `src/lib/shopping-widget.ts` checks for the `ExpoWidgets` native module before it loads the widget, and does nothing on web. The web file is `src/widgets/shopping-left-widget.tsx`, a no-op, not a `.web.ts` file of the lib. `src/components/shopping-widget-sync.tsx` is mounted in `src/app/_layout.tsx`. It also sends the latest count when the app goes to the background, and it sends the light and dark colors of the chosen theme. The web export passes. Not checked yet: Expo Go on the simulator, and the user's check on both phones.)
- [ ] 3. States and look. No household yet ("Open My Home"), 1 item ("1 item left"), 0 items ("All done"), a household switch, and leaving a household. Light and dark mode on both platforms, and the tinted mode on iOS 18 and later. Colors come from the app's theme values, written inside the widget function. Evidence: the user's check on both phones, with photos or screenshots of each state.
- [ ] 4. Final check. Lint, `npx tsc --noEmit`, and `npx expo-doctor`. Evidence: the "Done when" check on both phones.

## Risks

- Xcode cannot sign the widget extension or the app group on the user's team. Handled in step 1.
- Code in a widget function uses a value from outside the function and fails at runtime. Handled in step 1, which runs the real layout on both phones.
- Importing `expo-widgets` breaks the app in Expo Go or on web. Handled in step 2 with a guarded module and a `.web.ts` file.
- The count is old when someone else changes the list while the app is closed. Accepted by the user; the count corrects itself the next time the app opens.
- The widget shows a household that this device left. Handled in step 3.
- A dev server that was running when `expo-widgets` was installed caches the widget file without the `'widget'` transform. The app then fails on open with "The 2nd argument cannot be cast to type String" in `createWidget`. This happened on 2026-12-02 in the iOS development build: the bytecode bundle came from Metro's cache, made by the `npx expo run:ios` dev server that started before the install. Fix: restart the dev server with `npx expo start --clear`.
- A `null` in the widget props makes the iOS app fail on open with "Exception in HostFunction". On iOS, `expo-widgets` saves the props in `UserDefaults`, which cannot store `NSNull` (the simulator log says "Attempt to set a non-property-list object"). Found on 2026-12-02: the props now use `hasHousehold: boolean` and a `remaining` number, never `null`.

## Assumptions and open questions

- Assumption: a tap on the widget opens the app on both platforms without a deep link. The Shopping tab is the first tab. Proved in step 1.
- Assumption: the Android Compose subset is enough for a number and a label. Proved in step 1.
- Open: the design handoff has no widget design. The plan uses the theme's background and text colors and a large number, unless the user asks for a design first.
- Note: AGENTS.md says to check UI in Expo Go on the simulator. This feature cannot run in Expo Go, so the checks in steps 1 and 3 are on the user's phones with a development build.

## Decisions

- [The widget count comes from the app only](../decisions/2026-12-02-widget-updates-from-app.md)
- [The widget is on iOS and Android](../decisions/2026-12-02-widget-ios-and-android.md)
- [The widget shows the count and a label](../decisions/2026-12-02-widget-count-and-label.md)
- [The widget shows the current household](../decisions/2026-12-02-widget-current-household.md)
- [Check the widget in local development builds](../decisions/2026-12-02-widget-local-development-builds.md) (replaces [Check the widget in EAS development builds](../decisions/2026-12-02-widget-eas-development-builds.md))
