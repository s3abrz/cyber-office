import { Agent, AgentStatus, AgentStats } from '../types';

interface DashboardStatsProps {
  agents: Agent[];
  visible: boolean;
  onClose: () => void;
  stats?: Record<string, AgentStats>;
}

const STATUS_COLORS: Record<AgentStatus, string> = {
  idle: '#888888',
  typing: '#00ffff',
  reading: '#ff00ff',
  running: '#ffff00',
  waiting: '#ff6b6b',
  walking: '#00ff88',
};

const STATUS_LABELS: Record<AgentStatus, string> = {
  idle: 'IDLE',
  typing: 'TYPING',
  reading: 'READING',
  running: 'RUNNING',
  waiting: 'WAITING',
  walking: 'WALKING',
};

export default function DashboardStats({ agents, visible, onClose }: DashboardStatsProps) {
  if (!visible) return null;

  const totalAgents = agents.length;
  const now = Date.now();

  const getAgentUptime = (stats?: AgentStats) => {
    if (!stats?.spawnedAt) return '0m';
    const ms = now - stats.spawnedAt;
    const minutes = Math.floor(ms / 60000);
    const hours = Math.floor(minutes / 60);
    if (hours > 0) return `${hours}h ${minutes % 60}m`;
    return `${minutes}m`;
  };

  const getStatusDistribution = () => {
    const dist: Record<AgentStatus, number> = {
      idle: 0, typing: 0, reading: 0, running: 0, waiting: 0, walking: 0,
    };
    agents.forEach(a => dist[a.status]++);
    return dist;
  };

  const statusDist = getStatusDistribution();
  const maxStatus = Math.max(...Object.values(statusDist), 1);

  const getTotalToolUsage = () => {
    const tools: Record<string, number> = {};
    agents.forEach(a => {
      if (a.stats?.toolUsage) {
        Object.entries(a.stats.toolUsage).forEach(([tool, count]) => {
          tools[tool] = (tools[tool] || 0) + count;
        });
      }
    });
    return Object.entries(tools).sort((a, b) => b[1] - a[1]);
  };

  const toolUsage = getTotalToolUsage();
  const maxToolUsage = toolUsage[0]?.[1] || 1;

  return (
    <div style={{
      position: 'absolute',
      top: 0,
      right: 0,
      width: 320,
      height: '100%',
      background: 'rgba(10, 10, 30, 0.95)',
      borderLeft: '2px solid #00ffff',
      zIndex: 200,
      overflow: 'auto',
      padding: '16px',
    }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
        <h2 style={{ color: '#00ffff', margin: 0, fontSize: 14 }}>◈ DASHBOARD STATS</h2>
        <button
          onClick={onClose}
          style={{
            background: 'transparent',
            border: '1px solid #ff6b6b',
            color: '#ff6b6b',
            padding: '4px 8px',
            cursor: 'pointer',
            fontSize: 12,
          }}
        >
          ✕
        </button>
      </div>

      <div style={{
        background: '#0d0d2b',
        border: '1px solid #00ffff40',
        borderRadius: 4,
        padding: 12,
        marginBottom: 12,
      }}>
        <h3 style={{ color: '#ff00ff', margin: '0 0 8px 0', fontSize: 11 }}>// OVERVIEW</h3>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
          <div style={{ textAlign: 'center' }}>
            <div style={{ color: '#00ffff', fontSize: 24, fontWeight: 'bold' }}>{totalAgents}</div>
            <div style={{ color: '#888', fontSize: 10 }}>AGENTS</div>
          </div>
          <div style={{ textAlign: 'center' }}>
            <div style={{ color: '#ff00ff', fontSize: 24, fontWeight: 'bold' }}>
              {toolUsage.reduce((sum, [_, count]) => sum + count, 0)}
            </div>
            <div style={{ color: '#888', fontSize: 10 }}>TOOL CALLS</div>
          </div>
        </div>
      </div>

      <div style={{
        background: '#0d0d2b',
        border: '1px solid #00ffff40',
        borderRadius: 4,
        padding: 12,
        marginBottom: 12,
      }}>
        <h3 style={{ color: '#ff00ff', margin: '0 0 8px 0', fontSize: 11 }}>// STATUS DISTRIBUTION</h3>
        {Object.entries(statusDist).map(([status, count]) => (
          <div key={status} style={{ marginBottom: 6 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 2 }}>
              <span style={{ color: STATUS_COLORS[status as AgentStatus], fontSize: 10 }}>
                {STATUS_LABELS[status as AgentStatus]}
              </span>
              <span style={{ color: '#888', fontSize: 10 }}>{count}</span>
            </div>
            <div style={{
              height: 4,
              background: '#1a1a3e',
              borderRadius: 2,
              overflow: 'hidden',
            }}>
              <div style={{
                width: `${(count / maxStatus) * 100}%`,
                height: '100%',
                background: STATUS_COLORS[status as AgentStatus],
                transition: 'width 0.3s',
              }} />
            </div>
          </div>
        ))}
      </div>

      <div style={{
        background: '#0d0d2b',
        border: '1px solid #00ffff40',
        borderRadius: 4,
        padding: 12,
        marginBottom: 12,
      }}>
        <h3 style={{ color: '#ff00ff', margin: '0 0 8px 0', fontSize: 11 }}>// TOP TOOLS</h3>
        {toolUsage.length === 0 ? (
          <div style={{ color: '#666', fontSize: 10 }}>No tool data yet</div>
        ) : (
          toolUsage.slice(0, 5).map(([tool, count]) => (
            <div key={tool} style={{ marginBottom: 6 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 2 }}>
                <span style={{ color: '#00ffff', fontSize: 10 }}>{tool}</span>
                <span style={{ color: '#888', fontSize: 10 }}>{count}</span>
              </div>
              <div style={{
                height: 4,
                background: '#1a1a3e',
                borderRadius: 2,
                overflow: 'hidden',
              }}>
                <div style={{
                  width: `${(count / maxToolUsage) * 100}%`,
                  height: '100%',
                  background: '#00ffff',
                  transition: 'width 0.3s',
                }} />
              </div>
            </div>
          ))
        )}
      </div>

      <div style={{
        background: '#0d0d2b',
        border: '1px solid #00ffff40',
        borderRadius: 4,
        padding: 12,
        marginBottom: 12,
      }}>
        <h3 style={{ color: '#ff00ff', margin: '0 0 8px 0', fontSize: 11 }}>// AGENT UPTIME</h3>
        {agents.map(agent => (
          <div key={agent.id} style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            padding: '6px 0',
            borderBottom: '1px solid #1a1a3e',
          }}>
            <div>
              <span style={{ color: agent.color, fontSize: 11 }}>{agent.name}</span>
              <span style={{
                marginLeft: 8,
                color: STATUS_COLORS[agent.status],
                fontSize: 9,
              }}>
                {STATUS_LABELS[agent.status]}
              </span>
            </div>
            <span style={{ color: '#888', fontSize: 10 }}>
              {getAgentUptime(agent.stats)}
            </span>
          </div>
        ))}
      </div>

      <div style={{
        background: '#0d0d2b',
        border: '1px solid #00ffff40',
        borderRadius: 4,
        padding: 12,
      }}>
        <h3 style={{ color: '#ff00ff', margin: '0 0 8px 0', fontSize: 11 }}>// TOKEN USAGE</h3>
        {agents.map(agent => {
          const used = agent.tokensUsed || 0;
          const max = agent.maxTokens || 200000;
          const percent = Math.min((used / max) * 100, 100);
          return (
            <div key={agent.id} style={{ marginBottom: 8 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 2 }}>
                <span style={{ color: agent.color, fontSize: 10 }}>{agent.name}</span>
                <span style={{ color: '#888', fontSize: 10 }}>
                  {Math.round(used / 1000)}K / {Math.round(max / 1000)}K
                </span>
              </div>
              <div style={{
                height: 4,
                background: '#1a1a3e',
                borderRadius: 2,
                overflow: 'hidden',
              }}>
                <div style={{
                  width: `${percent}%`,
                  height: '100%',
                  background: percent > 80 ? '#ff6b6b' : '#00ff88',
                  transition: 'width 0.3s',
                }} />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
