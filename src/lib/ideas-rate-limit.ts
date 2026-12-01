import { ConvexHttpClient } from 'convex/browser';

import { api } from '../../convex/_generated/api';

// Server-only: used by the API route GET /api/ideas.
// See docs/decisions/2026-12-01-ideas-rate-limits.md

// The dev server does not add X-Real-IP, so in development all requests share this key.
const NO_IP_KEY = 'no-ip';

// The error code Convex sends when a mutation still conflicts after its retries.
const WRITE_CONFLICT_CODE = 'OptimisticConcurrencyControlFailure';
const CONFLICT_RETRY_AFTER_SECONDS = 1;

export type IdeasLimitResult = { ok: true } | { ok: false; retryAfterSeconds: number };

/** The client IP that Expo Hosting adds to each request. */
export function clientKey(request: Request): string {
  return request.headers.get('X-Real-IP')?.trim() || NO_IP_KEY;
}

/** Counts one request against the per-IP and global limits in Convex. */
export async function limitIdeasRequest(key: string): Promise<IdeasLimitResult> {
  const url = process.env.EXPO_PUBLIC_CONVEX_URL;
  const secret = process.env.IDEAS_RATE_LIMIT_SECRET;
  if (!url || !secret) {
    throw new Error('EXPO_PUBLIC_CONVEX_URL and IDEAS_RATE_LIMIT_SECRET must be set');
  }

  const client = new ConvexHttpClient(url);
  let result;
  try {
    result = await client.mutation(api.ideas.limit, { secret, key });
  } catch (error) {
    // Parallel calls with the same key write the same rate limit row. When they still conflict
    // after the Convex retries, the client sends too many requests at once, so refuse it.
    // See docs/decisions/2026-12-01-ideas-limit-conflict-429.md
    if (String(error).includes(WRITE_CONFLICT_CODE)) {
      return { ok: false, retryAfterSeconds: CONFLICT_RETRY_AFTER_SECONDS };
    }
    throw error;
  }
  if (result.ok) return { ok: true };
  return { ok: false, retryAfterSeconds: Math.max(1, Math.ceil((result.retryAfter ?? 0) / 1000)) };
}
