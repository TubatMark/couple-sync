import { query, mutation } from "../_generated/server";
import { v } from "convex/values";
import { getAuthUserId } from "@convex-dev/auth/server";

// Generate a random 6-digit pairing code
function generatePairingCode(): string {
  return Math.floor(100000 + Math.random() * 900000).toString();
}

// Hash a PIN (simple hash for demo - use bcrypt in production)
export function hashPin(pin: string): string {
  let hash = 0;
  for (let i = 0; i < pin.length; i++) {
    const char = pin.charCodeAt(i);
    hash = ((hash << 5) - hash) + char;
    hash = hash & hash;
  }
  return Math.abs(hash).toString(16);
}

// Create a new user
export const createUser = mutation({
  args: {
    email: v.string(),
    pin: v.string(),
    name: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    // Check if user already exists
    const existingUser = await ctx.db
      .query("users")
      .withIndex("by_email")
      .filter((q) => q.eq(q.field("email"), args.email))
      .first();

    if (existingUser) {
      throw new Error("User already exists with this email");
    }

    const pinHash = hashPin(args.pin);
    const pairingCode = generatePairingCode();
    const now = Date.now();

    const userId = await ctx.db.insert("users", {
      email: args.email,
      pinHash,
      name: args.name,
      pairingCode,
      nudgeCount: 0,
      createdAt: now,
      updatedAt: now,
    });

    return {
      userId,
      pairingCode,
    };
  },
});

// Sign in with email and PIN
export const signIn = mutation({
  args: {
    email: v.string(),
    pin: v.string(),
  },
  handler: async (ctx, args) => {
    const user = await ctx.db
      .query("users")
      .withIndex("by_email")
      .filter((q) => q.eq(q.field("email"), args.email))
      .first();

    if (!user) {
      throw new Error("User not found");
    }

    const pinHash = hashPin(args.pin);
    if (user.pinHash !== pinHash) {
      throw new Error("Invalid PIN");
    }

    return {
      userId: user._id,
      email: user.email,
      name: user.name,
      partnerId: user.partnerId,
      isPaired: !!user.partnerId,
    };
  },
});

// Get user by ID
export const getUser = query({
  args: { userId: v.id("users") },
  handler: async (ctx, args) => {
    const user = await ctx.db.get(args.userId);
    if (!user) {
      return null;
    }
    return {
      ...user,
      // Don't expose pinHash
      pinHash: undefined,
    };
  },
});

// Get user by email (public info only)
export const getUserByEmail = query({
  args: { email: v.string() },
  handler: async (ctx, args) => {
    const user = await ctx.db
      .query("users")
      .withIndex("by_email")
      .filter((q) => q.eq(q.field("email"), args.email))
      .first();

    if (!user) {
      return null;
    }
    return {
      _id: user._id,
      email: user.email,
      name: user.name,
      isPaired: !!user.partnerId,
    };
  },
});

// Update user profile
export const updateUser = mutation({
  args: {
    userId: v.id("users"),
    name: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    await ctx.db.patch(args.userId, {
      ...(args.name !== undefined && { name: args.name }),
      updatedAt: Date.now(),
    });
  },
});

// Reset PIN
export const resetPin = mutation({
  args: {
    userId: v.id("users"),
    newPin: v.string(),
    oldPin: v.string(),
  },
  handler: async (ctx, args) => {
    const user = await ctx.db.get(args.userId);
    if (!user) {
      throw new Error("User not found");
    }

    if (user.pinHash !== hashPin(args.oldPin)) {
      throw new Error("Invalid old PIN");
    }

    await ctx.db.patch(args.userId, {
      pinHash: hashPin(args.newPin),
      updatedAt: Date.now(),
    });
  },
});

// Delete account
export const deleteAccount = mutation({
  args: { userId: v.id("users") },
  handler: async (ctx, args) => {
    const user = await ctx.db.get(args.userId);
    if (!user) {
      throw new Error("User not found");
    }

    // Remove from partner if paired
    if (user.partnerId) {
      await ctx.db.patch(user.partnerId, {
        partnerId: undefined,
        updatedAt: Date.now(),
      });
    }

    // Delete all user data
    await ctx.db.delete(args.userId);
  },
});
