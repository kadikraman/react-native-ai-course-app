import { ConvexError, v } from 'convex/values';

import type { Doc, Id } from './_generated/dataModel';
import type { MutationCtx, QueryCtx } from './_generated/server';
import { mutation, query } from './_generated/server';
import { FORMER_MEMBER_NAME, findMemberHousehold } from './lib/access';

// Decider wheels of a household. See docs/plans/007-decider-wheel.md
// See docs/decisions/2026-12-02-several-named-wheels.md for the limits.
export const WHEEL_NAME_MAX_LENGTH = 40;
export const OPTION_MAX_LENGTH = 40;
export const MAX_OPTIONS = 12;
export const MAX_WHEELS = 30;

const access = { householdId: v.string(), memberSecretId: v.string() };

const wheelView = v.object({
  id: v.id('wheels'),
  name: v.string(),
  createdAt: v.number(),
  options: v.array(v.object({ id: v.string(), label: v.string(), addedByName: v.string() })),
  lastResult: v.optional(
    v.object({
      optionId: v.string(),
      label: v.string(),
      spunByName: v.string(),
      spunAt: v.number(),
    }),
  ),
});

function cleanText(text: string, max: number, kind: 'badName' | 'badOption') {
  const trimmed = text.trim();
  if (!trimmed || trimmed.length > max) throw new ConvexError({ kind });
  return trimmed;
}

// Finds the member's household and the wheel, and checks that the wheel belongs to it.
async function findWheel(
  ctx: MutationCtx,
  householdId: string,
  memberSecretId: string,
  wheelId: Id<'wheels'>,
) {
  const found = await findMemberHousehold(ctx, householdId, memberSecretId);
  if (!found) throw new ConvexError({ kind: 'notFound' });
  const wheel = await ctx.db.get(wheelId);
  if (!wheel || wheel.householdId !== found.household._id) {
    throw new ConvexError({ kind: 'notFound' });
  }
  return { ...found, wheel };
}

async function toView(ctx: QueryCtx, wheel: Doc<'wheels'>, names: Map<Id<'members'>, string>) {
  async function nameOf(memberId: Id<'members'>) {
    if (!names.has(memberId)) names.set(memberId, (await ctx.db.get(memberId))?.name ?? FORMER_MEMBER_NAME);
    return names.get(memberId)!;
  }
  const options = [];
  for (const option of wheel.options) {
    options.push({ id: option.id, label: option.label, addedByName: await nameOf(option.addedBy) });
  }
  return {
    id: wheel._id,
    name: wheel.name,
    createdAt: wheel.createdAt,
    options,
    lastResult: wheel.lastResult
      ? {
          optionId: wheel.lastResult.optionId,
          label: wheel.lastResult.label,
          spunByName: await nameOf(wheel.lastResult.spunBy),
          spunAt: wheel.lastResult.spunAt,
        }
      : undefined,
  };
}

// The wheels of a household, newest first.
// Returns null when the household does not exist or the member is not in it.
export const list = query({
  args: access,
  returns: v.union(v.null(), v.array(wheelView)),
  handler: async (ctx, { householdId, memberSecretId }) => {
    const found = await findMemberHousehold(ctx, householdId, memberSecretId);
    if (!found) return null;
    const wheels = await ctx.db
      .query('wheels')
      .withIndex('by_household', (q) => q.eq('householdId', found.household._id))
      .collect();
    wheels.sort((a, b) => b.createdAt - a.createdAt);
    const names = new Map<Id<'members'>, string>();
    const result = [];
    for (const wheel of wheels) result.push(await toView(ctx, wheel, names));
    return result;
  },
});

export const create = mutation({
  args: { ...access, name: v.string() },
  returns: v.id('wheels'),
  handler: async (ctx, { householdId, memberSecretId, name }) => {
    const found = await findMemberHousehold(ctx, householdId, memberSecretId);
    if (!found) throw new ConvexError({ kind: 'notFound' });
    const existing = await ctx.db
      .query('wheels')
      .withIndex('by_household', (q) => q.eq('householdId', found.household._id))
      .collect();
    if (existing.length >= MAX_WHEELS) throw new ConvexError({ kind: 'tooManyWheels' });
    return await ctx.db.insert('wheels', {
      householdId: found.household._id,
      name: cleanText(name, WHEEL_NAME_MAX_LENGTH, 'badName'),
      createdAt: Date.now(),
      options: [],
    });
  },
});

export const rename = mutation({
  args: { ...access, wheelId: v.id('wheels'), name: v.string() },
  returns: v.null(),
  handler: async (ctx, { householdId, memberSecretId, wheelId, name }) => {
    const { wheel } = await findWheel(ctx, householdId, memberSecretId, wheelId);
    await ctx.db.patch(wheel._id, { name: cleanText(name, WHEEL_NAME_MAX_LENGTH, 'badName') });
    return null;
  },
});

export const remove = mutation({
  args: { ...access, wheelId: v.id('wheels') },
  returns: v.null(),
  handler: async (ctx, { householdId, memberSecretId, wheelId }) => {
    const { wheel } = await findWheel(ctx, householdId, memberSecretId, wheelId);
    await ctx.db.delete(wheel._id);
    return null;
  },
});

export const addOption = mutation({
  args: { ...access, wheelId: v.id('wheels'), label: v.string() },
  returns: v.null(),
  handler: async (ctx, { householdId, memberSecretId, wheelId, label }) => {
    const { wheel, member } = await findWheel(ctx, householdId, memberSecretId, wheelId);
    if (wheel.options.length >= MAX_OPTIONS) throw new ConvexError({ kind: 'wheelFull' });
    // Math.random is seeded per function run in Convex, so each call gets a new value.
    const id = `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 8)}`;
    await ctx.db.patch(wheel._id, {
      options: [
        ...wheel.options,
        { id, label: cleanText(label, OPTION_MAX_LENGTH, 'badOption'), addedBy: member._id },
      ],
    });
    return null;
  },
});

export const removeOption = mutation({
  args: { ...access, wheelId: v.id('wheels'), optionId: v.string() },
  returns: v.null(),
  handler: async (ctx, { householdId, memberSecretId, wheelId, optionId }) => {
    const { wheel } = await findWheel(ctx, householdId, memberSecretId, wheelId);
    await ctx.db.patch(wheel._id, { options: wheel.options.filter((option) => option.id !== optionId) });
    return null;
  },
});

/**
 * Picks one option at random and saves it as the last result. The device that spun animates
 * to the returned index; the other devices see the new last result.
 * See docs/decisions/2026-12-02-wheel-result-server.md
 */
export const spin = mutation({
  args: { ...access, wheelId: v.id('wheels') },
  returns: v.object({ index: v.number(), optionId: v.string(), spunAt: v.number() }),
  handler: async (ctx, { householdId, memberSecretId, wheelId }) => {
    const { wheel, member } = await findWheel(ctx, householdId, memberSecretId, wheelId);
    if (wheel.options.length < 2) throw new ConvexError({ kind: 'tooFewOptions' });
    // Convex seeds Math.random for each function run. Source: https://docs.convex.dev/functions/runtimes
    const index = Math.floor(Math.random() * wheel.options.length);
    const option = wheel.options[index];
    const spunAt = Date.now();
    await ctx.db.patch(wheel._id, {
      lastResult: { optionId: option.id, label: option.label, spunBy: member._id, spunAt },
    });
    return { index, optionId: option.id, spunAt };
  },
});
