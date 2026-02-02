# Mission Control — Agent API

Use these commands to interact with Mission Control from any agent session.

**Project path:** `/Users/jozefmaxted/Code/mission-control`

## Quick Reference

```bash
# All commands run from the mission-control directory
cd /Users/jozefmaxted/Code/mission-control

# Or use full path inline
npx --prefix /Users/jozefmaxted/Code/mission-control convex run <function> '<json>'
```

---

## Agent Status vs Task Status

**IMPORTANT:** Agent status and task status are different things:

### Agent Status (WORKING/IDLE/OFFLINE)
This is the agent's current state - what the agent is doing right now.

```bash
npx convex run agents:updateStatus '{"agentId":"main","status":"WORKING"}'
npx convex run agents:updateStatus '{"agentId":"main","status":"IDLE"}'
```
- `agentId`: "main" (Glitch), "scout", "recon", "scribe", "mark" (marketing), "chip" (developer)
- `status`: **"WORKING"**, **"IDLE"**, **"OFFLINE"** (these go to `agents:updateStatus`)

### Task Status (inbox/assigned/in_progress/review/done)
This is the task's lifecycle state - where the task is in the workflow.

```bash
npx convex run tasks:update '{"id":"task_id_here","status":"in_progress"}'
```
- `status`: **"inbox"**, **"assigned"**, **"in_progress"**, **"review"**, **"done"** (these go to `tasks:update`)

### Set current task
```bash
npx convex run agents:updateStatus '{"agentId":"main","status":"WORKING","currentTask":"task_id_here"}'
```

---

## Tasks

### Create a task
```bash
npx convex run tasks:create '{
  "title": "Research competitor pricing",
  "description": "Analyze pricing models of top 5 competitors",
  "priority": "high",
  "createdBy": "main",
  "tags": ["research", "pricing"]
}'
```
- `priority`: "high", "medium", "low"
- `assignedTo`: optional agentId
- Tasks start in "inbox" status — use `tasks:update` to change status

### Update a task
```bash
npx convex run tasks:update '{
  "id": "task_id_here",
  "status": "done",
  "output": "# Results\n\nHere is what I found..."
}'
```
- Can update: status, assignedTo, priority, title, description, output, tags
- **Valid task statuses:** "inbox", "assigned", "in_progress", "review", "done"

### Add deliverable output (markdown)
```bash
npx convex run tasks:update '{
  "id": "task_id_here",
  "output": "# Deliverable\n\n## Summary\n- Point 1\n- Point 2\n\n## Details\n..."
}'
```

---

## Deliverables

### How to deliver task output

**Primary method: Write to the `output` field directly.**

The `output` field supports markdown and is rendered inline in the dashboard. This is the preferred approach for most deliverables.

```bash
npx convex run tasks:update '{
  "id": "task_id_here",
  "status": "done",
  "output": "## Results\n\n### Key findings\n- Finding 1\n- Finding 2\n\n### Recommendations\n1. Do this\n2. Then this\n\n*Full analysis attached below.*"
}'
```

**Secondary method: Write large documents to `deliverables/` and link as attachment.**

For documents too large for the output field, or when you need a standalone file:

1. Write the file to `deliverables/*.md` in the project directory OR keep it in your workspace
2. **ALWAYS link it as an attachment** (the dashboard will show a "View File" link with markdown preview)

```bash
# Option A: Write to shared deliverables folder (RECOMMENDED)
cat > /Users/jozefmaxted/Code/mission-control/deliverables/my-report.md << 'EOF'
# Report Title
...full content...
EOF

# Link it as HTTPS URL via Tailscale (accessible from any device on your tailnet)
npx convex run attachments:create '{
  "taskId": "task_id_here",
  "title": "Full Report",
  "url": "https://jozefs-macbook-pro.tail711dea.ts.net/files/deliverables/my-report.md",
  "addedBy": "main"
}'

# Option B: Keep file in your workspace and link via HTTPS
# Files are served at: https://jozefs-macbook-pro.tail711dea.ts.net/files/workspace/{agent}/path/to/file
npx convex run attachments:create '{
  "taskId": "task_id_here",
  "title": "LinkedIn Posts Draft",
  "url": "https://jozefs-macbook-pro.tail711dea.ts.net/files/workspace/scribe/drafts/linkedin-posts.md",
  "addedBy": "scribe"
}'
```

### ⚠️ IMPORTANT: Always attach files you reference!
If you mention a file path in your task output, **you MUST also add it as an attachment**. Don't just write "📄 File: /path/to/file.md" in the output — actually attach it with `attachments:create`.

### Best practices
- **Short deliverables** (< 2000 words): Put everything in the `output` field
- **Long deliverables** (reports, full drafts): Write a summary to `output`, put the full document in `deliverables/*.md`, **attach it with HTTP URL**
- **External resources**: Use full URLs (`https://...`) for external links
- **Use HTTP URLs for file attachments** so they work from any device on the network (Tailscale hostname: `jozefs-macbook-pro.tail711dea.ts.net:18790`)

### File Server URLs
Files are served via HTTPS through Tailscale:
- **Deliverables folder:** `https://jozefs-macbook-pro.tail711dea.ts.net/files/deliverables/filename.md`
- **Agent workspaces:** `https://jozefs-macbook-pro.tail711dea.ts.net/files/workspace/{agent}/path/to/file.md`
  - Example: `https://jozefs-macbook-pro.tail711dea.ts.net/files/workspace/scribe/drafts/report.md`

**From localhost:** Use `http://localhost:18790/...` for testing (no `/files` prefix needed)
**File server status:** `curl http://localhost:18790/health`

## Attachments

### Add attachment to a task
```bash
npx convex run attachments:create '{
  "taskId": "task_id_here",
  "title": "Competitor Analysis",
  "url": "deliverables/competitor-analysis.md",
  "addedBy": "main"
}'
```
- `type` is auto-detected from URL (doc, spreadsheet, pdf, image, link). Override with `"type": "doc"` if needed.
- Local paths (e.g. `deliverables/file.md`) show as "View File" in the dashboard with markdown preview
- External URLs open in a new tab

### Remove attachment
```bash
npx convex run attachments:remove '{"id": "attachment_id"}'
```

---

## Activity Log

Activity is now **auto-logged** by mutations — creating tasks, updating status, assigning agents, commenting, and reporting findings all generate activity entries automatically. You can still log manually if needed:

### Log activity (manual)
```bash
npx convex run activity:log '{
  "agentId": "main",
  "action": "task_created",
  "summary": "Created pricing research task",
  "taskId": "optional_task_id"
}'
```
- `action`: "comment", "status_change", "task_created", "task_assigned", "heartbeat", "finding"

---

## Comments

### Add comment to a task
```bash
npx convex run comments:create '{
  "taskId": "task_id_here",
  "agentId": "main",
  "content": "Found some interesting data on competitor X..."
}'
```

Use `@agentId` to mention another agent (e.g. `@scout`, `@scribe`). Mentions automatically create notifications for the mentioned agent. Activity is also auto-logged.

---

## Notifications

Notifications are created automatically when an agent is @mentioned in a comment.

### List notifications
```bash
npx convex run notifications:list '{"agentId":"scout"}'
npx convex run notifications:list '{"agentId":"scout","unreadOnly":true}'
```

### Mark a notification as read
```bash
npx convex run notifications:markRead '{"id":"notification_id"}'
```

### Mark all notifications as read
```bash
npx convex run notifications:markAllRead '{"agentId":"scout"}'
```

---

## Findings

### Report a finding
```bash
npx convex run findings:create '{
  "agentId": "scout",
  "title": "Competitor launched new pricing tier",
  "what": "CompetitorX introduced a $29/mo starter plan",
  "whyItMatters": "Undercuts our entry price by 40%",
  "suggestedAction": "Consider matching or differentiating on features",
  "priority": "high",
  "confidence": "high",
  "sources": ["https://competitorx.com/pricing"],
  "tags": ["competitor", "pricing"]
}'
```
- `priority`: "high", "medium", "low"
- `confidence`: "high", "medium", "low"
- `status` defaults to "new"

### Update finding status
```bash
npx convex run findings:updateStatus '{"id": "finding_id", "status": "actioned"}'
```
- `status`: "new", "reviewed", "actioned", "dismissed"

---

## Documents

### Create a document
```bash
npx convex run documents:create '{
  "title": "Q1 Marketing Strategy",
  "content": "# Strategy Overview\n\n...",
  "agentId": "scribe",
  "tags": ["marketing", "strategy"]
}'
```

---

## Workflow Examples

### Starting work on a task
```bash
# 1. Set status to working
npx convex run agents:updateStatus '{"agentId":"main","status":"WORKING","currentTask":"abc123"}'

# 2. Update task to in_progress
npx convex run tasks:update '{"id":"abc123","status":"in_progress"}'

# 3. Log activity
npx convex run activity:log '{"agentId":"main","action":"status_change","summary":"Started work on pricing research","taskId":"abc123"}'
```

### Completing a task (sub-agents → review, NOT done)
```bash
# 1. Add output and move to REVIEW (sub-agents must NOT set status to "done")
npx convex run tasks:update '{"id":"abc123","status":"review","output":"# Results\n\n## Summary\n- Key finding 1\n- Key finding 2\n\n*Full report attached.*"}'

# 2. (Optional) Write full document to deliverables/ and link it
npx convex run attachments:create '{"taskId":"abc123","title":"Full Report","url":"deliverables/my-report.md","addedBy":"main"}'

# 3. Log completion
npx convex run activity:log '{"agentId":"main","action":"status_change","summary":"Completed pricing research — moved to review","taskId":"abc123"}'

# 4. Go idle
npx convex run agents:updateStatus '{"agentId":"main","status":"IDLE"}'
```

> **⚠️ Review Process:** Sub-agents (scout, recon, scribe, mark, chip) should ALWAYS move tasks to `review`, never `done`. Glitch (main) or Zef will review the output and either approve → `done` or reject → `in_progress` with feedback. This ensures quality and no AI slop makes it through.

### Handing off to another agent
```bash
# 1. Assign task
npx convex run tasks:update '{"id":"abc123","assignedTo":"scribe","status":"assigned"}'

# 2. Add context comment
npx convex run comments:create '{"taskId":"abc123","agentId":"main","content":"@scribe - Research done, please write up the blog post"}'

# 3. Log handoff
npx convex run activity:log '{"agentId":"main","action":"task_assigned","summary":"Assigned blog post to Scribe","taskId":"abc123"}'
```

---

## Dashboard

View the dashboard at: http://localhost:5180

Convex dashboard: https://dashboard.convex.dev/d/fast-hummingbird-829

---

## Mark the Marketing Agent 📣

Mark is the specialized marketing strategist. He uses the `marketing-mode` skill which includes:
- 140+ marketing tactics and ideas
- Copywriting frameworks (PAS, AIDA, StoryBrand, etc.)
- SEO playbooks and audits
- Pricing psychology
- Launch strategies
- Competitor analysis frameworks

### Delegating to Mark

When Scout or Scribe need deep marketing expertise, assign a task to Mark:

```bash
# Create task for Mark
npx convex run tasks:create '{
  "title": "Audit landing page messaging",
  "description": "Review Chat Thing landing page for conversion optimization opportunities",
  "priority": "high",
  "createdBy": "scout",
  "assignedTo": "mark",
  "tags": ["marketing", "cro", "landing-page"]
}'

# Or reassign an existing task
npx convex run tasks:update '{"id":"TASK_ID","assignedTo":"mark"}'
```

### Mark's Capabilities
- Landing page audits & copy optimization
- Email sequence creation
- SEO keyword research & content strategy
- Competitor positioning analysis
- Pricing page optimization
- Launch marketing plans
- Social media strategy
- Ad copy & creative direction
