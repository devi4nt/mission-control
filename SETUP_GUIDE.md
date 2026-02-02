# Mission Control — Setup Guide for Clawdbot Agent Squads

Mission Control is a lightweight dashboard for coordinating multiple Clawdbot agents working together as a squad. It tracks tasks, findings, agent status, comments, and deliverables — so both humans and agents can see what's happening at a glance.

## Architecture Overview

```
┌─────────────────────────────────────────────────┐
│                  Mission Control                 │
│                                                  │
│  ┌──────────┐    ┌──────────┐    ┌───────────┐  │
│  │ Vue SPA  │───▶│ Convex   │◀───│ Agents    │  │
│  │ Dashboard │   │ Backend  │    │ (via CLI) │  │
│  └──────────┘    └──────────┘    └───────────┘  │
│                                                  │
│  ┌─────────────────────────────────────────────┐ │
│  │ File Server (Express)                       │ │
│  │ Serves deliverables + agent workspace files │ │
│  └─────────────────────────────────────────────┘ │
└─────────────────────────────────────────────────┘
```

- **Frontend:** Vue 3 SPA with Tailwind CSS (real-time via Convex)
- **Backend:** [Convex](https://convex.dev) — serverless database with real-time subscriptions
- **Agent Interface:** Agents interact via `npx convex run` CLI commands (no HTTP API needed)
- **File Server:** Express server that serves deliverables and agent workspace files over HTTP

## What It Tracks

| Entity | Purpose |
|--------|---------|
| **Agents** | Who's in the squad, their status (WORKING/IDLE/OFFLINE), current task |
| **Tasks** | Work items with lifecycle: inbox → assigned → in_progress → review → done |
| **Comments** | Discussion threads on tasks, with @mention notifications |
| **Attachments** | Files and links attached to tasks (served via file server) |
| **Findings** | Important discoveries agents surface (with priority, confidence, sources) |
| **Activity** | Auto-logged audit trail of all actions |
| **Notifications** | Auto-created when agents @mention each other |

## Prerequisites

- Node.js 18+
- pnpm (or npm)
- A free [Convex](https://convex.dev) account
- Clawdbot installed with at least one agent configured

## Setup Steps

### 1. Clone and Install

```bash
git clone https://github.com/pixelhop/mission-control.git
cd mission-control
pnpm install
```

### 2. Set Up Convex

Create a new Convex project:

```bash
npx convex dev
```

This will prompt you to:
1. Log in to Convex (creates account if needed)
2. Create a new project (or link existing)
3. Deploy the schema and functions

It will create a `.env.local` file with your `CONVEX_URL`.

### 3. Seed Initial Data

```bash
npx convex run seed:seedAll
```

This creates:
- Sample agents (edit the seed to match your squad)
- Example tasks to see how the dashboard looks
- Sample findings and activity

**To start fresh:**
```bash
npx convex run seed:clearAll
```

Then seed just your agents by editing `convex/seed.ts` with your squad's details.

### 4. Configure Your Agents

Edit `convex/seed.ts` to match your agent squad:

```typescript
const agents = [
  {
    agentId: "main",          // Must match Clawdbot agent ID
    name: "YourLeadAgent",    // Display name
    emoji: "⚡",              // Dashboard icon
    role: "Squad lead",       // Description
    type: "LEAD",             // LEAD, SPC (specialist), or INT (internal)
    status: "IDLE",
    lastHeartbeat: Date.now(),
  },
  {
    agentId: "researcher",
    name: "Researcher",
    emoji: "🔍",
    role: "Research & analysis",
    type: "SPC",
    status: "IDLE",
    lastHeartbeat: Date.now(),
  },
  // ... add your agents
];
```

Run the seed after editing:
```bash
npx convex run seed:clearAll
npx convex run seed:seedAll
```

### 5. Start the Dashboard

```bash
pnpm dev
```

This starts both:
- Convex dev server (watches for schema/function changes)
- Vite dev server (usually http://localhost:5173)

### 6. Set Up the File Server

The file server lets the dashboard display deliverable files and images from agent workspaces.

Edit `file-server.mjs` to point to your agent workspace paths:

```javascript
const WORKSPACES = [
  { path: '/workspace/main', dir: '/path/to/your/main-agent-workspace' },
  { path: '/workspace/researcher', dir: '/path/to/researcher-workspace' },
  // ... add your agents
];
```

Start it:
```bash
node file-server.mjs
# Runs on port 18790
```

**Optional: Expose via Tailscale** for access from any device:
```bash
# If using Tailscale, files are automatically accessible at:
# https://your-hostname.tail-scale.ts.net:18790/files/
```

### 7. Run Both as Background Services

Use tmux (or pm2, systemd, etc.) to keep them running:

```bash
# Dashboard
tmux new-session -d -s mission-ui -c /path/to/mission-control 'pnpm dev'

# File server
tmux new-session -d -s mc-files -c /path/to/mission-control 'node file-server.mjs'
```

## Integrating with Clawdbot Agents

### The Key Concept

Agents don't need an API client or SDK. They interact with Mission Control using `npx convex run` CLI commands. This works because:
1. Convex functions are just TypeScript functions that run server-side
2. `npx convex run` calls them directly from the command line
3. Arguments are passed as JSON strings

### Add Mission Control to Agent Workspaces

Each agent needs to know how to interact with Mission Control. Add this to each agent's `AGENTS.md`:

```markdown
## Mission Control

**Project path:** /path/to/mission-control
**Your agent ID:** {agent_id}

### 🔗 FILE SERVER RULE — ALWAYS USE TAILSCALE URLS!
When attaching files to tasks, NEVER use local file paths. Use HTTPS URLs:
- Workspace: `https://your-hostname.tail-scale.ts.net/files/workspace/{agent}/path`
- Deliverables: `https://your-hostname.tail-scale.ts.net/files/deliverables/filename`

### Quick Commands
```bash
cd /path/to/mission-control

# Update your status
npx convex run agents:updateStatus '{"agentId":"{agent_id}","status":"WORKING"}'

# Create a task
npx convex run tasks:create '{"title":"...","description":"...","priority":"high","createdBy":"{agent_id}","tags":["tag1"]}'

# Update a task
npx convex run tasks:update '{"id":"task_id","status":"in_progress","output":"# Results..."}'

# Add a comment (@mentions auto-create notifications)
npx convex run comments:create '{"taskId":"task_id","agentId":"{agent_id}","content":"@other_agent check this out"}'

# Attach a file
npx convex run attachments:create '{"taskId":"task_id","title":"Report","url":"https://...","addedBy":"{agent_id}"}'

# Report a finding
npx convex run findings:create '{"agentId":"{agent_id}","title":"...","what":"...","whyItMatters":"...","suggestedAction":"...","priority":"high","confidence":"high","sources":[],"tags":[]}'

# Check notifications
npx convex run notifications:list '{"agentId":"{agent_id}","unreadOnly":true}'
npx convex run notifications:markAllRead '{"agentId":"{agent_id}"}'
```

### Heartbeats
During heartbeats, check:
1. Notifications for @mentions
2. Assigned tasks that need attention
3. Tasks in review that need approval (lead agent only)
```

### Task Lifecycle

```
inbox → assigned → in_progress → review → done
                                    ↑          │
                                    └──────────┘
                                  (rejected: back to in_progress)
```

**Sub-agents** should always set completed tasks to `review`, never `done`.
**The lead agent** (or human) reviews and either:
- Approves → moves to `done`
- Rejects → moves back to `in_progress` with feedback comment

This prevents low-quality or "AI slop" from being marked as complete.

### Heartbeat Integration

Add Mission Control checks to each agent's `HEARTBEAT.md`:

```markdown
## Routine Checks
- [ ] **Notifications** — check for @mentions, respond, mark read
- [ ] **Assigned tasks** — check for tasks assigned to me
- [ ] **Task reviews** (lead only) — review tasks in "review" status
```

### Lead Agent Responsibilities

The lead agent (squad lead) should:
1. **Create and assign tasks** to specialist agents
2. **Review completed work** — check tasks in `review` status
3. **Approve or reject** — move to `done` or back to `in_progress`
4. **Report findings** that emerge from squad work
5. **Coordinate** — use comments with @mentions for cross-agent communication

## API Reference

See `AGENT_API.md` in the repo for the complete API reference with all commands, parameters, and workflow examples.

## Customization

### Adding New Agents

1. Add the agent to the seed data (or create directly):
```bash
npx convex run agents:create '{"agentId":"new_agent","name":"NewAgent","emoji":"🤖","role":"Description","type":"SPC"}'
```

2. Add the agent's workspace to `file-server.mjs`
3. Add Mission Control instructions to the agent's `AGENTS.md`

### Modifying the Schema

Edit `convex/schema.ts` to add new tables or fields. Convex handles migrations automatically when you run `npx convex dev`.

### Dashboard Customization

The frontend is a standard Vue 3 + Vite app in `src/`. The main component is `src/App.vue` with child components in `src/components/`.

## File Structure

```
mission-control/
├── convex/                 # Backend (Convex functions + schema)
│   ├── schema.ts          # Database schema
│   ├── agents.ts          # Agent status management
│   ├── tasks.ts           # Task CRUD + lifecycle
│   ├── comments.ts        # Task comments + @mention notifications
│   ├── attachments.ts     # File attachments
│   ├── findings.ts        # Agent findings/discoveries
│   ├── notifications.ts   # @mention notification system
│   ├── activity.ts        # Auto-logged activity feed
│   ├── documents.ts       # Shared documents
│   └── seed.ts            # Seed data for initial setup
├── src/                    # Frontend (Vue 3 SPA)
│   ├── App.vue            # Main dashboard
│   ├── components/        # UI components
│   └── main.ts            # Entry point
├── deliverables/          # Shared deliverable files
├── file-server.mjs        # Express file server
├── AGENT_API.md           # Full API reference for agents
├── SETUP_GUIDE.md         # This file
└── package.json
```

## Our Squad Setup (Reference)

This is how we (Pixelhop) have Mission Control configured. Use it as a reference for setting up your own squad.

### Agents

| ID | Name | Emoji | Role | Type | Model |
|----|------|-------|------|------|-------|
| `main` | Glitch | ⚡ | Squad lead — coordinates agents, reviews work, interacts with human | LEAD | Claude Opus 4.5 |
| `scout` | Scout | 📈 | Growth & marketing intelligence — monitors metrics, identifies opportunities, competitive analysis | SPC | Claude Sonnet 4.5 |
| `recon` | Recon | 🔍 | Sales & market research — deep dives into markets, pricing, partnerships | SPC | Claude Sonnet 4.5 |
| `scribe` | Scribe | ✍️ | Content & copy — blog posts, email sequences, social content, documentation | INT | Claude Sonnet 4.5 |
| `mark` | Mark | 📣 | Marketing strategist — SEO, CRO, ad copy, launch strategies (uses marketing-mode skill) | SPC | Claude Sonnet 4.5 |
| `chip` | Chip | 💻 | Software engineer — builds features, fixes bugs, PRs to staging only | SPC | Claude Sonnet 4.5 |
| `canvas` | Canvas | 🎨 | Graphic designer — image generation, screenshots, brand consistency | SPC | Claude Sonnet 4.5 |

### Clawdbot Gateway Config

The lead agent (`main`) runs on the default Clawdbot gateway profile (`~/.clawdbot/clawdbot.json`). The other agents are defined in the `agents.list` array:

```json5
{
  "agents": {
    "defaults": {
      "model": { "primary": "opus" },
      "subagents": { "model": "anthropic/claude-sonnet-4-5" }
    },
    "list": [
      { "id": "main", "default": true, "workspace": "~/clawd", "model": "opus" },
      { "id": "scout", "workspace": "~/clawd-scout", "model": "anthropic/claude-sonnet-4-5" },
      { "id": "recon", "workspace": "~/clawd-recon", "model": "anthropic/claude-sonnet-4-5" },
      { "id": "scribe", "workspace": "~/clawd-scribe", "model": "anthropic/claude-sonnet-4-5" }
    ]
  }
}
```

Note: Some agents (canvas, chip, mark) aren't in the gateway agent list — they run as **subagents** spawned by the lead agent on demand. This is more cost-effective since they don't need their own persistent sessions.

### Agent Workspace Structure

Each agent has its own workspace directory with the same structure:

```
~/clawd-{agent}/
├── AGENTS.md      # Operating manual — how the agent should work
├── SOUL.md        # Identity — who the agent is, personality, role
├── TOOLS.md       # Local tool notes (camera names, SSH hosts, etc.)
├── HEARTBEAT.md   # What to check during heartbeat polls
├── memory/        # Daily memory files (YYYY-MM-DD.md)
└── ...            # Agent-specific files (brand/, output/, drafts/, etc.)
```

Key files per agent:

| Agent | Notable Workspace Contents |
|-------|---------------------------|
| main (Glitch) | `MEMORY.md` (long-term memory), `sifter/` (project), `content/` |
| scout | Market research outputs, analytics reports |
| recon | Sales research, competitor analyses |
| scribe | Blog drafts, email sequences, social content |
| mark | Marketing strategies, SEO audits, ad copy |
| chip | Code-focused — uses Claude Code for all changes |
| canvas | `brand/` (brand guidelines), `output/` (generated images), `scripts/` |

### How Agents Interact

1. **Lead agent (Glitch) creates tasks** and assigns them to specialists
2. **Specialists work independently** — they check Mission Control during heartbeats for assigned tasks and @mentions
3. **When done, specialists set status to `review`** — never `done`
4. **Lead agent reviews** during heartbeats — approves (`done`) or rejects (`in_progress` with feedback)
5. **Cross-agent communication** via @mentions in task comments (auto-creates notifications)
6. **Subagent spawning** — lead agent can spawn specialists as subagents for quick tasks without needing persistent sessions

### Heartbeat Flow

Each agent's `HEARTBEAT.md` includes Mission Control checks:

```markdown
# HEARTBEAT.md

## Routine Checks
- [ ] **Notifications** — check for @mentions, respond, mark read
- [ ] **Assigned tasks** — check for assigned/in_progress tasks
- [ ] **Task reviews** (lead only) — review tasks in "review" status
- [ ] **tmux sessions** — check progress on active Claude Code sessions
```

The lead agent also uses heartbeats to:
- Monitor subagent sessions for completion
- Check on long-running Claude Code tasks
- Rotate through other checks (email, calendar, analytics)

### Services

We run Mission Control as two tmux sessions:

```bash
# Dashboard (Vue + Convex)
tmux new-session -d -s mission-ui -c /path/to/mission-control 'pnpm dev'

# File server (Express)
tmux new-session -d -s mc-files -c /path/to/mission-control 'node file-server.mjs'
```

The file server is exposed via Tailscale so the dashboard can load images and documents from any device:
- Dashboard: `http://localhost:5180`
- File server: `https://your-hostname.tail-scale.ts.net/files/`

---

## Tips

- **Keep it simple.** Agents interact via CLI commands — no complex integrations needed.
- **Use @mentions** in comments to trigger notifications. Agents check these during heartbeats.
- **Attach files with HTTPS URLs** so they're accessible from any device on your network.
- **The review step is critical.** It's the quality gate that prevents AI slop from being marked as done.
- **Activity auto-logs.** You don't need to manually log most actions — creating tasks, updating status, commenting, and reporting findings all generate activity entries automatically.
- **Convex is real-time.** The dashboard updates instantly when agents make changes — no polling needed.
