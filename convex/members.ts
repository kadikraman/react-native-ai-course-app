import { ConvexError, v } from 'convex/values';

import { mutation, query } from './_generated/server';
import { deleteHousehold } from './households';
import { addMembership, findHousehold, findMember } from './lib/access';
import { isHouseholdId, MEMBER_NAME_MAX_LENGTH } from './lib/formats';

/**
 * Creates the member, or changes its name. See docs/decisions/2026-12-01-member-per-device.md
 *
 * `householdId` is for a device that had a household before members existed: the member and
 * its membership are added in one transaction, so that `households.get` never sees the
 * member without the membership. An unknown household is ignored.
 */
export const register = mutation({
  args: { memberSecretId: v.string(), name: v.string(), householdId: v.optional(v.string()) },
  returns: v.null(),
  handler: async (ctx, { memberSecretId, name, householdId }) => {
    const trimmed = name.trim();
    if (!trimmed || trimmed.length > MEMBER_NAME_MAX_LENGTH) {
      throw new ConvexError({ kind: 'badName' });
    }
    if (!isHouseholdId(memberSecretId)) {
      throw new ConvexError({ kind: 'badFormat' });
    }

    const existing = await findMember(ctx, memberSecretId);
    const memberId = existing
      ? existing._id
      : await ctx.db.insert('members', {
          secretId: memberSecretId,
          name: trimmed,
          createdAt: Date.now(),
        });
    if (existing) await ctx.db.patch(existing._id, { name: trimmed });

    if (householdId) {
      const household = await findHousehold(ctx, householdId);
      if (household) await addMembership(ctx, household._id, memberId);
    }
    return null;
  },
});

/**
 * "Delete my data": deletes the member (with its name) and all its memberships. Each household
 * where it was the last member is deleted with its items and wheels. In households that other
 * members still use, the items and wheel options that it added stay, and the lists show
 * "a former member" for it. See docs/decisions/2026-12-02-delete-my-data.md
 */
export const remove = mutation({
  args: { memberSecretId: v.string() },
  returns: v.null(),
  handler: async (ctx, { memberSecretId }) => {
    const member = await findMember(ctx, memberSecretId);
    if (!member) return null;
    const memberships = await ctx.db
      .query('memberships')
      .withIndex('by_member', (q) => q.eq('memberId', member._id))
      .collect();
    for (const membership of memberships) {
      await ctx.db.delete(membership._id);
      const others = await ctx.db
        .query('memberships')
        .withIndex('by_household_member', (q) => q.eq('householdId', membership.householdId))
        .first();
      if (others) continue;
      const household = await ctx.db.get(membership.householdId);
      if (household) await deleteHousehold(ctx, household);
    }
    await ctx.db.delete(member._id);
    return null;
  },
});

// Returns the name, or null when the device has no member yet.
export const get = query({
  args: { memberSecretId: v.string() },
  returns: v.union(v.null(), v.object({ name: v.string() })),
  handler: async (ctx, { memberSecretId }) => {
    const member = await findMember(ctx, memberSecretId);
    return member ? { name: member.name } : null;
  },
});
