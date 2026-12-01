# A Remove button on web

Date: 2026-12-01
Plan: [005 Web support](../plans/005-web-support.md)

## Decision

On web, each shopping row shows a Remove button at its right end, and the row has no swipe. The phone keeps the swipe from [Shopping rows use React Native with swipe to remove](2026-12-01-shopping-rows-react-native-swipe.md).

(The text button is replaced by [A hover Remove icon on web](2026-12-01-web-hover-remove.md).)

## Context

A swipe is a touch gesture. With a mouse, a user does not expect to drag a row to find a button.

## Options considered

- Keep the swipe on web: the user chose the button, because a drag with a mouse is hard to find.

## Why this option

- Product call by the user.
- The phone does not change.
