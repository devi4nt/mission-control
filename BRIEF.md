# Mission Control — Build Brief

## Overview
Build a **Mission Control dashboard** for a multi-agent AI system. Vue 3 frontend + Convex backend. The dashboard lets a human (Zef) monitor and coordinate 4 AI agents.

## Tech Stack
- **Frontend:** Vue 3 + Vite + TypeScript + Tailwind CSS
- **Backend:** Convex (real-time database + serverless functions)
- **Styling:** Warm, editorial aesthetic (like a newspaper dashboard). See reference screenshot from Bhanu's Mission Control.

## Agents
| Agent | ID | Role | Emoji |
|-------|-----|------|-------|
| Glitch | main | Squad lead, interactive | ⚡ |
| Scout | scout | Growth & marketing intel | 📈 |
| Recon | recon | Sales & market research | 🔍 |
| Scribe | scribe | Content & copy creation | ✍️ |

## Convex Schema (6 tables)

### agents
- `agentId` (string, unique) — "main", "scout", "recon", "scribe"
- `name` (string) — display name
- `emoji` (string) — agent emoji
- `role` (string) — short role description
- `type` (string) — "LEAD", "SPC", "INT" (lead, specialist, internal)
- `status` (string) — "WORKING", "IDLE", "OFFLINE"
- `lastHeartbeat` (number) — timestamp of last activity
- `currentTask` (optional string) — ID of task they're working on

### tasks
- `title` (string)
- `description` (string)
- `status` (string) — "inbox", "assigned", "in_progress", "review", "done"
- `priority` (string) — "high", "medium", "low"
- `assignedTo` (optional string) — agentId
- `createdBy` (string) — agentId
- `tags` (array of strings)
- `createdAt` (number)
- `updatedAt` (number)

### comments
- `taskId` (string) — references task
- `agentId` (string) — who commented
- `content` (string) — markdown content
- `createdAt` (number)

### activity
- `agentId` (string)
- `action` (string) — "comment", "status_change", "task_created", "task_assigned", "heartbeat", "finding"
- `summary` (string) — human readable summary
- `taskId` (optional string)
- `metadata` (optional object) — extra data
- `createdAt` (number)

### documents
- `title` (string)
- `content` (string) — markdown
- `agentId` (string) — author
- `tags` (array of strings)
- `createdAt` (number)
- `updatedAt` (number)

### findings
- `agentId` (string) — who found it
- `title` (string)
- `what` (string) — the finding
- `whyItMatters` (string) — impact
- `suggestedAction` (string) — recommendation
- `priority` (string) — "high", "medium", "low"
- `confidence` (string) — "high", "medium", "low"
- `sources` (array of strings) — URLs
- `tags` (array of strings)
- `status` (string) — "new", "reviewed", "actioned", "dismissed"
- `createdAt` (number)

## Dashboard Layout (referencing Bhanu's screenshot)

### Top Bar
- "MISSION CONTROL" title with company selector (Pixelhop / Chat Thing / All)
- Agent count + task count badges
- Clock + online status indicator

### Left Sidebar — Agent Cards
- List of all 4 agents
- Each card: avatar/emoji, name, type badge (LEAD/SPC), status indicator (WORKING/IDLE)
- Click to filter by agent

### Main Area — Kanban Task Board (Mission Queue)
- 5 columns: Inbox | Assigned | In Progress | Review | Done
- Task cards show: title, description preview, assigned agent, tags, timestamp
- Cards are draggable between columns (nice to have)

### Right Sidebar — Live Feed
- Real-time activity stream
- Filter tabs: All, Tasks, Comments, Findings, Status
- Agent filter pills
- Each entry: agent emoji + name, action description, timestamp, link to task

### Additional Views (tabs or routes)
- **Findings** — grid/list of all agent findings with filters
- **Documents** — shared documents/deliverables
- **Agent Detail** — expanded view of one agent's activity + stats

## Design Notes
- Warm color palette: cream/off-white background, dark text, accent colors per agent
- Editorial/newspaper feel — clean typography, subtle borders
- Agent avatars use emoji in colored circles
- Status badges: green for WORKING, gray for IDLE, red for OFFLINE
- Real-time updates via Convex subscriptions (no polling)
- Responsive but desktop-primary

## Convex Functions to Create
### Queries
- `agents.list` — all agents
- `agents.get` — single agent by ID
- `tasks.list` — all tasks, filterable by status/agent/tags
- `tasks.get` — single task with comments
- `comments.byTask` — comments for a task
- `activity.list` — activity feed, filterable
- `findings.list` — all findings, filterable
- `documents.list` — all documents

### Mutations
- `agents.updateStatus` — update agent status/heartbeat
- `tasks.create` — create a task
- `tasks.update` — update task (status, assignment, etc.)
- `comments.create` — add a comment
- `activity.log` — log an activity
- `findings.create` — create a finding
- `documents.create` — create a document

## Build Order
1. `npx create-convex@latest` — init Convex project
2. Define schema in `convex/schema.ts`
3. Create Convex functions (queries + mutations)
4. Create Vue app with Vite
5. Install Tailwind CSS
6. Build layout components (TopBar, Sidebar, KanbanBoard, LiveFeed)
7. Connect to Convex with real-time subscriptions
8. Seed with initial agent data
9. Style to match the warm editorial aesthetic

## Important
- Use `pnpm` as package manager
- Convex free tier is fine for this scale
- The app should work locally with `pnpm dev` and Convex dev mode
- Agents will interact with Convex via CLI commands (npx convex run ...) from their cron sessions
