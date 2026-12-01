import { ConvexError, v } from 'convex/values';

import { internal } from './_generated/api';
import type { Doc } from './_generated/dataModel';
import type { MutationCtx, QueryCtx } from './_generated/server';
import { internalMutation, mutation, query } from './_generated/server';
import { isHouseholdId, isInviteCode, normalizeInviteCode } from './lib/formats';
import { rateLimiter } from './rateLimits';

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

const ITEM_DELETE_BATCH = 500;

// Deletes the household at once, so that no function can find it any more. Its items are
// deleted after, in batches, so that a long list cannot go over the limits of one mutation.
export async function deleteHousehold(ctx: MutationCtx, household: Doc<'households'>) {
  await ctx.db.delete(household._id);
  await ctx.scheduler.runAfter(0, internal.households.deleteItems, {
    householdId: household._id,
  });
}

export const deleteItems = internalMutation({
  args: { householdId: v.id('households') },
  returns: v.null(),
  handler: async (ctx, { householdId }) => {
    const items = await ctx.db
      .query('shoppingItems')
      .withIndex('by_household', (q) => q.eq('householdId', householdId))
      .take(ITEM_DELETE_BATCH);
    for (const item of items) {
      await ctx.db.delete(item._id);
    }
    if (items.length === ITEM_DELETE_BATCH) {
      await ctx.scheduler.runAfter(0, internal.households.deleteItems, { householdId });
    }
    return null;
  },
});

const DEVICE_ID_MAX_LENGTH = 64;

/**
 * Joins the household that has this invite code, and deletes the device's current household.
 * A wrong code returns a result and does not throw: a thrown error rolls back the rate
 * limit count, so the wrong try would not count.
 */
export const join = mutation({
  args: { inviteCode: v.string(), deviceId: v.string(), currentSecretId: v.string() },
  returns: v.union(
    v.object({ kind: v.literal('joined'), householdId: v.string() }),
    v.object({ kind: v.literal('wrongCode') }),
    v.object({ kind: v.literal('ownHousehold') }),
    v.object({ kind: v.literal('tooManyTries'), retryAfter: v.number() }),
  ),
  handler: async (ctx, { inviteCode, deviceId, currentSecretId }) => {
    const current = await findHousehold(ctx, currentSecretId);
    if (!current) {
      throw new ConvexError({ kind: 'noHousehold' });
    }
    if (!deviceId || deviceId.length > DEVICE_ID_MAX_LENGTH) {
      throw new ConvexError({ kind: 'badFormat' });
    }

    const perDevice = await rateLimiter.limit(ctx, 'inviteCodeTryPerDevice', { key: deviceId });
    if (!perDevice.ok) return { kind: 'tooManyTries' as const, retryAfter: perDevice.retryAfter };
    const global = await rateLimiter.limit(ctx, 'inviteCodeTryGlobal');
    if (!global.ok) return { kind: 'tooManyTries' as const, retryAfter: global.retryAfter };

    const code = normalizeInviteCode(inviteCode);
    if (!isInviteCode(code)) return { kind: 'wrongCode' as const };
    const target = await ctx.db
      .query('households')
      .withIndex('by_inviteCode', (q) => q.eq('inviteCode', code))
      .unique();
    if (!target) return { kind: 'wrongCode' as const };
    if (target._id === current._id) return { kind: 'ownHousehold' as const };

    // See docs/decisions/2026-12-01-join-deletes-old-household.md
    await deleteHousehold(ctx, current);
    return { kind: 'joined' as const, householdId: target.secretId };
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
