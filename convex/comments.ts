import { query, mutation } from "./_generated/server";
import { v } from "convex/values";

export const byTask = query({
  args: { taskId: v.id("tasks") },
  handler: async (ctx, args) => {
    return await ctx.db
      .query("comments")
      .withIndex("by_taskId", (q) => q.eq("taskId", args.taskId))
      .collect();
  },
});

export const create = mutation({
  args: {
    taskId: v.id("tasks"),
    agentId: v.string(),
    content: v.string(),
  },
  handler: async (ctx, args) => {
    return await ctx.db.insert("comments", {
      taskId: args.taskId,
      agentId: args.agentId,
      content: args.content,
      createdAt: Date.now(),
    });
  },
});
