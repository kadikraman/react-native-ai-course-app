import { ConvexError, v } from 'convex/values';

import { mutation } from './_generated/server';
import { rateLimiter } from './rateLimits';

const KEY_MAX_LENGTH = 64;

// Called only by the API route GET /api/ideas, before it picks an idea.
// The secret stops other callers from using up the limits.
// See docs/decisions/2026-12-01-ideas-limit-shared-secret.md
export const limit = mutation({
  args: { secret: v.string(), key: v.string() },
  returns: v.object({ ok: v.boolean(), retryAfter: v.optional(v.number()) }),
  handler: async (ctx, { secret, key }) => {
    const expected = process.env.IDEAS_RATE_LIMIT_SECRET;
    if (!expected || secret !== expected) {
      throw new ConvexError({ kind: 'badSecret' });
    }
    if (key.length === 0 || key.length > KEY_MAX_LENGTH) {
      throw new ConvexError({ kind: 'badFormat' });
    }

    // Check the per-IP limit first, so that one busy client does not use up the global limit.
    const perIp = await rateLimiter.limit(ctx, 'ideasPerIp', { key });
    if (!perIp.ok) {
      return { ok: false, retryAfter: perIp.retryAfter };
    }
    const global = await rateLimiter.limit(ctx, 'ideasGlobal');
    if (!global.ok) {
      return { ok: false, retryAfter: global.retryAfter };
    }
    return { ok: true };
  },
});
