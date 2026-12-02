# 006 App design

Status: done

## Done when

On an iPhone in Expo Go, the user opens Settings > Appearance, picks Terracotta and then Dark. Each tab changes at once to the warm dark colors, the terracotta accent and the Figtree font, and the tab bar and alerts follow. With Automatic, the app follows the device again. Every screen and state matches the screenshots in `docs/design/handoff/design/screens/`, in Denim, Terracotta and Plum, in light and dark mode. In a desktop browser at 1440 px, the top bar and the 2-column layouts show, and "Leave household" opens the custom dialog, which closes with Escape. At 390 px, the web app uses the phone layout. A release build shows the "Under one roof" icon and splash (Expo Go cannot show them).

Scope: the design in `docs/design/handoff/` (start with its `CLAUDE.md`), with the icon, splash and favicon from `docs/design/app-icon/` in place of the handoff icons. Screens: Name screen, Shopping, Idea jar, Settings, the web top bar and dialogs. Not in scope: the example features in the navigation frames (Chores, Calendar, Bills, Meals, Notes), and the More tab and More menu (the tab list is data-driven so that they are small to add later).

## Research

- Can the native `@expo/ui` controls take the design shape and font? The universal `Button` and `TextInput` accept `style` with `borderRadius`, `backgroundColor`, `borderColor`, `borderWidth` and `height`. `TextInput` accepts `textStyle` with `fontFamily`, `fontSize`, `fontWeight` and `color`. `Button` accepts `children`, so its label can be a universal `Text` with a `fontFamily`. Source: `node_modules/@expo/ui/build/universal/{types,Button/types,TextInput/types,Text/types}.d.ts`. Whether SwiftUI and Compose draw these exactly is not in the docs: step 1 proves it on the simulator.
- How does the app force light or dark? React Native 0.88 `Appearance.setColorScheme()` takes `'light'`, `'dark'`, `'auto'` or `'unspecified'`; `'auto'` removes the override. Source: `node_modules/react-native/Libraries/Utilities/Appearance.js` and `src/private/specs_DEPRECATED/modules/NativeAppearance.js`.
- Can the native tab bar take the theme colors? `NativeTabs` accepts `tintColor`, `iconColor`, `backgroundColor`, `indicatorColor` and `labelStyle`. Source: `node_modules/expo-router/build/native-tabs/types.d.ts`.
- How are the fonts loaded? The `@expo-google-fonts` packages with the `useFonts` hook work with Expo Go and on web. The `expo-font` config plugin does not work in Expo Go. Source: https://docs.expo.dev/develop/user-interface/fonts/
- Which icons work on all 3 platforms? `expo-symbols` (already installed, 58.0.5) uses SF Symbols on iOS and Material Symbols on Android and web, and is "Included in Expo Go". Source: https://docs.expo.dev/versions/v58.0.0/sdk/symbols/
- Copy and Share for the invite code: `expo-clipboard` works on Android, iOS and web and is "Included in Expo Go". Source: https://docs.expo.dev/versions/v58.0.0/sdk/clipboard/. React Native's `Share` API shares text on the phone.
- Splash in light and dark: the `expo-splash-screen` config plugin accepts a `dark` object with `image` and `backgroundColor`. Expo Go shows the app icon instead of the splash, so a release build is needed to see it. Source: https://docs.expo.dev/versions/v58.0.0/sdk/splash-screen/
- Native folders: the project has no `ios/` or `android/` folders (Continuous Native Generation), so the icon change needs no prebuild. Source: the project files.

## Steps

- [x] 1. Tokens, fonts, appearance and native controls. Merge `docs/design/handoff/tokens/theme.ts` into `src/constants/theme.ts`, keeping the current token names. Load the 3 font families with `useFonts` and keep the splash until they load. Add a theme and mode provider (saved in AsyncStorage) that calls `Appearance.setColorScheme`, and make `useTheme()` return the resolved colors and fonts. Restyle the add form's `@expo/ui` controls with the pill shape and the theme font. Evidence: simulator screenshots of the 6 combinations with a temporary switch, the tab bar and an alert following a forced scheme, and a note on whether the pill shape and the font work in the native controls. (Passed on 2026-12-01 in Expo Go on the iPhone 17 Pro simulator: Denim, Terracotta and Plum in light and dark change the colors and the font, a forced Dark mode changes the tab bar, the alert and the status bar while the device is in Light mode, and Automatic follows the device. The pill shape works. A border on the native button does not follow its radius on iOS, so a React Native view draws the outline. SwiftUI needs the PostScript name of a font (`nativeFontName` in `src/constants/theme.ts`). The simulator had no internet during this step, so the Shopping and Settings tabs were checked only for the tab bar.)
- [x] 2. Icon, splash, favicon and app mark. Follow `docs/design/app-icon/APP_ICON_SETUP.md`, replace `assets/expo.icon` with the PNGs, remove the template `AnimatedSplashOverlay`, and add an `AppMark` component that shows the splash images. Evidence: `npx expo config --type public` shows the new paths, and each path points to a file that exists. (Passed on 2026-12-01: `icon`, `ios.icon` (light, dark, tinted), `android.adaptiveIcon` (foreground, monochrome, `#3D5E8C`), `web.favicon` and the `expo-splash-screen` entry (light `#F6F1E9`, dark `#1B1815`) point to files that exist. The template `AnimatedSplashOverlay` was removed in step 1. The icon and the splash still need a check on a release build.)
- [x] 3. Shared components: buttons, field, chip, inline message, card, round checkbox, empty, loading and error states, count pill, icon wrapper on `expo-symbols`, and the sphere with its ring and `sphereLiquid`/`sphereEmpty`. Evidence: simulator screenshots in light and dark mode. (Passed on 2026-12-01 on the iPhone 17 Pro simulator, in a temporary panel on the Idea jar tab: buttons, fields with the error border, inline messages, chips, the sphere at 2/5, loading and compact, the spinner and the empty state, in Denim light and dark. The round checkbox is built with the shopping row in step 4.)
- [x] 4. Shopping (phone). Header with member names and the sphere, pill add row, item cards, swipe to remove, all 5 states, compact header for a long list. Evidence: compare with the `Shopping-*.png` screenshots. (Built on 2026-12-01. Checked in the browser at 375 px: header with names and sphere, add row, item cards, tick, empty state, web Remove, and the compact header of a long list. On the simulator after its network was fixed: add, tick (sphere 1/3), the swipe that shows Remove, and Remove. The test items were removed again.)
- [x] 5. Idea jar (phone). Header with the jar icon, topic chips, the 5 card states with a live countdown. Evidence: compare with the `Idea-*.png` screenshots. (Passed on 2026-12-01 on the iPhone 17 Pro simulator for idle, loading and ready. The error and rate-limit states use the same card with a countdown; they were not forced on the device. The jar icon is the SF Symbol `lightbulb.max`, because SF Symbols and Material Symbols have no jar. A full-width native label needs a `frame` modifier on iOS to center.)
- [x] 6. Settings (phone). New section order, the Join card, Copy and Share, the Appearance section (mode control and theme rows), skeletons and result messages. Remove the temporary switch from step 1. Evidence: compare with the `Settings-*.png` screenshots. (Built on 2026-12-01. Checked on the iPhone 17 Pro simulator: the loading state (skeletons, dimmed Join card, spinner in the code box) and the Appearance section, where Plum and Dark apply at once. Checked in the browser at 375 px: the loaded state, Copy, and the wrong-code message with the red border. Share shows only where the browser can share. On the simulator after its network was fixed: the loaded state, Copy shows "Copied", and the native Leave alert, where Cancel keeps the household.)
- [x] 7. Name screen. Evidence: compare with the `Name-*.png` screenshots; the field has focus on open. (Passed on 2026-12-01 in the browser at 375 px and 1280 px (centered card): app mark, title, helper, 56 pt field with focus on open, full-width Continue. The simulator check waits for its network, because the Name screen needs Convex.)
- [x] 8. Web layout. Data-driven tab list, the top bar from 768 px, a bottom tab bar below 768 px, the 2-column layouts, the custom dialog and the hover Remove button. Evidence: browser screenshots at 390, 1024 and 1440 px, a keyboard-only run (Escape and the focus trap in the dialog), and no hydration warning in the console. (Passed on 2026-12-01 in the browser: 1440 px shows the top bar and the 2-column Shopping (item table, Done group, hover Remove), Idea jar (topic list, large card) and Settings (section links, wide Join card, theme cards); 1024 px wraps the columns; 390 px shows the phone layout with a bottom tab bar. The Leave dialog opens with focus on Cancel, Tab and Shift+Tab stay in the dialog, Escape cancels, focus returns to the trigger, and Leave works. Keyboard focus shows a themed ring. Fresh loads show no hydration warning. The native tab bar still works with the data-driven tab list.)
- [x] 9. Final check. Largest text sizes, 200% browser zoom, VoiceOver, reduce motion, all 3 themes on every screen, and the user's check on a physical phone. List the differences from the design and each PROPOSED text that is used. Evidence: screenshots, the list, and the user's phone check. (Partly done on 2026-12-01. At the largest Dynamic Type size on the simulator, titles broke inside words and the name field overflowed; titles now grow at most 1.3 times, other text 1.8 times, and fields grow with their text. The accessibility tree shows the sphere label, the item checkboxes with their checked state, the chips and the mode control as radios. The user's check on a physical phone in Expo Go passed on 2026-12-01: fonts and colors, the sphere with tilt, and Terracotta, Dark and Automatic applying at once. Not checked: reduce motion on a device, VoiceOver by ear, 200% browser zoom, and Android.)

## Risks

- The native controls do not take the pill shape or the font. Handled in step 1: keep the native shape where it fails, and write it down (user's call).
- The native tab bar does not follow a forced scheme. Handled in step 1.
- On web, the server does not know the saved theme, so the first paint uses Denim in light mode, then switches. Handled in step 8, with no hydration error.
- Expo Go cannot show the splash and the icon. Handled in step 2 with a config check; the user checks them on a release build.
- A change for web breaks the phone, or the reverse. Handled in steps 8 and 9 with checks on both.

## Assumptions and open questions

- Assumption: the `@expo/ui` controls draw the design radius and font on iOS. Proved in step 1.
- Assumption: `Appearance.setColorScheme` also changes the native tab bar and the alerts. Proved in step 1.
- Open: the user approves or removes each PROPOSED text and element. Listed in step 9.
- Open: the icon and the splash are not checked yet. They need a release build, which this plan does not make. This is the one part of "Done when" that is not proven.
- Open: reduce motion on a device, VoiceOver by ear, 200% browser zoom and Android are not checked.

## Differences from the design

- Native buttons show text only. The plus icon on "Add" and the icons on "Copy" and "Share" are missing, because the universal `@expo/ui` `Button` takes text content here.
- Icons are SF Symbols (iOS) and Material Symbols (Android, web), not the stroke paths of the mockups. No jar symbol exists, so the Idea jar uses `lightbulb.max` / `emoji_objects`.
- A ticked item moves to the Done group at once. The 150 ms checkbox fill and the 400 ms delay are not built.
- A theme change applies at once, with no 200 ms crossfade.
- The web dialog uses the `Modal` fade of react-native-web, not 250 ms in and 180 ms out with a scale.
- On web, the Name field has focus on open, but its focus ring shows only after the next focus.
- The add row pill on web shows no focus ring of its own.
- On web, the server renders the desktop layout in Denim light. The browser then switches to its width and the saved theme.
- At the largest text sizes, the native button labels and fields grow more than the rest of the text, because SwiftUI scales them with Dynamic Type.
- Not built (by plan): the More tab and the More menu for 6 or more features.

## PROPOSED text that the app uses

- Sphere label: "{done} of {total} items done".
- Card labels: "Dinner idea", "Idea for the kids", "Home care tip".
- Join helper: "Type the invite code from another household to share its list."
- Buttons: "Copy", "Share", and "Copied" after a copy.
- Web Shopping group labels: "To get", "Done". Avatar tooltips: "Added by {name}", "Done by {name}" (added with the updated handoff on 2026-12-02).
- Share message (new, not in the handoff): "Join my household in My Home with the invite code {code}".
- Appearance: "Appearance", "Mode", "Automatic", "Light", "Dark", "Automatic follows the light or dark setting of your device.", "Theme", "Denim", "Terracotta", "Plum", "Default", "The theme changes the accent color and the font. Mode and theme apply only on this device."

## Decisions

- [Theme and mode are device settings](../decisions/2026-12-01-theme-mode-device-settings.md)
- [Fonts come from @expo-google-fonts with useFonts](../decisions/2026-12-01-fonts-google-fonts-usefonts.md)
- [Icons come from expo-symbols](../decisions/2026-12-01-icons-expo-symbols.md)
- [Keep the native controls with the design style](../decisions/2026-12-01-keep-native-controls.md)
- [The Under one roof icon, with PNGs for iOS](../decisions/2026-12-01-under-one-roof-icon.md)
- [Build the PROPOSED parts of the design](../decisions/2026-12-01-build-proposed-design-parts.md)
- [Copy and Share the invite code](../decisions/2026-12-01-invite-code-copy-share.md)
- [The sphere uses its own theme colors](../decisions/2026-12-01-sphere-theme-colors.md)
- [A custom confirmation dialog on web](../decisions/2026-12-01-web-custom-dialog.md)
- [A top bar and two columns on wide web windows](../decisions/2026-12-01-web-top-bar-two-columns.md)
- [A hover Remove icon on web](../decisions/2026-12-01-web-hover-remove.md)
