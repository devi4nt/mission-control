#!/usr/bin/env node
/**
 * Migrate attachment URLs to use Tailscale HTTPS format
 * Finds attachments with old file:// or http://localhost paths and updates them
 */

import { spawn } from 'child_process';

const TAILSCALE_BASE = 'https://jozefs-macbook-pro.tail711dea.ts.net/files';

async function runConvex(fn, args) {
  return new Promise((resolve, reject) => {
    const proc = spawn('npx', ['convex', 'run', fn, JSON.stringify(args)], {
      cwd: '/Users/jozefmaxted/Code/mission-control'
    });
    
    let stdout = '';
    let stderr = '';
    
    proc.stdout.on('data', (data) => { stdout += data; });
    proc.stderr.on('data', (data) => { stderr += data; });
    
    proc.on('close', (code) => {
      if (code !== 0) {
        reject(new Error(stderr));
      } else {
        try {
          resolve(JSON.parse(stdout));
        } catch (e) {
          resolve(stdout);
        }
      }
    });
  });
}

async function main() {
  console.log('🔍 Finding tasks with attachments...\n');
  
  // Get all tasks
  const tasks = await runConvex('tasks:list', {});
  
  let updatedCount = 0;
  
  for (const task of tasks) {
    // Get attachments for this task
    const attachments = await runConvex('attachments:byTask', { taskId: task._id });
    
    if (!attachments || attachments.length === 0) continue;
    
    for (const attachment of attachments) {
      let newUrl = attachment.url;
      let needsUpdate = false;
      
      // Check if URL needs migration
      if (attachment.url.startsWith('file://')) {
        // Convert file:// URLs
        if (attachment.url.includes('/clawd-')) {
          // Extract agent workspace path
          const match = attachment.url.match(/file:\/\/\/Users\/jozefmaxted\/clawd-(\w+)\/(.+)/);
          if (match) {
            const [, agent, path] = match;
            newUrl = `${TAILSCALE_BASE}/workspace/${agent}/${path}`;
            needsUpdate = true;
          }
        } else if (attachment.url.includes('/deliverables/')) {
          const match = attachment.url.match(/file:\/\/.*?(deliverables\/.+)/);
          if (match) {
            newUrl = `${TAILSCALE_BASE}/${match[1]}`;
            needsUpdate = true;
          }
        }
      } else if (attachment.url.includes('localhost:18790') || attachment.url.includes(':18790')) {
        // Convert old http://localhost:18790 or hostname:18790 URLs
        newUrl = attachment.url
          .replace(/http:\/\/localhost:18790/, TAILSCALE_BASE)
          .replace(/http:\/\/jozefs-macbook-pro\.tail711dea\.ts\.net:18790/, TAILSCALE_BASE);
        needsUpdate = true;
      }
      
      if (needsUpdate && newUrl !== attachment.url) {
        console.log(`📝 Task: ${task.title}`);
        console.log(`   Old: ${attachment.url}`);
        console.log(`   New: ${newUrl}`);
        
        // Remove old attachment
        await runConvex('attachments:remove', { id: attachment._id });
        
        // Create new attachment with updated URL
        await runConvex('attachments:create', {
          taskId: task._id,
          title: attachment.title,
          url: newUrl,
          addedBy: attachment.addedBy
        });
        
        console.log(`   ✅ Updated\n`);
        updatedCount++;
      }
    }
  }
  
  if (updatedCount === 0) {
    console.log('✨ No attachments needed updating!');
  } else {
    console.log(`\n✅ Updated ${updatedCount} attachment(s)`);
  }
}

main().catch(console.error);
