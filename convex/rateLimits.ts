import { HOUR, MINUTE, RateLimiter } from '@convex-dev/rate-limiter';
import { v } from 'convex/values';

import { components } from './_generated/api';
import { internalMutation } from './_generated/server';

export const rateLimiter = new RateLimiter(components.rateLimiter, {
  // See docs/decisions/2026-12-01-invite-code-rate-limits.md
  // Per device, with the device ID as the key.
  inviteCodeTryPerDevice: { kind: 'fixed window', rate: 10, period: HOUR },
  // All devices together. A script can send a new device ID with each try, so this
  // limit is what stops a guesser.
  inviteCodeTryGlobal: { kind: 'fixed window', rate: 100, period: HOUR },

  // See docs/decisions/2026-12-01-ideas-rate-limits.md
  // Per client IP, with the IP as the key.
  ideasPerIp: { kind: 'token bucket', rate: 30, period: MINUTE },
  // All clients together. Shards keep a high global rate fast.
  ideasGlobal: { kind: 'token bucket', rate: 1000, period: MINUTE, shards: 10 },
});

// The component keeps one row for each key (an IP address or a device ID) and never deletes
// it. The daily cron in crons.ts deletes the rows that are older than one day, so that a key
// is kept for at most about two days. The Privacy Policy states this.
// See docs/decisions/2026-12-02-rate-limit-cleanup.md
export const RATE_LIMIT_ROW_MAX_AGE = 24 * HOUR;

export const deleteOldRows = internalMutation({
  args: {},
  returns: v.null(),
  handler: async (ctx) => {
    await ctx.runMutation(components.rateLimiter.lib.clearAll, {
      before: Date.now() - RATE_LIMIT_ROW_MAX_AGE,
    });
    return null;
  },
});
