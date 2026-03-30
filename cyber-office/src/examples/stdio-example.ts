/**
 * STDIO Bridge Example
 * 
 * This demonstrates how to use the STDIO bridge for integration
 * without requiring a WebSocket server.
 * 
 * Usage:
 *   Run the Cyber Office UI with STDIO mode
 *   Then pipe output from your agent script:
 *   
 *   cat events.jsonl | npm run dev:stdio
 *   
 * Or output JSON events directly to stdout:
 *   
 *   node -e "console.log(JSON.stringify({type:'agent:spawn',agentId:'a1',payload:{name:'Test',role:'coder'},timestamp:Date.now()}))"
 */

const TYPES = {
  AGENT_SPAWN: 'agent:spawn',
  AGENT_REMOVE: 'agent:remove',
  AGENT_STATUS: 'agent:status',
  AGENT_TASK: 'agent:task',
  AGENT_MOVE: 'agent:move',
  AGENT_TOKEN: 'agent:token',
} as const;

function sendEvent(type: string, agentId: string, payload: Record<string, unknown>) {
  const event = {
    type,
    agentId,
    payload,
    timestamp: Date.now(),
  };
  console.log(JSON.stringify(event));
}

sendEvent(TYPES.AGENT_SPAWN, 'agent-1', { name: 'Alice', role: 'coder' });
sendEvent(TYPES.AGENT_STATUS, 'agent-1', { status: 'typing', task: 'Writing code...' });

setTimeout(() => {
  sendEvent(TYPES.AGENT_STATUS, 'agent-1', { status: 'running', task: 'Running build' });
  sendEvent(TYPES.AGENT_TOKEN, 'agent-1', { used: 75000, max: 200000 });
}, 2000);

setTimeout(() => {
  sendEvent(TYPES.AGENT_MOVE, 'agent-1', { x: 10, y: 5 });
}, 4000);

setTimeout(() => {
  sendEvent(TYPES.AGENT_REMOVE, 'agent-1', {});
  process.exit(0);
}, 6000);
