import { ConvexError, v } from 'convex/values';

import type { QueryCtx } from './_generated/server';
import { mutation, query } from './_generated/server';
import { isHouseholdId, isInviteCode } from './lib/formats';

// Finds a household by its secret ID. Returns null for a bad format or an unknown ID.
export async function findHousehold(ctx: QueryCtx, secretId: string) {
  if (!isHouseholdId(secretId)) return null;
  return await ctx.db
    .query('households')
    .withIndex('by_secretId', (q) => q.eq('secretId', secretId))
    .unique();
}

// The device makes both values with expo-crypto. See docs/decisions/2026-12-01-household-id-device-random.md
export const create = mutation({
  args: { secretId: v.string(), inviteCode: v.string() },
  returns: v.null(),
  handler: async (ctx, { secretId, inviteCode }) => {
    if (!isHouseholdId(secretId) || !isInviteCode(inviteCode)) {
      throw new ConvexError({ kind: 'badFormat' });
    }
    if (await findHousehold(ctx, secretId)) {
      throw new ConvexError({ kind: 'idTaken' });
    }
    const codeOwner = await ctx.db
      .query('households')
      .withIndex('by_inviteCode', (q) => q.eq('inviteCode', inviteCode))
      .unique();
    if (codeOwner) {
      throw new ConvexError({ kind: 'codeTaken' });
    }
    await ctx.db.insert('households', { secretId, inviteCode, createdAt: Date.now() });
    return null;
  },
});

// Returns null when the household does not exist, for example after it was deleted.
export const get = query({
  args: { secretId: v.string() },
  returns: v.union(v.null(), v.object({ inviteCode: v.string() })),
  handler: async (ctx, { secretId }) => {
    const household = await findHousehold(ctx, secretId);
    if (!household) return null;
    return { inviteCode: household.inviteCode };
  },
});
