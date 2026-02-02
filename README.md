# Mission Control

Agent task management dashboard for the Clawdbot squad.

## Services

### Dashboard (Port 5180)
```bash
tmux attach -t mission-ui
# or start: tmux new-session -s mission-ui 'npx concurrently -n convex,vite -c blue,green "npx convex dev" "vite --port 5180 --host 0.0.0.0"'
```
- **Local:** http://localhost:5180
- **Network:** http://192.168.178.125:5180 (or your LAN IP)
- **Tailscale:** http://jozefs-macbook-pro.tail711dea.ts.net:5180

### File Server (Port 18790)
```bash
tmux attach -t mc-files
# or start: tmux new-session -s mc-files 'node file-server.mjs'
```
- **Local:** http://localhost:18790
- **Tailscale:** http://jozefs-macbook-pro.tail711dea.ts.net:18790
- **Health:** http://localhost:18790/health

Serves deliverables and agent workspace files:
- Deliverables: `http://....:18790/deliverables/filename.md`
- Workspaces: `http://....:18790/workspace/{agent}/path/to/file.md`

## Agent API

See [AGENT_API.md](./AGENT_API.md) for commands agents use to interact with Mission Control.

## Development

Built with:
- **Frontend:** Vue 3 + Vite + Tailwind
- **Backend:** Convex (real-time database)
- **File Server:** Express.js (static file serving)

Dashboard updates automatically via Convex subscriptions.
