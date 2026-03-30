import { AgentEvent, AgentEventType } from '../types';

class StdioBridge {
  private listeners: Map<AgentEventType, Set<(event: AgentEvent) => void>> = new Map();
  private isReading = false;

  constructor() {
    this.startListening();
  }

  private startListening() {
    if (this.isReading) return;
    this.isReading = true;

    process.stdin.on('data', (chunk: Buffer) => {
      const lines = chunk.toString().split('\n').filter(line => line.trim());
      
      for (const line of lines) {
        try {
          const event = JSON.parse(line) as AgentEvent;
          this.emit(event);
        } catch (err) {
          console.error('[StdioBridge] Invalid JSON:', line);
        }
      }
    });

    process.stdin.on('end', () => {
      console.error('[StdioBridge] stdin closed');
    });
  }

  emit(event: AgentEvent) {
    const listeners = this.listeners.get(event.type);
    if (listeners) {
      listeners.forEach(fn => fn(event));
    }
    const allListeners = this.listeners.get('*' as AgentEventType);
    if (allListeners) {
      allListeners.forEach(fn => fn(event));
    }
  }

  on(type: AgentEventType | '*', callback: (event: AgentEvent) => void) {
    if (!this.listeners.has(type as AgentEventType)) {
      this.listeners.set(type as AgentEventType, new Set());
    }
    this.listeners.get(type as AgentEventType)!.add(callback);

    return () => {
      this.listeners.get(type as AgentEventType)?.delete(callback);
    };
  }

  off(type: AgentEventType | '*', callback: (event: AgentEvent) => void) {
    this.listeners.get(type as AgentEventType)?.delete(callback);
  }

  send(type: AgentEventType, agentId: string, payload: Record<string, unknown>) {
    const event: AgentEvent = {
      type,
      agentId,
      payload,
      timestamp: Date.now(),
    };
    console.log(JSON.stringify(event));
  }
}

export const bridge = new StdioBridge();

export default bridge;
