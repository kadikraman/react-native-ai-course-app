# Appearance and themes

## 1. The model

The user controls 2 settings in Settings > Appearance:

| Setting | Values | Default | Saved |
| --- | --- | --- | --- |
| `appearance` (shown as "Mode") | `automatic`, `light`, `dark` | `automatic` | On this device |
| `theme` | `denim`, `terracotta`, `plum` | `denim` | On this device |

- `automatic` follows the light or dark setting of the device.
- These are personal settings. Each member of the household can pick their own. They do not change the shared list.

The color scheme that the app uses:

```ts
scheme = appearance === 'automatic' ? deviceScheme : appearance
```

The colors that the app uses:

```ts
colors = { ...base[scheme], ...themes[theme][scheme] }   // getColors(theme, scheme) in tokens/theme.ts
```

## 2. What a theme changes

All themes share the warm base colors, the shapes, the spacing and the type scale. A theme changes only these:

| Token | What it is for |
| --- | --- |
| `accent` | Filled buttons, selected chips, ticked checkboxes, links, the "Current" label, the active tab |
| `accentPressed` | Pressed or hover state of filled and outlined buttons |
| `onAccent` | Text and icons on `accent` |
| `accentTint` | Background of the Join a household card |
| `danger`, `onDanger` | Remove, Leave, Delete and error messages |
| `sphereLiquid` | Liquid color of the sphere shader |
| font family | All text in the app |

Terracotta has a raspberry danger color (`#A21F45` light, `#F58CA6` dark), because its accent is close to red. Denim and Plum use the base danger red.

## 3. Base tokens (all themes)

| Token | Light | Dark | Use |
| --- | --- | --- | --- |
| `background` | `#F6F1E9` | `#1B1815` | Screen background |
| `backgroundElement` | `#FFFDF8` | `#262220` | Cards, item rows, fields on the Join card, tab bar glass |
| `backgroundSelected` | `#ECE4D6` | `#342E28` | Current household row, hover rows, pressed states, skeletons |
| `text` | `#2B2621` | `#F3ECE2` | Primary text |
| `textSecondary` | `#6B6056` | `#B8AB9A` | By-lines, helper text, labels, empty checkbox border |
| `separator` | `#E4DACB` | `#3B342D` | Lines, field borders, card border in dark mode |
| `sphereEmpty` | `#EFE7DA` | `#2E2924` | Empty part of the sphere |

The theme values are in `tokens/theme.ts`. All text pairs pass WCAG AA (4.5:1). This includes `textSecondary` on `background`, on `backgroundElement` and on `accentTint`, `accent` on both backgrounds, `onAccent` on `accent` and on `accentPressed`, and `danger` on both backgrounds.

## 4. Apply the setting to native UI

The colors in JS are not enough. Native parts (the tab bar, alerts, the keyboard, date pickers, the status bar) must also follow the setting.

- In the app config, set `userInterfaceStyle` to `automatic`. On Android this needs `expo-system-ui`. Check the current Expo docs.
- When `appearance` changes, override the native color scheme: `light` or `dark` forces that scheme, and `automatic` removes the override. React Native has `Appearance.setColorScheme()` for this. Its argument for "no override" changed between versions (`null` or `'unspecified'`). Check the React Native version in the app and use the value that version documents.
- Read the device scheme with `useColorScheme()`. Note that it returns the forced scheme while an override is active, so keep the user's `appearance` value in your own state.
- Status bar: dark content in light mode, light content in dark mode.

## 5. Fonts

| Theme | Font | Weights used |
| --- | --- | --- |
| Denim (default) | Instrument Sans | 400, 500, 600, 700 |
| Terracotta | Figtree | 400, 500, 600, 700 |
| Plum | Manrope | 400, 500, 600, 700 |

- Load all 3 fonts at app start, so that a theme change is instant.
- React Native needs one font family name per weight. Use `fontFiles[theme][weight]` from `tokens/theme.ts`. Map the weights like this: 400 to `regular`, 500 to `medium`, 600 to `semibold`, 700 to `bold`.
- The type scale (sizes, line heights, letter spacing) is the same in all themes.
- On web, the same font files work. The `@expo-google-fonts` packages load them for web too.

## 6. Splash screen and app icon

These do not change with the theme, because the theme is not known before the app starts. They use Denim on the base background. See `docs/assets-and-config.md`.

## 7. Settings UI

See `docs/screens.md`, section Settings > Appearance, and the screenshots `Settings-phone-light.png` and `Settings-desktop-light.png`.

- Mode control: a 3-segment control with Automatic, Light and Dark, each with an icon. The selected segment has the `backgroundElement` color, `text` color, weight 700 and a small shadow. The others are transparent with `textSecondary` text. The control background is `background` with a `separator` border. Use `accessibilityRole="radiogroup"`, and give each segment the `radio` role with a checked state.
- Theme rows (phone): 3 full-width rows, 68 pt tall. Each row has an "Aa" sample in the theme's own font and accent, the theme name and font name, 2 color dots (accent and sphere liquid), and a check mark on the selected row. The selected row has a 2 pt border in that theme's accent.
- Theme cards (desktop web): 3 cards in a grid, each at least 230 px wide. Each card has a preview (a large "Aa", a small sphere, a ticked row and an Add button in that theme), then a thin line, then the name, the font name and a "Default" tag on Denim.
- Each preview shows that theme in the current scheme.
- A change applies at once: colors, font and native UI. Use a 200 ms crossfade, or no animation when reduce motion is on.
