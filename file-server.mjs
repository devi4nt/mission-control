#!/usr/bin/env node
/**
 * Mission Control File Server
 * Serves deliverables and agent workspace files over HTTP
 * Port: 18790
 */

import express from 'express';
import { marked } from 'marked';
import { fileURLToPath } from 'url';
import { dirname, join, basename } from 'path';
import { readFileSync, existsSync } from 'fs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const app = express();
const PORT = 18790;

// Serve static files from deliverables
app.use('/deliverables', express.static(join(__dirname, 'deliverables')));

// Serve agent workspaces
const WORKSPACES = [
  { path: '/workspace/scout', dir: '/Users/jozefmaxted/clawd-scout' },
  { path: '/workspace/recon', dir: '/Users/jozefmaxted/clawd-recon' },
  { path: '/workspace/scribe', dir: '/Users/jozefmaxted/clawd-scribe' },
  { path: '/workspace/mark', dir: '/Users/jozefmaxted/clawd-mark' },
  { path: '/workspace/chip', dir: '/Users/jozefmaxted/clawd-chip' },
  { path: '/workspace/canvas', dir: '/Users/jozefmaxted/clawd-canvas' },
  { path: '/workspace/main', dir: '/Users/jozefmaxted/clawd' },
];

WORKSPACES.forEach(({ path: routePath, dir }) => {
  app.use(routePath, express.static(dir));
});

// Markdown preview endpoint
app.get('/preview', async (req, res) => {
  const filePath = req.query.file;
  if (!filePath) {
    return res.status(400).send('Missing file parameter');
  }

  // Resolve the file path
  let fullPath;
  if (filePath.startsWith('/')) {
    fullPath = filePath;
  } else if (filePath.startsWith('deliverables/')) {
    fullPath = join(__dirname, filePath);
  } else if (filePath.startsWith('workspace/')) {
    const match = filePath.match(/^workspace\/(\w+)\/(.+)$/);
    if (match) {
      const [, agent, rest] = match;
      const workspace = WORKSPACES.find(w => w.path === `/workspace/${agent}`);
      if (workspace) {
        fullPath = join(workspace.dir, rest);
      }
    }
  }

  if (!fullPath || !existsSync(fullPath)) {
    return res.status(404).send('File not found');
  }

  const content = readFileSync(fullPath, 'utf-8');
  const html = marked.parse(content);

  res.send(`
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${basename(filePath)}</title>
  <style>
    body {
      max-width: 800px;
      margin: 40px auto;
      padding: 0 20px;
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
      line-height: 1.6;
      color: #333;
    }
    h1, h2, h3 { margin-top: 1.5em; }
    code {
      background: #f4f4f4;
      padding: 2px 6px;
      border-radius: 3px;
      font-size: 0.9em;
    }
    pre {
      background: #f4f4f4;
      padding: 15px;
      border-radius: 5px;
      overflow-x: auto;
    }
    pre code {
      background: none;
      padding: 0;
    }
    a { color: #0366d6; }
  </style>
</head>
<body>
  ${html}
</body>
</html>
  `);
});

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'ok', port: PORT });
});

app.listen(PORT, '0.0.0.0', () => {
  console.log(`Mission Control File Server running on http://0.0.0.0:${PORT}`);
  console.log(`Deliverables: http://localhost:${PORT}/deliverables/`);
  console.log(`Workspaces: http://localhost:${PORT}/workspace/{agent}/`);
  console.log(`Access via Tailscale: http://your-hostname.tail-scale.ts.net:${PORT}/`);
});
