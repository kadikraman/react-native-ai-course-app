# Keep web.output "server"

Date: 2026-12-01
Plan: [005 Web support](../plans/005-web-support.md)

## Decision

The web app keeps `web.output: "server"` in `app.json`. Pages render on the server at request time, and the API routes stay in the same server.

## Context

The app needs an output mode for the web pages that also keeps the API routes. API routes need `server` or `static` output. Source: https://docs.expo.dev/router/web/api-routes.md

## Options considered

- `web.output: "static"` with `apiRoutes: true`: the HTML is made at build time, but the data of each household lives only on its device, so the HTML is only a loading screen. It gives no benefit and needs a config change.
- `web.output: "single"`: it cannot have API routes, so the Idea jar would stop working.

## Why this option

- It is the current setting, and API routes work with it. Source: https://docs.expo.dev/router/web/server-rendering/
- Expo Hosting supports server rendering, so a later deploy needs no change of mode.
- Cost: the screen code also runs on the server, so it must not use browser APIs when a module loads.
