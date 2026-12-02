# Design

| Path | What it is |
| --- | --- |
| [design-spec.md](design-spec.md) | The brief that we gave to Claude Design |
| [handoff/](handoff/README.md) | The final design from Claude Design: screens, tokens, components, copy and fonts. Start with [handoff/CLAUDE.md](handoff/CLAUDE.md) when you implement it. |
| [decider-wheel-spec.md](decider-wheel-spec.md) | The brief for the decider wheel feature (plan 007) |
| [app-icon/](app-icon/APP_ICON_SETUP.md) | The "Under one roof" app icon, favicon and splash images, with setup steps |

## App icon

Use the "Under one roof" files in `app-icon/`. They replace the icon, splash and favicon files in `handoff/assets/` (owner's decision, 2026-12-01).

Before you follow `app-icon/APP_ICON_SETUP.md`, note:

- `app.json` sets `ios.icon` to an Icon Composer directory (`./assets/expo.icon`). Step 5 of the setup guide says to ask the owner before you replace it.
- The app has no `ios/` or `android/` folders (Continuous Native Generation), so step 7 needs no prebuild.
- The AGENTS.md rule applies: install packages with `npx expo install`.
