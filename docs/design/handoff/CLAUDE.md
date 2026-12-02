# Instructions for Claude Code: implement the My Home design

This folder is the design handoff for the My Home app (Expo, React Native, iOS, Android and web).
Implement this design in the app repository. These instructions tell you what to read, in which order to work, and how to check the result.
All paths in this package are relative to this folder.

## 1. Read first

Read these files before you change code:

1. `README.md`: what is in this package.
2. `docs/appearance-and-themes.md`: the theme and mode model. Everything else depends on it.
3. `tokens/theme.ts` and `tokens/tokens.json`: the only source for colors, type, spacing, radius, sizes and motion.
4. `docs/screens.md`: each screen, its layout and all its states, with screenshot names.
5. `docs/components.md`: each component and its states.
6. `docs/layout-and-navigation.md`: phone, tablet and desktop web layouts, and navigation.
7. `docs/accessibility-and-motion.md`, `docs/copy.md`, `docs/assets-and-config.md`.

Open the screenshots in `design/screens/` when you build a screen. `design/index.html` shows all of them on one page.
The files in `design/html/` are static HTML mockups. Use them to read exact values (padding, sizes, colors). Do not copy their markup into the app.

## 2. Before you start

- Study the existing repository first: its folder structure, navigation (tabs), theme constants, storage for the user's name, the liquid sphere shader, and how native controls are used.
- The current theme constants use these names: `text`, `background`, `backgroundElement`, `backgroundSelected`, `textSecondary`, `accent`, `onAccent`, `danger`, `onDanger`. Keep these names. Add the new tokens from `tokens/theme.ts`. Do not rename existing tokens without a reason.
- Check the Expo SDK and React Native versions in `package.json`. Check the current docs for each API that this file names. APIs change between versions.
- If something in the design is not possible with the native controls, keep the native control, apply the design colors and size, and write down the difference. Do not build a custom control without asking.

## 3. Rules

- Use tokens only. Do not put a hex color, a font name or a font size directly in a component.
- Every screen must work in light mode and dark mode, and in all 3 themes (Denim, Terracotta, Plum). Denim is the default.
- Use the copy in `docs/copy.md`. Text marked **PROPOSED** is new copy from the designer. Use it, but list it in your summary so that the owner can approve it.
- Do not add features that are not in this package. The Decide feature (decider wheel) is part of this package. The navigation frames with Chores, Calendar, Bills, Meals and Notes are **examples only**. Make the tab list data-driven, but do not add those features.
- Touch targets are at least 44 x 44 pt. Text contrast is at least WCAG AA. Every motion has a reduce-motion version.
- Keep changes small and reviewable. Commit each phase separately if the user asks you to commit.

## 4. Work in this order

Each phase has acceptance checks. There are 9 phases. Finish and check a phase before you start the next one.

### Phase 1: tokens, fonts and the appearance model

- Add `tokens/theme.ts` to the app (for example as `constants/theme.ts`, or merge it into the existing theme file).
- Load the fonts of all 3 themes when the app starts, with `expo-font` and the `@expo-google-fonts/instrument-sans`, `@expo-google-fonts/figtree` and `@expo-google-fonts/manrope` packages. Keep the splash screen visible until the fonts are loaded. The TTF files in `assets/fonts/` are a fallback.
- Add two device settings: `appearance` (`automatic` | `light` | `dark`, default `automatic`) and `theme` (`denim` | `terracotta` | `plum`, default `denim`). Save them on the device, in the same storage as the user's name. They are not household data.
- Add a theme provider and a hook (for example `useTheme()`) that returns the resolved colors, fonts and scheme. See `docs/appearance-and-themes.md`.
- Make native UI follow the setting too (tab bar, alerts, keyboard). See section 4 of `docs/appearance-and-themes.md`.

Check: with a temporary switch, each of the 6 combinations (3 themes, light and dark) changes the colors and the font on all current screens. With `automatic`, the app follows the device.

### Phase 2: app icon, splash and favicon

> **Replaced by the owner (2026-12-01):** do not use the icon, splash and favicon files in this package. Use the "Under one roof" files in `../app-icon/assets/images/`, and follow `../app-icon/APP_ICON_SETUP.md`. The app mark in `assets/brand/` is also from the old icon; ask the owner before you use it.

- ~~Copy the files from `assets/icons`, `assets/splash` and `assets/web` into the app. Update the app config as `docs/assets-and-config.md` shows.~~

Check: the build shows the new icon (iOS light, dark and tinted; Android adaptive and themed) and the new splash in light and dark mode.

### Phase 3: Shopping (phone)

- Build the layout, item cards, add field, swipe to remove and the sphere header (`docs/screens.md`, section Shopping).
- Pass `sphereLiquid` and `sphereEmpty` to the shader. Add the 5 pt ring and the count pill.
- Build all states: empty, loading the list, loading the household, server error and long list (compact header).

Check: compare with `Shopping-light.png`, `Shopping-dark.png` and the 5 state screenshots.

### Phase 4: Idea jar (phone)

- Topic chips, idea card, and the 5 card states: idle, loading, ready, error, rate limited.

Check: compare with the `Idea-*.png` screenshots.

### Phase 5: Settings (phone)

- New section order: Your name, Your households, Join a household, Invite code, Appearance.
- The Join card is the prominent card with the accent tint.
- Leave and Delete move into the bottom of the Invite code card.
- New Appearance section: the mode control and the 3 theme rows. A change applies at once, with no reload.
- States: loading, server error, and all result messages.

Check: compare with `Settings-phone-light.png`, `Settings-phone-dark.png`, `Settings-loading.png`, `Settings-error.png` and `Settings-messages.png`.

### Phase 6: Name screen

Check: compare with `Name-light.png`, `Name-dark.png` and `Name-error.png`. The field has focus on open.

### Phase 7: web layout

- Replace the web pill tab bar with the top bar.
- Build the desktop layouts for Shopping, Idea jar, Settings and the Name screen. Make them fluid, with the breakpoints in `docs/layout-and-navigation.md`.
- Below 768 px, the web app uses the phone layout.
- Shopping on web uses item cards with avatars, in To get and Done groups, with the sphere centered in the left column. It does not use a table.
- Build the custom web confirmation dialog (it replaces `window.confirm`) and the hover Remove button on the item cards.

Check: compare at 390, 1024 and 1440 px wide with the `Web-*.png` and `Settings-desktop-*.png` screenshots. Use the keyboard only: you can reach and use every control, focus is visible, and the dialog traps focus and closes with Escape.

### Phase 8: Decide (decider wheel)

- Read `docs/screens.md` section 7, the Decider wheel parts of `docs/components.md` and `docs/accessibility-and-motion.md`, and the `Decide` section of `docs/copy.md`.
- Add the 4th tab, Decide, between Idea jar and Settings, on the phone and on web.
- Build the wheel list, the New wheel sheet, and the wheel screen with all its states. Then build the web layouts at 1024 and 1440 px.
- Draw the wheel with `react-native-svg`, and animate it with `react-native-reanimated`.
  > **Owner's plan (2026-12-02):** the app draws the wheel with Skia, not `react-native-svg`. See `../../decisions/2026-12-02-wheel-skia-confetti.md`. The look and the tokens are the same. Use `wheelSliceColor()` for the slice colors. The server picks the option before the spin starts, and the animation lands on it.
- Haptics: `expo-haptics` (selection feedback for ticks, notification success for the landing).

Check: compare with all `Decide-*.png` screenshots, in all 3 themes and both modes, and with reduce motion on.

### Phase 9: final check

- Test with large text: the largest Dynamic Type size on iOS, and the largest font scale on Android. Test browser zoom at 200%.
- Test with a screen reader: VoiceOver, TalkBack, and VoiceOver on web.
- Test with reduce motion on.
- Test all 3 themes in light mode and dark mode on each screen.
- List every place where the build differs from the design, and every PROPOSED copy string that you used.

## 5. Open questions for the owner

Ask the owner if one of these blocks you. Do not guess:

- Native button shape: the design uses pill buttons and 16 pt rounded fields. If the native SwiftUI or Compose controls in the app cannot take these shapes, should the phone keep the native shapes?
- The splash screen always uses Denim, because the app does not know the theme before it starts. Is this OK?
