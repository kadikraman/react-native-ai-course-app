# The server picks the spin result

Date: 2026-12-02
Plan: [007 Decider wheel](../plans/007-decider-wheel.md)

## Decision

The `spin` mutation picks the option on the server and saves it as the wheel's last result, with who spun and when. The device that spun plays the spin animation to that option. The other devices show only the result card, with confetti, when the result changes.

## Context

With a shared wheel, every device must agree on the result.

## Options considered

- Every open device plays the same spin at the same time: more fun, but the devices must start the animation in sync over the network. The user chose the simpler option.
- The device that spins picks the result and sends it: a device could send any result.

## Why this option

- Product call by the user.
- One result on the server is the same on every device, and the latest spin wins when two people spin at once.
