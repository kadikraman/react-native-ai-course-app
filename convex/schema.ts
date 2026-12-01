import { defineSchema, defineTable } from 'convex/server';
import { v } from 'convex/values';

export default defineSchema({
  households: defineTable({
    // The secret household ID that the devices save. Never the document _id.
    secretId: v.string(),
    inviteCode: v.string(),
    createdAt: v.number(),
  })
    .index('by_secretId', ['secretId'])
    .index('by_inviteCode', ['inviteCode']),

  // One member for each device. See docs/decisions/2026-12-01-member-per-device.md
  members: defineTable({
    // The secret member ID that the device saves. The server never returns it.
    secretId: v.string(),
    name: v.string(),
    createdAt: v.number(),
  }).index('by_secretId', ['secretId']),

  memberships: defineTable({
    householdId: v.id('households'),
    memberId: v.id('members'),
  })
    .index('by_household_member', ['householdId', 'memberId'])
    .index('by_member', ['memberId']),

  shoppingItems: defineTable({
    householdId: v.id('households'),
    name: v.string(),
    checked: v.boolean(),
    createdAt: v.number(),
    // See docs/decisions/2026-12-01-item-attribution.md
    addedBy: v.id('members'),
    // Set while the item is ticked, cleared when it is unticked.
    checkedBy: v.optional(v.id('members')),
  }).index('by_household', ['householdId']),
});
