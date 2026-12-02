import { ConvexError, v } from 'convex/values';

import { internal } from './_generated/api';
import type { Doc } from './_generated/dataModel';
import type { MutationCtx } from './_generated/server';
import { internalMutation, mutation, query } from './_generated/server';
import {
  addMembership,
  findHousehold,
  findMember,
  findMemberHousehold,
  findMembership,
  memberNames,
} from './lib/access';
import { isHouseholdId, isInviteCode, normalizeInviteCode } from './lib/formats';
import { rateLimiter } from './rateLimits';

// The device makes both values with expo-crypto. See docs/decisions/2026-12-01-household-id-device-random.md
// The member who creates the household is its first member.
export const create = mutation({
  args: { secretId: v.string(), inviteCode: v.string(), memberSecretId: v.string() },
  returns: v.null(),
  handler: async (ctx, { secretId, inviteCode, memberSecretId }) => {
    if (!isHouseholdId(secretId) || !isInviteCode(inviteCode)) {
      throw new ConvexError({ kind: 'badFormat' });
    }
    const member = await findMember(ctx, memberSecretId);
    if (!member) {
      throw new ConvexError({ kind: 'noMember' });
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
    const householdId = await ctx.db.insert('households', {
      secretId,
      inviteCode,
      createdAt: Date.now(),
    });
    await addMembership(ctx, householdId, member._id);
    return null;
  },
});

const DELETE_BATCH = 500;

// Deletes the household at once, so that no function can find it any more. Its items and
// memberships are deleted after, in batches, so that a long list cannot go over the limits
// of one mutation.
export async function deleteHousehold(ctx: MutationCtx, household: Doc<'households'>) {
  await ctx.db.delete(household._id);
  await ctx.scheduler.runAfter(0, internal.households.deleteHouseholdRows, {
    householdId: household._id,
  });
}

// Deletes up to one batch of items, then of wheels, then of memberships, and runs again until
// none is left.
export const deleteHouseholdRows = internalMutation({
  args: { householdId: v.id('households') },
  returns: v.null(),
  handler: async (ctx, { householdId }) => {
    const items = await ctx.db
      .query('shoppingItems')
      .withIndex('by_household', (q) => q.eq('householdId', householdId))
      .take(DELETE_BATCH);
    for (const item of items) await ctx.db.delete(item._id);

    const wheels =
      items.length < DELETE_BATCH
        ? await ctx.db
            .query('wheels')
            .withIndex('by_household', (q) => q.eq('householdId', householdId))
            .take(DELETE_BATCH)
        : [];
    for (const wheel of wheels) await ctx.db.delete(wheel._id);

    const memberships =
      items.length < DELETE_BATCH && wheels.length < DELETE_BATCH
        ? await ctx.db
            .query('memberships')
            .withIndex('by_household_member', (q) => q.eq('householdId', householdId))
            .take(DELETE_BATCH)
        : [];
    for (const membership of memberships) await ctx.db.delete(membership._id);

    if (
      items.length === DELETE_BATCH ||
      wheels.length === DELETE_BATCH ||
      memberships.length === DELETE_BATCH
    ) {
      await ctx.scheduler.runAfter(0, internal.households.deleteHouseholdRows, { householdId });
    }
    return null;
  },
});

/**
 * "Delete household data": deletes the household for every member, with its items and
 * memberships. Other devices see it go from their list.
 */
export const remove = mutation({
  args: { secretId: v.string(), memberSecretId: v.string() },
  returns: v.null(),
  handler: async (ctx, { secretId, memberSecretId }) => {
    const access = await findMemberHousehold(ctx, secretId, memberSecretId);
    if (!access) {
      throw new ConvexError({ kind: 'notFound' });
    }
    await deleteHousehold(ctx, access.household);
    return null;
  },
});

/**
 * For the developer only, from the command line: deletes a household by its invite code,
 * for test data that no device can reach.
 * npx convex run households:removeByInviteCode '{"inviteCode":"TESTZZ22"}'
 */
export const removeByInviteCode = internalMutation({
  args: { inviteCode: v.string() },
  returns: v.boolean(),
  handler: async (ctx, { inviteCode }) => {
    const household = await ctx.db
      .query('households')
      .withIndex('by_inviteCode', (q) => q.eq('inviteCode', inviteCode))
      .unique();
    if (!household) return false;
    await deleteHousehold(ctx, household);
    return true;
  },
});

const DEVICE_ID_MAX_LENGTH = 64;

/**
 * Adds the member to the household that has this invite code. The member's other households
 * stay as they are. See docs/decisions/2026-12-01-several-households-per-device.md
 * A wrong code returns a result and does not throw: a thrown error rolls back the rate
 * limit count, so the wrong try would not count.
 */
export const join = mutation({
  args: { inviteCode: v.string(), deviceId: v.string(), memberSecretId: v.string() },
  returns: v.union(
    v.object({ kind: v.literal('joined'), householdId: v.string() }),
    v.object({ kind: v.literal('alreadyMember'), householdId: v.string() }),
    v.object({ kind: v.literal('wrongCode') }),
    v.object({ kind: v.literal('tooManyTries'), retryAfter: v.number() }),
  ),
  handler: async (ctx, { inviteCode, deviceId, memberSecretId }) => {
    const member = await findMember(ctx, memberSecretId);
    if (!member) {
      throw new ConvexError({ kind: 'noMember' });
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
    if (await findMembership(ctx, target._id, member._id)) {
      return { kind: 'alreadyMember' as const, householdId: target.secretId };
    }

    await addMembership(ctx, target._id, member._id);
    return { kind: 'joined' as const, householdId: target.secretId };
  },
});

/**
 * All households that this member is in, oldest first, with their member names.
 * The device keeps only its current household ID; this list comes from the memberships.
 * See docs/decisions/2026-12-01-several-households-per-device.md
 */
export const listMine = query({
  args: { memberSecretId: v.string() },
  returns: v.union(
    v.null(),
    v.array(
      v.object({
        householdId: v.string(),
        inviteCode: v.string(),
        memberNames: v.array(v.string()),
      }),
    ),
  ),
  handler: async (ctx, { memberSecretId }) => {
    const member = await findMember(ctx, memberSecretId);
    if (!member) return null;
    const memberships = await ctx.db
      .query('memberships')
      .withIndex('by_member', (q) => q.eq('memberId', member._id))
      .collect();
    const households = [];
    for (const membership of memberships) {
      const household = await ctx.db.get(membership.householdId);
      if (household) households.push(household);
    }
    households.sort((a, b) => a.createdAt - b.createdAt);
    const result = [];
    for (const household of households) {
      result.push({
        householdId: household.secretId,
        inviteCode: household.inviteCode,
        memberNames: await memberNames(ctx, household._id),
      });
    }
    return result;
  },
});

/**
 * Removes this member from the household. When no member is left, the household and its
 * items are deleted. See docs/decisions/2026-12-01-leave-household.md
 */
export const leave = mutation({
  args: { secretId: v.string(), memberSecretId: v.string() },
  returns: v.null(),
  handler: async (ctx, { secretId, memberSecretId }) => {
    const access = await findMemberHousehold(ctx, secretId, memberSecretId);
    if (!access) {
      throw new ConvexError({ kind: 'notFound' });
    }
    const membership = await findMembership(ctx, access.household._id, access.member._id);
    if (membership) await ctx.db.delete(membership._id);
    const others = await ctx.db
      .query('memberships')
      .withIndex('by_household_member', (q) => q.eq('householdId', access.household._id))
      .first();
    if (!others) await deleteHousehold(ctx, access.household);
    return null;
  },
});
