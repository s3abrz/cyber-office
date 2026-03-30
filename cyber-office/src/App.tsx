import { useState, useRef } from 'react';
import { OfficeItem } from './types';
import { useAgentBridge } from './hooks/useAgentBridge';
import AgentSprite from './components/AgentSprite';
import FuturisticDesk from './components/FuturisticDesk';
import AgentSidebar from './components/AgentSidebar';
import SpeechBubble from './components/SpeechBubble';
import FutureOffice from './components/FutureOffice';
import GiantRobot from './components/GiantRobot';
import HolographicScreen from './components/HolographicScreen';
import DashboardStats from './components/DashboardStats';
import ServerRack from './components/ServerRack';

const TILE_SIZE = 32;

const DEFAULT_OFFICE_ITEMS: OfficeItem[] = [
  { type: 'desk', x: 7, y: 5 },
  { type: 'desk', x: 13, y: 5 },
  { type: 'desk', x: 7, y: 12 },
  { type: 'desk', x: 13, y: 12 },
  { type: 'desk', x: 22.5, y: 12 },
  { type: 'terminal', x: 8, y: 6 },
  { type: 'terminal', x: 14, y: 6 },
  { type: 'terminal', x: 8, y: 13 },
  { type: 'terminal', x: 14, y: 13 },
  { type: 'terminal', x: 23.5, y: 13 },
  { type: 'plant', x: 10, y: 12 },
  { type: 'coffee', x: 7.5, y: 4.5 },
  { type: 'coffee', x: 26, y: 10 },
];

export default function App() {
  const [officeItems] = useState<OfficeItem[]>(DEFAULT_OFFICE_ITEMS);
  const [showDashboard, setShowDashboard] = useState(false);
  const [zoom, setZoom] = useState(1);
  const canvasRef = useRef<HTMLDivElement>(null);

  const { state: bridgeState, agents: bridgeAgents, logs } = useAgentBridge({
    type: 'websocket',
    port: 8080,
  });

  const robotPos = { x: 21, y: 5 };
  const hologramPos = { x: 1, y: 2 };
  const serverRackPos = { x: 19, y: 3 };

  return (
    <div className="app-container" style={{ background: '#0a0a1e' }}>
      <header className="header" style={{ background: '#0a0a1e', borderColor: '#00ffff40' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <h1 style={{ color: '#00ffff', textShadow: '0 0 20px #00ffff, 0 0 40px #ff00ff' }}>
            ◈ CYBER OFFICE ◈
          </h1>
          <span style={{
            padding: '4px 8px',
            background: bridgeState.connected ? '#00ff8840' : '#ff6b6b40',
            color: bridgeState.connected ? '#00ff88' : '#ff6b6b',
            borderRadius: '4px',
            fontSize: '11px',
            border: '1px solid currentColor',
          }}>
            {bridgeState.connected ? '● CONNECTED' : '○ DISCONNECTED'}
          </span>
        </div>
        <div className="header-controls">
          <button 
            className={`btn ${showDashboard ? 'active' : ''}`} 
            onClick={() => setShowDashboard(!showDashboard)}
            style={{ 
              borderColor: showDashboard ? '#ff00ff' : '#666',
              color: showDashboard ? '#ff00ff' : '#666',
            }}
          >
            📊 STATS
          </button>
          <div className="zoom-controls">
            <button className="btn" onClick={() => setZoom(z => Math.max(0.5, z - 0.25))} style={{ padding: '8px 12px' }}>-</button>
            <span style={{ padding: '8px', color: '#00ffff' }}>{Math.round(zoom * 100)}%</span>
            <button className="btn" onClick={() => setZoom(z => Math.min(2, z + 0.25))} style={{ padding: '8px 12px' }}>+</button>
          </div>
        </div>
      </header>

      <div className="main-content">
        <div 
          className="office-canvas"
          ref={canvasRef}
          style={{ background: '#0a0a1e' }}
        >
          <div 
            style={{ 
              transform: `scale(${zoom})`,
              transformOrigin: 'top left',
              width: 896,
              height: 576,
              position: 'relative',
              overflow: 'hidden',
            }}
          >
            <FutureOffice />
            
            <GiantRobot x={robotPos.x} y={robotPos.y} />
            <HolographicScreen x={hologramPos.x} y={hologramPos.y} />
            <ServerRack x={serverRackPos.x} y={serverRackPos.y} />
            <ServerRack x={1} y={15} zIndex={20} />
            <ServerRack x={14} y={16} compact />
            <ServerRack x={16} y={15} zIndex={0} compact />
            <ServerRack x={18} y={16} compact />
            <ServerRack x={22} y={16} compact />
            <ServerRack x={20} y={15} zIndex={0} compact />
            <ServerRack x={24} y={15} zIndex={0} compact />
            <ServerRack x={3} y={8.5} zIndex={1} compact />
            <ServerRack x={2} y={10} zIndex={20} compact />
            <ServerRack x={17.5} y={5} long zIndex={20} />
            <ServerRack x={7} y={8.5} medium />

            {officeItems.map((item, i) => (
              <FuturisticDesk key={i} item={item} />
            ))}

            {bridgeAgents.map(agent => (
              <AgentSprite 
                key={agent.id} 
                agent={agent}
                isSelected={false}
                onClick={() => {}}
              />
            ))}

            {bridgeAgents.filter(a => a.status === 'waiting').map(agent => (
              <SpeechBubble key={`bubble-${agent.id}`} x={agent.position.x * TILE_SIZE + 16} y={agent.position.y * TILE_SIZE - 10} />
            ))}

            <DashboardStats 
              agents={bridgeAgents} 
              visible={showDashboard} 
              onClose={() => setShowDashboard(false)} 
            />
          </div>
        </div>

        <AgentSidebar 
          agents={bridgeAgents}
          logs={logs}
          bridgeConnected={bridgeState.connected}
        />
      </div>

      <footer className="footer" style={{ background: '#0a0a1e', borderColor: '#00ffff40' }}>
        <span style={{ color: '#ff00ff' }}>◈ {bridgeAgents.length} UNITS ACTIVE</span>
        <span style={{ color: '#00ffff' }}>AUTO-VISUALIZATION MODE</span>
        <span style={{ color: '#ffff00' }}>cyberOFFICE v1.0</span>
      </footer>
    </div>
  );
}
