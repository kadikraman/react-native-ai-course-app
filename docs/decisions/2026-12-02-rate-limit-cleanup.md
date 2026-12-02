# Delete rate-limit rows after one day

Date: 2026-12-02
Plan: [009 Support, privacy and data deletion pages](../plans/009-support-privacy-pages.md)

## Decision

A daily Convex cron (`convex/crons.ts`, 03:00 UTC) runs `rateLimits.deleteOldRows`, which calls the component's `clearAll` for rows created more than one day ago. An IP address or a device ID is kept for at most about two days. The Privacy Policy states this.

## Context

The `@convex-dev/rate-limiter` component (0.4.3) keeps one row for each key, with the key as a plain string, and never deletes it: it has no TTL and no cron (`node_modules/@convex-dev/rate-limiter/src/component/schema.ts` and `lib.ts`). The keys are IP addresses (`/api/ideas`) and random device IDs (invite code tries). Apple and Google need the privacy policy to state retention. Sources: https://developer.apple.com/app-store/review/guidelines/ (5.1.1) and https://support.google.com/googleplay/android-developer/answer/10144311

## Options considered

- Keep the rows and state that IP addresses are kept with no end date: more personal data, kept for no reason.
- Hash the IP address before it is the key: the rows would still stay forever, and a hash of an IP address can be reversed by trying all addresses.
- Delete each row as soon as its window ends: the component has no such option.

## Why this option

The limits are per minute and per hour, so a row older than one day holds no state that matters. A deleted row only resets its limit early, at most once a day.
