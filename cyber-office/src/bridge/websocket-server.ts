import { WebSocketServer, WebSocket } from 'ws';

const PORT = 8080;

interface Client {
  ws: WebSocket;
  id: string;
}

const clients = new Map<string, Client>();

const wss = new WebSocketServer({ port: PORT });

const AGENT_CONFIGS = [
  { name: 'ALPHA', role: 'coder', color: '#ff00ff' },
  { name: 'BETA', role: 'explorer', color: '#00ffff' },
  { name: 'GAMMA', role: 'builder', color: '#ffff00' },
  { name: 'DELTA', role: 'reviewer', color: '#00ff88' },
];

console.log(`[Bridge] WebSocket server started on ws://localhost:${PORT}`);

function spawnAgentsForClient(ws: WebSocket) {
  AGENT_CONFIGS.forEach((config, i) => {
    const event = {
      type: 'agent:spawn',
      agentId: `agent-${Date.now()}-${i}`,
      payload: config,
      timestamp: Date.now(),
    };
    try {
      ws.send(JSON.stringify(event));
      console.log(`[Bridge] Sent ${config.name} to client`);
    } catch (e) {
      console.error(`[Bridge] Failed to send:`, e);
    }
  });
}

wss.on('connection', (ws: WebSocket) => {
  const clientId = `client-${Date.now()}`;
  clients.set(clientId, { ws, id: clientId });
  console.log(`[Bridge] Client connected: ${clientId}`);

  ws.on('message', (data: Buffer) => {
    try {
      const event = JSON.parse(data.toString());
      handleEvent(event, clientId);
    } catch (err) {
      console.error('[Bridge] Invalid message:', err);
    }
  });

  ws.on('close', () => {
    clients.delete(clientId);
    console.log(`[Bridge] Client disconnected: ${clientId}`);
  });

  ws.on('error', (err) => {
    console.error(`[Bridge] Client error: ${clientId}`, err);
    clients.delete(clientId);
  });

  ws.send(JSON.stringify({ 
    type: 'bridge:connected', 
    clientId,
    timestamp: Date.now() 
  }));

  spawnAgentsForClient(ws);
});

function handleEvent(event: { type: string; [key: string]: unknown }, senderId: string) {
  console.log(`[Bridge] Event: ${event.type} from ${senderId}`);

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
      console.log(`[Bridge] Unknown event type: ${event.type}`);
  }
}

function broadcast(event: unknown, excludeId?: string) {
  const message = JSON.stringify(event);
  
  clients.forEach((client, id) => {
    if (id !== excludeId && client.ws.readyState === WebSocket.OPEN) {
      client.ws.send(message);
    }
  });
}

process.on('SIGINT', () => {
  console.log('\n[Bridge] Shutting down...');
  wss.close(() => {
    process.exit(0);
  });
});
