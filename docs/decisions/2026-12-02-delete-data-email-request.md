# Data deletion without the app is an email request

Date: 2026-12-02
Plan: [009 Support, privacy and data deletion pages](../plans/009-support-privacy-pages.md)

## Decision

The `/delete-data` page explains "Delete my data" in Settings. For a person without the app, it gives the support email: the person sends their name and their household invite code, and the developer deletes the data by hand within the time that the page states.

## Context

Google Play needs a web link where a person can request account deletion without the app. Apple allows deletion by hand when the app says how long it takes. The app has no sign-in, so a web page cannot know who the person is. Sources: https://support.google.com/googleplay/android-developer/answer/13327111 and https://developer.apple.com/support/offering-account-deletion-in-your-app/

## Options considered

- A web form that takes the name and the invite code: more to build, and each request still needs a check by hand.

## Why this option

Product call by the user. An email request meets the Google rule with no new code, and the in-app action covers most deletions.
