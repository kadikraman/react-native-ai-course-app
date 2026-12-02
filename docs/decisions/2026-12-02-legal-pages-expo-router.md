# Support and privacy pages are Expo Router routes

Date: 2026-12-02
Plan: [009 Support, privacy and data deletion pages](../plans/009-support-privacy-pages.md)

## Decision

The Privacy Policy, Support and Delete data pages are the Expo Router routes `/privacy`, `/support` and `/delete-data` in this app. The Deploy workflow publishes them at https://my-home-app.expo.app, and Settings links to them in the app.

## Context

Apple and Google need public URLs for the privacy policy and support, and Google needs a deletion URL. Both stores also need the privacy policy in the app. Sources: https://developer.apple.com/app-store/app-privacy-details/ and https://support.google.com/googleplay/android-developer/answer/10144311

## Options considered

- A separate website, such as GitHub Pages or Notion: a second place to keep in sync with the app, and the app would still need a link to it.
- Links in the app to a web page only: works, but the route gives in-app text on the phone and the public page from one file.

## Why this option

One file gives the in-app page and the public URL. The web app is already deployed on each push to `main` (see [Deploy with an EAS workflow on each push to main](2026-12-02-deploy-workflow.md)).
