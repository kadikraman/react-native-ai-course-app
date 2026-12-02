# EAS Update with one channel per build profile

Date: 2026-12-02

## Decision

The app uses `expo-updates` (~58.0.23) and EAS Update. `app.config.ts` has the values that `eas update:configure` gave:

- `updates.url`: `https://u.expo.dev/80020964-c476-4e6d-a7d1-1fc9f77a6bd4`
- `runtimeVersion.policy`: `appVersion`

`eas update:configure` added a channel to each build profile in `eas.json`: `development`, `preview` and `production`. Each channel has the same name as its profile.

## Context

The user wants to send JS, style and asset changes to installed builds without a new store build. The app config is dynamic (`app.config.ts`), so the CLI cannot write it. The CLI printed the values, and they were added by hand. Source: https://docs.expo.dev/eas-update/getting-started.md

## Options considered

- `runtimeVersion` policy `fingerprint`: EAS calculates the runtime version from the native code, so a native change always gets a new runtime version. It is safer, but the runtime version is a hash that is harder to read, and the CLI did not suggest it.
- A fixed runtime version string: it is easy to forget to change after a native change.
- `appVersion` (the CLI default): the runtime version is `version` in `app.config.ts`.

## Why this option

`appVersion` is the CLI default and is easy to read. The channels follow the existing build profiles, so each app variant gets its own updates. Source: https://docs.expo.dev/eas-update/runtime-versions.md

## Consequences

- `expo-updates` has native code. Builds made before this change cannot get updates. New development, preview and production builds are necessary.
- `version` is `1.0.0`. `appVersionSource: remote` with `autoIncrement` changes only the build number, not `version`. After each native change (a new native library, an SDK upgrade, a config plugin change), raise `version` before the next build. If not, an update for the new native code can reach old builds and break them.
- Publish with an explicit channel and EAS environment, for example `npx eas-cli@latest update --channel preview --environment preview --message "..."`.
- A release build can need up to two cold launches to show a new update: one to download it, one to run it.
