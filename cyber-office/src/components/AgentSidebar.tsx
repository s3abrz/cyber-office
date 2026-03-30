import { Agent } from '../types';

interface Props {
  agents: Agent[];
  logs: { time: string; agent: string; action: string; type: string }[];
  bridgeConnected?: boolean;
}

export default function AgentSidebar({ 
  agents, 
  logs,
  bridgeConnected
}: Props) {
  const getStatusColor = (status: string) => {
    const colors: Record<string, string> = {
      idle: '#888888',
      typing: '#00d4ff',
      reading: '#ffaa00',
      running: '#00ff88',
      waiting: '#ff6b6b',
      walking: '#aa88ff',
    };
    return colors[status] || '#888';
  };

  const getRoleIcon = (role: string) => {
    const icons: Record<string, string> = {
      coder: '💻',
      explorer: '🔍',
      builder: '🔨',
      reviewer: '👀',
    };
    return icons[role] || '🤖';
  };

  return (
    <aside className="sidebar">
      <div className="sidebar-header">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <h2>👥 OpenCode Agents</h2>
          {bridgeConnected !== undefined && (
            <span style={{
              fontSize: '10px',
              padding: '2px 6px',
              background: bridgeConnected ? '#00ff8840' : '#ff6b6b40',
              color: bridgeConnected ? '#00ff88' : '#ff6b6b',
              borderRadius: '4px',
            }}>
              {bridgeConnected ? 'Bridge OK' : 'No Bridge'}
            </span>
          )}
        </div>
        <div className="agent-count">
          {agents.filter(a => a.status !== 'idle').length} / {agents.length} working
        </div>
      </div>

      <div className="agent-list">
        {agents.map(agent => (
          <div
            key={agent.id}
            className="agent-card"
          >
            <div className="agent-card-header">
              <svg className="agent-avatar" viewBox="0 0 24 24">
                <rect x="6" y="6" width="12" height="12" fill={agent.color} rx="2" />
                <rect x="8" y="2" width="8" height="6" fill="#ffd5b5" rx="1" />
                <rect x="4" y="18" width="6" height="6" fill="#333" rx="1" />
                <rect x="14" y="18" width="6" height="6" fill="#333" rx="1" />
              </svg>
              <div>
                <div className="agent-name">{getRoleIcon(agent.role)} {agent.name}</div>
                <div className="agent-role">{agent.role}</div>
              </div>
            </div>

            <div className="agent-status">
              <span className={`status-dot ${agent.status}`} style={{ background: getStatusColor(agent.status) }} />
              <span style={{ color: getStatusColor(agent.status) }}>{agent.status}</span>
            </div>

            {agent.currentTask && (
              <div className="agent-task">📋 {agent.currentTask}</div>
            )}

            <div className="token-bar">
              <div 
                className="token-fill" 
                style={{ width: `${((agent.tokensUsed || 0) / (agent.maxTokens || 200000)) * 100}%` }}
              />
            </div>
          </div>
        ))}
      </div>

      <div className="activity-log">
        <div style={{ padding: '8px', borderBottom: '1px solid #3a3a5a', color: '#888', fontSize: '11px' }}>
          📜 Activity Log
        </div>
        {logs.slice(0, 15).map((log, i) => (
          <div key={i} className="log-entry">
            <span className="timestamp">[{log.time}]</span>{' '}
            <span style={{ color: '#fff' }}>{log.agent}</span>{' '}
            <span style={{ 
              color: log.type === 'warn' ? '#ff6b6b' : 
                     log.type === 'success' ? '#00ff88' : '#00d4ff' 
            }}>
              {log.action}
            </span>
          </div>
        ))}
      </div>
    </aside>
  );
}
