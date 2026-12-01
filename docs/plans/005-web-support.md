# 005 Web support

Status: done

## Done when

In a desktop browser, on the user's dev server, a new user types a name and sees the Shopping list with the liquid sphere and the three tabs. The browser joins the phone's household with its invite code. An item added in the browser shows on the phone in Expo Go. An item ticked on the phone shows as ticked in the browser. The Remove button removes an item in the browser. "Leave household" asks for confirmation before it leaves. The Idea jar shows an idea. After `npx expo export --platform web` and `npx expo serve`, the same browser checks pass on the exported build.

Scope: the name screen and the three tabs (Shopping, Idea jar, Settings), in a desktop browser and in a phone browser. Not in scope: a production deploy of the web app (product call by the user), offline support, and sign-in. Each browser is one member, the same as one phone, because AsyncStorage on web keeps its data in the storage of that browser.

## Research

- Does Skia work on web? Yes, after CanvasKit loads. The package exports `LoadSkiaWeb` and `WithSkiaWeb`. `WithSkiaWeb` loads CanvasKit, then loads the component with a lazy import. The `setup-skia-web` script copies `canvaskit-wasm/bin/full/canvaskit.wasm` (7.7 MB) to `public/` for Metro. Sources: "Web" in https://docs.expo.dev/versions/v58.0.0/sdk/skia/ and `node_modules/@shopify/react-native-skia` (`scripts/setup-canvaskit.js`, `lib/module/web/`). The Skia web docs page returned 404, so the package is the source. Today `src/components/shopping-list/liquid-sphere-shader.ts` calls `Skia.RuntimeEffect.Make` when the module loads, which on web is before CanvasKit is ready.
- Does `Alert.alert` work on web? No. In `react-native-web`, `Alert.alert()` is an empty function. Source: `node_modules/react-native-web/dist/exports/Alert/index.js`. "Leave household" and "Delete household data" in `src/app/settings.tsx` do nothing on web today.
- Do the universal `@expo/ui` components work on web? Yes. "On web, they're JS implementations using `react-dom` or `react-native-web`." Source: https://docs.expo.dev/versions/v58.0.0/sdk/ui/universal/
- Which tabs show on web? `src/components/app-tabs.web.tsx` replaces `NativeTabs` on web. It is still the template: one "Home" tab, the label "Expo Starter" and a "Docs" link. Its tab list has `position: 'absolute'` at the top, so it covers the screen headings. Source: the project files.
- Which web output mode? API routes need `server` or `static` output. `server` renders each page on the server at request time; `static` renders HTML at build time. With both modes, the screen code also runs on the server. Sources: https://docs.expo.dev/router/web/server-rendering/ and https://docs.expo.dev/router/web/api-routes.md
- Does the slosh work on web? Only when the browser has motion sensors. `useAnimatedSensor` reports `isAvailable: false` otherwise, and `useSlosh` then keeps the surface level. Source: `node_modules/react-native-reanimated/src/hook/useAnimatedSensor.ts`.
- Does reduce motion work on web? Yes. `AccessibilityInfo.isReduceMotionEnabled` reads the `prefers-reduced-motion` media query. Source: `node_modules/react-native-web/dist/exports/AccessibilityInfo/index.js`.
- Does the Idea jar fetch work on web? Yes. A relative fetch from the browser goes to the same origin, which is the dev server in development. Source: https://docs.expo.dev/router/web/api-routes.md

## Steps

- [x] 1. Make the app load in a browser. Add `src/components/shopping-list/liquid-sphere.web.tsx`, which loads the sphere through `WithSkiaWeb` and shows a plain circle until CanvasKit is ready. Make the shader when the sphere first renders, not when the module loads. Add a `postinstall` script that runs `setup-skia-web`, and add `public/canvaskit.wasm` to `.gitignore`. Make sure that server rendering does not fail at the Convex client or at Skia. Evidence: http://localhost:8081 on the user's dev server opens in the built-in browser and shows the name screen, with no errors in the console or in the dev server log. After a name, the sphere shows liquid with moving waves. Lint and type check pass. (Passed on 2026-12-01: the name screen and the sphere load with no console errors. The SkSL shader and the Reanimated uniforms work with CanvasKit. The phone still shows the sphere in the iOS Simulator.)
- [x] 2. Fix the web tabs and the layout. `src/components/app-tabs.web.tsx` shows Shopping, Idea jar and Settings, with no template label and no Docs link. The screens get top space so that the tab list does not cover the headings, and each screen is a centered column about 600 px wide. The root layout uses the hydration-safe `useColorScheme` from `src/hooks/use-color-scheme`. Evidence: screenshots at desktop width and phone width, in light and dark mode. No hydration warning in the console. (Passed on 2026-12-01: desktop and phone widths, light and dark mode, and a direct load of `/settings` show no hydration warning.)
- [x] 3. Add confirm dialogs on web. Add a confirm helper in `src/lib/` with a `.web.ts` version that uses `window.confirm` and `window.alert`, and use it in `src/app/settings.tsx` for "Leave household", "Delete household data" and their error messages. Evidence: in the browser, Cancel keeps the household, and OK leaves it. (Passed on 2026-12-01: Cancel keeps the household, OK leaves it. The phone still shows its native alert.)
- [x] 4. Add a Remove button on web. On web, each row in `src/components/shopping-list/shopping-list-item.tsx` shows a Remove button at its right end and has no swipe. The phone keeps the swipe. Evidence: in the browser, add, tick and remove an item. In Expo Go on the phone, the swipe still shows Remove. (Passed on 2026-12-01: Remove deletes only its item. The swipe still shows Remove in the iOS Simulator.)
- [x] 5. Check the forms and the Idea jar on web. In the add item, name and join forms, the Enter key submits and the field clears. The Idea jar gets ideas from `/api/ideas`. Evidence: each action works in the browser, and very fast presses in the Idea jar show the wait time from a 429. (Passed on 2026-12-01: Enter submits the add item, name and join forms. The Idea jar shows an idea, and a 429 shows "Too many ideas. Try again in 1 second.")
- [x] 6. Run the "done when" check with the browser and the phone. Then run `npx expo export --platform web` and `npx expo serve`, and repeat the browser part on the exported build. Evidence: browser screenshots, and the user's check on the phone. (Passed on 2026-12-01 with the iOS Simulator in place of the phone: join, add, tick and remove sync both ways, on the dev server and on the exported build served on port 8082. The user checked the sphere, the swipe and the native alert on a physical phone in Expo Go.)

## Risks

- The Convex client or other code fails during server rendering. Handled in step 1.
- The 7.7 MB CanvasKit file makes the first load slow. Handled in step 1: the sphere shows a plain circle until CanvasKit loads, and the rest of the screen works at once.
- The color scheme on the server is different from the browser, and React reports a hydration error. Handled in step 2.
- The universal `@expo/ui` `TextInput` on web does not support `clear()` or `onSubmitEditing`. Handled in step 5, with a web fallback if needed.
- A web change breaks the phone. Handled in steps 4 and 6 with checks in Expo Go.

## Assumptions and open questions

- Assumption: SkSL runtime effects and Reanimated shared values as uniforms work with the full CanvasKit build. Proved in step 1.
- Assumption: the Convex client can be made during server rendering without a crash. Proved in step 1.
- Open: a production deploy of the web app comes in a later plan. Until then, the deploy rules in `AGENTS.md` stay as they are.

## Decisions

- [Keep web.output "server"](../decisions/2026-12-01-web-output-server.md)
- [Load Skia on web with WithSkiaWeb](../decisions/2026-12-01-skia-web-canvaskit.md)
- [Confirm with window.confirm on web](../decisions/2026-12-01-web-confirm-dialogs.md)
- [A Remove button on web](../decisions/2026-12-01-web-remove-button.md)
- [A centered column on wide windows](../decisions/2026-12-01-web-centered-column.md)
- [Web is checked locally, and deployed later](../decisions/2026-12-01-web-local-only.md)
