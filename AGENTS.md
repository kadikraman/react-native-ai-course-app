This app is a home superapp. It starts as a shopping list and grows into everything a household needs.

This is an Expo/React Native mobile application. Prioritize mobile-first patterns, performance, and cross-platform compatibility.

## Expo has changed — do not trust your training data

Expo ships breaking changes every SDK release. APIs you remember are likely renamed, moved, or removed. Before writing any code that touches an Expo, EAS, or React Native API:

1. Read the major version of the `expo` package in `package.json`.
2. Fetch the matching versioned docs: `https://docs.expo.dev/versions/v<major>.0.0/`
3. For anything else, fetch https://docs.expo.dev/llms.txt — an index of all Expo docs with corrections to common LLM misconceptions. Follow its links to the specific page you need; never answer from memory.

## Commands

Use `bunx` instead of `npx` if the project uses bun (`bun.lock` present).

```bash
npx expo install <package>  # ALWAYS use instead of npm/yarn/pnpm/bun add — resolves SDK-compatible versions
npx expo start              # start the dev server
npx expo lint               # lint
npx tsc --noEmit            # typecheck
npx expo-doctor             # diagnose dependency and config issues
npx expo install --fix      # fix incompatible package versions
```

Run lint and typecheck before declaring any task done.

## Navigation & Routing

- Use **Expo Router** for all navigation. Routes live in `src/app/` — every file there is a screen, `_layout.tsx` files define navigators. Keep non-route code (components, hooks, utils) outside `src/app/`.
- Import `Link`, `router`, and `useLocalSearchParams` from `expo-router`.
- Docs: https://docs.expo.dev/router/introduction.md

## Building with EAS

Use EAS to build, sign, and submit the app in the cloud (`eas build`, `eas submit`) and to ship over-the-air updates (`eas update`) — no local Xcode or Android Studio required. Run EAS CLI as `bunx eas-cli <command>` in Bun projects, or `npx eas-cli@latest <command>` otherwise; substitute that for bare `eas` in docs examples.
Docs: https://docs.expo.dev/eas/index.md

## Rules

- If `ios/` and `android/` directories do not exist, they are generated (Continuous Native Generation). Never create or edit them by hand — configure native behavior in `app.config.ts` and config plugins. The app has 3 variants (development, preview, production) chosen by `APP_VARIANT`; see `docs/decisions/2026-12-02-app-variants.md`.
- Expo Go only includes its bundled native modules. After adding a library with native code, the app needs a development build: `npx expo run:ios|android` locally, or `eas build --profile development`.
- Never run `eas env:pull`: it replaces `.env.local` and removes the Convex settings.
- Prefer recommended Expo modules over third-party libraries, and check your available skills before adding dependencies. Docs: https://docs.expo.dev/versions/latest/index.md

## Workflow

- After a UI change, check it yourself with `agent-device` on the iOS Simulator, in Expo Go. You can do this without asking. Use the simulator that already runs this project in Expo Go, and open Expo Go without `--relaunch`. To load a JS change, run `agent-device metro reload`: it reloads the app through my running dev server and does not restart the server. Take screenshots as proof.
- When a step needs a check on a physical phone, stop and ask me to do it, and say exactly what to look for. Do not boot a simulator or start an emulator unless I ask.
- Do not start or restart the dev server (`npx expo start`) unless I ask. I run it myself in my own terminal so I can scan the QR code.
- Commit after each plan step whose checks pass.
- Record each decision with real options in `docs/decisions/`, in the format that the app-plan skill uses.

## Deploying

Deploying means deploying the Convex functions to production, then exporting the whole web app, the screens and the API routes, and uploading it to Expo Hosting. There it runs at the production URL https://my-home-app.expo.app (for example, https://my-home-app.expo.app/ for the app and https://my-home-app.expo.app/api/ideas?topic=dinner for an API route).

Each push to `main` deploys automatically: the EAS workflow `.eas/workflows/deploy.yml` runs the steps below in the `production` EAS environment. The web deploy starts only after the Convex deploy succeeds. See `docs/decisions/2026-12-02-deploy-workflow.md`.

To deploy by hand, run these three commands, in this order:

```bash
npx convex deploy
npx expo export --platform web
eas deploy --prod --environment production
```

- `npx convex deploy` deploys the Convex functions to the production deployment. Do it first, so the web app never calls functions that are not deployed yet.
- `npx expo export --platform web` exports the web screens and the API routes to `dist/`.
- `eas deploy --prod --environment production` uploads them as the production deployment, and gives the app the environment variables from the `production` environment on EAS.

## Conventions

<!-- Fill in as we go. -->
