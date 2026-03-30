#!/usr/bin/env node
import { WebSocketServer } from 'ws';
import { spawn, ChildProcess } from 'child_process';

const PORT = 8080;

const clients = new Map();

const wss = new WebSocketServer({ port: PORT });

const AGENT_CONFIGS = [
  { name: 'ALPHA', role: 'coder', color: '#ff00ff' },
  { name: 'BETA', role: 'explorer', color: '#00ffff' },
  { name: 'GAMMA', role: 'builder', color: '#ffff00' },
  { name: 'DELTA', role: 'reviewer', color: '#00ff88' },
];

function spawnAgentsForClient(ws) {
  AGENT_CONFIGS.forEach((config, i) => {
    const event = {
      type: 'agent:spawn',
      agentId: `agent-${Date.now()}-${i}`,
      payload: config,
      timestamp: Date.now(),
    };
    try {
      ws.send(JSON.stringify(event));
    } catch (e) {
      console.error('[Launcher] Failed to send:', e);
    }
  });
}

function handleEvent(event, senderId) {
  switch (event.type) {
    case 'agent:spawn':
    case 'agent:remove':
    case 'agent:status':
    case 'agent:task':
    case 'agent:token':
      broadcast(event, senderId);
      break;
    case 'agent:move':
      broadcast(event);
      break;
    default:
      console.log(`[Launcher] Unknown event: ${event.type}`);
  }
}

function broadcast(event, excludeId) {
  const message = JSON.stringify(event);
  clients.forEach((client, id) => {
    if (id !== excludeId && client.ws.readyState === 1) {
      client.ws.send(message);
    }
  });
}

wss.on('connection', (ws) => {
  const clientId = `client-${Date.now()}`;
  clients.set(clientId, { ws, id: clientId });
  console.log(`[Launcher] Client connected: ${clientId}`);

  ws.on('message', (data) => {
    try {
      const event = JSON.parse(data.toString());
      handleEvent(event, clientId);
    } catch (err) {
      console.error('[Launcher] Invalid message:', err);
    }
  });

  ws.on('close', () => {
    clients.delete(clientId);
    console.log(`[Launcher] Client disconnected: ${clientId}`);
  });

  ws.send(JSON.stringify({ 
    type: 'bridge:connected', 
    clientId,
    timestamp: Date.now() 
  }));

  spawnAgentsForClient(ws);
});

console.log(`[Launcher] WebSocket server started on ws://localhost:${PORT}`);

let opencodeProcess = null;

function shutdown() {
  console.log('\n[Launcher] Shutting down...');
  
  clients.forEach((client) => {
    try {
      client.ws.close();
    } catch (e) {}
  });
  clients.clear();
  
  wss.close(() => {
    console.log('[Launcher] WebSocket server closed');
    
    if (opencodeProcess) {
      console.log('[Launcher] Killing OpenCode process...');
      opencodeProcess.kill('SIGTERM');
    }
    
    process.exit(0);
  });

  setTimeout(() => {
    console.log('[Launcher] Force exit');
    process.exit(1);
  }, 3000);
}

process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);
process.on('exit', () => {
  console.log('[Launcher] Process exiting');
});

const args = process.argv.slice(2);
if (args.length === 0) {
  console.log('[Launcher] Usage: node opencode-launcher.js [opencode-args...]');
  console.log('[Launcher] Starting OpenCode without args...');
}

console.log('[Launcher] Starting OpenCode...');
opencodeProcess = spawn('opencode', args, {
  stdio: 'inherit',
  shell: true,
  windowsHide: false,
});

opencodeProcess.on('close', (code) => {
  console.log(`[Launcher] OpenCode exited with code ${code}`);
  shutdown();
});

opencodeProcess.on('error', (err) => {
  console.error('[Launcher] Failed to start OpenCode:', err);
  shutdown();
});
