# Three app variants with their own names and IDs

Date: 2026-12-02

## Decision

The app config moves from `app.json` to `app.config.ts`. `APP_VARIANT` picks one of 3 variants:

| Variant | Name | iOS bundle ID | Android package | Scheme |
| --- | --- | --- | --- | --- |
| development | My Home (Dev) | `com.expokadi.my-home-app.dev` | `com.expokadi.myhomeapp.dev` | `myhomeapp-dev` |
| preview | My Home (Preview) | `com.expokadi.my-home-app.preview` | `com.expokadi.myhomeapp.preview` | `myhomeapp-preview` |
| production | My Home | `com.expokadi.my-home-app` | `com.expokadi.myhomeapp` | `myhomeapp` |

Without `APP_VARIANT`, or with an unknown value, the app is production. Each `eas.json` build profile sets `env.APP_VARIANT` to its own name. The EAS environments also have `APP_VARIANT` with the same values. Locally, `.env.local` sets `APP_VARIANT=development`, so `npx expo start`, `prebuild` and `run:ios|android` give the development variant.

The `expo-widgets` extension and app group follow the bundle ID (`<bundle ID>.ExpoWidgetsTarget`, `group.<bundle ID>`). The `expo-dev-client` plugin adds the Expo CLI QR code scheme only in the development variant. The web name stays "My Home" in every variant, because there is one web deployment.

## Context

The user wants the development, preview and production apps on one device at the same time, with separate names and IDs. Each variant needs its own application ID or bundle identifier. Source: https://docs.expo.dev/build-reference/variants/

## Options considered

- Only development and production, as in the guide's example: the user asked for a separate preview variant too.
- `APP_VARIANT` only from the EAS environments, not in `eas.json`: EAS CLI also reads the app config on this computer, where `.env.local` sets `development`. An explicit `env` in each profile makes the variant of a build clear and is what the guide shows.
- Android flavors and iOS schemes in the native projects: the native folders are generated (Continuous Native Generation), so changes there would be lost. The guide gives this way only for projects without CNG.
- The same URL scheme in all variants: two installed variants would both answer `myhomeapp://` links.

## Why this option

It follows the guide for CNG projects, keeps one config file, and needs no native code. Source: https://docs.expo.dev/build-reference/variants/

## Consequences

- The new bundle IDs and packages need new credentials. The first EAS build of a new variant must run in interactive mode, to make the provisioning profiles for the app and the widget extension. Local Xcode builds need the signing team for both targets.
- To switch the variant of local native folders, run `APP_VARIANT=<variant> npx expo prebuild --clean` before `npx expo run:ios|android`.
- The variants use the same icons. A different icon per variant is not in scope.
