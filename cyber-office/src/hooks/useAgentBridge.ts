import { useState, useEffect, useCallback, useRef } from 'react';
import { Agent, AgentEvent, AgentStatus, AgentRole } from '../types';

interface UseBridgeOptions {
  type: 'websocket' | 'stdio';
  url?: string;
  port?: number;
}

interface BridgeState {
  connected: boolean;
  clientId?: string;
  error?: string;
}

interface ActivityLog {
  time: string;
  agent: string;
  agentId: string;
  action: string;
  type: 'info' | 'warn' | 'success';
}

interface AgentStats {
  spawnedAt: number;
  statusHistory: { status: AgentStatus; timestamp: number }[];
  taskHistory: { task: string; timestamp: number }[];
  totalStatusChanges: number;
}

const AGENT_COLORS = ['#ff00ff', '#00ffff', '#ffff00', '#00ff88', '#ff6b6b', '#4ecdc4'];
const DEFAULT_MAX_TOKENS = 200000;

const getSpawnPosition = () => ({ x: 7 + Math.random() * 3, y: 18 });

const ROLE_DESTINATIONS: Record<AgentRole, { x: number; y: number; workStatus: AgentStatus; workTask: string }> = {
  coder: { x: 8, y: 4.5, workStatus: 'typing', workTask: 'WRITING CODE...' },
  explorer: { x: 3, y: 5.5, workStatus: 'reading', workTask: 'SCANNING DATA...' },
  builder: { x: 22.5, y: 11.5, workStatus: 'running', workTask: 'REPAIRING UNIT' },
  reviewer: { x: 14, y: 11.5, workStatus: 'reading', workTask: 'ANALYZING...' },
};

export const WORKSTATIONS = [
  { x: 8, y: 4.5 },
  { x: 9, y: 4.5 },
  { x: 14, y: 4.5 },
  { x: 15, y: 4.5 },
  { x: 8, y: 11.5 },
  { x: 9, y: 11.5 },
  { x: 14, y: 11.5 },
  { x: 15, y: 11.5 },
  { x: 22.5, y: 11.5 },
  { x: 3, y: 5.5 },
  { x: 4, y: 5.5 },
];

interface CollisionZone {
  x: number;
  y: number;
  width: number;
  height: number;
}

export const COLLISION_ZONES: CollisionZone[] = [
  { x: 7, y: 5, width: 3, height: 2 },
  { x: 13, y: 5, width: 3, height: 2 },
  { x: 7, y: 12, width: 3, height: 2 },
  { x: 13, y: 12, width: 3, height: 2 },
  { x: 22.5, y: 12, width: 3, height: 2 },
  { x: 19, y: 3, width: 7, height: 4 },
  { x: 1, y: 15, width: 7, height: 4 },
  { x: 1, y: 11, width: 3.5, height: 4 },
  { x: 2, y: 9, width: 3.5, height: 4 },
  { x: 3, y: 7, width: 3.5, height: 2 },
  { x: 14, y: 16, width: 3.5, height: 4 },
  { x: 16, y: 15, width: 3.5, height: 4 },
  { x: 18, y: 16, width: 3.5, height: 4 },
  { x: 20, y: 15, width: 3.5, height: 4 },
  { x: 24, y: 15, width: 3.5, height: 4 },
  { x: 22, y: 16, width: 3.5, height: 4 },
  { x: 3, y: 3, width: 1, height: 2 },
];

const isInCollisionZone = (x: number, y: number): boolean => {
  if (x >= 17 && x <= 18 && y >= 0 && y <= 12) {
    return false;
  }
  return COLLISION_ZONES.some(zone => 
    x >= zone.x && x <= zone.x + zone.width &&
    y >= zone.y && y <= zone.y + zone.height
  );
};

const findClearXForY = (currentX: number, targetY: number): number => {
  for (let x = 0; x < 28; x += 0.5) {
    if (!isInCollisionZone(x, targetY)) {
      return x;
    }
  }
  
  return currentX;
};

const createClearPath = (
  currentPos: { x: number; y: number },
  target: { x: number; y: number }
): { x: number; y: number }[] => {
  if (Math.abs(target.y - currentPos.y) < 0.3) {
    return [target];
  }
  
  const midX = findClearXForY(currentPos.x, target.y);
  
  const waypoints: { x: number; y: number }[] = [];
  
  if (Math.abs(midX - currentPos.x) > 0.3) {
    waypoints.push({ x: midX, y: currentPos.y });
  }
  
  waypoints.push({ x: midX, y: target.y });
  
  if (Math.abs(target.x - midX) > 0.3) {
    waypoints.push({ x: target.x, y: target.y });
  }
  
  return waypoints;
};

export function useAgentBridge(options: UseBridgeOptions) {
  const [state, setState] = useState<BridgeState>({ connected: false });
  const [agents, setAgents] = useState<Agent[]>([]);
  const [logs, setLogs] = useState<ActivityLog[]>([]);
  const [stats, setStats] = useState<Record<string, AgentStats>>({});
  const wsRef = useRef<WebSocket | null>(null);
  const reconnectTimeoutRef = useRef<ReturnType<typeof setTimeout>>();
  const rotationTimeoutRef = useRef<ReturnType<typeof setTimeout>>();
  const agentNamesRef = useRef<Record<string, string>>({});

  const addLog = useCallback((agentId: string, action: string, type: 'info' | 'warn' | 'success' = 'info') => {
    const now = new Date();
    const time = `${now.getHours().toString().padStart(2, '0')}:${now.getMinutes().toString().padStart(2, '0')}:${now.getSeconds().toString().padStart(2, '0')}`;
    const agentName = agentNamesRef.current[agentId] || agentId;
    
    setLogs(prev => [{
      time,
      agent: agentName,
      agentId,
      action,
      type,
    }, ...prev.slice(0, 99)]);
  }, []);

  const updateAgentStats = useCallback((agentId: string, status?: AgentStatus, task?: string) => {
    setStats(prev => {
      const agentStats = prev[agentId] || {
        spawnedAt: Date.now(),
        statusHistory: [],
        taskHistory: [],
        totalStatusChanges: 0,
      };
      
      const newStats = { ...agentStats };
      
      if (status) {
        newStats.statusHistory = [
          ...agentStats.statusHistory.slice(-99),
          { status, timestamp: Date.now() }
        ];
        newStats.totalStatusChanges++;
      }
      
      if (task) {
        newStats.taskHistory = [
          ...agentStats.taskHistory.slice(-99),
          { task, timestamp: Date.now() }
        ];
      }
      
      const updatedStats = { ...prev, [agentId]: newStats };
      
      setAgents(agents => agents.map(a => 
        a.id === agentId ? { ...a, stats: newStats } : a
      ));
      
      return updatedStats;
    });
  }, []);

  useEffect(() => {
    const interval = setInterval(() => {
      setAgents(prevAgents => {
        return prevAgents.map(agent => {
          if (!agent.targetPosition) return agent;
          
          let currentTarget = agent.path && agent.path.length > 0 && agent.pathIndex !== undefined
            ? agent.path[agent.pathIndex]
            : agent.targetPosition;
          
          if (!currentTarget) currentTarget = agent.targetPosition;
          
          const dx = currentTarget.x - agent.position.x;
          const dy = currentTarget.y - agent.position.y;
          const dist = Math.sqrt(dx * dx + dy * dy);
          
          if (dist > 0.2) {
            return {
              ...agent,
              position: {
                x: agent.position.x + (dx / dist) * 0.12,
                y: agent.position.y + (dy / dist) * 0.12,
              },
            };
          } else {
            if (agent.path && agent.pathIndex !== undefined) {
              if (agent.pathIndex < agent.path.length - 1) {
                return {
                  ...agent,
                  pathIndex: agent.pathIndex + 1,
                };
              }
            }
            
            const dest = ROLE_DESTINATIONS[agent.role];
            return {
              ...agent,
              status: dest.workStatus,
              currentTask: dest.workTask,
              position: { x: agent.targetPosition.x, y: agent.targetPosition.y },
              targetPosition: null,
              path: undefined,
              pathIndex: undefined,
            };
          }
        });
      });
    }, 100);
    
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    const scheduleNextRotation = () => {
      const delay = 5000 + Math.random() * 10000;
      return setTimeout(() => {
        setAgents(prevAgents => {
          if (prevAgents.length === 0) return prevAgents;
          
          const randomAgent = prevAgents[Math.floor(Math.random() * prevAgents.length)];
          if (randomAgent.targetPosition) return prevAgents;
          
          const availableStations = WORKSTATIONS.filter(
            ws => !prevAgents.some(a => 
              a.id !== randomAgent.id && 
              a.targetPosition && 
              Math.abs(a.targetPosition.x - ws.x) < 2 && 
              Math.abs(a.targetPosition.y - ws.y) < 2
            )
          );
          
          if (availableStations.length === 0) return prevAgents;
          
          const newStation = availableStations[Math.floor(Math.random() * availableStations.length)];
          
          addLog(randomAgent.id, `MOVING TO ${newStation.x},${newStation.y}`, 'info');
          
          const path = createClearPath(randomAgent.position, newStation);
            
          return prevAgents.map(a => 
            a.id === randomAgent.id 
              ? { ...a, targetPosition: newStation, path, pathIndex: 0, status: 'walking' as const }
              : a
          );
        });
        
        rotationTimeoutRef.current = scheduleNextRotation();
      }, delay);
    };
    
    rotationTimeoutRef.current = scheduleNextRotation();
    
    return () => {
      if (rotationTimeoutRef.current) {
        clearTimeout(rotationTimeoutRef.current);
      }
    };
  }, [agents.length, addLog]);

  const connect = useCallback(() => {
    if (options.type === 'websocket') {
      const url = options.url || `ws://localhost:${options.port || 8080}`;
      
      if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
        console.log('[Bridge] Reusing existing connection');
        return;
      }
      
      try {
        const ws = new WebSocket(url);
        wsRef.current = ws;

        ws.onopen = () => {
          setState({ connected: true });
          console.log('[Bridge] Connected');
          addLog('SYSTEM', 'BRIDGE CONNECTED', 'success');
        };

        ws.onmessage = (event) => {
          try {
            const data = JSON.parse(event.data as string);
            handleMessage(data);
          } catch (err) {
            console.error('[Bridge] Invalid message:', err);
          }
        };

        ws.onclose = () => {
          setState({ connected: false });
          wsRef.current = null;
          console.log('[Bridge] Disconnected');
          addLog('SYSTEM', 'BRIDGE DISCONNECTED', 'warn');
        };

        ws.onerror = (err) => {
          setState({ connected: false, error: 'Connection failed' });
          console.error('[Bridge] WebSocket error:', err);
        };
      } catch (err) {
        setState({ connected: false, error: 'Failed to connect' });
      }
    }
  }, [options.type, options.url, options.port, addLog]);

  useEffect(() => {
    if (options.type === 'websocket') {
      connect();
    }
    
    return () => {
      if (wsRef.current) {
        wsRef.current.close();
      }
      if (reconnectTimeoutRef.current) {
        clearTimeout(reconnectTimeoutRef.current);
      }
    };
  }, [connect, options.type]);

  const handleMessage = (data: AgentEvent | { type: string; [key: string]: unknown }) => {
    if (data.type === 'bridge:connected') {
      setState({ connected: true, clientId: data.clientId as string });
      return;
    }

    const event = data as AgentEvent;

    switch (event.type) {
      case 'agent:spawn': {
        const payload = event.payload as { name: string; role: AgentRole; color?: string };
        const role = payload.role || 'coder';
        const dest = ROLE_DESTINATIONS[role];
        const agentName = payload.name || `Agent-${event.agentId}`;
        
        agentNamesRef.current[event.agentId] = agentName;
        
        const spawnPos = getSpawnPosition();
        const path = createClearPath(spawnPos, dest);
        
        setAgents(prev => {
          const idx = prev.length;
          const newAgent: Agent = {
            id: event.agentId,
            name: agentName,
            role: role,
            status: 'walking',
            position: { ...spawnPos },
            targetPosition: { x: dest.x, y: dest.y },
            path,
            pathIndex: 0,
            direction: 'up',
            color: payload.color || AGENT_COLORS[idx % AGENT_COLORS.length],
            maxTokens: DEFAULT_MAX_TOKENS,
            currentTask: 'ENTERING OFFICE...',
          };
          console.log('[Bridge] Agent spawned:', agentName, '->', role);
          return [...prev, newAgent];
        });
        
        updateAgentStats(event.agentId, 'walking');
        addLog(event.agentId, `SPAWNED (${role.toUpperCase()})`, 'success');
        break;
      }

      case 'agent:remove':
        setAgents(prev => {
          const agent = prev.find(a => a.id === event.agentId);
          if (agent) {
            addLog(event.agentId, `REMOVED (${agent.name})`, 'warn');
          }
          return prev.filter(a => a.id !== event.agentId);
        });
        break;

      case 'agent:status': {
        const payload = event.payload as { status: AgentStatus; task?: string };
        setAgents(prev => prev.map(a => 
          a.id === event.agentId 
            ? { ...a, status: payload.status, currentTask: payload.task }
            : a
        ));
        updateAgentStats(event.agentId, payload.status, payload.task);
        addLog(event.agentId, `STATUS: ${payload.status.toUpperCase()} - ${payload.task || ''}`, 'info');
        break;
      }

      case 'agent:task': {
        const payload = event.payload as { task: string };
        setAgents(prev => prev.map(a => 
          a.id === event.agentId ? { ...a, currentTask: payload.task } : a
        ));
        updateAgentStats(event.agentId, undefined, payload.task);
        addLog(event.agentId, `TASK: ${payload.task}`, 'info');
        break;
      }

      case 'agent:move': {
        const payload = event.payload as { x: number; y: number };
        setAgents(prev => prev.map(a => 
          a.id === event.agentId 
            ? { ...a, targetPosition: { x: payload.x, y: payload.y }, status: 'walking' as const }
            : a
        ));
        updateAgentStats(event.agentId, 'walking');
        addLog(event.agentId, `MOVING TO (${payload.x}, ${payload.y})`, 'info');
        break;
      }

      case 'agent:token': {
        const payload = event.payload as { used: number; max: number };
        setAgents(prev => prev.map(a => 
          a.id === event.agentId 
            ? { ...a, tokensUsed: payload.used, maxTokens: payload.max }
            : a
        ));
        break;
      }
    }
  };

  const sendEvent = useCallback((type: AgentEvent['type'], agentId: string, payload: Record<string, unknown>) => {
    if (wsRef.current?.readyState === WebSocket.OPEN) {
      wsRef.current.send(JSON.stringify({ type, agentId, payload, timestamp: Date.now() }));
    }
  }, []);

  return {
    state,
    agents,
    logs,
    stats,
    sendEvent,
    connect: options.type === 'websocket' ? connect : undefined,
  };
}
