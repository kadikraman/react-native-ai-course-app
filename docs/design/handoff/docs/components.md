# Components

Screenshots: `Comp-buttons.png`, `Comp-lists.png`, `Comp-sphere.png`, `Comp-nav.png`, `Foundations.png`.
Each component must work in light mode and dark mode, and in all 3 themes.

## Buttons

All buttons are pills (radius 999). Text is 17 pt weight 700 (16 pt in dense places). Height is 48 pt (52 pt for main actions, 44 pt minimum).

| Kind | Default | Pressed / hover | Focused | Disabled | Loading |
| --- | --- | --- | --- | --- | --- |
| Filled | `accent` fill, `onAccent` text | `accentPressed` fill | Default plus focus ring | `backgroundSelected` fill, `textSecondary` text | Spinner in `onAccent`, same width |
| Outlined | 1.5 pt `accent` border, `accent` text | `accentPressed` border and text, `backgroundSelected` fill | Default plus focus ring | `separator` border, `textSecondary` text | Spinner in `accent` |
| Text | `accent` text | `accentPressed` text, `backgroundSelected` fill | Default plus focus ring | `textSecondary` text | Spinner |
| Danger text | `danger` text | `backgroundSelected` fill | Default plus focus ring | `textSecondary` text | Spinner |
| Danger filled (web dialog) | `danger` fill, `onDanger` text | 90% opacity | Default plus focus ring | n/a | n/a |
| Quiet (dialog Cancel) | `backgroundSelected` fill, `text` | Darker by 4% | Default plus focus ring | n/a | n/a |

Focus ring: 2 pt gap in the background color, then a 2 pt `accent` ring (CSS: `box-shadow: 0 0 0 2px <bg>, 0 0 0 4px <accent>`). On web, show it for keyboard focus only (`:focus-visible`).

On the phone, buttons are native controls. Apply the colors and the height. The pill shape is custom: if the native control cannot take it, see the open question in `CLAUDE.md`.

## Text field

- 48 pt tall (52 to 56 pt for main fields), radius 16, 17 pt weight 600, placeholder in `textSecondary`.
- States: placeholder, focused (2 pt `accent` border and a 4 pt ring of `accent` at 20%), filled, error (2 pt `danger` border, plus an inline message), disabled (`backgroundSelected` fill, dashed border).
- The invite code field uses capital letters, letter spacing 2, and no autocorrect.
- Each field has a label. When the label is not visible, use `accessibilityLabel` or `aria-label`.

## Round checkbox

- 26 pt. Empty: 2 pt `textSecondary` border. Ticked: `accent` fill with a check mark in `onAccent` (stroke 2.6).
- The whole row is the touch target (44 pt minimum). Pressed: `backgroundSelected` behind the row.
- Do not use color as the only signal: a ticked item also has the check mark and the struck-through name.

## Item row (Shopping)

- Phone: a card, radius 20, `backgroundElement`, the card shadow in light mode, a `separator` border in dark mode. Padding 12/16, min height 56, gap 14.
- Content: the checkbox, the name (17/22, weight 600, at most 2 lines), and the by-line (13/18, `textSecondary`): "Added by Kadi", or "Added by Kadi · Done by Sam".
- Ticked: the name is struck through, in `textSecondary`.
- A tap anywhere on the row ticks or unticks the item. Accessibility: role checkbox, with a checked state. The label is the name, and the hint is the by-line.
- Swiped (phone): the row moves 96 pt to the left and shows the `danger` Remove area.
- Web card: the same card, with the avatars on the right and the Remove button on hover or focus. See `docs/screens.md`, Shopping, Web layout.

## Avatar (web item cards)

- A circle with the first letter of the member's name, 28 px, 12 px bold.
- Added by: `backgroundSelected` fill, `textSecondary` letter.
- Done by: `accent` fill, `onAccent` letter. It overlaps the "added by" avatar by 8 px, with a 2 px ring in `backgroundElement`.
- The avatars repeat what the by-line says, so they are decoration for screen readers (hidden). On hover, show a tooltip: "Added by Kadi" or "Done by Sam".
- Two members with the same first letter: use the first 2 letters.

## Grouped list row (households)

- 52 pt tall, radius 16, a people icon in `textSecondary`, the names in 17 pt weight 600.
- Current: `backgroundSelected` background and a "Current" label (13 pt bold, `accent`).

## Cards

| Card | Radius | Padding | Background |
| --- | --- | --- | --- |
| Section card (Settings) | 24 | 20 (web 28) | `backgroundElement` + card shadow |
| Item card | 20 | 12/16 | `backgroundElement` + card shadow |
| Idea card | 28 (web 32) | 36/24/24 (web 48) | `backgroundElement` + card shadow |
| Join card | 24 (web 28) | 20 (web 28) | `accentTint`, no shadow |
| Invite code box | 18 | 18 vertical | `background`, 1.5 pt dashed `separator` |

Card shadow (light mode): `0 1px 2px rgba(70,50,30,0.06), 0 6px 18px rgba(70,50,30,0.06)`. In dark mode, use no shadow and a 1 pt `separator` border instead.

## Inline message

- An icon (18 pt) and text (14/20, weight 600), with a 6 pt gap.
- Success: check icon in `accent`, text in `textSecondary`. Error: alert icon and text in `danger`. Neutral: alert icon and text in `textSecondary`.
- Use `role="status"` on web and announce the message on the phone.

## Count pill (on the sphere)

- `backgroundElement` fill, `text` color, 13 to 15 pt weight 600, tabular numbers, padding 3/11, radius 999.
- Content: "2/6", "0/0" for an empty list, and "…" while loading.

## Liquid sphere

- Colors: `sphereLiquid` and `sphereEmpty` from the current theme and scheme. Pass both to the shader.
- Size: 108 pt (phone header), 44 pt (compact header, no pill), 220 px (desktop).
- Frame: a 5 pt ring in `backgroundElement`. In light mode, add a soft shadow (`0 8px 24px rgba(70,50,30,0.12)`). A soft highlight sits at the top left (white, 28%).
- Fill: nearly empty with nothing ticked, full when all items are ticked.
- Motion: see `docs/accessibility-and-motion.md`.
- Accessibility: one element with role image and the label "2 of 6 items done".

## Empty, loading and error states

- Empty: an icon in a 60 pt `backgroundSelected` circle (icon in `textSecondary`), and the title (18/24 bold). Content is centered.
- Loading: a spinner. The track is in `separator`, and a 90 degree arc is in `accent`. Size 32 to 40. With reduce motion, pulse its opacity in place of a spin.
- Error: an icon, the message, and a "Try again" button (text or outlined) with a refresh icon.

## Topic chip

- 44 pt pill, icon and label, 15 pt weight 700.
- States: selected (`accent` / `onAccent`), default (`backgroundElement` with a `separator` border), pressed (`backgroundSelected`), focus (focus ring).
- Accessibility: radio group semantics (one topic at a time).

## Mode control and theme option

See `docs/appearance-and-themes.md`, section 7.

## Tab bar (phone)

- This is the native tab bar (the iOS system tab bar and Android Material navigation). Set only the colors and the icons:
  - Selected: `accent` icon and label.
  - Not selected: `text`.
  - Selection pill: `backgroundSelected` where the platform allows it.
- Icons, as stroke icons: Shopping (house), Idea jar (light bulb), Settings (gear).

## Top bar (web)

- 14 px vertical and 48 px horizontal padding, with a bottom `separator` line.
- Left: the app mark (34 px) and "My Home" (20 px bold).
- Middle: the feature links (16 px, min height 44). Active: weight 700, `text` color, and a 2.5 px `accent` underline. Default: `textSecondary`. Hover: `backgroundSelected` pill. Focus: focus ring.
- Right: the household menu button (pill, 44 px, people icon, names and a chevron).

## Icons

All icons are 24-grid stroke icons (stroke 1.8 to 2, round caps and joins). Inline SVG paths are in the HTML mockups. You can use a matching set (for example Lucide) if the app already uses one, but keep the stroke weight consistent.

## Decider wheel (style A, Soft slices)

Screenshots: `Decide-Components.png`, `Decide-Tokens.png`, `Decide-Motion.png`.

- **Size:** 300 pt on the phone, 320 px at tablet width, 380 px on desktop, 64 pt preview in the wheel list, 132 pt in the empty state (`size.wheel`).
- **Slices:** one slice per option, the first slice centered under the pointer. Colors `wheelSlice1` to `wheelSlice6` repeat around the wheel (use `wheelSliceColor()` in `tokens/theme.ts`). If the last slice would get the same color as the first, it uses `wheelSlice4`.
- **Separators:** 2 pt lines in `backgroundElement` between slices, so neighbors look different without color.
- **Labels:** the option text in the `text` color, weight 600. Labels read outward from the center and end at 84% of the radius, so the pointer never covers them. Text on the left half is turned 180° so it is never upside down. Sizes (`wheel.labelSize`): 19 pt at 2 options, 16 pt at 5, 14 pt at 8, 12 pt at 12. Shorten with "…" to the space between the Spin button and the rim. The full text is always in the option list.
- **Pointer:** a soft pin at the top, 10% of the wheel width, in `accent` with a 4 pt `backgroundElement` outline and a small shadow. Its tip touches the slices.
- **Center:** the round Spin button, 26% of the wheel width, `accent` fill, "Spin" in `onAccent` (22% of the button size, bold), and a 6 pt `backgroundElement` ring. Disabled: `backgroundSelected` fill and `textSecondary` text. Focus (web): a 3 px `accent` outline with a 9 px offset.
- **Frame:** a 10 pt `backgroundElement` ring. In light mode, add the warm shadow `0 12px 32px rgba(70,50,30,0.14)`. In dark mode, add a 1 pt `separator` line outside the ring.
- **Winner:** the other slices go to 32% opacity and their labels to 45%. The winning slice keeps full color, a bold label and a 3.5 pt `accent` outline.
- **Empty (fewer than 2 options):** a `backgroundSelected` circle with a dashed `separator` edge, and the disabled Spin button.
- **Accessibility:** the wheel is one element with role image and a label such as "Dinner wheel, 5 options". The Spin button is a separate button.

### Result card and last result row

- Result card: `accentTint`, radius 24, a 44 pt `accent` circle with a sparkle icon, the option at 30/36 bold, and "Spun by {name} · {time}".
- Last result row: `backgroundElement` card, radius 20, a sparkle icon in `accent`, then "Last result: **{option}** · Spun by {name} · {time}" (15 pt, the option in `text` bold).

### Option row

- A card with radius 20. It holds a 16 pt dot in the option's slice color, the option name and "Added by {name}".
- Remove: swipe on the phone. On web, a round Remove button on hover or focus.

### Wheel card (Decide list)

A 64 pt preview, the name, the option count, and "Last: {option}" or "Not spun yet". A chevron on the right.

### Confetti

40 pieces: rounded rectangles (7 × 12 and 12 × 5) and dots (8). The colors are the theme's `confetti` array. Never block taps (no pointer events). See `docs/accessibility-and-motion.md` for timing.
