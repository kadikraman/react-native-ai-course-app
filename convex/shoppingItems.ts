import { ConvexError, v } from 'convex/values';

import type { Id } from './_generated/dataModel';
import type { QueryCtx } from './_generated/server';
import { mutation, query } from './_generated/server';
import { FORMER_MEMBER_NAME, findMemberHousehold } from './lib/access';

export const ITEM_NAME_MAX_LENGTH = 200;

const access = { householdId: v.string(), memberSecretId: v.string() };

async function memberName(ctx: QueryCtx, memberId: Id<'members'> | undefined) {
  if (!memberId) return undefined;
  const member = await ctx.db.get(memberId);
  return member?.name ?? FORMER_MEMBER_NAME;
}

// The items of a household, with the names of who added and who ticked each one.
// Returns null when the household does not exist or the member is not in it.
export const list = query({
  args: access,
  returns: v.union(
    v.null(),
    v.array(
      v.object({
        id: v.id('shoppingItems'),
        name: v.string(),
        checked: v.boolean(),
        createdAt: v.number(),
        addedByName: v.string(),
        checkedByName: v.optional(v.string()),
      }),
    ),
  ),
  handler: async (ctx, { householdId, memberSecretId }) => {
    const found = await findMemberHousehold(ctx, householdId, memberSecretId);
    if (!found) return null;
    const items = await ctx.db
      .query('shoppingItems')
      .withIndex('by_household', (q) => q.eq('householdId', found.household._id))
      .collect();
    const names = new Map<Id<'members'>, string | undefined>();
    async function nameOf(memberId: Id<'members'> | undefined) {
      if (!memberId) return undefined;
      if (!names.has(memberId)) names.set(memberId, await memberName(ctx, memberId));
      return names.get(memberId);
    }
    const result = [];
    for (const item of items) {
      result.push({
        id: item._id,
        name: item.name,
        checked: item.checked,
        createdAt: item.createdAt,
        addedByName: (await nameOf(item.addedBy)) ?? FORMER_MEMBER_NAME,
        checkedByName: item.checked ? await nameOf(item.checkedBy) : undefined,
      });
    }
    return result;
  },
});

export const add = mutation({
  args: { ...access, name: v.string() },
  returns: v.null(),
  handler: async (ctx, { householdId, memberSecretId, name }) => {
    const found = await findMemberHousehold(ctx, householdId, memberSecretId);
    if (!found) throw new ConvexError({ kind: 'notFound' });
    const trimmed = name.trim();
    if (!trimmed || trimmed.length > ITEM_NAME_MAX_LENGTH) {
      throw new ConvexError({ kind: 'badName' });
    }
    await ctx.db.insert('shoppingItems', {
      householdId: found.household._id,
      name: trimmed,
      checked: false,
      createdAt: Date.now(),
      addedBy: found.member._id,
    });
    return null;
  },
});

// Finds an item of this household. Stops when the item belongs to another household.
async function findItem(
  ctx: QueryCtx,
  householdId: string,
  memberSecretId: string,
  itemId: Id<'shoppingItems'>,
) {
  const found = await findMemberHousehold(ctx, householdId, memberSecretId);
  if (!found) throw new ConvexError({ kind: 'notFound' });
  const item = await ctx.db.get(itemId);
  if (!item || item.householdId !== found.household._id) {
    throw new ConvexError({ kind: 'notFound' });
  }
  return { item, member: found.member };
}

export const setChecked = mutation({
  args: { ...access, itemId: v.id('shoppingItems'), checked: v.boolean() },
  returns: v.null(),
  handler: async (ctx, { householdId, memberSecretId, itemId, checked }) => {
    const { item, member } = await findItem(ctx, householdId, memberSecretId, itemId);
    await ctx.db.patch(item._id, { checked, checkedBy: checked ? member._id : undefined });
    return null;
  },
});

export const remove = mutation({
  args: { ...access, itemId: v.id('shoppingItems') },
  returns: v.null(),
  handler: async (ctx, { householdId, memberSecretId, itemId }) => {
    const { item } = await findItem(ctx, householdId, memberSecretId, itemId);
    await ctx.db.delete(item._id);
    return null;
  },
});
