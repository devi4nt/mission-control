import { query, mutation } from "./_generated/server";
import { v } from "convex/values";

export const list = query({
  args: {
    status: v.optional(v.string()),
    agentId: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    if (args.agentId) {
      const results = await ctx.db
        .query("findings")
        .withIndex("by_agentId", (q) => q.eq("agentId", args.agentId!))
        .collect();
      if (args.status) return results.filter((f) => f.status === args.status);
      return results;
    }
    if (args.status) {
      return await ctx.db
        .query("findings")
        .withIndex("by_status", (q) => q.eq("status", args.status!))
        .collect();
    }
    return await ctx.db.query("findings").collect();
  },
});

export const create = mutation({
  args: {
    agentId: v.string(),
    title: v.string(),
    what: v.string(),
    whyItMatters: v.string(),
    suggestedAction: v.string(),
    priority: v.string(),
    confidence: v.string(),
    sources: v.array(v.string()),
    tags: v.array(v.string()),
  },
  handler: async (ctx, args) => {
    const now = Date.now();
    const findingId = await ctx.db.insert("findings", {
      ...args,
      status: "new",
      createdAt: now,
    });

    await ctx.db.insert("activity", {
      agentId: args.agentId,
      action: "finding",
      summary: `Reported finding: ${args.title}`,
      createdAt: now,
    });

    return findingId;
  },
});

export const updateStatus = mutation({
  args: {
    id: v.id("findings"),
    status: v.string(),
  },
  handler: async (ctx, args) => {
    await ctx.db.patch(args.id, { status: args.status });
  },
});

export const remove = mutation({
  args: { id: v.id("findings") },
  handler: async (ctx, args) => {
    await ctx.db.delete(args.id);
  },
});
