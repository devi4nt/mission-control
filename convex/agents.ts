import { query, mutation } from "./_generated/server";
import { v } from "convex/values";

export const list = query({
  args: {},
  handler: async (ctx) => {
    return await ctx.db.query("agents").collect();
  },
});

export const get = query({
  args: { agentId: v.string() },
  handler: async (ctx, args) => {
    return await ctx.db
      .query("agents")
      .withIndex("by_agentId", (q) => q.eq("agentId", args.agentId))
      .first();
  },
});

export const create = mutation({
  args: {
    agentId: v.string(),
    name: v.string(),
    emoji: v.string(),
    role: v.string(),
    type: v.string(),
    status: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const existing = await ctx.db
      .query("agents")
      .withIndex("by_agentId", (q) => q.eq("agentId", args.agentId))
      .first();
    if (existing) throw new Error(`Agent ${args.agentId} already exists`);
    return await ctx.db.insert("agents", {
      agentId: args.agentId,
      name: args.name,
      emoji: args.emoji,
      role: args.role,
      type: args.type,
      status: args.status ?? "IDLE",
      lastHeartbeat: Date.now(),
    });
  },
});

export const updateStatus = mutation({
  args: {
    agentId: v.string(),
    status: v.optional(v.string()),
    currentTask: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const agent = await ctx.db
      .query("agents")
      .withIndex("by_agentId", (q) => q.eq("agentId", args.agentId))
      .first();
    if (!agent) throw new Error(`Agent ${args.agentId} not found`);
    await ctx.db.patch(agent._id, {
      ...(args.status !== undefined && { status: args.status }),
      ...(args.currentTask !== undefined && { currentTask: args.currentTask }),
      lastHeartbeat: Date.now(),
    });
  },
});

export const seed = mutation({
  args: {},
  handler: async (ctx) => {
    const existing = await ctx.db.query("agents").collect();
    if (existing.length > 0) return "Agents already seeded";

    const agents = [
      {
        agentId: "main",
        name: "Glitch",
        emoji: "⚡",
        role: "Squad lead, interactive",
        type: "LEAD",
        status: "IDLE",
        lastHeartbeat: Date.now(),
      },
      {
        agentId: "scout",
        name: "Scout",
        emoji: "📈",
        role: "Growth & marketing intel",
        type: "SPC",
        status: "IDLE",
        lastHeartbeat: Date.now(),
      },
      {
        agentId: "recon",
        name: "Recon",
        emoji: "🔍",
        role: "Sales & market research",
        type: "SPC",
        status: "IDLE",
        lastHeartbeat: Date.now(),
      },
      {
        agentId: "scribe",
        name: "Scribe",
        emoji: "✍️",
        role: "Content & copy creation",
        type: "INT",
        status: "IDLE",
        lastHeartbeat: Date.now(),
      },
      {
        agentId: "mark",
        name: "Mark",
        emoji: "📣",
        role: "Marketing strategist",
        type: "SPC",
        status: "IDLE",
        lastHeartbeat: Date.now(),
      },
    ];

    for (const agent of agents) {
      await ctx.db.insert("agents", agent);
    }
    return `Seeded ${agents.length} agents`;
  },
});
