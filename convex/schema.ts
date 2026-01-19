import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";

export default defineSchema({
  // Users table - stores user profiles
  users: defineTable({
    email: v.string(),
    pinHash: v.string(),
    name: v.optional(v.string()),
    partnerId: v.optional(v.id("users")),
    pairingCode: v.string(),
    nudgeCount: v.number(),
    lastNudgeDate: v.optional(v.string()),
    createdAt: v.number(),
    updatedAt: v.number(),
  })
    .index("by_email", ["email"])
    .index("by_pairing_code", ["pairingCode"])
    .index("by_partner", ["partnerId"]),

  // Nudges table - tracks nudge history
  nudges: defineTable({
    userId: v.id("users"),
    partnerId: v.id("users"),
    timestamp: v.number(),
    synced: v.boolean(),
  })
    .index("by_user", ["userId"])
    .index("by_partner", ["partnerId"])
    .index("by_user_partner", ["userId", "partnerId"]),

  // Lists table - stores shared lists
  lists: defineTable({
    userId: v.id("users"),
    partnerId: v.optional(v.id("users")),
    name: v.string(),
    type: v.union(v.literal("groceries"), v.literal("todos")),
    isShared: v.boolean(),
    createdAt: v.number(),
    updatedAt: v.number(),
  })
    .index("by_user", ["userId"])
    .index("by_partner", ["partnerId"]),

  // List items table - stores items in lists
  listItems: defineTable({
    listId: v.id("lists"),
    userId: v.id("users"),
    text: v.string(),
    completed: v.boolean(),
    order: v.number(),
    createdAt: v.number(),
    updatedAt: v.number(),
  })
    .index("by_list", ["listId"])
    .index("by_list_order", ["listId", "order"]),

  // Sync queue table - tracks offline changes
  syncQueue: defineTable({
    userId: v.id("users"),
    type: v.union(
      v.literal("nudge"),
      v.literal("list_item_add"),
      v.literal("list_item_update"),
      v.literal("list_item_delete")
    ),
    data: v.any(),
    timestamp: v.number(),
  })
    .index("by_user", ["userId"])
    .index("by_timestamp", ["timestamp"]),
});
