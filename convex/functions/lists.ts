import { query, mutation } from "../_generated/server";
import { v } from "convex/values";

// Get all lists for a user
export const getLists = query({
  args: { userId: v.id("users") },
  handler: async (ctx, args) => {
    const lists = await ctx.db
      .query("lists")
      .withIndex("by_user")
      .filter((q) => q.eq(q.field("userId"), args.userId))
      .collect();

    return lists;
  },
});

// Get a specific list with all items
export const getListWithItems = query({
  args: { listId: v.id("lists") },
  handler: async (ctx, args) => {
    const list = await ctx.db.get(args.listId);
    if (!list) {
      return null;
    }

    const items = await ctx.db
      .query("listItems")
      .withIndex("by_list")
      .filter((q) => q.eq(q.field("listId"), args.listId))
      .collect();

    return {
      ...list,
      items: items.sort((a, b) => a.order - b.order),
    };
  },
});

// Create a new list
export const createList = mutation({
  args: {
    userId: v.id("users"),
    partnerId: v.optional(v.id("users")),
    name: v.string(),
    type: v.union(v.literal("groceries"), v.literal("todos")),
  },
  handler: async (ctx, args) => {
    const now = Date.now();

    // Create list for current user
    const listId = await ctx.db.insert("lists", {
      userId: args.userId,
      partnerId: args.partnerId,
      name: args.name,
      type: args.type,
      isShared: !!args.partnerId,
      createdAt: now,
      updatedAt: now,
    });

    // If shared, create a mirror list for partner
    if (args.partnerId) {
      await ctx.db.insert("lists", {
        userId: args.partnerId,
        partnerId: args.userId,
        name: args.name,
        type: args.type,
        isShared: true,
        createdAt: now,
        updatedAt: now,
      });
    }

    return { listId };
  },
});

// Add item to a list
export const addListItem = mutation({
  args: {
    listId: v.id("lists"),
    userId: v.id("users"),
    text: v.string(),
  },
  handler: async (ctx, args) => {
    // Get current items to determine order
    const existingItems = await ctx.db
      .query("listItems")
      .withIndex("by_list")
      .filter((q) => q.eq(q.field("listId"), args.listId))
      .collect();

    const maxOrder = existingItems.reduce(
      (max, item) => Math.max(max, item.order),
      -1
    );

    const now = Date.now();

    const itemId = await ctx.db.insert("listItems", {
      listId: args.listId,
      userId: args.userId,
      text: args.text,
      completed: false,
      order: maxOrder + 1,
      createdAt: now,
      updatedAt: now,
    });

    return { itemId };
  },
});

// Toggle item completion
export const toggleListItem = mutation({
  args: {
    itemId: v.id("listItems"),
    completed: v.boolean(),
  },
  handler: async (ctx, args) => {
    await ctx.db.patch(args.itemId, {
      completed: args.completed,
      updatedAt: Date.now(),
    });
  },
});

// Update item text
export const updateListItem = mutation({
  args: {
    itemId: v.id("listItems"),
    text: v.string(),
  },
  handler: async (ctx, args) => {
    await ctx.db.patch(args.itemId, {
      text: args.text,
      updatedAt: Date.now(),
    });
  },
});

// Delete list item
export const deleteListItem = mutation({
  args: { itemId: v.id("listItems") },
  handler: async (ctx, args) => {
    await ctx.db.delete(args.itemId);
  },
});

// Delete a list and all its items
export const deleteList = mutation({
  args: { listId: v.id("lists") },
  handler: async (ctx, args) => {
    // Delete all items in the list
    const items = await ctx.db
      .query("listItems")
      .withIndex("by_list")
      .filter((q) => q.eq(q.field("listId"), args.listId))
      .collect();

    for (const item of items) {
      await ctx.db.delete(item._id);
    }

    // Delete the list
    await ctx.db.delete(args.listId);
  },
});

// Reorder list items
export const reorderListItems = mutation({
  args: {
    listId: v.id("lists"),
    itemIds: v.array(v.id("listItems")),
  },
  handler: async (ctx, args) => {
    const now = Date.now();

    for (let i = 0; i < args.itemIds.length; i++) {
      await ctx.db.patch(args.itemIds[i], {
        order: i,
        updatedAt: now,
      });
    }
  },
});

// Get shared lists (for partner view)
export const getSharedLists = query({
  args: { userId: v.id("users") },
  handler: async (ctx, args) => {
    const lists = await ctx.db
      .query("lists")
      .withIndex("by_user")
      .filter((q) => q.eq(q.field("userId"), args.userId))
      .filter((q) => q.eq(q.field("isShared"), true))
      .collect();

    return lists;
  },
});
