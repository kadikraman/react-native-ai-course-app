# A root Stack over a (tabs) group

Date: 2026-12-02
Plan: [009 Support, privacy and data deletion pages](../plans/009-support-privacy-pages.md)

## Decision

`src/app/_layout.tsx` renders a `Stack`. The 4 feature tabs moved to `src/app/(tabs)/` (`index.tsx`, `idea-jar.tsx`, `decide/`, `settings.tsx`), and `src/app/(tabs)/_layout.tsx` renders `AppTabs`. The Privacy Policy, Support and Delete data pages are Stack screens over the tabs. On the phone they have a header with a "Back" button; on the web they have no header and fill the window, with no tab bar. The URLs do not change, because a group name is not part of the URL. This changes where the tabs live in [Keep the native tabs](2026-12-01-feature-tabs-navigation.md); the tabs themselves stay the same.

## Context

On iPhone and Android, `NativeTabs` shows only the routes that a `NativeTabs.Trigger` declares. A push to `/privacy` opened the Shopping tab (checked in Expo Go on the iOS Simulator). Source: https://docs.expo.dev/router/advanced/native-tabs/ ("tabs are not automatically added to the tab bar").

## Options considered

- On the phone, open the deployed page in an in-app browser with `expo-web-browser`: a smaller change, but it needs a network and shows the deployed version. The user chose native screens.
- Hidden tab triggers for the pages: `NativeTabs` would still treat each page as a tab, with no way back to the tab that was open.

## Why this option

Product call by the user. The pages are part of the app on the phone and work offline, and a Stack over a tabs group is the standard Expo Router structure for screens over tabs.
