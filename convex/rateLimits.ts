import { HOUR, MINUTE, RateLimiter } from '@convex-dev/rate-limiter';

import { components } from './_generated/api';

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
