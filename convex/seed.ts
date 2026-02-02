import { mutation } from "./_generated/server";

export const seedAll = mutation({
  args: {},
  handler: async (ctx) => {
    // Seed agents
    const existingAgents = await ctx.db.query("agents").collect();
    if (existingAgents.length === 0) {
      const agents = [
        {
          agentId: "main",
          name: "Glitch",
          emoji: "⚡",
          role: "Squad lead, interactive",
          type: "LEAD",
          status: "WORKING",
          lastHeartbeat: Date.now(),
        },
        {
          agentId: "scout",
          name: "Scout",
          emoji: "📈",
          role: "Growth & marketing intel",
          type: "SPC",
          status: "IDLE",
          lastHeartbeat: Date.now() - 300000,
        },
        {
          agentId: "recon",
          name: "Recon",
          emoji: "🔍",
          role: "Sales & market research",
          type: "SPC",
          status: "WORKING",
          lastHeartbeat: Date.now(),
        },
        {
          agentId: "scribe",
          name: "Scribe",
          emoji: "✍️",
          role: "Content & copy creation",
          type: "INT",
          status: "IDLE",
          lastHeartbeat: Date.now() - 600000,
        },
      ];
      for (const agent of agents) {
        await ctx.db.insert("agents", agent);
      }
    }

    // Seed some tasks
    const existingTasks = await ctx.db.query("tasks").collect();
    if (existingTasks.length === 0) {
      const now = Date.now();
      const tasks = [
        {
          title: "Audit Chat Thing landing page",
          description:
            "Review the current Chat Thing landing page for conversion optimization opportunities. Check copy, CTA placement, and overall messaging clarity.",
          status: "in_progress",
          priority: "high",
          assignedTo: "scout",
          createdBy: "main",
          tags: ["chat-thing", "marketing", "audit"],
          createdAt: now - 7200000,
          updatedAt: now - 3600000,
        },
        {
          title: "Draft Twitter thread on AI agents",
          description:
            "Write a compelling Twitter thread explaining how multi-agent AI systems work, using Pixelhop as a case study.",
          status: "assigned",
          priority: "medium",
          assignedTo: "scribe",
          createdBy: "main",
          tags: ["pixelhop", "content", "twitter"],
          createdAt: now - 3600000,
          updatedAt: now - 3600000,
        },
        {
          title: "Research competitor pricing models",
          description:
            "Analyze pricing strategies of top 5 competitors in the AI chatbot space. Focus on freemium vs paid tiers.",
          status: "in_progress",
          priority: "high",
          assignedTo: "recon",
          createdBy: "main",
          tags: ["chat-thing", "research", "pricing"],
          createdAt: now - 86400000,
          updatedAt: now - 1800000,
        },
        {
          title: "Set up analytics dashboard",
          description:
            "Configure analytics tracking for key metrics: signups, activation, retention, and revenue.",
          status: "inbox",
          priority: "medium",
          createdBy: "scout",
          tags: ["pixelhop", "analytics"],
          createdAt: now - 1800000,
          updatedAt: now - 1800000,
        },
        {
          title: "Write onboarding email sequence",
          description:
            "Create a 5-email onboarding sequence for new Chat Thing users. Focus on activation and feature discovery.",
          status: "review",
          priority: "medium",
          assignedTo: "scribe",
          createdBy: "main",
          tags: ["chat-thing", "email", "onboarding"],
          createdAt: now - 172800000,
          updatedAt: now - 900000,
        },
        {
          title: "Identify partnership opportunities",
          description:
            "Research potential integration partners and co-marketing opportunities in the no-code/AI space.",
          status: "done",
          priority: "low",
          assignedTo: "recon",
          createdBy: "main",
          tags: ["pixelhop", "partnerships"],
          createdAt: now - 259200000,
          updatedAt: now - 86400000,
        },
        {
          title: "Update brand voice guidelines",
          description:
            "Refresh the brand voice documentation to reflect the new positioning. Include examples for different channels.",
          status: "inbox",
          priority: "low",
          createdBy: "scribe",
          tags: ["pixelhop", "brand", "docs"],
          createdAt: now - 600000,
          updatedAt: now - 600000,
        },
      ];

      for (const task of tasks) {
        await ctx.db.insert("tasks", task);
      }
    }

    // Seed some activity
    const existingActivity = await ctx.db.query("activity").collect();
    if (existingActivity.length === 0) {
      const now = Date.now();
      const activities = [
        {
          agentId: "main",
          action: "task_created",
          summary: "Created task: Audit Chat Thing landing page",
          createdAt: now - 7200000,
        },
        {
          agentId: "scout",
          action: "status_change",
          summary: "Started working on landing page audit",
          createdAt: now - 7000000,
        },
        {
          agentId: "recon",
          action: "finding",
          summary:
            "Found that competitor X raised prices 20% — potential opportunity",
          createdAt: now - 5400000,
        },
        {
          agentId: "scribe",
          action: "comment",
          summary: "Added notes on email sequence draft — ready for review",
          createdAt: now - 3600000,
        },
        {
          agentId: "main",
          action: "task_assigned",
          summary: "Assigned Twitter thread draft to Scribe",
          createdAt: now - 3600000,
        },
        {
          agentId: "scout",
          action: "finding",
          summary:
            "Chat Thing signup rate dropped 12% this week — needs investigation",
          createdAt: now - 1800000,
        },
        {
          agentId: "recon",
          action: "status_change",
          summary: "Completed competitor pricing analysis",
          createdAt: now - 900000,
        },
        {
          agentId: "main",
          action: "heartbeat",
          summary: "System check — all agents responsive",
          createdAt: now - 300000,
        },
      ];

      for (const activity of activities) {
        await ctx.db.insert("activity", activity);
      }
    }

    // Seed findings
    const existingFindings = await ctx.db.query("findings").collect();
    if (existingFindings.length === 0) {
      const now = Date.now();
      const findings = [
        {
          agentId: "scout",
          title: "Signup conversion drop detected",
          what: "Chat Thing signup rate decreased 12% week-over-week, from 4.2% to 3.7%.",
          whyItMatters:
            "At current traffic levels, this represents ~30 fewer signups per week. If the trend continues, monthly revenue impact could be $2-4k.",
          suggestedAction:
            "Run A/B test on landing page CTA copy. Consider adding social proof section above the fold.",
          priority: "high",
          confidence: "high",
          sources: [
            "https://analytics.example.com/chat-thing",
            "https://mixpanel.com/report/signups",
          ],
          tags: ["chat-thing", "conversion", "urgent"],
          status: "new",
          createdAt: now - 1800000,
        },
        {
          agentId: "recon",
          title: "Competitor X price increase",
          what: "Main competitor raised prices by 20% across all tiers effective next month.",
          whyItMatters:
            "Creates a window of opportunity to capture price-sensitive users switching from competitor. Could increase our competitive positioning.",
          suggestedAction:
            "Prepare a comparison landing page highlighting our value. Consider a limited-time migration offer.",
          priority: "medium",
          confidence: "high",
          sources: ["https://competitor-x.com/pricing"],
          tags: ["chat-thing", "competitive", "pricing"],
          status: "reviewed",
          createdAt: now - 5400000,
        },
        {
          agentId: "recon",
          title: "Emerging market: AI-powered customer support",
          what: "Growing trend of SMBs adopting AI chatbots for customer support, especially in e-commerce.",
          whyItMatters:
            "Chat Thing is well-positioned but not marketing to this segment. Potential TAM of $500M by 2027.",
          suggestedAction:
            "Create targeted landing page for e-commerce use case. Develop case study with existing e-commerce customers.",
          priority: "medium",
          confidence: "medium",
          sources: [
            "https://research.example.com/ai-support-trends",
            "https://gartner.com/ai-chatbots-2025",
          ],
          tags: ["market-research", "opportunity", "e-commerce"],
          status: "new",
          createdAt: now - 86400000,
        },
      ];

      for (const finding of findings) {
        await ctx.db.insert("findings", finding);
      }
    }

    return "Seed complete";
  },
});
