import { useState, useEffect, useRef, memo } from 'react';
import { Agent, AgentStatus, AgentRole } from '../types';

interface Props {
  agent: Agent;
  isSelected: boolean;
  onClick: () => void;
}

const TILE_SIZE = 32;
const SCALE = 2.5;

const ROLE_SPRITES: Record<AgentRole, string> = {
  coder: '/assets/characters/hacker_animated.gif',
  explorer: '/assets/characters/engineer_animated.gif',
  builder: '/assets/characters/guard_animated.gif',
  reviewer: '/assets/characters/executive_animated.gif',
};

const STATUS_COLORS: Record<AgentStatus, string> = {
  idle: '#888888',
  typing: '#00ffff',
  reading: '#ff00ff',
  running: '#ffff00',
  waiting: '#ff6b6b',
  walking: '#00ff88',
};

const AgentSpriteComponent = memo(function AgentSprite({ agent, isSelected, onClick }: Props) {
  const [frame, setFrame] = useState(0);
  const frameRef = useRef(0);

  useEffect(() => {
    const interval = setInterval(() => {
      frameRef.current = (frameRef.current + 1) % 4;
      setFrame(frameRef.current);
    }, agent.status === 'walking' ? 200 : agent.status === 'typing' ? 150 : 500);
    return () => clearInterval(interval);
  }, [agent.status]);

  const spriteUrl = ROLE_SPRITES[agent.role] || ROLE_SPRITES.coder;
  const scaledWidth = TILE_SIZE * SCALE;
  const scaledHeight = (TILE_SIZE + 12) * SCALE;
  const glowColor = agent.color;

  return (
    <div 
      style={{
        position: 'absolute',
        left: agent.position.x * TILE_SIZE - (scaledWidth - TILE_SIZE) / 2,
        top: agent.position.y * TILE_SIZE - (scaledHeight - TILE_SIZE) / 2,
        width: scaledWidth,
        height: scaledHeight,
        cursor: 'pointer',
        zIndex: isSelected ? 12 : 5,
        filter: `drop-shadow(0 0 8px ${glowColor}80) drop-shadow(0 0 4px ${glowColor}60)`,
        transition: 'filter 0.3s ease, left 0.05s linear, top 0.05s linear',
      }}
      onClick={(e) => { e.stopPropagation(); onClick(); }}
      title={`${agent.name} (${agent.role}) - ${agent.status}`}
    >
      <img 
        src={spriteUrl}
        alt={agent.name}
        style={{
          width: scaledWidth,
          height: scaledHeight,
          imageRendering: 'pixelated',
          transform: agent.status === 'walking' && frame % 2 === 1 ? 'translateY(-5px)' : 'none',
          transition: 'transform 0.1s',
        }}
      />

      <div style={{
        position: 'absolute',
        top: -18,
        right: -8,
        width: 20,
        height: 20,
        borderRadius: '50%',
        background: STATUS_COLORS[agent.status],
        boxShadow: `0 0 12px ${STATUS_COLORS[agent.status]}`,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        fontSize: '10px',
      }}>
        {agent.status === 'typing' && '⌨️'}
        {agent.status === 'reading' && '📊'}
        {agent.status === 'running' && '🔧'}
        {agent.status === 'waiting' && '❓'}
        {agent.status === 'walking' && '🚶'}
        {agent.status === 'idle' && '✓'}
      </div>

      <div style={{
        position: 'absolute',
        top: -42,
        left: '50%',
        transform: 'translateX(-50%)',
        background: 'rgba(0, 0, 0, 0.9)',
        color: agent.color,
        fontSize: '11px',
        padding: '4px 10px',
        borderRadius: '4px',
        whiteSpace: 'nowrap',
        border: `1px solid ${agent.color}60`,
        fontFamily: 'monospace',
        textTransform: 'uppercase',
        letterSpacing: '1px',
        boxShadow: `0 0 10px ${agent.color}40`,
      }}>
        {agent.name}
      </div>
    </div>
  );
});

export default AgentSpriteComponent;
