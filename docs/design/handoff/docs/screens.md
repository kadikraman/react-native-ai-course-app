# Screens

Values are in pt on the phone and px on web. Token names are from `tokens/theme.ts`.
Screenshot names refer to `design/screens/`. The same names with `.html` are in `design/html/`.

Phone screens have a safe-area top inset (about 62 pt in the mockups) and the floating native tab bar at the bottom. Leave space so that the last content can scroll above the tab bar.

---

## 1. Name screen (first open)

Screenshots: `Name-light.png`, `Name-dark.png`, `Name-error.png`, `Web-name.png`

Shown once, before the tabs, when the device has no name. No tab bar.

Phone layout, top to bottom, with 24 pt side padding:

1. App mark, 64 pt (`assets/brand/mark-light.svg` and `mark-dark.svg`).
2. 28 pt gap, then the title "What is your name?" (`type.titlePhone`).
3. 8 pt gap, then the helper text (16/24, weight 500, `textSecondary`).
4. 24 pt gap, then the text field: 56 pt tall, radius 16, `backgroundElement`, text 18 pt weight 600, placeholder "Your name". It has focus on open, so the keyboard is up. Focused: a 2 pt `accent` border and a 4 pt ring of `accent` at 20% opacity.
5. Error state: the field border is 2 pt `danger`, and the error message shows below it (inline message, error kind).
6. 16 pt gap, then the "Continue" button: filled, full width, 52 pt.

The content sits above the keyboard. Return on the keyboard does the same as Continue.

Web: a centered card, max 480 px wide, 40 px padding, radius 32, on `background`. The content is the same as on the phone.

---

## 2. Shopping (first tab)

Screenshots: `Shopping-light.png`, `Shopping-dark.png` (with a row swiped), `Shopping-empty.png`, `Shopping-empty-dark.png`, `Shopping-loading-list.png`, `Shopping-loading-household.png`, `Shopping-error.png`, `Shopping-long.png`, `Web-shopping-light.png`, `Web-shopping-dark.png`, `Web-tablet-shopping.png`, `Web-phone-shopping.png`

### Phone layout

1. **Header row**, 22 pt side padding, with the title on the left and the sphere on the right:
   - Title "Shopping list" (`type.titlePhone`).
   - Below the title: the member names of the current household, with a small people icon (15 pt, weight 600, `textSecondary`). This is new.
   - Sphere: 108 pt (see `docs/components.md`, Liquid sphere).
2. **Add row**, 22 pt gap above it, 16 pt side padding. A pill container in `backgroundElement` (card shadow in light mode, border in dark mode) with 6 pt padding. Inside: the text field (no border, placeholder "Add an item", 17 pt weight 500) and a filled "Add" button with a plus icon, 44 pt tall. Return on the keyboard also adds the item.
3. **List**: item cards with an 8 pt gap and 16 pt side padding. Each card is an item row (see `docs/components.md`). The order is: items to get (newest first), then ticked items (newest first).

### Remove an item

- Phone: swipe the row to the left to show a 96 pt `danger` area with "Remove" in `onDanger`. A tap removes the item.
- Web: on hover or keyboard focus, a 44 px round button with a trash icon in `danger` shows at the right end of the row. On touch screens it is always visible. Its accessible label is "Remove <item name>".

### States

| State | What shows |
| --- | --- |
| Empty list | Header and add row as normal. The sphere shows "0/0". Below them, the empty state: a bag icon in a 60 pt circle, and "Nothing on this list yet". |
| Loading the list | Header and add row. The sphere is empty and the pill shows "…". A 36 pt spinner sits in the list area. |
| Loading the household | Only a 40 pt spinner in the center of the screen, and the tab bar. |
| Server error | Title only (no names, sphere or add row). The error state: an icon, "Could not reach the server." and a "Try again" text button with a refresh icon. |
| Long list (scrolled) | The title and the large sphere scroll away. A compact bar stays at the top, on `background` at 95% opacity with a bottom `separator` line. It holds: "Shopping list" (20/26 bold), the count ("2/12", `textSecondary`), a 44 pt sphere with no pill, and the add row below them. |

### Web layout (cards with avatars)

Screenshots: `Web-shopping-light.png`, `Web-shopping-dark.png`, `Web-tablet-shopping.png`, `Web-phone-shopping.png`

- Top bar (see `docs/layout-and-navigation.md`).
- Content max 1240 px wide, with 56 px top padding and 48 px side padding. 2 columns with a 56 px gap, which wrap on narrow screens:
  - **Left column** (360 px): the household names label (`type.label`), the title "Shopping list" (`type.titleDesktop`), then the sphere at 200 px, **centered horizontally in the column**, with 40 px above and below it, then the add row (the same pill as on the phone).
  - **Right column** (at least 460 px, fills the rest): 2 groups, "To get" and "Done". Each group has a label (15 px bold) with a count pill (`backgroundSelected`, `textSecondary`, 13 px). There is 24 px above the "Done" label.
  - **Item cards**, with a 10 px gap. Each card: radius 20, `backgroundElement`, the card shadow in light mode (a `separator` border in dark mode), min height 68, padding 10/14/10/8.
    - Left: the checkbox in a 44 px target.
    - Middle: the item name (17/22, weight 600, at most 2 lines) and the by-line below it (13/18, weight 500, `textSecondary`): "Added by Kadi" or "Added by Kadi · Done by Sam". A tap on the checkbox, the name or the by-line ticks or unticks the item.
    - Right: the people avatars (see `docs/components.md`, Avatar). An item to get shows the avatar of the person who added it. A ticked item also shows the avatar of the person who ticked it off. This avatar is filled with `accent` and overlaps the first by 8 px.
    - Far right: a 40 px space for the Remove button.
  - Ticked cards are at 85% opacity, with the name struck through in `textSecondary`.
  - Hover or keyboard focus on a card: a 2 px `separator` outline, and the round Remove button shows (40 px, `background` fill, trash icon in `danger`). On touch screens, the Remove button is always visible.
- The text input in the add row has a zero base width (`flex: 1 1 0; width: 0`), so the add row never forces the left column wider than 360 px.
- Below 768 px, use the phone layout (`Web-phone-shopping.png`).

---

## 3. Idea jar (second tab)

Screenshots: `Idea-ready-light.png`, `Idea-ready-dark.png`, `Idea-idle.png`, `Idea-loading.png`, `Idea-error.png`, `Idea-rate-limited.png`, `Web-idea-light.png`, `Web-idea-dark.png`

### Phone layout

1. Header: the title "Idea jar" and, on the right, a 48 pt circle in `backgroundSelected` with a jar icon in `accent`.
2. Topic chips, 20 pt below the header. They wrap, with an 8 pt gap. Each chip is 44 pt tall, a pill, 15 pt weight 700, with an icon: Dinner ideas (pot), Things to do with the kids (sparkle), Seasonal home care tips (leaf). The selected chip is `accent` with `onAccent` text. The others are `backgroundElement` with a `separator` border. Only one chip is selected.
3. Idea card, 24 pt below the chips: radius 28, padding 36/24/24, min height 360, `backgroundElement` with the card shadow. Its content is centered.

### Card states

| State | Content |
| --- | --- |
| Idle (no topic selected) | Jar icon in a circle, and "Pick a topic to get an idea." |
| Loading | A 36 pt spinner |
| Ready | The label "Dinner idea" (PROPOSED, `type.label`; it changes with the topic), the idea text (`type.ideaPhone`, centered), and "Give me another one" (filled, full width, 52 pt) |
| Error | Alert icon, "Could not get an idea", and an outlined "Try again" button with a refresh icon |
| Rate limited | Clock icon, "Too many ideas. Try again in 12 seconds." (live countdown), and an outlined "Try again" button |

The card is a live region (`aria-live="polite"` on web, `accessibilityLiveRegion="polite"` on Android, an announcement on iOS), so that the new idea is read aloud.

### Web layout

- Left column (300 to 360 px): the title "Idea jar" (`type.titleDesktop`) with a 56 px jar circle, then the topics as a vertical list of 56 px rows, radius 18.
- Right column: a large idea card, radius 32, 48 px padding, min height 520. The idea text uses `type.ideaDesktop` and is at most 620 px wide. The button is 56 px tall.

---

## 4. Settings (third tab)

Screenshots: `Settings-phone-light.png`, `Settings-phone-dark.png`, `Settings-desktop-light.png`, `Settings-desktop-dark.png`, `Settings-loading.png`, `Settings-error.png`, `Settings-messages.png`, `Web-dialogs-light.png`, `Web-dialogs-dark.png`

### Section order (new)

1. Your name
2. Your households
3. Join a household (prominent)
4. Invite code (with Leave and Delete at the bottom)
5. Appearance (mode and theme)

Each section is a card: `backgroundElement`, radius 24, 20 pt padding (28 px on web), the card shadow in light mode, and a 14 pt gap between cards. The section title uses `type.sectionHeader`.

### Sections

- **Your name**: a field (48 pt, radius 16, `background`, `separator` border) and a filled "Save" button. The result message shows below them: "Your name is saved." (success) or "Could not save your name. Try again." (error, and the field border turns `danger`).
- **Your households**: 52 pt rows, radius 16, with a people icon and the member names. The current row has `backgroundSelected` and a "Current" label (13 pt bold, `accent`). A tap on another row makes it current. Helper text: "The Shopping list shows the current household."
- **Join a household** (prominent card): `accentTint` background, no shadow. Header: a 44 pt `accent` circle with a people icon in `onAccent`, the title "Join a household" (19/24 bold), and the helper text "Type the invite code from another household to share its list." (PROPOSED). Then the field (52 pt, `backgroundElement`, no border, 18 pt bold, letter spacing 2, capital letters, placeholder "Invite code") and a full-width filled "Join" button (52 pt). On web, the field and the button sit in one row next to the header. The result message shows below the card content (see `Settings-messages.png`).
- **Invite code**: the code box (`background`, a 1.5 pt dashed `separator` border, radius 18, `type.inviteCode`, centered, selectable). Then 2 outlined buttons, "Copy" and "Share" (PROPOSED). Then the helper text, and "Members: Kadi, Sam, Alex". A separator line, then 2 danger text buttons: "Leave household" and "Delete household data".
- **Appearance**: see `docs/appearance-and-themes.md`, section 7.

### Join result messages

| Result | Kind |
| --- | --- |
| You joined the household. | success |
| No household has this code. | error (the field border turns `danger`) |
| You are already in this household. It is now your current household. | neutral |
| Too many tries. Try again in 5 minutes. | error |
| Could not reach the server. Try again. | error |

### States

- Loading: Your name works as normal. The households card shows 2 skeleton bars. The Join card is at 55% opacity and cannot be used. The invite code box shows a spinner.
- Server error: the title, then the error state in the center with "Could not reach the server." and "Try again".

### Confirmation dialogs

- Phone: use the native alert (as today), with the same title, message and buttons. The Leave or Delete button uses the destructive style.
- Web: a custom dialog (it replaces `window.confirm`). Width 440, radius 28, 28 px padding, the dialog shadow, on a scrim (`rgba(27,24,21,0.48)` in light mode, `rgba(0,0,0,0.6)` in dark mode). Title `type.dialogTitle`, message 16/24 `textSecondary`. Buttons on the right: "Cancel" (`backgroundSelected`) and the action (`danger` fill, `onDanger` text). Focus starts on Cancel. Escape and a click on the scrim cancel. Focus is trapped in the dialog, and returns to the trigger when the dialog closes.

| Dialog | Title | Message | Action |
| --- | --- | --- | --- |
| Leave | Leave this household? | The list stays for the other members. You can join again with the invite code. | Leave |
| Leave (last member) | Leave this household? | You are the last member, so the household and its list are deleted. | Leave |
| Delete | Delete household data? | This deletes the list for everyone in this household. This cannot be undone. | Delete |

### Web layout

- Left column (260 to 300 px): the title "Settings" (`type.titleDesktop`), then section links (Your name, Your households, Join a household, Invite code, Appearance). They are 44 px pill links, and the active one has `backgroundSelected`. They scroll to the section.
- Right column: the section cards, with a 20 px gap.

---

## 5. Splash and app icon

Screenshots: `Splash-light.png`, `Splash-dark.png`, `App-icons.png`. See `docs/assets-and-config.md`.

---

## 6. Navigation that grows (future)

Screenshots: `Nav-phone-5-tabs.png`, `Nav-phone-more.png`, `Nav-web-more.png`. See `docs/layout-and-navigation.md`. Build only the data-driven tab structure now. Do not add the example features.

---

## 7. Decide (decider wheel, 4th tab)

Screenshots: all `Decide-*.png` files. Wheel style: **A, Soft slices**. Specs: `Decide-Components.png`, `Decide-Motion.png`, `Decide-Tokens.png`.

The Decide tab sits between Idea jar and Settings. Tab icon: SF Symbol `die.face.5`, Material Symbol `casino` (PROPOSED). The tab bar now has 4 tabs on every screen. Older screenshots show 3 tabs; use 4.

### 7.1 Wheel list

Screenshots: `Decide-List-light.png`, `Decide-List-dark.png`, `Decide-Empty-light.png`, `Decide-Empty-dark.png`, `Decide-List-loading.png`, `Decide-List-error.png`, `Decide-Web-list.png`

- Header row: the title "Decide" on the left, and a filled "New wheel" button (44 pt, plus icon) on the right.
- Wheel cards, 10 pt gap, 16 pt side padding. Each card: radius 24, `backgroundElement`, the card shadow (border in dark mode), padding 14/14/14/16.
  - Left: a 64 pt wheel preview (the real slice colors, no labels, a small accent hub).
  - Middle: the wheel name (18/23 bold, at most 2 lines), "5 options" (13 pt, `textSecondary`), and "Last: Pizza" (14 pt weight 600, with a sparkle icon in `accent`), or "Not spun yet" (`textSecondary`, PROPOSED).
  - Right: a chevron. The whole card opens the wheel.
- Empty: a 132 pt preview wheel, "No wheels yet" (20/26 bold), the helper "Make a wheel for the things your household cannot decide." (PROPOSED), and a filled "New wheel" button (52 pt). The header has no button in this state.
- Loading: the header and a 40 pt spinner. Server error: the error state with "Try again".
- Web: the top bar with 4 links. The title row with "New wheel" on the right. Cards in a grid, at least 340 px wide.

### 7.2 New wheel

Screenshots: `Decide-New-light.png`, `Decide-New-dark.png`

- A native bottom sheet (on web, the custom dialog from section 4, 440 px wide).
- Header: "New wheel" (22/28 bold) and a "Cancel" text button.
- The name field (56 pt, focused on open, placeholder "Wheel name", at most 40 characters).
- "Ideas" label and 3 chips: "Dinner", "Movie night", "Who does the dishes" (PROPOSED). A tap fills the name field.
- "Create" (filled, full width, 52 pt). It is disabled while the name is empty. Return on the keyboard also creates. After Create, open the new wheel.

### 7.3 Wheel screen (phone)

Screenshots: `Decide-Wheel-*-light.png` and `Decide-Wheel-*-dark.png`

From top to bottom:

1. A round back button (44 pt, chevron) on the left, and a round menu button (44 pt, dots) on the right. The menu is the native menu with "Rename" and "Delete wheel" (danger) (`Decide-Wheel-menu-light.png`).
2. The wheel name (`type.titlePhone`) and "5 options" (15 pt, `textSecondary`).
3. The wheel, 300 pt, centered, 32 pt below the title. See `docs/components.md`, Decider wheel.
4. The result area, 24 pt below the wheel:
   - Before any new spin: the "last result" row: "Last result: **Pizza** · Spun by Kadi · Yesterday".
   - After a spin: the result card (see below).
5. "Options" (17 pt bold) with "5 of 12" on the right (PROPOSED). Then the add row ("Add an option", the same pill as Shopping). Then the option rows.

Option row: a card (radius 20) with a 16 pt dot in that option's slice color, the option name (17/22 weight 600, at most 2 lines) and "Added by Kadi". Remove with a swipe to the left, as on Shopping.

### 7.4 Wheel screen states

| State | Screenshot | What changes |
| --- | --- | --- |
| Ready | `Decide-Wheel-ready-*` | Options on the wheel. Spin is enabled. The last result row shows if there is one. |
| Fewer than 2 options | `Decide-Wheel-few-*` | The wheel is an empty dashed circle. The Spin button is disabled (`backgroundSelected`, `textSecondary`). Helper below the wheel: "Add at least 2 options to spin." |
| Spinning | `Decide-Wheel-spinning-*` | Spin is disabled. The add row and the option rows are at 50 to 60% opacity and cannot be used. The last result row is hidden. The mockup shows speed arcs and a light blur to suggest motion; in the app, the motion itself does this. |
| Result, I spun | `Decide-Wheel-result-me-*` | The wheel stops with the chosen slice under the pointer. The other slices fade (see motion). Confetti bursts from the wheel center. The result card shows the option and "Spun by Kadi · Just now" (PROPOSED "Just now"). |
| Result, someone else spun | `Decide-Wheel-result-other-*` | No full spin: the wheel turns the short way to the chosen slice. The other slices fade. Confetti falls from the top of the screen. The result card says "Spun by Sam · Just now". |
| 12 options | `Decide-Wheel-full-*` | The add row is disabled, with the neutral message "A wheel holds up to 12 options." below it. |
| Loading | `Decide-Wheel-loading-*` | The header and a 40 pt spinner. |
| Server error | `Decide-Wheel-error-*` | The error state with "Could not reach the server." and "Try again". |
| Delete wheel | `Decide-Web-delete.png` | Phone: the native alert. Web: the custom dialog. Title "Delete this wheel?", message "This deletes the wheel and its options for everyone in this household.", buttons "Cancel" and "Delete" (danger). After Delete, go back to the wheel list. |

Result card: `accentTint` background, radius 24, padding 18/22. A 44 pt `accent` circle with a sparkle icon, the option (30/36 bold, at most 2 lines), and "Spun by {name} · {time}" (14 pt, `textSecondary`). It is a live region.

The result stays on the wheel until the next spin. When someone opens the wheel later, show the "last result" row, not the big card.

### 7.5 Wheel screen (web)

Screenshots: `Decide-Web-wheel-1440-light.png` (Spin has keyboard focus), `Decide-Web-wheel-1440-dark.png`, `Decide-Web-wheel-1440-result.png`, `Decide-Web-wheel-1024-light.png`, `Decide-Web-wheel-1024-dark.png`

- The same 2-column layout as Shopping on web:
  - Left column: 400 to 480 px.
  - Right column: at least 420 px.
  - Gap: 56 px.
  - Content max width: 1240 px.
- Left column:
  - A "Decide" back link (15 px, `textSecondary`, chevron).
  - The name (`type.titleDesktop`) with "5 options".
  - The menu button on the right of the title.
  - The wheel: 380 px at 1200 px and wider, 320 px below that. It is centered in the column.
  - The result card or the last result row.
- Right column: "Options" with "5 of 12", the add row, and the option rows. On hover or focus, a row shows a round Remove button (40 px, trash in `danger`).
- Spin works with Enter or Space when it has focus. It has the standard focus ring, with an offset of 9 px so that it clears the ring of the wheel.
- Below 768 px, use the phone layout.
