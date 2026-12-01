# Theme and mode are device settings

Date: 2026-12-01
Plan: [006 App design](../plans/006-app-design.md)

## Decision

Settings > Appearance has two settings: `appearance` (`automatic`, `light` or `dark`, default `automatic`) and `theme` (`denim`, `terracotta` or `plum`, default `denim`). The device saves both in AsyncStorage, next to the household and member IDs. A theme provider resolves the colors with `getColors(theme, scheme)` and calls `Appearance.setColorScheme` so that native UI follows the mode.

## Context

The design handoff (`docs/design/handoff/docs/appearance-and-themes.md`) adds a mode and 3 themes. Each member of a household can pick their own.

## Options considered

- Save the settings on the member in Convex: the setting would follow the member, but each device is one member already (see [Each device is one member](2026-12-01-member-per-device.md)), so it gives nothing, and the theme would wait for the network on start.
- Follow only the device scheme, with no mode setting: the design asks for a mode setting.

## Why this option

- The design says these are personal device settings that do not change the shared list.
- AsyncStorage already holds the device's IDs, so no new storage is needed.
- React Native 0.88 `Appearance.setColorScheme` takes `'light'`, `'dark'` or `'auto'` (`'auto'` removes the override). Source: `node_modules/react-native/Libraries/Utilities/Appearance.js`.
