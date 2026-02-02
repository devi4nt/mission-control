import { query, mutation } from "./_generated/server";
import { v } from "convex/values";

const VALID_AGENTS = ["main", "scout", "recon", "scribe", "mark", "chip", "canvas"];
const MENTION_REGEX = /@(main|scout|recon|scribe|mark|chip|canvas)\b/gi;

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
    const now = Date.now();
    const commentId = await ctx.db.insert("comments", {
      taskId: args.taskId,
      agentId: args.agentId,
      content: args.content,
      createdAt: now,
    });

    // Auto-log activity
    const task = await ctx.db.get(args.taskId);
    const taskLabel = task ? task.title : "a task";
    await ctx.db.insert("activity", {
      agentId: args.agentId,
      action: "comment",
      summary: `Commented on task: ${taskLabel}`,
      taskId: args.taskId,
      createdAt: now,
    });

    // Parse @mentions and create notifications
    const mentions = new Set<string>();
    let match;
    while ((match = MENTION_REGEX.exec(args.content)) !== null) {
      const id = match[1].toLowerCase();
      if (VALID_AGENTS.includes(id) && id !== args.agentId) {
        mentions.add(id);
      }
    }

    for (const mentionedAgent of mentions) {
      await ctx.db.insert("notifications", {
        agentId: mentionedAgent,
        type: "mention",
        content: `${args.agentId} mentioned you in a comment on "${taskLabel}"`,
        taskId: args.taskId,
        commentId,
        read: false,
        createdAt: now,
      });
    }

    return commentId;
  },
});
