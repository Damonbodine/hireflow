import { v } from "convex/values";
import { query, mutation, internalMutation } from "./_generated/server";
import { getActiveUser, requireRole } from "./authHelpers";

export const getCurrentUser = query({
  args: {},
  handler: async (ctx) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) return null;
    return await ctx.db
      .query("users")
      .withIndex("by_clerkId", (q) => q.eq("clerkId", identity.tokenIdentifier))
      .unique();
  },
});

export const list = query({
  args: {},
  handler: async (ctx) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) return [];
    if (!(await getActiveUser(ctx))) return [];
    return await ctx.db.query("users").order("desc").take(100);
  },
});

export const getById = query({
  args: { id: v.id("users") },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) return null;
    if (!(await getActiveUser(ctx))) return null;
    return await ctx.db.get(args.id);
  },
});

// Creates the signed-in user's own record on first sign-in. Identity comes from
// the verified session, never the browser. New accounts are inactive until a
// Hiring Admin activates them in Settings.
export const upsertCurrentUser = mutation({
  args: {},
  handler: async (ctx) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) throw new Error("Not authenticated");
    const name = identity.name ?? identity.givenName ?? identity.email ?? "New user";
    const email = identity.email ?? "";
    const existing = await ctx.db
      .query("users")
      .withIndex("by_clerkId", (q) => q.eq("clerkId", identity.tokenIdentifier))
      .unique();
    if (existing) {
      await ctx.db.patch(existing._id, { name, email });
      return existing._id;
    }
    return await ctx.db.insert("users", {
      clerkId: identity.tokenIdentifier,
      email,
      name,
      role: "Interviewer",
      isActive: false,
      createdAt: Date.now(),
    });
  },
});

export const update = mutation({
  args: {
    id: v.id("users"),
    name: v.optional(v.string()),
    role: v.optional(v.union(v.literal("HiringAdmin"), v.literal("HiringManager"), v.literal("Interviewer"), v.literal("Recruiter"))),
    departmentId: v.optional(v.id("departments")),
    isActive: v.optional(v.boolean()),
  },
  handler: async (ctx, args) => {
    const me = await requireRole(ctx, ["HiringAdmin"]);
    if (args.id === me._id && (args.isActive === false || (args.role && args.role !== "HiringAdmin"))) {
      throw new Error("You can't remove your own admin access");
    }
    const { id, ...fields } = args;
    const updates = Object.fromEntries(
      Object.entries(fields).filter(([_, val]) => val !== undefined)
    );
    const existing = await ctx.db.get(id);
    if (!existing) throw new Error("User not found");
    await ctx.db.patch(id, updates);
  },
});

// Bootstrap the first Hiring Admin in a fresh deployment. Not callable from the
// browser; run it from the Convex CLI after that person has signed in once:
//   npx convex run users:activateAdmin '{"email":"admin@example.org"}' --prod
export const activateAdmin = internalMutation({
  args: { email: v.string() },
  handler: async (ctx, args) => {
    const matches = (await ctx.db.query("users").take(1000)).filter(
      (u) => u.email.toLowerCase() === args.email.toLowerCase()
    );
    if (matches.length !== 1) {
      throw new Error(`Expected one user with that email, found ${matches.length}`);
    }
    await ctx.db.patch(matches[0]._id, { role: "HiringAdmin", isActive: true });
    return matches[0]._id;
  },
});
