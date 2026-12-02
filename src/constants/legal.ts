/**
 * Facts for the Privacy Policy, Support and Delete data pages (plan 009).
 * See docs/plans/009-support-privacy-pages.md and docs/decisions/2026-12-02-legal-pages-expo-router.md
 */

export const APP_NAME = 'My Home';

/** An individual developer. See docs/decisions/2026-12-02-developer-individual.md */
export const DEVELOPER_NAME = 'Kadi Kraman';

// TODO before store submission: replace with the real address
export const SUPPORT_EMAIL = 'support@example.com';

export const EFFECTIVE_DATE = '2 December 2026';

/** How long the rate limiter keeps the IP address and the random device ID (a daily Convex cron deletes them). */
export const RATE_LIMIT_RETENTION_TEXT =
  'The rate limiter keeps these records for at most two days, then deletes them automatically.';

/** The time to answer a deletion request by email. */
export const DELETE_REQUEST_DAYS = 30;

export const EXPO_PRIVACY_URL = 'https://expo.dev/privacy';

/** These pages open without a name or a household, for example for a store reviewer on the web. */
export const PUBLIC_PATHS: readonly string[] = ['/privacy', '/support', '/delete-data'];
