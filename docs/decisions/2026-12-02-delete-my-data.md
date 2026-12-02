# "Delete my data" deletes the member and keeps shared items

Date: 2026-12-02
Plan: [009 Support, privacy and data deletion pages](../plans/009-support-privacy-pages.md)

## Decision

Settings has "Delete my data", in the "Privacy and data" section, with a confirmation. The `members.remove` mutation deletes the member (with its name) and all its memberships. Each household where it was the last member is deleted with its items and wheels. In households that other members still use, the items and wheel options that it added stay, and the lists show "a former member" (`FORMER_MEMBER_NAME` in `convex/lib/access.ts`) for it. The device then forgets its member ID, its current household ID and its device ID, makes a new member ID, and shows the name screen.

## Context

Each device makes a member with a name, with no sign-in. Apple counts automatically made accounts, and Apple and Google need account deletion in the app. Sources: https://developer.apple.com/support/offering-account-deletion-in-your-app/ and https://support.google.com/googleplay/android-developer/answer/13327111

## Options considered

- Delete the items and wheel options that the member added, in every household: other members would lose parts of their shared list.

## Why this option

Product call by the user. The name is the personal data; the items belong to the shared household. The member document is deleted, so the `addedBy` IDs that stay point to no person.
