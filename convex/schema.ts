import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";

export default defineSchema({
  agents: defineTable({
    agentId: v.string(),
    name: v.string(),
    emoji: v.string(),
    role: v.string(),
    type: v.string(),
    status: v.string(),
    lastHeartbeat: v.number(),
    currentTask: v.optional(v.string()),
  }).index("by_agentId", ["agentId"]),

  tasks: defineTable({
    title: v.string(),
    description: v.string(),
    status: v.string(),
    priority: v.string(),
    assignedTo: v.optional(v.string()),
    createdBy: v.string(),
    tags: v.array(v.string()),
    output: v.optional(v.string()),
    createdAt: v.number(),
    updatedAt: v.number(),
  })
    .index("by_status", ["status"])
    .index("by_assignedTo", ["assignedTo"]),

  attachments: defineTable({
    taskId: v.id("tasks"),
    title: v.string(),
    url: v.string(),
    type: v.string(),
    addedBy: v.string(),
    createdAt: v.number(),
  }).index("by_taskId", ["taskId"]),

  comments: defineTable({
    taskId: v.id("tasks"),
    agentId: v.string(),
    content: v.string(),
    createdAt: v.number(),
  }).index("by_taskId", ["taskId"]),

  activity: defineTable({
    agentId: v.string(),
    action: v.string(),
    summary: v.string(),
    taskId: v.optional(v.id("tasks")),
    metadata: v.optional(v.any()),
    createdAt: v.number(),
  }).index("by_createdAt", ["createdAt"]),

  documents: defineTable({
    title: v.string(),
    content: v.string(),
    agentId: v.string(),
    tags: v.array(v.string()),
    createdAt: v.number(),
    updatedAt: v.number(),
  }),

  notifications: defineTable({
    agentId: v.string(),
    type: v.string(),
    content: v.string(),
    taskId: v.optional(v.id("tasks")),
    commentId: v.optional(v.id("comments")),
    read: v.boolean(),
    createdAt: v.number(),
  })
    .index("by_agentId", ["agentId"])
    .index("by_agentId_read", ["agentId", "read"]),

  findings: defineTable({
    agentId: v.string(),
    title: v.string(),
    what: v.string(),
    whyItMatters: v.string(),
    suggestedAction: v.string(),
    priority: v.string(),
    confidence: v.string(),
    sources: v.array(v.string()),
    tags: v.array(v.string()),
    status: v.string(),
    createdAt: v.number(),
  })
    .index("by_status", ["status"])
    .index("by_agentId", ["agentId"]),
});
