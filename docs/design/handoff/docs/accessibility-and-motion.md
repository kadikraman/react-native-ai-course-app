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
