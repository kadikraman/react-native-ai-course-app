# Accessibility and motion

## Accessibility

- Contrast: all text pairs in the tokens pass WCAG AA (4.5:1). Icons and essential borders pass 3:1. Do not add new color pairs without a check.
- Touch targets: at least 44 x 44 pt. This includes the checkbox, the chips, the web Remove button and the segments of the mode control.
- Large text: layouts must work with the largest Dynamic Type size (iOS), the largest font scale (Android) and 200% browser zoom.
  - Item names wrap to 2 lines and then truncate.
  - Buttons grow in height, not in width.
  - The sphere header stacks when the title needs the space.
  - Do not use fixed heights on text containers.
- Color is never the only signal. A ticked item has a check mark and a struck-through name. Errors have an icon and text. The current household has a "Current" label.
- Screen readers:
  - An item row is one element: role checkbox, the name as label, the by-line as hint.
  - The sphere is one element: role image, with the label "2 of 6 items done".
  - The mode control and the topic chips are radio groups.
  - Icon-only buttons have labels ("Remove Oat milk", "Settings").
  - Inline messages and the idea card are announced when they change.
- Web keyboard:
  - Tab reaches every control in visual order.
  - Focus is visible (the focus ring).
  - The dialog traps focus and closes with Escape.
  - The hover Remove button also shows when its row has focus.

## Motion

| Motion | Spec | With reduce motion |
| --- | --- | --- |
| Standard (tap, chip, mode, theme) | 200 ms, ease out | 150 ms fade, or no animation |
| Tick | The checkbox fills in 150 ms. The row moves to the ticked group after 400 ms. | No fill animation. The row moves with a fade. |
| Dialog (web) | 250 ms in, 180 ms out, with a fade and a small scale from 0.98 | Fade only |
| Swipe to remove | Follows the finger. It snaps open at 96 pt. | The same (the user controls it) |
| Sphere waves | Slow waves and small rising bubbles | The liquid is still |
| Sphere tilt | Tilts and sloshes when the phone moves | No tilt |
| Sphere level change | Rises or falls with a slosh | The level changes with a short fade |
| Sphere celebration | Bubbles rise fast for about 1 second when the last item is ticked | No celebration bubbles |
| Spinner | Spins | Pulses its opacity |

Read the reduce motion setting with `AccessibilityInfo.isReduceMotionEnabled()` and its change event on the phone, and with `prefers-reduced-motion` on web.

## Decider wheel

Screenshot: `Decide-Motion.png`. Values are in `motion` in `tokens/theme.ts`.

The feeling is fun but calm: one long, smooth ease out, light ticks, and a short burst of confetti. No sounds.

| Moment | Default | Reduce motion |
| --- | --- | --- |
| Spin | The server picks the option first. The wheel turns 5 or 6 full turns plus the angle to a random point between 25% and 75% of the chosen slice. Duration 4.2 s, curve `cubic-bezier(0.12, 0.8, 0.2, 1)`, no overshoot. | No spin. The chosen slice moves under the pointer with a 200 ms fade. |
| Ticks | A light haptic (expo-haptics selection feedback) each time a separator passes the pointer, at most 1 every 40 ms. The pointer flicks: it tilts up to 14° against the turn and springs back in 90 ms. | No spin, so no ticks. |
| Landing | Success haptic (notification, success). Over 300 ms, the other slices fade to 32% and their labels to 45%. The chosen slice gets the accent outline. | Highlight only, with a 150 ms fade. Success haptic. |
| Confetti | 40 pieces in the theme's confetti colors. For the person who spun: a burst from the wheel center, 70 to 210 pt out, then a soft fall. 1.5 s, with a fade out in the last 300 ms. | No confetti. |
| Result for others | The result card fades in and moves up 12 pt in 250 ms. Confetti falls from the top edge for 1.5 s. The wheel turns the short way to the chosen slice in 600 ms. Success haptic only if this screen is open. | A 200 ms fade. The wheel jumps to the chosen slice. |
| Flick to spin (phone) | A fast flick on the wheel (faster than about 800 pt/s) starts a spin in the flick's direction. A slow drag does nothing. The Spin button stays. | The same as the Spin button with reduce motion. |
| Web | Spin works with a click, Enter or Space. Haptics use `navigator.vibrate` where it exists. Nothing depends on haptics. | `prefers-reduced-motion` uses the same rules. |

Accessibility for the wheel:

- The wheel is one element with role image: "Dinner wheel, 5 options".
- Spin is a button. While the wheel spins, Spin is disabled. Do not announce each tick.
- When the wheel stops, announce "The wheel chose Pizza." When someone else spun, announce "Sam spun the wheel. The wheel chose Pizza."
- The slice labels can stay small at large text sizes, because the option list repeats them. The option list, the result card and the buttons grow with the text size.
- All slice labels pass WCAG AA in all 3 themes and both modes (lowest 5.7:1, see `Decide-Tokens.png`).
