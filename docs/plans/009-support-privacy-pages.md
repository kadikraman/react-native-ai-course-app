# 009 Support, privacy and data deletion pages

Status: in progress

This plan follows the Apple and Google rules read on their sites. It is not legal advice.

## Done when

In a browser with no app and no sign-in, https://my-home-app.expo.app/support, https://my-home-app.expo.app/privacy and https://my-home-app.expo.app/delete-data open and show the content in "Page content" below. On an iPhone in Expo Go, Settings has links to Support and Privacy, and both open in the app. In Settings, "Delete my data" asks for a confirmation, then the member's name is gone from the Convex `members` table, and a second device in the same household still works.

Scope: three Expo Router routes (`/privacy`, `/support`, `/delete-data`), two links in Settings, a "Delete my data" action in Settings with a Convex mutation, and the answers for the App Store Connect and Play Console forms. Not in scope: a web form for deletion requests, a separate website, translations, rules for children, and regional laws (GDPR, CCPA).

## Research

- What must the Apple Support URL page have? An easy way to contact the developer. Source: guideline 1.5, https://developer.apple.com/app-store/review/guidelines/ ("Make sure your app and its Support URL include an easy way to contact you."). The App Store Connect field is required and must lead to contact information, such as an email address (read only from a summary of https://developer.apple.com/help/app-store-connect/reference/app-information/platform-version-information).
- What must the Apple privacy policy have? A public URL in App Store Connect (required). Source: https://developer.apple.com/app-store/app-privacy-details/ ("Privacy Policy (Required)"). Guideline 5.1.1(i) also asks for: a link that is easy to find in the app; what data is collected, how, and all its uses; that third parties give the same or equal protection; the retention and deletion policy; how a user can revoke consent or request deletion. Source: https://developer.apple.com/app-store/review/guidelines/ (read only from a summary; step 1 reads it word for word).
- Do automatically made accounts count for Apple? Yes. People must be able to delete "guest" accounts and their data, and start the deletion in the app. Deactivation is not enough. Deletion by hand is allowed when the app says how long it takes. Source: https://developer.apple.com/support/offering-account-deletion-in-your-app/
- What counts as "collected" for Apple? Data sent off the device and kept longer than needed to serve the request. Data from third-party SDKs counts as the app's data. Source: https://developer.apple.com/app-store/app-privacy-details/
- What must the Google privacy policy have? A public, active, non-geofenced URL that is not a PDF, labeled as a privacy policy, and also a link or text in the app. Content: the developer or app name, a privacy contact, the data types that the app accesses, collects, uses and shares, the parties that receive data, secure handling, and the retention and deletion policy. It must match the Data safety form. Source: https://support.google.com/googleplay/android-developer/answer/10144311
- What does the Google Data safety form need? Every app completes it, with a privacy policy link. It asks whether all data is encrypted in transit, and whether users can request deletion. Data sent to a service provider that processes it for the developer is "collected", not "shared". Source: https://support.google.com/googleplay/android-developer/answer/10787469
- What does Google need for account deletion? An in-app path (or an in-app link to the web page), and a web link in Play Console where a person can request deletion without the app. Deletion covers all data declared in the Data safety form. Data kept for security or legal reasons must be disclosed. Source: https://support.google.com/googleplay/android-developer/answer/13327111
- What support contact does Google need? A contact email (required). A website is recommended. Source: https://support.google.com/googleplay/android-developer/answer/9859152
- What data does the app send off the device? From `convex/schema.ts`: the member name (`members`), households with an invite code, memberships, shopping items, wheels with options and the last spin, and the members who added, ticked or spun them. The secret member and household IDs are random (see [Each device is one member with one name](../decisions/2026-12-01-member-per-device.md)). `GET /api/ideas` uses the IP address as the rate-limit key (`src/lib/ideas-rate-limit.ts`, see [Rate limits for the ideas route](../decisions/2026-12-01-ideas-rate-limits.md)).
- What stays on the device? The saved IDs and the appearance setting (`src/lib/household-storage.ts`, `src/lib/appearance-storage.ts`), the motion sensor data for the liquid animation, and the widget data.
- Are there analytics, crash reporting, advertising or tracking SDKs? No: `package.json` has none.
- How long does the rate limiter keep a key? Forever: the `@convex-dev/rate-limiter` component (0.4.3) keeps one row for each key, with the key as a plain string, and has no TTL and no cron (`node_modules/@convex-dev/rate-limiter/src/component/schema.ts`, `lib.ts`). The keys are IP addresses and random device IDs. Handled with a daily cleanup: see [Delete rate-limit rows after one day](../decisions/2026-12-02-rate-limit-cleanup.md).
- Is there a second ID? Yes: `household.deviceId` in `src/lib/household-storage.ts`, the key for the invite-code rate limit.
- What does Expo receive? `expo-updates` 58.0.23 sends `EAS-Client-ID`, a random installation ID, with each update request (`node_modules/expo-updates/ios/EXUpdates/AppLoader/FileDownloader.swift`). Expo Hosting adds `X-Real-IP` and shows request records (status, browser, region, duration) and API route logs in the dashboard. Sources: https://docs.expo.dev/eas/hosting/reference/responses-and-headers/ and https://docs.expo.dev/eas/hosting/api-routes/. Retention times: not found; the Privacy Policy points to https://expo.dev/privacy.
- Do native tabs show a route with no trigger? No: a push to `/privacy` opened the Shopping tab in Expo Go. Source: https://docs.expo.dev/router/advanced/native-tabs/. Handled with a root Stack: see [A root Stack over a (tabs) group](../decisions/2026-12-02-root-stack-tabs-group.md).
- Apple 5.1.1 (i) and (v): read again; they match the summary above.
- Can the app delete a member today? No (before this plan). `convex/members.ts` has `register` and `get` only. Settings has "Leave household" and "Delete household data" (`src/app/settings.tsx`).

## Steps

- [x] 1. Settle the unknowns by reading. Read guideline 5.1.1 word for word. Read how long the `@convex-dev/rate-limiter` component keeps a key (its source in `node_modules`). Read what Expo Hosting and EAS Update log about requests (Expo docs and Expo's privacy policy). Evidence: each answer is in "Research" with its source, and the Apple form answers for the IP address are settled.
- [ ] 2. "Delete my data" in Settings. A Convex mutation deletes the member, its memberships, and each household where it was the last member (with its items and wheels). The app clears its saved IDs and starts fresh, as after leaving the last household. The handling of shared content comes from the open question below. Evidence: on a phone in Expo Go, after the action, the Convex dashboard has no `members` row with the name, and a second device in a shared household still shows the list. `npx tsc --noEmit` and `npx expo lint` pass for the changed files. (Built on 2026-12-02: `members.remove` in `convex/members.ts`, `deleteMyData` in `src/components/household-provider.tsx`, `forgetAllHouseholdData` in `src/lib/household-storage.ts`, and "Privacy and data" in Settings. `FORMER_MEMBER_NAME` replaces "Someone" for deleted members. Checked: typecheck and lint. Not checked yet: the user's test on a phone, which deletes real data.)
- [x] 3. `/privacy` route (`src/app/privacy.tsx`) with the Privacy Policy content. Evidence: the page opens in Expo Go, and on the web with `npx expo export --platform web` and `npx expo serve`.
- [x] 4. `/support` route (`src/app/support.tsx`) with the Support content. Evidence: as in step 3.
- [x] 5. `/delete-data` route (`src/app/delete-data.tsx`) with the Delete data content. Evidence: as in step 3.
- [x] 6. Links to Support and Privacy in Settings. Evidence: an `agent-device` screenshot in Expo Go on the iOS Simulator, and a tap on each link opens its page. (Done on 2026-12-02 after the move to a root Stack: in Expo Go on the iPhone 17 Pro simulator, Privacy Policy and Support open with a "Back" button, Back returns to Settings, and the 4 tabs still open. On the web export, all routes return 200, the three pages have their own titles, and `/privacy` opens with no name. The pages use the placeholder `support@example.com` from `src/constants/legal.ts`.)
- [x] 7. Deploy and check. Push to `main`, so that `.eas/workflows/deploy.yml` publishes the pages. Evidence: `curl` gets status 200 and the page title for the three URLs on https://my-home-app.expo.app, with no sign-in. (Done on 2026-12-02: the Deploy runs for `954fbea` and `b70d458` succeeded. `/`, `/settings`, `/privacy`, `/support` and `/delete-data` return 200 with their titles, and the rendered Support page shows `my-home-app@kadi.dev`. The HTML from the server has the title but not the page text: the text needs JavaScript, as on every route of the app.)
- [ ] 8. Store forms (the user does this step). App Store Connect: Support URL `/support`, Privacy Policy URL `/privacy`, and the App Privacy details. Play Console: privacy policy URL `/privacy`, the contact email, the Data safety form, and the account deletion URL `/delete-data`. Evidence: both consoles accept the fields, and the answers match the Privacy Policy.

## Page content

### Privacy Policy (`/privacy`)

- Title "Privacy Policy", the app name, the developer "Kadi Kraman", and the effective date.
- Contact: the privacy contact email.
- Data the app collects, and why: the name that the user types, the household content (shopping items, wheels, options and spin results, and who added, ticked or spun them), random member and household IDs, the invite code, and the IP address for rate limiting (with its retention time from step 1). Use: app functionality only.
- Data that stays on the device: the saved IDs, the appearance setting, motion sensor data and widget data.
- What the app does not do: no ads, no tracking, no analytics, no sale of data.
- Who receives data: Convex (database) and Expo (web hosting, API routes and app updates), as service providers that process data for the developer and give the same protection.
- Security: data is sent over HTTPS.
- Retention: data stays while the user is a member of a household. A household is deleted when its last member leaves. IP retention from step 1.
- Your choices: leave a household, delete a household, "Delete my data", or a request by email, with the response time.
- Changes: how changes to the policy are announced, and the date of the last change.

### Support (`/support`)

- The app name, and the support email.
- A short how-to: join a household with an invite code, switch households, leave a household, delete your data, and add the widget.
- Links to the Privacy Policy and the Delete data page.

### Delete data (`/delete-data`)

- The app name and the developer name, as on the store listings.
- In the app: the steps to "Delete my data" in Settings.
- Without the app: email the support address with your name and your household invite code.
- What is deleted and what is kept (from the open question below), and the time that a request by email takes.

### Store form answers (draft, confirmed in step 1)

- Apple App Privacy: Contact Info > Name; User Content > Other User Content; Identifiers > User ID. All linked to the user, for app functionality. No tracking. The IP address depends on step 1.
- Google Data safety: Personal info > Name; App activity > other user-generated content; Device or other IDs. All collected for app functionality, not shared. Encrypted in transit: yes. Users can request deletion: yes.

## Risks

- "Delete my data" deletes the wrong rows, or breaks a shared household for other members. Handled in step 2.
- The pages say something that the app does not do, for example about the IP address or Expo logs. Handled in step 1, and the form answers are checked against the pages in step 8.
- The pages do not load without the app, or need JavaScript that a store reviewer's browser blocks. Handled in step 7.

## Assumptions and open questions

- Settled: after "Delete my data", shared items and wheel options stay, as added by "a former member". See ["Delete my data" deletes the member and keeps shared items](../decisions/2026-12-02-delete-my-data.md).
- Settled: the support and privacy email is `my-home-app@kadi.dev` (`SUPPORT_EMAIL` in `src/constants/legal.ts`).
- Settled in step 1: the IP address and the device ID are kept at most about two days. Expo's retention is not stated; the policy links to Expo's privacy policy.
- Not researched: rules for children, and regional laws (GDPR, CCPA).

## Decisions

- [Support and privacy pages are Expo Router routes](../decisions/2026-12-02-legal-pages-expo-router.md)
- [Data deletion without the app is an email request](../decisions/2026-12-02-delete-data-email-request.md)
- [The pages name Kadi Kraman as an individual developer](../decisions/2026-12-02-developer-individual.md)
- ["Delete my data" deletes the member and keeps shared items](../decisions/2026-12-02-delete-my-data.md)
- [Delete rate-limit rows after one day](../decisions/2026-12-02-rate-limit-cleanup.md)
- [A root Stack over a (tabs) group](../decisions/2026-12-02-root-stack-tabs-group.md)
