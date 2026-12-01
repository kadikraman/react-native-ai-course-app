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

  shoppingItems: defineTable({
    householdId: v.id('households'),
    name: v.string(),
    checked: v.boolean(),
    createdAt: v.number(),
  }).index('by_household', ['householdId']),
});
