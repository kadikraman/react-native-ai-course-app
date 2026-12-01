# The sphere shows the ticked count

Date: 2026-12-01
Plan: [001 Shopping list](../plans/001-shopping-list.md)

## Decision

The liquid sphere shows the count of ticked items over all items, for example "0/5" or "2/5", in the center of the sphere. The count sits on a small pill in the page background color (`theme.background`, 90% opacity) with bold text in `theme.text`. With no items it shows "0/0". The accessibility label ("2 of 5 ticked off", or "No items on the list") stays on the sphere, and the count text is inside that accessible element, so a screen reader reads the label once. This replaces the "no number on the sphere" part of [A Skia shader draws the liquid sphere](2026-12-01-liquid-sphere-skia-shader.md).

(The pill color and the label are replaced by [The sphere uses its own theme colors](2026-12-01-sphere-theme-colors.md).)

## Context

Product call by the user during step 1 of plan 001. The earlier request said that the sphere shows no number because the list gets its own count later. The user now wants the count on the sphere.

## Options considered

- Draw the count in the SkSL shader: a shader has no text, so the digits would need a font texture or hand-drawn shapes.
- Plain text with no background: it is hard to read where the wave crosses it, because the text sits on grey and blue at the same time.
- Hide the count when the list is empty: then the sphere looks different for an empty list, and the "Nothing on this list yet" message below already explains the empty state.

## Why this option

- A React Native `Text` on top of the Skia `Canvas` is simple, and the theme colors make it work in light and dark mode.
- On the iPhone 17 Pro simulator (checked with `agent-device`), the pill is easy to read at 0/0 and 0/5 (sphere empty), at 2/5 (wave behind the pill), and at 5/5 (sphere full and blue).
