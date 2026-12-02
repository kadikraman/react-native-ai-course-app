# Design spec: Decider wheel

Date: 2026-12-02
For: the designer (Claude Design)
Status: brief for a new feature in the existing design
Plan: [007 Decider wheel](../plans/007-decider-wheel.md)

## 1. What we ask you to do

Design a new feature for the My Home app: a **decider wheel**. When people in a household cannot decide (for example what to have for dinner or which movie to watch), they put the options on a wheel and spin it. The wheel picks one.

The feature must look good on iPhone, Android and the web, in light mode and dark mode, and in all 3 themes (Denim, Terracotta and Plum).

**Use the existing design system.** Read the handoff in [`handoff/`](handoff/README.md) first: tokens, components, type, spacing and motion. Do not make new directions for the whole app. For the wheel itself, give **2 wheel styles** (section 3) so that the owner can choose one, then design the screens in the chosen style.

The feature should feel **fun but calm**: a small moment of play in a clean, minimal app.

## 2. How the feature works

- A household can have **several wheels**, each with a name, for example "Dinner" or "Movie night". Wheels are kept for next time.
- Everyone in the household sees the same wheels and can add or remove options from their own phone or browser.
- A wheel has **2 to 12 options**. An option has at most 40 characters.
- One person taps **Spin**. Their wheel spins and lands on one option, with **haptic ticks**, then **confetti** and a success haptic.
- The **server** picks the option. The other members do not see the spin. They see the **result card** appear, for example "Pizza, spun by Kadi", with confetti.
- The wheel remembers its last result until the next spin.

## 3. The wheel (2 styles to choose from)

For each style, show the wheel at 4 option counts: 2, 5, 8 and 12. Show each one in Denim light and Denim dark.

Each style defines:
- **Slices:** the slice colors for each theme in light and dark mode. Add these as tokens (for example `wheelSlice1` to `wheelSlice6`, repeating). All slice text needs WCAG AA contrast. Neighboring slices must look different without color, for example through a thin separator line.
- **Labels:** the option text on each slice. Long text is shortened with "…". Give the font size for few and for many slices.
- **Pointer:** where it sits (for example at the top) and what it looks like.
- **Center:** what is in the middle of the wheel, for example a round Spin button or a hub.
- **Frame:** a ring, a shadow, or none. In light mode the app uses a soft warm shadow, and in dark mode a separator border.

Starting points (you can replace them):
- **A. Soft slices:** pastel tints of the theme accent, with thin separators and a large round Spin button in the center.
- **B. Two-tone:** slices that alternate between the accent and the surface color, with a bold pointer and a hub.

## 4. Screens

### 4.1 Decide tab: the wheel list

The new 4th tab, **Decide**, between Idea jar and Settings. You can propose the tab icon (an SF Symbol and a Material Symbol name, as for the other tabs).

Elements:
- Title "Decide".
- A list of the household's wheels. Each row or card shows the wheel name, the number of options, a small preview of the wheel, and the last result if there is one (for example "Last: Pizza").
- A **New wheel** action.

States:
- **Empty:** no wheels yet. An illustration or icon, "No wheels yet", a short helper line (for example "Make a wheel for the things your household cannot decide.") and the New wheel action.
- **Loading** and **server error**, as on the other screens.

### 4.2 New wheel

A sheet or a small screen with:
- A field for the name (placeholder "Wheel name", for example "Dinner").
- Optional: 2 or 3 starter suggestions as chips, for example "Dinner", "Movie night", "Who does the dishes". (PROPOSED, the owner will approve.)
- A **Create** button.

### 4.3 The wheel screen

Elements, from top to bottom on the phone:
1. A back control, the wheel name, and a menu with **Rename** and **Delete wheel**.
2. **The wheel**, as large as the screen allows.
3. **Spin** (as the wheel center or as a large button below the wheel).
4. **Result card** (after a spin): the chosen option in large type, and "Spun by Kadi · 2 min ago".
5. **Options**: an add row (field "Add an option" and an Add button, like the shopping list add row) and the list of options. Each option shows who added it and can be removed.

States to design:
- **Fewer than 2 options:** the wheel is empty or shows one slice, and Spin is disabled with the helper "Add at least 2 options to spin."
- **Ready:** options on the wheel and Spin is enabled.
- **Spinning:** Spin is disabled, and options cannot change until the wheel stops.
- **Result (I spun):** the wheel stops with the winning slice highlighted (for example the other slices fade), the result card, and confetti.
- **Result (someone else spun):** the result card appears with confetti and "Spun by Sam". The wheel turns to show the winning slice under the pointer, without a full spin.
- **12 options:** the add row says that the wheel is full ("A wheel holds up to 12 options.").
- **Delete wheel:** a confirmation with the title "Delete this wheel?", the message "This deletes the wheel and its options for everyone in this household.", and the buttons Cancel and Delete. (The phone uses the native alert; the web uses the custom dialog from the handoff.)
- **Loading** and **server error.**

### 4.4 Web

- **Below 768 px:** the phone layout, with the bottom tab bar.
- **768 px and more:** the top bar. Use 2 columns: the wheel, Spin and the result card on the left, and the options on the right. Match the Shopping web layout (`handoff/design/screens/Web-shopping-light.png`). Show the layout at 1024 and 1440 px.
- On web, Spin also works with the keyboard (Enter or Space).

## 5. Motion and haptics

Define these, with the reduce motion version of each:

| Moment | What we need from you | Reduce motion |
| --- | --- | --- |
| Spin | The number of turns, the duration (about 3 to 5 seconds), and the ease-out curve. | No spin. The winning slice moves under the pointer with a short fade. |
| Ticks | A light haptic tick each time a slice passes the pointer. Say if you also want a small "flick" of the pointer. | The same ticks are fine, because they are not motion. |
| Landing | A success haptic, and a highlight for the winning slice. | Highlight only. |
| Confetti | The style (shapes, colors from the theme, amount, duration about 1.5 seconds) and where it starts (for example from the wheel center or the top of the screen). | No confetti. |
| Result for others | How the result card appears on the other devices. | A fade. |

Notes:
- Haptics work on iPhone and Android. On web they work only in some browsers (not iPhone Safari), so the design must not depend on them.
- Optional: a "flick to spin" gesture on the phone, as well as the Spin button. Say if you want it.

## 6. Accessibility

- The wheel is one element for screen readers, with a label such as "Dinner wheel, 5 options".
- Spin is a button. When the wheel stops, screen readers read the result: "The wheel chose Pizza."
- All text pairs need WCAG AA contrast, including the slice labels in all 3 themes and both modes.
- Touch targets are at least 44 x 44 pt.
- Layouts must work with the largest text sizes. The option list grows; the slice labels can stay small, because the list repeats them.

## 7. Copy

Use plain, short English. Mark any new text as PROPOSED.

| Element | Text |
| --- | --- |
| Tab and title | Decide |
| New wheel action | New wheel |
| Name placeholder | Wheel name |
| Empty state | No wheels yet |
| Option placeholder | Add an option |
| Spin button | Spin |
| Too few options | Add at least 2 options to spin. |
| Full wheel | A wheel holds up to 12 options. |
| Result line | Spun by {name} · {time} |
| Screen reader result | The wheel chose {option}. |
| Delete dialog | Delete this wheel? / This deletes the wheel and its options for everyone in this household. / Cancel / Delete |

## 8. Deliverables

Add these to the existing handoff format (`handoff/`):

1. The 2 wheel styles (section 3). The owner picks one.
2. For the chosen style, these frames:
   - Phone, light and dark: the wheel list (with wheels, and empty), New wheel, and the wheel screen in each state of section 4.3.
   - Web: the wheel screen at 1024 and 1440 px, light and dark.
3. The new tokens (slice colors per theme and mode, wheel sizes, confetti colors) in `tokens/theme.ts` and `tokens/tokens.json`.
4. The motion and haptics spec (section 5).
5. Updates to `docs/screens.md`, `docs/components.md`, `docs/copy.md` and `docs/accessibility-and-motion.md`.

## 9. Out of scope

- Everyone watching the same spin live (the others see only the result).
- Option weights ("Pizza counts twice").
- A history of past spins (only the last result is kept).
- Templates beyond the optional starter chips.
