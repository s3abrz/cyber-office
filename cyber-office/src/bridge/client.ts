import { AgentEventType, AgentRole } from '../types';

interface BridgeClientOptions {
  url?: string;
  port?: number;
}

class AgentBridgeClient {
  private ws: WebSocket | null = null;
  private url: string;
  private listeners: Map<string, Set<(data: unknown) => void>> = new Map();
  private reconnectAttempts = 0;
  private maxReconnectAttempts = 5;
  private reconnectDelay = 2000;

  constructor(options: BridgeClientOptions = {}) {
    this.url = options.url || `ws://localhost:${options.port || 8080}`;
  }

  connect(): Promise<void> {
    return new Promise((resolve, reject) => {
      try {
        this.ws = new WebSocket(this.url);

        this.ws.onopen = () => {
          console.log('[BridgeClient] Connected');
          this.reconnectAttempts = 0;
          resolve();
        };

        this.ws.onmessage = (event) => {
          try {
            const data = JSON.parse(event.data);
            this.notifyListeners(data.type, data);
          } catch (err) {
            console.error('[BridgeClient] Invalid message:', err);
          }
        };

        this.ws.onclose = () => {
          console.log('[BridgeClient] Disconnected');
          this.attemptReconnect();
        };

        this.ws.onerror = (err) => {
          console.error('[BridgeClient] Error:', err);
          reject(err);
        };
      } catch (err) {
        reject(err);
      }
    });
  }

  private attemptReconnect() {
    if (this.reconnectAttempts < this.maxReconnectAttempts) {
      this.reconnectAttempts++;
      console.log(`[BridgeClient] Reconnecting... (${this.reconnectAttempts}/${this.maxReconnectAttempts})`);
      setTimeout(() => this.connect(), this.reconnectDelay);
    }
  }

  disconnect() {
    if (this.ws) {
      this.ws.close();
      this.ws = null;
    }
  }

  on(eventType: string, callback: (data: unknown) => void) {
    if (!this.listeners.has(eventType)) {
      this.listeners.set(eventType, new Set());
    }
    this.listeners.get(eventType)!.add(callback);
  }

  off(eventType: string, callback: (data: unknown) => void) {
    this.listeners.get(eventType)?.delete(callback);
  }

  private notifyListeners(type: string, data: unknown) {
    this.listeners.get(type)?.forEach(cb => cb(data));
    this.listeners.get('*')?.forEach(cb => cb(data));
  }

  private send(type: AgentEventType, agentId: string, payload: Record<string, unknown>) {
    if (this.ws?.readyState === WebSocket.OPEN) {
      this.ws.send(JSON.stringify({ type, agentId, payload, timestamp: Date.now() }));
    } else {
      console.warn('[BridgeClient] Not connected');
    }
  }

  spawnAgent(agentId: string, name: string, role: AgentRole, color?: string) {
    this.send('agent:spawn', agentId, { name, role, color });
  }

  removeAgent(agentId: string) {
    this.send('agent:remove', agentId, {});
  }

  updateStatus(agentId: string, status: string, task?: string) {
    this.send('agent:status', agentId, { status, task });
  }

  updateTask(agentId: string, task: string) {
    this.send('agent:task', agentId, { task });
  }

  moveAgent(agentId: string, x: number, y: number) {
    this.send('agent:move', agentId, { x, y });
  }

  updateTokens(agentId: string, used: number, max: number) {
    this.send('agent:token', agentId, { used, max });
  }
}

export default AgentBridgeClient;
