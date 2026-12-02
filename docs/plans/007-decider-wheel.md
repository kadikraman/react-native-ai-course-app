# 007 Decider wheel

Status: in progress

## Done when

On an iPhone, Kadi opens the new **Decide** tab and makes a wheel named "Dinner" with 4 options. Sam's phone, in the same household, shows the same wheel; Sam adds a 5th option and it appears on Kadi's phone. Kadi taps **Spin**: the wheel spins, the phone taps lightly as each slice passes the pointer, and the wheel lands on one option with confetti and a success haptic. Sam's phone shows the result card, for example "Pizza, spun by Kadi", with confetti. With reduce motion on, there is no spin animation and no confetti; the result fades in. The same works in a desktop browser, without haptics.

Scope: a 4th tab "Decide" with a list of the household's wheels, a form to make a wheel, and a wheel screen (options, Spin, result). Web layouts from 768 px. Not in scope: everyone watching the same spin live (product call: others see only the result), wheel templates, option weights, and a spin history beyond the last result.

## Research

- Does haptic feedback work on all 3 platforms? `expo-haptics` supports Android, iOS and web. On web it uses the Web Vibration API, which needs browser support and vibration hardware; iPhone Safari has none, so the web gets no taps there. On iOS, haptics do nothing in Low Power Mode, when the user turned them off, or while the camera or dictation is active. `selectionAsync()` fits the ticks and `notificationAsync(Success)` fits the landing. Source: https://docs.expo.dev/versions/v58.0.0/sdk/haptics/
- How is the wheel drawn? `@shopify/react-native-skia` 2.14.0 is installed and "Included in Expo Go" (https://docs.expo.dev/versions/v58.0.0/sdk/skia/). It already runs on web through CanvasKit (see [Load Skia on web with WithSkiaWeb](../decisions/2026-12-01-skia-web-canvaskit.md)), so the wheel needs no new package.
- How does the wheel spin? `react-native-reanimated` 4.7.1 and `react-native-gesture-handler` are installed. A timed rotation with an ease-out curve can end on any angle, so the wheel can land on the slice that the server picked.
- Where is the data? In Convex, next to the shopping list, with the same checks: every function takes the household ID and the member ID, and checks the membership (see [Each device is one member](../decisions/2026-12-01-member-per-device.md)).
- Does the tab bar have room? The design allows up to 5 tabs on the phone before a "More" tab (`docs/design/handoff/docs/layout-and-navigation.md`). The tab list is data-driven in `src/constants/features.ts`, so a 4th tab is one entry and one route.

## Steps

- [x] 1. Prove the feel on a real phone. Build `src/components/decider/wheel.tsx`: a Skia wheel with 2 to 12 slices and the option names, a pointer, and a spin that lands on a given slice after a few turns. A haptic tick (`selectionAsync`) fires as each slice passes the pointer, limited to a rate that does not feel like a buzz, then a success haptic and Skia confetti on landing. With reduce motion: no spin, no confetti, a fade to the result. Show it on a temporary screen. Evidence: the user's check on a physical phone in Expo Go (a simulator has no haptics), and the same spin in the browser. (Built on 2026-12-02 in `src/components/decider/`, with a temporary panel at the bottom of the Idea jar. Checked on the iPhone 17 Pro simulator and in the browser: 4 and 12 slices, the spin lands on the chosen slice (the angle math passes 375 test cases), the other slices fade, confetti, and long names end with "…". The user's check on a physical phone in Expo Go passed on 2026-12-02: the spin and the haptic ticks feel good. This also proves that `expo-haptics` works in Expo Go.)
- [ ] 2. Data in Convex. A `wheels` table: household, name, options (label and who added it), and the last result (option, who spun, when). Functions: list, create, rename, delete, addOption, removeOption and spin, each with the household and member check. `spin` picks the option on the server. Limits: names and options up to 40 characters, 12 options. Evidence: the functions work from the app on two devices (the simulator and the browser), and a call with another household's member is refused.
- [ ] 3. The Decide tab and the wheel list. A new entry in `src/constants/features.ts`, a route `src/app/decide/` with the list, the empty state and a form to make a wheel. Evidence: simulator and browser screenshots.
- [ ] 4. The wheel screen. Options (add, remove), Spin (disabled with fewer than 2 options), the result card, and the result arriving on other devices with confetti. Evidence: spin on the simulator, and the browser shows "…, spun by …" with confetti.
- [ ] 5. Web layout. From 768 px: the wheel on the left, the options on the right; below 768 px the phone layout. Evidence: browser screenshots at 390, 1024 and 1440 px.
- [ ] 6. Apply the designer's handoff from `docs/design/decider-wheel-spec.md`. Evidence: comparison with the design screenshots.
- [ ] 7. Final check: reduce motion, VoiceOver (the result is read out loud), the largest text size, all 3 themes in light and dark, and the user's phone check. Evidence: screenshots and the user's check.

## Risks

- Haptic ticks feel like a buzz on a fast spin. Handled in step 1: a limit on the tick rate, and the user judges it on the phone.
- Long option names do not fit in a slice. Handled in step 1 (the slice text is shortened with "…") and step 2 (40 characters at most).
- Two people spin the same wheel at the same time. Handled in step 2: the latest result wins, and the card shows who spun.
- The step 1 work is done before the final design arrives. Handled in step 6: the wheel takes its colors and sizes from tokens, so the restyle is small.

## Assumptions and open questions

- Assumption: `expo-haptics` is available in Expo Go on SDK 58. Proved in step 1 on the user's phone.
- Assumption: Skia draws text along the slices well enough on web through CanvasKit. Proved in step 1 in the browser.
- Open: the wheel style and the slice colors come from the designer (`docs/design/decider-wheel-spec.md`).

## Decisions

- [Decider wheels are shared with the household](../decisions/2026-12-02-wheels-shared-household.md)
- [The server picks the spin result](../decisions/2026-12-02-wheel-result-server.md)
- [Several named wheels per household](../decisions/2026-12-02-several-named-wheels.md)
- [A new Decide tab](../decisions/2026-12-02-decide-tab.md)
- [Skia draws the wheel and the confetti](../decisions/2026-12-02-wheel-skia-confetti.md)
- [Haptics come from expo-haptics](../decisions/2026-12-02-wheel-haptics-expo-haptics.md)
