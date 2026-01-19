import { query, mutation } from "../_generated/server";
import { v } from "convex/values";

// Get user's pairing code
export const getPairingCode = query({
  args: { userId: v.id("users") },
  handler: async (ctx, args) => {
    const user = await ctx.db.get(args.userId);
    if (!user) {
      throw new Error("User not found");
    }
    return {
      pairingCode: user.pairingCode,
      name: user.name,
    };
  },
});

// Pair two users using pairing code
export const pairWithCode = mutation({
  args: {
    userId: v.id("users"),
    partnerPairingCode: v.string(),
  },
  handler: async (ctx, args) => {
    const user = await ctx.db.get(args.userId);
    if (!user) {
      throw new Error("User not found");
    }

    if (user.partnerId) {
      throw new Error("User is already paired");
    }

    // Find partner by pairing code
    const partner = await ctx.db
      .query("users")
      .withIndex("by_pairing_code")
      .filter((q) => q.eq(q.field("pairingCode"), args.partnerPairingCode))
      .first();

    if (!partner) {
      throw new Error("Invalid pairing code");
    }

    if (partner._id === args.userId) {
      throw new Error("Cannot pair with yourself");
    }

    if (partner.partnerId) {
      throw new Error("User with this code is already paired");
    }

    const now = Date.now();

    // Create the pair
    await ctx.db.patch(args.userId, {
      partnerId: partner._id,
      updatedAt: now,
    });

    await ctx.db.patch(partner._id, {
      partnerId: args.userId,
      updatedAt: now,
    });

    // Create default shared lists for the couple
    const groceriesListId = await ctx.db.insert("lists", {
      userId: args.userId,
      partnerId: partner._id,
      name: "Groceries",
      type: "groceries",
      isShared: true,
      createdAt: now,
      updatedAt: now,
    });

    const todosListId = await ctx.db.insert("lists", {
      userId: args.userId,
      partnerId: partner._id,
      name: "To-Do",
      type: "todos",
      isShared: true,
      createdAt: now,
      updatedAt: now,
    });

    // Create the same lists for the partner's view
    await ctx.db.insert("lists", {
      userId: partner._id,
      partnerId: args.userId,
      name: "Groceries",
      type: "groceries",
      isShared: true,
      createdAt: now,
      updatedAt: now,
    });

    await ctx.db.insert("lists", {
      userId: partner._id,
      partnerId: args.userId,
      name: "To-Do",
      type: "todos",
      isShared: true,
      createdAt: now,
      updatedAt: now,
    });

    return {
      success: true,
      partnerName: partner.name,
    };
  },
});

// Unpair from partner
export const unpair = mutation({
  args: { userId: v.id("users") },
  handler: async (ctx, args) => {
    const user = await ctx.db.get(args.userId);
    if (!user) {
      throw new Error("User not found");
    }

    if (!user.partnerId) {
      throw new Error("User is not paired");
    }

    const partner = await ctx.db.get(user.partnerId);
    if (partner) {
      await ctx.db.patch(partner._id, {
        partnerId: undefined,
        updatedAt: Date.now(),
      });
    }

    await ctx.db.patch(args.userId, {
      partnerId: undefined,
      updatedAt: Date.now(),
    });

    return { success: true };
  },
});

// Get partner info
export const getPartner = query({
  args: { userId: v.id("users") },
  handler: async (ctx, args) => {
    const user = await ctx.db.get(args.userId);
    if (!user || !user.partnerId) {
      return null;
    }

    const partner = await ctx.db.get(user.partnerId);
    if (!partner) {
      return null;
    }

    return {
      _id: partner._id,
      name: partner.name,
      email: partner.email,
      nudgeCount: partner.nudgeCount,
    };
  },
});

// Regenerate pairing code
export const regeneratePairingCode = mutation({
  args: { userId: v.id("users") },
  handler: async (ctx, args) => {
    const user = await ctx.db.get(args.userId);
    if (!user) {
      throw new Error("User not found");
    }

    const newCode = Math.floor(100000 + Math.random() * 900000).toString();

    await ctx.db.patch(args.userId, {
      pairingCode: newCode,
      updatedAt: Date.now(),
    });

    return { pairingCode: newCode };
  },
});
