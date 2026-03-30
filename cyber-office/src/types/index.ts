export type AgentStatus = 'idle' | 'typing' | 'reading' | 'running' | 'waiting' | 'walking';
export type AgentRole = 'coder' | 'explorer' | 'builder' | 'reviewer';

export interface Agent {
  id: string;
  name: string;
  role: AgentRole;
  status: AgentStatus;
  position: { x: number; y: number };
  targetPosition: { x: number; y: number } | null;
  direction: 'up' | 'down' | 'left' | 'right';
  color: string;
  currentTask?: string;
  tokensUsed?: number;
  maxTokens?: number;
  path?: { x: number; y: number }[];
  pathIndex?: number;
  stats?: AgentStats;
}

export interface AgentStats {
  spawnedAt: number;
  statusHistory: { status: AgentStatus; timestamp: number }[];
  taskHistory: { task: string; timestamp: number }[];
  totalStatusChanges: number;
  toolUsage?: Record<string, number>;
  totalTasks?: number;
}

export interface AgentActivity {
  status: string;
  task: string;
  icon: string;
}

export interface OfficeItem {
  type: 'desk' | 'terminal' | 'plant' | 'whiteboard' | 'coffee';
  x: number;
  y: number;
  rotation?: number;
  zIndex?: number;
}

export interface OfficeState {
  floorColor: string;
  wallColor: string;
  items: OfficeItem[];
  gridSize: { width: number; height: number };
}

export type AgentEventType = 
  | 'agent:spawn'
  | 'agent:remove'
  | 'agent:status'
  | 'agent:task'
  | 'agent:move'
  | 'agent:token';

export interface AgentEvent {
  type: AgentEventType;
  agentId: string;
  agentName?: string;
  payload: Record<string, unknown>;
  timestamp: number;
}

export interface AgentSpawnPayload {
  name: string;
  role: AgentRole;
  color?: string;
}

export interface AgentStatusPayload {
  status: AgentStatus;
  task?: string;
}

export interface AgentMovePayload {
  x: number;
  y: number;
}

export interface AgentTokenPayload {
  used: number;
  max: number;
}
