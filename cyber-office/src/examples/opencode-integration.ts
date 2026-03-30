/**
 * Example: How to integrate Cyber Office Bridge with OpenCode
 * 
 * This script demonstrates how to send agent events to the Cyber Office UI.
 * 
 * Usage:
 *   1. Start WebSocket server: npm run dev:ws
 *   2. In another terminal, run: npx tsx src/examples/opencode-integration.ts
 */

import AgentBridgeClient from '../bridge/client';

const client = new AgentBridgeClient({ port: 8080 });

async function main() {
  await client.connect();
  console.log('[Demo] Connected to Cyber Office');

  const agentId = 'opencode-main';
  
  client.spawnAgent(agentId, 'OpenCode', 'coder', '#00d4ff');

  const tasks = [
    { status: 'reading', task: 'Reading project structure...' },
    { status: 'typing', task: 'Creating src/components/Agent.tsx' },
    { status: 'running', task: 'Running npm install' },
    { status: 'typing', task: 'Editing App.tsx' },
    { status: 'reading', task: 'Searching for bugs...' },
    { status: 'running', task: 'Running tests' },
    { status: 'waiting', task: 'Awaiting approval for changes' },
    { status: 'typing', task: 'Applying fixes' },
    { status: 'idle', task: 'Ready' },
  ];

  for (const { status, task } of tasks) {
    client.updateStatus(agentId, status, task);
    console.log(`[Demo] Status: ${status} - ${task}`);
    
    if (status === 'running') {
      client.updateTokens(agentId, 45000 + Math.random() * 50000, 200000);
    }
    
    await new Promise(resolve => setTimeout(resolve, 2000));
  }

  client.moveAgent(agentId, 10, 5);
  console.log('[Demo] Agent moved to desk');
  
  await new Promise(resolve => setTimeout(resolve, 2000));
  
  client.removeAgent(agentId);
  console.log('[Demo] Agent removed');

  setTimeout(() => client.disconnect(), 1000);
}

main().catch(console.error);
