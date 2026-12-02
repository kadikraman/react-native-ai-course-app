# Several named wheels per household

Date: 2026-12-02
Plan: [007 Decider wheel](../plans/007-decider-wheel.md)

## Decision

A household can have several wheels, each with a name (for example "Dinner" or "Movie night") and its own options. Wheels are kept until someone deletes them. A wheel has at most 12 options, and names and options have at most 40 characters.

## Context

Households decide the same kinds of things again and again.

## Options considered

- One wheel that is cleared for each decision: the options must be typed again each time.

## Why this option

- Product call by the user.
- The limits keep each slice readable on a phone.
