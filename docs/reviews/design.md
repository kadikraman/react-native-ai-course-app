# UI and UX design review

Date: 2026-12-02
Commit: 74877b1
Method: two independent reviews (Claude Opus and Claude Sonnet), each as a mobile app design expert, read only. Each review had the code, the design handoff, the decision records and screenshots of the iOS development build (iPhone, 402 x 874 pt, light mode). Each finding below was then checked against the code. Findings that the code did not support were left out or corrected. No code was changed.

Column "Found by": O = Opus review, S = Sonnet review.

Contrast ratios were calculated with the WCAG formula from `src/constants/theme.ts`. All text pairs that the reviews checked pass 4.5:1 in all three themes and in both modes. The contrast problems are only in non-text borders (finding 6).

## Summary

| # | Finding | Severity | Found by |
| --- | --- | --- | --- |
| 1 | Shopping add, tick and remove fail with no message, and Add clears the text first | High | O, S |
| 2 | Shopping rows have no screen reader action to remove an item | High | O, S |
| 3 | The Delete and Leave confirmations do not say that the wheels are deleted | High | O, S |
| 4 | No way to clear ticked items in one action | Medium | O, S |
| 5 | Remove has no undo, and no optimistic update | Medium | O |
| 6 | Field, chip and card borders are below 3:1 non-text contrast | Medium | O, S |
| 7 | Decide error states have no "Try again" | Medium | O |
| 8 | Leave and Delete sit in the Invite code card, as two equal red links | Medium | O, S |
| 9 | Async buttons show no busy state | Medium | O |
| 10 | Body text stops growing at 1.8x Dynamic Type | Medium | O |
| 11 | Haptics only on the wheel | Low | O, S |
| 12 | The shopping empty state gives no direction | Low | S |
| 13 | The screen title is at a different height on each tab | Low | O, S |
| 14 | The idea chips in the New wheel sheet are 40 pt | Low | O, S |
| 15 | The invite code placeholder looks like a typed code | Low | O, S |
| 16 | The name form keeps an old message and always enables Save | Low | S |
| 17 | Small accessibility and consistency issues | Low | O, S |
| 18 | The Add button has no plus icon, but the spec has one | Low | O |
| 19 | Section headers and body text are nearly the same | Low | S |

Items that need a check on a device are in [Not confirmed](#not-confirmed).

## Findings

### 1. Shopping add, tick and remove fail with no message (high)

- Where: `src/hooks/use-shopping-list.ts:70-72`, `80-82` and `90-92` only call `console.warn` when a mutation fails. `src/components/shopping-list/add-item-form.tsx:30-35` clears the field right after `onAdd`, before the server answers.
- Compare: the wheel screen shows an `InlineMessage` when an add or remove fails (`src/components/decider/wheel-screen.tsx:209-225`).
- Why: when the server refuses a change, the typed item is gone and the user sees nothing. A failed tick or remove looks as if the tap did nothing.
- Note: Convex queues mutations while the device is offline, so this case is mainly a server error (validation, limits, a deleted household). The reviews did not test it offline.
- Fix: return the promise from `addItem`, `setChecked` and `removeItem`. Show an `InlineMessage` on failure, as the wheel screen does. Put the text back in the field when Add fails.

### 2. Shopping rows have no screen reader action to remove an item (high)

- Where: `src/components/shopping-list/shopping-list-item.tsx:38-42`. The row has only the hint "Swipe left to show the remove button", and no `accessibilityActions`.
- Compare: the wheel option row has a "Remove" custom action, with the comment "A screen reader cannot swipe easily" (`src/components/decider/option-row.tsx:34-42`).
- Why: with VoiceOver, a one-finger swipe left moves the focus. It does not swipe the row, so the hint tells the user to do something that does not work. The simulator accessibility tree does list a "Remove <item>" button for each row, but that button is hidden behind the row, so a VoiceOver user cannot know what it is or why it is there.
- Fix: add `accessibilityActions={[{ name: 'remove', label: 'Remove' }]}` and `onAccessibilityAction` to the row, the same as `option-row.tsx`. Remove or change the swipe hint.
- Decision: [Shopping rows use React Native with swipe to remove](../decisions/2026-12-01-shopping-rows-react-native-swipe.md) accepts the hint. That decision was made before the wheel screen showed a better pattern.

### 3. The Delete and Leave confirmations do not say that the wheels are deleted (high)

- Where: `src/app/settings.tsx:68`: "This deletes the list for everyone in this household." `src/app/settings.tsx:53` (last member leaves): "the household and its list are deleted."
- Fact: `deleteHouseholdRows` in `convex/households.ts:63-91` deletes the shopping items, then the wheels, then the memberships.
- Why: the user agrees to an action that cannot be undone, and the text does not tell them that every shared wheel is deleted too. The text comes from `docs/design/design-spec.md`, which was written before the Decide tab.
- Fix: "This deletes the shopping list and the wheels for everyone in this household. This cannot be undone." Use the same words in the last-member Leave message. Consider the button label "Delete household".

### 4. No way to clear ticked items in one action (medium)

- Where: `useShoppingList` gives only `addItem`, `setChecked` and `removeItem` (`src/hooks/use-shopping-list.ts:97`). Screenshot: a ticked item stays at the bottom of the list.
- Why: after each shop, the user must swipe and tap Remove on each ticked row. The sphere keeps counting old items.
- Fix: a "Clear N done" text button at the top of the ticked group, with a confirm or an undo.

### 5. Remove has no undo, and no optimistic update (medium)

- Where: the Remove button calls `onRemove` at once (`src/components/shopping-list/shopping-list-item.tsx:27`). `removeMutation` has no optimistic update (`src/hooks/use-shopping-list.ts:62`), but `setChecked` has one (line 46).
- Why: the list is shared. One wrong tap deletes another member's item. On a slow network the row stays until the server answers, so the user may tap again.
- Fix: remove the row at once with an optimistic update, and show an "Undo" message for about 5 seconds.

### 6. Field, chip and card borders are below 3:1 non-text contrast (medium)

- Where: the plain `TextField` border is `separator` (`src/components/ui/text-field.tsx:42-45`). The chip border is `separator` (`src/components/ui/chip.tsx:33`). In dark mode, cards use a 1 pt `separator` border.
- Ratios: `#E4DACB` on `#FFFDF8` is 1.36:1. `#E4DACB` on `#F6F1E9` is 1.23:1. Dark `#3B342D` on `#262220` is 1.29:1. A field fill `#F6F1E9` on a card `#FFFDF8` is 1.11:1. In the Settings screenshot, the edge of the "Your name" field is very faint.
- Rule: `docs/design/handoff/docs/accessibility-and-motion.md:5` says "Icons and essential borders pass 3:1" (WCAG 1.4.11).
- Fix: add an input border token for fields and chips only (for example `#8C8072` in light mode, about 3.8:1 on the card) and a matching dark value. Keep `separator` for decorative lines.

### 7. Decide error states have no "Try again" (medium)

- Where: `src/components/decider/wheel-list-screen.tsx:56-57` sets `{ kind: 'error' }` with no `retry` when the wheels query fails, so the `ErrorState` has no button. `src/components/decider/wheel-screen.tsx:253-256` passes `onRetry` only for a household error.
- Spec: `docs/design/handoff/docs/screens.md` asks for the error state with "Try again".
- Fix: give every error state a retry, for example by subscribing to the query again.

### 8. Leave and Delete sit in the Invite code card, as two equal red links (medium)

- Where: `src/components/settings/invite-code-card.tsx:112-119`. Screenshot: "Leave household" and "Delete household data" are next to each other, in the same red and weight, below Copy and Share.
- Why: the action that deletes everything for everyone looks the same as the action that only removes you. Both sit near Copy and Share, which people tap often. On a phone, the Join card is above the user's own invite code, and the code is behind the tab bar on first view.
- Note: this placement and order are in `docs/design/handoff/docs/screens.md`, so this is a design suggestion, not a defect against the spec.
- Fix: move Leave and Delete to their own "Household" card at the end of Settings, each with one line that says what it does. Consider Invite code before Join.

### 9. Async buttons show no busy state (medium)

- Where: `src/components/settings/join-household-form.tsx` tracks `busy` (line 48), but the Join buttons (lines 121 and 126) get only `disabled={disabled}`. In `src/components/name-form.tsx`, Save and Continue do not change while `busy`. (`save()` returns early when busy, so a second tap does nothing, but the user cannot see that.)
- Compare: the wheel name form uses `disabled={!trimmed || busy}`.
- Fix: a `loading` prop on `Button` that disables it and shows "Joining…" or a spinner.

### 10. Body text stops growing at 1.8x Dynamic Type (medium)

- Where: `src/components/themed-text.tsx:47` sets `maxFontSizeMultiplier` to 1.8 for all non-display text.
- Rule: `docs/design/handoff/docs/accessibility-and-motion.md:7`: "layouts must work with the largest Dynamic Type size".
- Why: the iOS accessibility text sizes go above 1.8x, so users who need them get smaller text than they asked for.
- Fix: remove or raise the cap for body, secondary and caption text. Keep the 1.3 cap for display titles. Then test the largest size (see finding N1 too).

### 11. Haptics only on the wheel (low)

- Where: `expo-haptics` is used only in `src/components/decider/wheel-canvas.tsx` (lines 192 and 216). Tick, Add, Remove, Copy, Join and the last-item celebration have no haptic.
- Fix: a selection haptic on tick, a success haptic on Copy, Join and the last ticked item. Nothing may depend on the haptic.

### 12. The shopping empty state gives no direction (low)

- Where: `src/app/index.tsx:130` and `src/components/shopping-list/shopping-wide.tsx:77` show only "Nothing on this list yet". `EmptyState` takes only an icon and a title (`src/components/ui/states.tsx:8`).
- Compare: the Decide empty state has a helper line and a button.
- Fix: add a helper line, such as "Type an item above to start."

### 13. The screen title is at a different height on each tab (low)

- Where: in the screenshots, the title sits at about y = 115 pt on Shopping, 98 on Idea jar, 96 on Decide and 92 on Settings. Shopping centers its title against the 108 pt sphere. The other tabs use a 44 to 48 pt header row.
- Why: the title moves when the user changes tabs.
- Fix: one shared screen header with a fixed title position. On Shopping, align the title to the top of the row.

### 14. The idea chips in the New wheel sheet are 40 pt (low)

- Where: `src/components/decider/wheel-name-form.tsx:187` (`minHeight: 40`, 8 pt gap, no `hitSlop`).
- Rule: `accessibility-and-motion.md` asks for 44 x 44 pt minimum. Material asks for 48 dp. The other controls are 44 pt (`size.touchTarget`).
- Fix: `minHeight: 44`, or add `hitSlop`.

### 15. The invite code placeholder looks like a typed code (low)

- Where: `src/components/settings/join-household-form.tsx:93-96` sets `weight="bold"` and `letterSpacing={2}`, and `TextField` applies them to the placeholder too. Screenshot: "Invite code" shows in bold, spaced letters.
- Fix: use a regular weight with no letter spacing for the placeholder, and show the format, for example "ABCD-1234".

### 16. The name form keeps an old message and always enables Save (low)

- Where: `src/components/name-form.tsx:66-68`. `onChangeText` does not clear `message`, so "Your name is saved." stays while the user types a new name. Save is enabled for an empty or unchanged name, and an empty name is ignored with no message (line 40).
- Fix: clear the message on change. Disable Save when the name is empty or unchanged.

### 17. Small accessibility and consistency issues (low)

- `Button` declares an `accessibilityLabel` prop (`src/components/ui/button.tsx:19`) but does not read it (lines 30-37). No caller uses it yet.
- "Copied" on the invite code is visual only (`invite-code-card.tsx:92`). Add a screen reader announcement and a haptic.
- Household rows use `accessibilityRole="button"` with `selected` (`src/components/settings/household-list.tsx:29-30`). The Mode and Theme choices on the same screen use radio buttons. Use radio here too.
- `InlineMessage` shows the alert icon for every kind except success, also for neutral messages (`src/components/ui/inline-message.tsx:25`). Use an info icon for neutral.
- Household rows show only member names (`household-list.tsx:25`). Two households with the same members look the same.

### 18. The Add button has no plus icon, but the spec has one (low)

- Where: `src/components/shopping-list/add-item-form.tsx:66` passes only a label. `docs/design/handoff/docs/screens.md:41` asks for "a filled "Add" button with a plus icon".
- Fix: add the icon, or update the spec.

### 19. Section headers and body text are nearly the same (low)

- Where: `src/constants/theme.ts:234-235`: `sectionHeader` is 17 pt weight 700, `body` is 17 pt weight 600. In the Settings screenshots, "Your name" and "Your households" look almost the same as the row text below them.
- Fix: make section headers larger (19 to 20 pt), or add more space above them.

## Not confirmed

These need a check on a device. The code makes them possible, but nobody saw them happen.

- N1. Fixed-height buttons and large text. `Button` sets a fixed `height` of 44, 48 or 52 and a fixed `fontSize` (`src/components/ui/button.tsx:22`, `66-80`). `TextField` uses `minHeight`. Check: set iOS text size to the largest accessibility size and Android font scale to 200%, then look at Settings and Idea jar. Look for clipped labels, and for Copy and Share side by side.
- N2. Dark mode on the iOS development build. When the simulator was set to dark with the app on "Automatic", the screenshots of Shopping and Decide stayed light, also after a 4 second wait. The code looks right (`app.config.ts:55` sets `userInterfaceStyle: 'automatic'`, and `appearance-provider.tsx:77` calls `setColorScheme('auto')`). Check: on a phone with the app on Automatic, switch the system to dark and look whether the app follows.
- N3. Keyboard flow on Shopping. The list has no `keyboardDismissMode` and no `automaticallyAdjustKeyboardInsets` (`src/app/index.tsx:120`). Settings and the wheel screen have the insets. The field uses `returnKeyType="done"`. Check: on a long list, add three items in a row. Look whether the keyboard stays open after Add, whether the lowest rows can scroll above the keyboard, and whether a drag hides it.
- N4. The add-option field on a new wheel may be below the fold on a phone (`wheel-screen.tsx:428-443`). Check: make a new wheel on an iPhone.
- N5. TalkBack may read each new idea twice. `idea-card.tsx:40-48` calls `announceForAccessibility` on all platforms, and the card also has `accessibilityLiveRegion="polite"` (line 54). `InlineMessage` announces only on iOS. Check with TalkBack.
- N6. The Android bottom inset is a fixed number (`theme.ts:328`, `BottomTabInset`). Check with 3-button and gesture navigation that the last card clears the tab bar.
- N7. On web, the active tab may not have `aria-current` (`src/components/app-tabs.web.tsx:158-180`). Check in the DOM.

## Left out

- Settings order (Join before Invite code) as a defect: the order is in the design spec. It is a suggestion in finding 8.
- Text contrast: all pairs that the reviews checked pass AA.

## What works well

- Native alerts on the phone, and a focus-trapped dialog on web, for destructive confirmations.
- Reduce Motion handling for the sphere, wheel, confetti and spinner.
- Roles, states and labels on checkboxes, radios, the sphere and the wheel.
- A screen reader "Remove" action on wheel options, and a Spin button as an alternative to the flick.
- The invite code is read letter by letter.
