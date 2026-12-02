# The widget shows the count and a label

Date: 2026-12-02
Plan: [008 Shopping list widget](../plans/008-shopping-widget.md)

## Decision

The widget shows the number of unticked items with a label: "1 item left", "5 items left", and "All done" at 0. Before the device has a household, it shows "Open My Home". A tap opens the app.

## Context

The user asked for a widget that shows how many items are left on the shopping list.

## Options considered

- The count plus the names of the first 3 unticked items in a medium widget: more to build and check on two platforms, and the user did not want it now (product call).

## Why this option

Product call by the user. A small widget with one number is easy to read at a glance and fits the Android component subset.
