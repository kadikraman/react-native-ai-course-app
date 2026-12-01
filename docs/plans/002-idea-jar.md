# 002 Idea jar

Status: in progress

## Done when

On a phone with Expo Go, connected to my dev server, I open the "Idea jar" tab. I see three buttons: "Dinner ideas", "Things to do with the kids" and "Seasonal home care tips", and no text box. I press "Dinner ideas", and one short dinner idea shows. I press "Give me another one" five times, and the idea changes each time and never shows the same idea two times in a row. I press "Seasonal home care tips", and the tip fits the current month for the northern hemisphere (for example, a winter tip in December).

Scope: one new tab with one screen, and one API route, `GET /api/ideas`, that returns a random idea from a built-in list. Not in scope: an AI provider, saved or favourite ideas, the southern hemisphere, a deploy to EAS Hosting, and the web version of the app.

## Research

- How do we define the route and read the query? Export a `GET(request)` function from a `+api.ts` file, and read query parameters with `new URL(request.url).searchParams`. A thrown error returns "500: Internal server error". Source: https://docs.expo.dev/router/web/api-routes.md
- Can the app in Expo Go call `/api/ideas` with a relative URL? Yes, in development: "Relative fetch requests automatically fetch relative to the dev server origin in development." A production build needs the server deployed and the `origin` option of the `expo-router` config plugin. Source: https://docs.expo.dev/router/web/api-routes.md
- Does the project need more config for API routes? No. "In SDK 58 and later, API routes are enabled by default with `web.output: "server"`", and `app.json` already has `web.output: "server"`. Source: https://docs.expo.dev/router/web/api-routes.md
- Are there runtime limits that matter for the route? The docs list "No dynamic imports" and code transpiled to CommonJS. The idea lists are plain static imports, so neither limit applies. Source: https://docs.expo.dev/router/web/api-routes.md
- Where does the screen go? In a new tab, because [Each feature is a tab, and Shopping is the first tab](../decisions/2026-12-01-feature-tabs-navigation.md) says each feature gets its own tab.
- What do the project files show? Expo SDK 58.1, `NativeTabs` in `src/components/app-tabs.tsx` with one tab and a PNG icon in `assets/images/tabIcons/home.png`, non-route code outside `src/app/`, universal `@expo/ui` `Button` in `src/components/shopping-list/add-item-form.tsx`, theme values in `src/constants/theme.ts`, npm (`package-lock.json`), and no tests.

## Steps

- [x] 1. Prove that the app reaches the route. Add `src/app/api/ideas+api.ts`. It reads `topic` (`dinner`, `kids` or `seasonal`), `month` (1 to 12, needed for `seasonal`) and `exclude` (the ID of the idea on screen). It returns `{ id, topic, text }`, or status 400 with an error message for a bad topic or month. Put the idea lists and the pick function in `src/lib/ideas.ts`, with a few sample ideas for each topic (see the built-in list and the exclude decisions). Add an "Idea jar" tab in `src/components/app-tabs.tsx`, with a lightbulb icon (built: the `sf` and `md` icon props of `NativeTabs.Trigger.Icon` with `lightbulb`, so no PNG files are needed), and a bare screen in `src/app/idea-jar.tsx` that fetches one dinner idea with a relative URL and shows it. Evidence: `curl "http://localhost:8081/api/ideas?topic=dinner"` returns an idea. `topic=nope` and `topic=seasonal&month=13` each return 400. With `exclude` set to one of two sample IDs, the response is always the other ID. On the phone in Expo Go, the "Idea jar" tab shows an idea from the dev server.
- [x] 2. Build the Idea jar screen. In `src/app/idea-jar.tsx`, show the heading "Idea jar", the three topic buttons, and below them an idea card with the idea text and a "Give me another one" button. Put the card in `src/components/idea-jar/idea-card.tsx` and the fetch in `src/hooks/use-idea.ts`. The screen sends the phone's local month and the ID of the idea on screen (see the month decision). Before the first press, the card says to pick a topic. While a request runs, the card shows a loading state. When a request fails, the card shows "Could not get an idea" and a "Try again" button. A response for an older request is ignored. Screen readers announce each new idea. Evidence: lint and type check pass. On the iOS Simulator in Expo Go, checked with `agent-device`, each topic button shows an idea and "Give me another one" changes it, with screenshots in light and dark mode. On the phone, I make the same check.
- [x] 3. Write the idea lists. About 20 dinner ideas, about 20 ideas for things to do with the kids, and 4 seasonal home care tips for each month, for the northern hemisphere. Each idea is one short sentence. Evidence: a curl loop over each topic and each month returns an idea every time, and with `exclude` set, never returns the excluded ID. Lint and type check pass.
- [ ] 4. Run the "done when" check and the edge cases. Evidence: the "done when" check passes on the phone. With airplane mode on, a press shows "Could not get an idea", and "Try again" works when airplane mode is off again. A fast press on one topic and then another shows an idea for the second topic. A long idea wraps and stays easy to read.

Each step ends with a commit when its checks pass.

## Risks

- A fast press on two buttons can let an older response replace a newer one. Handled in step 2: the screen ignores a response that is not for the latest request.
- The phone cannot reach the dev server, for example on a different network. Handled in step 2 with the error state, and proved in step 4.
- A topic or month with one idea makes "Give me another one" show the same idea. Handled in step 3: each topic and month has at least 4 ideas, and the route returns the excluded idea only when no other idea exists.
- The app calls the route only through the dev server, so a build without the dev server cannot get ideas. Not handled in this plan (see the dev server decision). A later plan deploys to EAS Hosting and sets `origin`.

## Assumptions and open questions

- Assumption: a relative `fetch` works in Expo Go on a physical phone, as the docs say for development. Proved in step 1.
- Assumption: the "current month" is the phone's local month. Proved in step 4 by the "done when" check of the seasonal tip.
- Open question: an AI provider can replace the built-in list later. The route keeps the same request and response shape, so the screen does not change. This plan does not decide the provider.

## Decisions

- [Ideas come from a built-in list in an API route](../decisions/2026-12-01-ideas-built-in-list-api-route.md)
- [Give me another one sends the current idea ID](../decisions/2026-12-01-idea-another-one-exclude.md)
- [Seasonal tips use the phone's month, northern hemisphere](../decisions/2026-12-01-seasonal-tips-phone-month.md)
- [The Idea jar uses the dev server only for now](../decisions/2026-12-01-idea-jar-dev-server-only.md)
