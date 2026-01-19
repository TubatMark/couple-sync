import { query, mutation } from "../_generated/server";
import { v } from "convex/values";

// Send a nudge to partner
export const sendNudge = mutation({
  args: {
    userId: v.id("users"),
  },
  handler: async (ctx, args) => {
    const user = await ctx.db.get(args.userId);
    if (!user) {
      throw new Error("User not found");
    }

    if (!user.partnerId) {
      throw new Error("User is not paired");
    }

    const now = Date.now();
    const today = new Date().toISOString().split("T")[0];

    // Check if it's a new day - reset count if so
    const lastNudgeDate = user.lastNudgeDate;
    if (lastNudgeDate !== today) {
      await ctx.db.patch(args.userId, {
        nudgeCount: 1,
        lastNudgeDate: today,
      });
    } else {
      await ctx.db.patch(args.userId, {
        nudgeCount: user.nudgeCount + 1,
      });
    }

    // Record the nudge
    await ctx.db.insert("nudges", {
      userId: args.userId,
      partnerId: user.partnerId,
      timestamp: now,
      synced: true,
    });

    return { success: true, timestamp: now };
  },
});

// Get nudge count for user
export const getNudgeCount = query({
  args: { userId: v.id("users") },
  handler: async (ctx, args) => {
    const user = await ctx.db.get(args.userId);
    if (!user) {
      return null;
    }

    const today = new Date().toISOString().split("T")[0];
    const lastNudgeDate = user.lastNudgeDate;

    return {
      count: lastNudgeDate === today ? user.nudgeCount : 0,
      lastNudgeDate: user.lastNudgeDate,
    };
  },
});

// Get partner's nudge count
export const getPartnerNudgeCount = query({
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

    const today = new Date().toISOString().split("T")[0];
    const lastNudgeDate = partner.lastNudgeDate;

    return {
      count: lastNudgeDate === today ? partner.nudgeCount : 0,
      lastNudgeDate: partner.lastNudgeDate,
      name: partner.name,
    };
  },
});

// Get nudge history (last 10 nudges)
export const getNudgeHistory = query({
  args: { userId: v.id("users") },
  handler: async (ctx, args) => {
    const user = await ctx.db.get(args.userId);
    if (!user) {
      return [];
    }

    const sentNudges = await ctx.db
      .query("nudges")
      .withIndex("by_user")
      .filter((q) => q.eq(q.field("userId"), args.userId))
      .collect();

    const receivedNudges = await ctx.db
      .query("nudges")
      .withIndex("by_partner")
      .filter((q) => q.eq(q.field("partnerId"), args.userId))
      .collect();

    // Combine and sort by timestamp
    const allNudges = [
      ...sentNudges.map((n) => ({ ...n, direction: "sent" })),
      ...receivedNudges.map((n) => ({ ...n, direction: "received" })),
    ].sort((a, b) => b.timestamp - a.timestamp);

    return allNudges.slice(0, 10);
  },
});

// Reset nudge count (for testing)
export const resetNudgeCount = mutation({
  args: { userId: v.id("users") },
  handler: async (ctx, args) => {
    await ctx.db.patch(args.userId, {
      nudgeCount: 0,
      lastNudgeDate: undefined,
    });
  },
});
