import { query, mutation } from "./_generated/server";
import { v } from "convex/values";

export const list = query({
  args: {
    status: v.optional(v.string()),
    assignedTo: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    if (args.status) {
      return await ctx.db
        .query("tasks")
        .withIndex("by_status", (q) => q.eq("status", args.status!))
        .collect();
    }
    if (args.assignedTo) {
      return await ctx.db
        .query("tasks")
        .withIndex("by_assignedTo", (q) => q.eq("assignedTo", args.assignedTo!))
        .collect();
    }
    return await ctx.db.query("tasks").collect();
  },
});

export const get = query({
  args: { id: v.id("tasks") },
  handler: async (ctx, args) => {
    return await ctx.db.get(args.id);
  },
});

export const create = mutation({
  args: {
    title: v.string(),
    description: v.string(),
    priority: v.string(),
    createdBy: v.string(),
    tags: v.array(v.string()),
    assignedTo: v.optional(v.string()),
    status: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const now = Date.now();
    const status =
      args.status ?? (args.assignedTo ? "assigned" : "inbox");
    const taskId = await ctx.db.insert("tasks", {
      title: args.title,
      description: args.description,
      status,
      priority: args.priority,
      createdBy: args.createdBy,
      assignedTo: args.assignedTo,
      tags: args.tags,
      output: undefined,
      createdAt: now,
      updatedAt: now,
    });

    await ctx.db.insert("activity", {
      agentId: args.createdBy,
      action: "task_created",
      summary: `Created task: ${args.title}`,
      taskId,
      createdAt: now,
    });

    if (args.assignedTo) {
      await ctx.db.insert("activity", {
        agentId: args.createdBy,
        action: "task_assigned",
        summary: `Assigned task to ${args.assignedTo}`,
        taskId,
        createdAt: now,
      });
    }

    return taskId;
  },
});

export const update = mutation({
  args: {
    id: v.id("tasks"),
    status: v.optional(v.string()),
    assignedTo: v.optional(v.string()),
    title: v.optional(v.string()),
    description: v.optional(v.string()),
    priority: v.optional(v.string()),
    tags: v.optional(v.array(v.string())),
    output: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const { id, ...updates } = args;

    // Validate status if provided
    if (args.status) {
      const validStatuses = ["inbox", "assigned", "in_progress", "review", "done"];
      if (!validStatuses.includes(args.status)) {
        throw new Error(
          `Invalid status: ${args.status}. Must be one of: ${validStatuses.join(", ")}`
        );
      }
    }

    const existing = await ctx.db.get(id);
    const filtered = Object.fromEntries(
      Object.entries(updates).filter(([, v]) => v !== undefined)
    );
    const now = Date.now();
    await ctx.db.patch(id, { ...filtered, updatedAt: now });

    if (existing) {
      const agentId = args.assignedTo ?? existing.assignedTo ?? existing.createdBy;

      if (args.status && args.status !== existing.status) {
        await ctx.db.insert("activity", {
          agentId,
          action: "status_change",
          summary: `Moved task to ${args.status}`,
          taskId: id,
          createdAt: now,
        });
      }

      if (args.assignedTo && args.assignedTo !== existing.assignedTo) {
        await ctx.db.insert("activity", {
          agentId: existing.assignedTo ?? existing.createdBy,
          action: "task_assigned",
          summary: `Assigned task to ${args.assignedTo}`,
          taskId: id,
          createdAt: now,
        });
      }
    }
  },
});

export const remove = mutation({
  args: { id: v.id("tasks") },
  handler: async (ctx, args) => {
    // Cascade delete comments
    const comments = await ctx.db
      .query("comments")
      .withIndex("by_taskId", (q) => q.eq("taskId", args.id))
      .collect();
    for (const comment of comments) {
      await ctx.db.delete(comment._id);
    }

    // Cascade delete attachments
    const attachments = await ctx.db
      .query("attachments")
      .withIndex("by_taskId", (q) => q.eq("taskId", args.id))
      .collect();
    for (const attachment of attachments) {
      await ctx.db.delete(attachment._id);
    }

    // Cascade delete activity referencing this task
    const activities = await ctx.db.query("activity").collect();
    for (const activity of activities) {
      if (activity.taskId === args.id) {
        await ctx.db.delete(activity._id);
      }
    }

    // Delete the task itself
    await ctx.db.delete(args.id);
  },
});
