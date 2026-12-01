# The sphere uses its own theme colors

Date: 2026-12-01
Plan: [006 App design](../plans/006-app-design.md)

## Decision

The shader gets `sphereLiquid` for the liquid and `sphereEmpty` for the empty part, from the current theme and mode. The sphere has a 5 pt ring in `backgroundElement` (with a soft shadow in light mode). The count pill uses `backgroundElement` and `text`, and shows "…" while the list loads. The accessibility label is "N of M items done". This replaces the colors in [A Skia shader draws the liquid sphere](2026-12-01-liquid-sphere-skia-shader.md) (`accent` and `backgroundElement`), and the pill color and label in [The sphere shows the ticked count](2026-12-01-sphere-count.md).

## Context

The design gives the sphere its own colors in each theme, and a new frame and label.

## Options considered

- Keep `accent` for the liquid: in the new themes the accent is dark, and the design picks a lighter liquid color for each theme.

## Why this option

- The design tokens define `sphereLiquid` and `sphereEmpty`, and the handoff says to pass both to the shader.
