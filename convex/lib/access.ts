import type { Id } from '../_generated/dataModel';
import type { MutationCtx, QueryCtx } from '../_generated/server';
import { isHouseholdId } from './formats';

// Finds a household by its secret ID. Returns null for a bad format or an unknown ID.
export async function findHousehold(ctx: QueryCtx, secretId: string) {
  if (!isHouseholdId(secretId)) return null;
  return await ctx.db
    .query('households')
    .withIndex('by_secretId', (q) => q.eq('secretId', secretId))
    .unique();
}

// Finds a member by its secret ID. The member ID uses the same format as the household ID.
export async function findMember(ctx: QueryCtx, secretId: string) {
  if (!isHouseholdId(secretId)) return null;
  return await ctx.db
    .query('members')
    .withIndex('by_secretId', (q) => q.eq('secretId', secretId))
    .unique();
}

export async function findMembership(
  ctx: QueryCtx,
  householdId: Id<'households'>,
  memberId: Id<'members'>,
) {
  return await ctx.db
    .query('memberships')
    .withIndex('by_household_member', (q) =>
      q.eq('householdId', householdId).eq('memberId', memberId),
    )
    .unique();
}

// Adds the membership when it is not there yet.
export async function addMembership(
  ctx: MutationCtx,
  householdId: Id<'households'>,
  memberId: Id<'members'>,
) {
  if (await findMembership(ctx, householdId, memberId)) return;
  await ctx.db.insert('memberships', { householdId, memberId });
}

/**
 * Finds the household and the member, and checks that the member is in the household.
 * Returns null when one of them does not exist or the member is not in the household.
 * Every function that reads or changes household data calls this before it does anything.
 */
export async function findMemberHousehold(
  ctx: QueryCtx,
  householdSecretId: string,
  memberSecretId: string,
) {
  const household = await findHousehold(ctx, householdSecretId);
  if (!household) return null;
  const member = await findMember(ctx, memberSecretId);
  if (!member) return null;
  if (!(await findMembership(ctx, household._id, member._id))) return null;
  return { household, member };
}

// The names of all members of a household, in alphabetical order.
export async function memberNames(ctx: QueryCtx, householdId: Id<'households'>) {
  const memberships = await ctx.db
    .query('memberships')
    .withIndex('by_household_member', (q) => q.eq('householdId', householdId))
    .collect();
  const names: string[] = [];
  for (const membership of memberships) {
    const member = await ctx.db.get(membership.memberId);
    if (member) names.push(member.name);
  }
  return names.sort((a, b) => a.localeCompare(b));
}

// The name that the lists show for a member that was deleted with "Delete my data".
// It is used inside sentences, such as "Added by a former member".
// See docs/decisions/2026-12-02-delete-my-data.md
export const FORMER_MEMBER_NAME = 'a former member';
