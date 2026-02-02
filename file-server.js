#!/usr/bin/env node
/**
 * Mission Control File Server
 * Serves deliverables and agent workspace files over HTTP
 * Port: 18790
 */

const express = require('express');
const path = require('path');
const fs = require('fs');
const marked = require('marked');

const app = express();
const PORT = 18790;

// Serve static files from deliverables
app.use('/deliverables', express.static(path.join(__dirname, 'deliverables')));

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

  // Resolve the file path (support both relative deliverables/ and absolute workspace paths)
  let fullPath;
  if (filePath.startsWith('/')) {
    fullPath = filePath;
  } else if (filePath.startsWith('deliverables/')) {
    fullPath = path.join(__dirname, filePath);
  } else if (filePath.startsWith('workspace/')) {
    // Map workspace URLs back to filesystem
    const match = filePath.match(/^workspace\/(\w+)\/(.+)$/);
    if (match) {
      const [, agent, rest] = match;
      const workspace = WORKSPACES.find(w => w.path === `/workspace/${agent}`);
      if (workspace) {
        fullPath = path.join(workspace.dir, rest);
      }
    }
  }

  if (!fullPath || !fs.existsSync(fullPath)) {
    return res.status(404).send('File not found');
  }

  const content = fs.readFileSync(fullPath, 'utf-8');
  const html = marked.parse(content);

  res.send(`
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${path.basename(filePath)}</title>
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
});
