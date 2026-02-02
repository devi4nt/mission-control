import { query, mutation } from "./_generated/server";
import { v } from "convex/values";

export const byTask = query({
  args: { taskId: v.id("tasks") },
  handler: async (ctx, args) => {
    return await ctx.db
      .query("attachments")
      .withIndex("by_taskId", (q) => q.eq("taskId", args.taskId))
      .collect();
  },
});

export const create = mutation({
  args: {
    taskId: v.id("tasks"),
    title: v.string(),
    url: v.string(),
    type: v.string(),
    addedBy: v.string(),
  },
  handler: async (ctx, args) => {
    return await ctx.db.insert("attachments", {
      taskId: args.taskId,
      title: args.title,
      url: args.url,
      type: args.type,
      addedBy: args.addedBy,
      createdAt: Date.now(),
    });
  },
});

export const remove = mutation({
  args: { id: v.id("attachments") },
  handler: async (ctx, args) => {
    await ctx.db.delete(args.id);
  },
});
