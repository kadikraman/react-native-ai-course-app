import { HOUR, RateLimiter } from '@convex-dev/rate-limiter';

import { components } from './_generated/api';

// See docs/decisions/2026-12-01-invite-code-rate-limits.md
export const rateLimiter = new RateLimiter(components.rateLimiter, {
  // Per device, with the device ID as the key.
  inviteCodeTryPerDevice: { kind: 'fixed window', rate: 10, period: HOUR },
  // All devices together. A script can send a new device ID with each try, so this
  // limit is what stops a guesser.
  inviteCodeTryGlobal: { kind: 'fixed window', rate: 100, period: HOUR },
});
