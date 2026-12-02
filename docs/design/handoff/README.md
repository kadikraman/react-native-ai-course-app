# My Home: design handoff

The final design for the My Home app (iOS, Android and web).

- **Direction:** warm "B" colors, with the "C" editorial layout on the web.
- **Themes:** 3 themes that the user picks in Settings. Denim with Instrument Sans is the default. Terracotta with Figtree and Plum with Manrope are the other 2.
- **Mode:** Automatic, Light or Dark. Automatic is the default.
- **Features:** Shopping, Idea jar, Decide (the decider wheel, wheel style A) and Settings.

> **App icon, splash and favicon (owner's decision, 2026-12-01):** the files in `assets/icons`, `assets/splash` and `assets/web` are replaced. Use the "Under one roof" files in [`../app-icon/`](../app-icon/APP_ICON_SETUP.md) instead.

## Contents

| Path | What it is |
| --- | --- |
| `CLAUDE.md` | Instructions for Claude Code: what to read, the build order, checks and open questions |
| `design/index.html` | A gallery of all frames. Open it in a browser. |
| `design/screens/*.png` | Screenshots of every final frame, at 2x |
| `design/html/*.html` | Static HTML mockups of the same frames, with exact values |
| `tokens/theme.ts` | Tokens for the app: colors per theme and mode, fonts, type scale, spacing, radius, sizes, motion |
| `tokens/tokens.json` | The same tokens as JSON |
| `docs/appearance-and-themes.md` | The theme and mode model, and how to apply it to native UI |
| `docs/screens.md` | Each screen, its layout and all its states |
| `docs/components.md` | Each component and its states |
| `docs/layout-and-navigation.md` | Breakpoints, web layout, and how navigation grows |
| `docs/accessibility-and-motion.md` | Accessibility rules, and the motion and reduce-motion specs |
| `docs/copy.md` | All text, with the new proposed text marked |
| `docs/assets-and-config.md` | The icon, splash and font files, and an app config example |
| `assets/` | App icons (iOS light, dark, tinted; Android adaptive and monochrome), splash images, web icons, the app mark (SVG), and fonts |

## How to use it with Claude Code

1. Copy this folder into the app repository, for example as `design/`.
2. Ask Claude Code: "Implement the design in `design/`. Start with `design/CLAUDE.md`."

Claude Code reads `CLAUDE.md` and works in 9 phases. It checks each phase against the screenshots.

## Notes

- The screenshots show the Denim theme. The other themes change only the accent colors, the danger color, the sphere liquid and the font. See the `Theme-tokens.png` sheet.
- The frames with Chores, Calendar, Bills, Meals and Notes show only how navigation can grow later. These features are not part of this design.
- Text marked PROPOSED in `docs/copy.md` is new copy that the owner has not approved yet.
