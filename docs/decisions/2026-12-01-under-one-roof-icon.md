# The Under one roof icon, with PNGs for iOS

Date: 2026-12-01
Plan: [006 App design](../plans/006-app-design.md)

## Decision

The app uses the "Under one roof" icon, favicon and splash from `docs/design/app-icon/`, set up as `APP_ICON_SETUP.md` says. `ios.icon` becomes the light, dark and tinted PNGs, and the template Icon Composer folder `assets/expo.icon` is removed. The splash images are also the app mark on the Name screen and in the web top bar.

## Context

The design handoff has its own icon and an SVG mark (a roof over a sphere). The owner chose a different icon. The setup guide says to ask before an Icon Composer `.icon` is replaced.

## Options considered

- The handoff icon and mark: replaced by the owner.
- A new Icon Composer `.icon` with the new art: it needs Apple's Icon Composer app, which an agent cannot run.
- The handoff SVG mark in the app: it does not match the new icon.
- No app mark: the design shows one on the Name screen and in the web top bar.

## Why this option

- Product calls by the user.
- `expo-splash-screen` takes a `dark` image and background color. Source: https://docs.expo.dev/versions/v58.0.0/sdk/splash-screen/
