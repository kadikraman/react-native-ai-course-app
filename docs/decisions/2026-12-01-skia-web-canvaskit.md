# Load Skia on web with WithSkiaWeb

Date: 2026-12-01
Plan: [005 Web support](../plans/005-web-support.md)

## Decision

On web, `liquid-sphere.web.tsx` loads the sphere through `WithSkiaWeb` from `@shopify/react-native-skia`. A plain circle shows until CanvasKit is ready. The shader is made when the sphere first renders. A `postinstall` script runs `setup-skia-web` to copy `canvaskit.wasm` to `public/`, and git ignores that file.

## Context

Skia on web needs CanvasKit, a 7.7 MB WebAssembly file, before any Skia call. Today the shader module calls `Skia.RuntimeEffect.Make` when it loads, which on web is too early. Sources: https://docs.expo.dev/versions/v58.0.0/sdk/skia/ and `node_modules/@shopify/react-native-skia` (`scripts/setup-canvaskit.js`, `lib/module/web/WithSkiaWeb.js`).

## Options considered

- A plain circle with the count on web, and no Skia: the web app would lose the sphere, which is part of the Shopping screen.
- `LoadSkiaWeb` before the app renders: every screen would wait for the 7.7 MB file, also the Idea jar and Settings.
- Commit `public/canvaskit.wasm` to git: it adds 7.7 MB to the repository, and the file must change by hand when the package updates.

## Why this option

- Only the sphere waits for CanvasKit. The rest of the screen works at once.
- `postinstall` copies the file from the installed package, so the file always matches the package version.
