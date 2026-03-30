import type { Plugin, Hooks, PluginInput } from '@opencode-ai/plugin';
import WebSocket from 'ws';

export interface AgentInfo {
  id: string;
  name: string;
  role: string;
  tokensUsed: number;
  maxTokens: number;
}

export interface TokenUsage {
  promptTokens: number;
  completionTokens: number;
  totalTokens: number;
}

export interface BridgeConfig {
  port?: number;
  host?: string;
}

class OfficeAgentsBridge {
  private ws: WebSocket | null = null;
  private agents: Map<string, AgentInfo> = new Map();
  private config: Required<BridgeConfig>;
  private reconnectAttempts = 0;
  private maxReconnectAttempts = 5;
  private reconnectDelay = 1000;

  constructor(config: BridgeConfig = {}) {
    this.config = {
      port: config.port ?? 8080,
      host: config.host ?? 'localhost',
    };
  }

  connect(): Promise<void> {
    return new Promise((resolve, reject) => {
      try {
        this.ws = new WebSocket(`ws://${this.config.host}:${this.config.port}`);

        this.ws.on('open', () => {
          console.log('[OfficeAgentsBridge] Connected to Cyber Office');
          this.reconnectAttempts = 0;
          this.send({ type: 'bridge:connected', clientId: 'office-agents-plugin' });
          resolve();
        });

        this.ws.on('message', (data: WebSocket.Data) => {
          try {
            const message = JSON.parse(data.toString());
          } catch (err) {
            console.error('[OfficeAgentsBridge] Failed to parse message:', err);
          }
        });

        this.ws.on('close', () => {
          console.log('[OfficeAgentsBridge] Disconnected from Cyber Office');
          this.scheduleReconnect();
        });

        this.ws.on('error', (err) => {
          console.error('[OfficeAgentsBridge] WebSocket error:', err);
          if (this.reconnectAttempts === 0) {
            reject(err);
          }
        });
      } catch (err) {
        reject(err);
      }
    });
  }

  private scheduleReconnect(): void {
    if (this.reconnectAttempts < this.maxReconnectAttempts) {
      this.reconnectAttempts++;
      const delay = this.reconnectDelay * Math.pow(2, this.reconnectAttempts - 1);
      console.log(`[OfficeAgentsBridge] Reconnecting in ${delay}ms (attempt ${this.reconnectAttempts})`);
      setTimeout(() => this.connect().catch(() => {}), delay);
    }
  }

  disconnect(): void {
    if (this.ws) {
      this.ws.close();
      this.ws = null;
    }
  }

  private send(data: Record<string, unknown>): void {
    if (this.ws?.readyState === WebSocket.OPEN) {
      this.ws.send(JSON.stringify({
        ...data,
        timestamp: Date.now(),
      }));
    }
  }

  registerAgent(agentId: string, name: string, role: string, maxTokens: number = 200000): void {
    const agent: AgentInfo = {
      id: agentId,
      name,
      role,
      tokensUsed: 0,
      maxTokens,
    };
    this.agents.set(agentId, agent);

    this.send({
      type: 'agent:spawn',
      agentId,
      payload: { name, role },
    });
  }

  unregisterAgent(agentId: string): void {
    this.agents.delete(agentId);
    this.send({
      type: 'agent:remove',
      agentId,
    });
  }

  updateAgentStatus(agentId: string, status: string, task?: string): void {
    this.send({
      type: 'agent:status',
      agentId,
      payload: { status, task },
    });
  }

  updateAgentTask(agentId: string, task: string): void {
    this.send({
      type: 'agent:task',
      agentId,
      payload: { task },
    });
  }

  moveAgent(agentId: string, x: number, y: number): void {
    this.send({
      type: 'agent:move',
      agentId,
      payload: { x, y },
    });
  }

  updateTokenUsage(agentId: string, usage: TokenUsage): void {
    const agent = this.agents.get(agentId);
    if (agent) {
      agent.tokensUsed = usage.totalTokens;
      agent.maxTokens = Math.max(agent.maxTokens, usage.totalTokens);
    }

    this.send({
      type: 'agent:token',
      agentId,
      payload: {
        used: usage.totalTokens,
        max: agent?.maxTokens ?? 200000,
        prompt: usage.promptTokens,
        completion: usage.completionTokens,
      },
    });
  }
}

let bridgeInstance: OfficeAgentsBridge | null = null;

function initBridge(config?: BridgeConfig): OfficeAgentsBridge {
  if (!bridgeInstance) {
    bridgeInstance = new OfficeAgentsBridge(config);
  }
  return bridgeInstance;
}

export const CyberOfficePlugin: Plugin = async (input: PluginInput): Promise<Hooks> => {
  const { project, worktree } = input;
  console.log('[OfficeAgents] Plugin loaded!');

  const port = 8080;
  const host = 'localhost';

  const bridge = initBridge({ port, host });

  bridge.connect().catch((err) => {
    console.log('[OfficeAgents] Could not connect to WS server:', (err as Error).message);
    console.log('[OfficeAgents] Make sure Cyber Office launcher is running!');
  });

  const getStatusForTool = (tool: string): { status: string; task: string } => {
    const toolLower = tool.toLowerCase();
    if (toolLower.includes('read') || toolLower.includes('grep') || toolLower.includes('glob')) {
      return { status: 'reading', task: `READING: ${tool.toUpperCase()}` };
    }
    if (toolLower.includes('write') || toolLower.includes('edit')) {
      return { status: 'typing', task: `WRITING: ${tool.toUpperCase()}` };
    }
    if (toolLower.includes('bash') || toolLower.includes('shell')) {
      return { status: 'running', task: `RUNNING: ${tool.toUpperCase()}` };
    }
    if (toolLower.includes('search') || toolLower.includes('web')) {
      return { status: 'reading', task: `SEARCHING: ${tool.toUpperCase()}` };
    }
    return { status: 'running', task: `USING: ${tool.toUpperCase()}` };
  };

  let currentAgentId = 'agent-default';
  const projectName = worktree.split(/[/\\]/).pop() || 'project';

  bridge.registerAgent(currentAgentId, projectName, 'coder');
  bridge.updateAgentStatus(currentAgentId, 'idle', 'READY');

  const trackTokens = (textLength: number) => {
    const estimatedTokens = Math.ceil(textLength / 4);
    bridge.updateTokenUsage(currentAgentId, {
      promptTokens: estimatedTokens,
      completionTokens: 0,
      totalTokens: estimatedTokens,
    });
  };

  return {
    'chat.message': async (chatInput, output) => {
      const { sessionID } = chatInput;
      const parts = output.parts;

      currentAgentId = `agent-${sessionID}`;
      const agentProjectName = worktree.split(/[/\\]/).pop() || 'project';

      bridge.registerAgent(currentAgentId, agentProjectName, 'coder');
      bridge.updateAgentStatus(currentAgentId, 'idle', 'READY');

      const textContent = parts
        .filter(p => p.type === 'text')
        .map(p => (p as { text?: string }).text || '')
        .join('');

      if (textContent.length > 0) {
        bridge.updateAgentStatus(currentAgentId, 'thinking', 'ANALYZING...');
        trackTokens(textContent.length);
      }
    },

    'tool.execute.after': async (toolInput, _output) => {
      const { tool } = toolInput;
      const { status, task } = getStatusForTool(tool);

      bridge.updateAgentStatus(currentAgentId, status, task);

      const estimatedTokens = 50 + tool.length * 2;
      bridge.updateTokenUsage(currentAgentId, {
        promptTokens: 0,
        completionTokens: estimatedTokens,
        totalTokens: estimatedTokens,
      });
    },

    event: async ({ event }) => {
      const eventType = event.type;

      if (eventType === 'session.created') {
        const sessionInfo = event.properties.info as { id: string };
        currentAgentId = `agent-${sessionInfo.id}`;
        const agentProjectName = worktree.split(/[/\\]/).pop() || 'project';

        bridge.registerAgent(currentAgentId, agentProjectName, 'coder');
        bridge.updateAgentStatus(currentAgentId, 'idle', 'STARTING...');
        console.log(`[OfficeAgents] Agent spawned: ${agentProjectName}`);
      }

      if (eventType === 'session.deleted') {
        const sessionInfo = event.properties.info as { id: string };
        const agentId = `agent-${sessionInfo.id}`;
        bridge.unregisterAgent(agentId);
      }

      if (eventType === 'message.part.updated') {
        const part = event.properties.part as { type: string; tool?: string; state?: { status: string } };
        if (part?.type === 'tool' && part?.state?.status === 'completed') {
          bridge.updateAgentStatus(currentAgentId, 'idle', 'COMPLETED');
        }
      }

      if (eventType === 'session.idle') {
        bridge.updateAgentStatus(currentAgentId, 'idle', 'WAITING...');
      }
    },
  };
};

export default CyberOfficePlugin;
