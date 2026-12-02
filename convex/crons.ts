import { cronJobs } from 'convex/server';

import { internal } from './_generated/api';

const crons = cronJobs();

// See RATE_LIMIT_ROW_MAX_AGE in rateLimits.ts.
crons.daily(
  'delete old rate limit rows',
  { hourUTC: 3, minuteUTC: 0 },
  internal.rateLimits.deleteOldRows,
);

export default crons;
