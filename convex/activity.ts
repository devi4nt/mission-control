import { query, mutation } from "./_generated/server";
import { v } from "convex/values";

export const list = query({
  args: {
    action: v.optional(v.string()),
    agentId: v.optional(v.string()),
    limit: v.optional(v.number()),
  },
  handler: async (ctx, args) => {
    let q = ctx.db.query("activity").withIndex("by_createdAt").order("desc");
    const results = await q.collect();

    let filtered = results;
    if (args.action) {
      filtered = filtered.filter((a) => a.action === args.action);
    }
    if (args.agentId) {
      filtered = filtered.filter((a) => a.agentId === args.agentId);
    }
    return filtered.slice(0, args.limit ?? 50);
  },
});

export const byTask = query({
  args: { taskId: v.id("tasks") },
  handler: async (ctx, args) => {
    const results = await ctx.db
      .query("activity")
      .withIndex("by_createdAt")
      .order("desc")
      .collect();
    return results.filter((a) => a.taskId === args.taskId);
  },
});

export const log = mutation({
  args: {
    agentId: v.string(),
    action: v.string(),
    summary: v.string(),
    taskId: v.optional(v.id("tasks")),
    metadata: v.optional(v.any()),
  },
  handler: async (ctx, args) => {
    return await ctx.db.insert("activity", {
      agentId: args.agentId,
      action: args.action,
      summary: args.summary,
      taskId: args.taskId,
      metadata: args.metadata,
      createdAt: Date.now(),
    });
  },
});
