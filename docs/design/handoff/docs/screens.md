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

### Web layout (C layout)

- Top bar (see `docs/layout-and-navigation.md`).
- Content max 1240 px wide, with 56 px top padding and 48 px side padding. 2 columns with a 56 px gap, which wrap on narrow screens:
  - Left column (320 to 380 px): the household names label (`type.label`), the title "Shopping list" (`type.titleDesktop`), the sphere at 220 px with 44 px vertical margin, then the add row.
  - Right column (fills the rest): one card (`backgroundElement`, radius 28, 24 px padding). It holds a table with the columns checkbox (44), Item, Added by (110), Done by (110) and remove (52). Column headers use `type.label`. A separator sits under the header. The "Done" group has its own label. Rows are 60 px tall, with radius 16. The hover row uses `backgroundSelected`.
- At phone widths below 768 px, use the phone layout.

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
