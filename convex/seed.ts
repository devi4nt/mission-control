import { mutation } from "./_generated/server";

export const clearAll = mutation({
  args: {},
  handler: async (ctx) => {
    const tables = [
      "agents",
      "tasks",
      "comments",
      "attachments",
      "activity",
      "documents",
      "findings",
    ] as const;
    for (const table of tables) {
      const rows = await ctx.db.query(table).collect();
      for (const row of rows) {
        await ctx.db.delete(row._id);
      }
    }
    return "All data cleared";
  },
});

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
        {
          agentId: "mark",
          name: "Mark",
          emoji: "📣",
          role: "Marketing strategist",
          type: "SPC",
          status: "IDLE",
          lastHeartbeat: Date.now() - 900000,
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
          output: `## Competitor Pricing Analysis (WIP)

### Competitors surveyed
1. **BotPress** — Free tier + $495/mo Pro. Enterprise custom.
2. **Tidio** — Freemium, $29/mo Starter, $59/mo Growth
3. **Intercom Fin** — $0.99/resolution, no free tier
4. **Drift** — $2,500/mo minimum (enterprise-only now)
5. **ChatBot.com** — $52/mo Starter, $142/mo Team

### Key observations
- Most competitors moved **away** from per-seat pricing toward usage-based
- Free tiers are shrinking — Drift dropped theirs entirely
- \`$0.99/resolution\` model (Intercom) is gaining traction

*Still gathering data on conversion rates and churn. Update coming soon.*`,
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
          output: `## Onboarding Email Sequence — Chat Thing

### Email 1: Welcome (Day 0)
**Subject:** Welcome to Chat Thing — let's build your first bot

Quick intro, link to 2-minute setup wizard. Emphasise no-code, instant deploy.

### Email 2: First Win (Day 1)
**Subject:** Your chatbot just got smarter

Show how to connect a knowledge base. Include a short GIF walkthrough.

### Email 3: Power Features (Day 3)
**Subject:** 3 things power users do in week one

- Custom personas
- Slack / Discord integration
- Analytics dashboard

### Email 4: Social Proof (Day 5)
**Subject:** How Acme Co cut support tickets by 40%

Case study highlight with a clear CTA to upgrade.

### Email 5: Nudge (Day 7)
**Subject:** Still exploring? Here's 20% off Pro

Limited-time offer for users who haven't upgraded. Deadline creates urgency.

---

*All drafts are in the shared Google Doc. Ready for tone-of-voice review.*`,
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
          output: `## Partnership Opportunities Report

### Tier 1 — High alignment
- **Zapier** — Integration marketplace listing. They have a partner programme with co-marketing. *Contact: partnerships@zapier.com*
- **Webflow** — Co-webinar on "AI-powered sites". Large overlap in audience.
- **Notion** — Knowledge-base integration angle. Could pitch a template gallery feature.

### Tier 2 — Worth exploring
- **Make (Integromat)** — Similar to Zapier but more technical audience
- **Carrd** — Simple landing page builders often need chat widgets
- **Framer** — Growing fast in the design-to-code space

### Tier 3 — Long-term
- **Shopify** — E-commerce chatbot play, needs dedicated case study first
- **HubSpot** — CRM integration, larger enterprise angle

### Recommended next steps
1. Apply to Zapier partner programme (free, self-serve)
2. Reach out to Webflow DevRel for co-webinar
3. Build Notion integration as a proof-of-concept

*Full spreadsheet with contacts and notes attached below.*`,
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

      const taskIds: Record<string, any> = {};
      for (const task of tasks) {
        const id = await ctx.db.insert("tasks", task);
        taskIds[task.title] = id;
      }

      // Seed attachments for tasks with deliverables
      const attachments = [
        {
          taskId: taskIds["Write onboarding email sequence"],
          title: "Email Sequence Draft — Google Doc",
          url: "https://docs.google.com/document/d/example-onboarding-emails",
          type: "doc",
          addedBy: "scribe",
          createdAt: now - 1000000,
        },
        {
          taskId: taskIds["Write onboarding email sequence"],
          title: "Subject Line A/B Test Results",
          url: "https://docs.google.com/spreadsheets/d/example-ab-test",
          type: "spreadsheet",
          addedBy: "scout",
          createdAt: now - 950000,
        },
        {
          taskId: taskIds["Identify partnership opportunities"],
          title: "Partnership Tracker Spreadsheet",
          url: "https://docs.google.com/spreadsheets/d/example-partnerships",
          type: "spreadsheet",
          addedBy: "recon",
          createdAt: now - 100000000,
        },
        {
          taskId: taskIds["Identify partnership opportunities"],
          title: "Zapier Partner Programme",
          url: "https://zapier.com/partners",
          type: "link",
          addedBy: "recon",
          createdAt: now - 95000000,
        },
        {
          taskId: taskIds["Identify partnership opportunities"],
          title: "Webflow DevRel Contact Thread",
          url: "https://twitter.com/example/status/123456",
          type: "link",
          addedBy: "recon",
          createdAt: now - 90000000,
        },
        {
          taskId: taskIds["Research competitor pricing models"],
          title: "Pricing Comparison Matrix",
          url: "https://docs.google.com/spreadsheets/d/example-pricing",
          type: "spreadsheet",
          addedBy: "recon",
          createdAt: now - 2000000,
        },
      ];
      for (const attachment of attachments) {
        await ctx.db.insert("attachments", attachment);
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
