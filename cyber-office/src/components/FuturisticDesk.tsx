import { useState, useEffect } from 'react';
import { OfficeItem } from '../types';

interface Props {
  item: OfficeItem;
}

export default function FuturisticDesk({ item }: Props) {
  const TILE_SIZE = 32;
  const [glowIntensity, setGlowIntensity] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setGlowIntensity(g => (g + 1) % 20);
    }, 200);
    return () => clearInterval(interval);
  }, []);

  const renderItem = () => {
    switch (item.type) {
      case 'desk':
        return (
          <svg viewBox="0 0 96 64" width={96} height={64} style={{ imageRendering: 'pixelated' }}>
            <defs>
              <linearGradient id="deskGrad" x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stopColor="#2a2a4a" />
                <stop offset="100%" stopColor="#1a1a2e" />
              </linearGradient>
              <filter id="deskGlow" x="-50%" y="-50%" width="200%" height="200%">
                <feGaussianBlur stdDeviation="2" result="coloredBlur"/>
                <feMerge>
                  <feMergeNode in="coloredBlur"/>
                  <feMergeNode in="SourceGraphic"/>
                </feMerge>
              </filter>
            </defs>

            <rect x="4" y="8" width="88" height="8" fill="url(#deskGrad)" rx="2" stroke="#00ffff" strokeWidth="1" />
            
            <rect x="8" y="16" width="8" height="48" fill="#1a1a2e" rx="2">
              <animate attributeName="fill" values="#1a1a2e;#2a2a4a;#1a1a2e" dur="2s" repeatCount="indefinite" />
            </rect>
            <rect x="80" y="16" width="8" height="48" fill="#1a1a2e" rx="2">
              <animate attributeName="fill" values="#1a1a2e;#2a2a4a;#1a1a2e" dur="2s" repeatCount="indefinite" begin="0.5s" />
            </rect>

            <g>
              <rect x="28" y="-32" width="40" height="28" fill="#1a1a2e" rx="4" stroke="#ff00ff" strokeWidth="2" filter="url(#deskGlow)" />
              <rect x="32" y="-28" width="32" height="20" fill="#0a0a1e" rx="2" />
              <rect x="34" y="-26" width="12" height="2" fill="#00ffff" opacity={0.5 + glowIntensity * 0.025} />
              <rect x="34" y="-22" width="20" height="2" fill="#00ff88" opacity={0.5 + ((glowIntensity + 5) % 20) * 0.025} />
              <rect x="34" y="-18" width="16" height="2" fill="#ff00ff" opacity={0.5 + ((glowIntensity + 10) % 20) * 0.025} />
              <rect x="34" y="-14" width="24" height="2" fill="#ffff00" opacity={0.5 + ((glowIntensity + 15) % 20) * 0.025} />
              <rect x="32" y="-28" width="32" height="20" fill="#00ffff" opacity="0.1" rx="2">
                <animate attributeName="opacity" values="0.1;0.2;0.1" dur="1s" repeatCount="indefinite" />
              </rect>
              <rect x="44" y="0" width="8" height="8" fill="#2a2a4a" />
              <rect x="36" y="6" width="24" height="4" fill="#1a1a2e" rx="2" />
            </g>

            <rect x="28" y="16" width="40" height="12" fill="#1a1a2e" rx="2" stroke="#00ffff" strokeWidth="1" opacity="0.8" />
            <rect x="30" y="18" width="36" height="8" fill="#0a0a1e" rx="1" />
            {[0, 1, 2, 3, 4, 5, 6, 7].map(i => (
              <rect 
                key={i}
                x={32 + i * 4}
                y={20}
                width={2}
                height={2}
                fill="#00ffff"
                opacity={0.3 + ((glowIntensity + i * 2) % 20) * 0.035}
              />
            ))}

            <rect x="4" y="60" width="88" height="2" fill="#ff00ff" filter="url(#deskGlow)">
              <animate attributeName="opacity" values="0.5;1;0.5" dur="1.5s" repeatCount="indefinite" />
            </rect>
          </svg>
        );

      case 'terminal':
        return (
          <svg viewBox="0 0 24 32" width={24} height={32} style={{ imageRendering: 'pixelated' }}>
            <rect x="2" y="4" width="20" height="24" fill="#1a1a2e" rx="2" stroke="#00ffff" strokeWidth="1" />
            <rect x="4" y="6" width="16" height="14" fill="#0a0a1e" rx="1" />
            <rect x="6" y="8" width="8" height="2" fill="#00ffff" opacity={0.5 + glowIntensity * 0.025} />
            <rect x="6" y="12" width="12" height="2" fill="#00ff88" opacity={0.5 + ((glowIntensity + 5) % 20) * 0.025} />
            <rect x="6" y="16" width="6" height="2" fill="#ff00ff" opacity={0.5 + ((glowIntensity + 10) % 20) * 0.025} />
            <rect x="4" y="22" width="16" height="4" fill="#2a2a4a" rx="1" />
            <rect x="2" y="4" width="20" height="24" fill="none" stroke="#00ffff" strokeWidth="1" opacity="0.5" filter="url(#deskGlow)">
              <animate attributeName="opacity" values="0.5;1;0.5" dur="2s" repeatCount="indefinite" />
            </rect>
          </svg>
        );

      case 'plant':
        return (
          <svg viewBox="0 0 32 48" width={40} height={60} style={{ imageRendering: 'pixelated' }}>
            <defs>
              <radialGradient id="plantGlow" cx="50%" cy="90%" r="70%">
                <stop offset="0%" stopColor="#00ff88" stopOpacity="0.2" />
                <stop offset="100%" stopColor="#00ff88" stopOpacity="0" />
              </radialGradient>
              <style>{`
                @keyframes swayLeft {
                  0%, 100% { transform: rotate(-3deg); }
                  50% { transform: rotate(3deg); }
                }
                @keyframes swayRight {
                  0%, 100% { transform: rotate(3deg); }
                  50% { transform: rotate(-3deg); }
                }
                .leaf-left { animation: swayLeft 2s ease-in-out infinite; transform-origin: 10px 18px; }
                .leaf-right { animation: swayRight 2.3s ease-in-out infinite; transform-origin: 22px 16px; }
                .leaf-top-left { animation: swayLeft 1.8s ease-in-out infinite; transform-origin: 10px 8px; }
                .leaf-top-right { animation: swayRight 1.9s ease-in-out infinite; transform-origin: 22px 8px; }
              `}</style>
            </defs>

            {/* Glow under pot */}
            <ellipse cx="16" cy="46" rx="14" ry="3" fill="url(#plantGlow)" />
            
            {/* Pot */}
            <path d="M8 38 L10 46 L22 46 L24 38 Z" fill="#8b4513" />
            <rect x="8" y="34" width="16" height="5" fill="#a0522d" rx="2" />
            <ellipse cx="16" cy="38" rx="7" ry="2" fill="#3d2914" />
            
            {/* Main stem */}
            <rect x="15" y="18" width="2" height="17" fill="#228b22" />
            
            {/* Left branches */}
            <rect x="12" y="22" width="6" height="2" fill="#228b22" transform="rotate(-30 15 23)" />
            <rect x="8" y="17" width="5" height="2" fill="#2ca01c" transform="rotate(-45 10 18)" />
            <rect x="5" y="13" width="4" height="2" fill="#32a82c" transform="rotate(-55 7 14)" />
            
            {/* Right branches */}
            <rect x="14" y="20" width="6" height="2" fill="#228b22" transform="rotate(25 17 21)" />
            <rect x="18" y="15" width="5" height="2" fill="#2ca01c" transform="rotate(40 20 16)" />
            <rect x="21" y="11" width="4" height="2" fill="#32a82c" transform="rotate(55 23 12)" />
            
            {/* Foliage - main body */}
            <ellipse cx="16" cy="14" rx="14" ry="12" fill="#228b22" />
            <ellipse cx="10" cy="12" rx="7" ry="9" fill="#2ca01c" />
            <ellipse cx="22" cy="12" rx="7" ry="9" fill="#2ca01c" />
            <ellipse cx="16" cy="7" rx="10" ry="8" fill="#32a82c" />
            <ellipse cx="16" cy="16" rx="12" ry="10" fill="#228b22" />
            
            {/* Animated leaves - left side */}
            <g className="leaf-left">
              <ellipse cx="5" cy="14" rx="6" ry="10" fill="#3cb371" transform="rotate(-30 5 14)" />
            </g>
            
            {/* Animated leaves - right side */}
            <g className="leaf-right">
              <ellipse cx="27" cy="12" rx="6" ry="10" fill="#3cb371" transform="rotate(30 27 12)" />
            </g>
            
            {/* Animated top leaves */}
            <g className="leaf-top-left">
              <ellipse cx="10" cy="6" rx="5" ry="7" fill="#3cb371" transform="rotate(-15 10 6)" />
            </g>
            
            <g className="leaf-top-right">
              <ellipse cx="22" cy="6" rx="5" ry="7" fill="#3cb371" transform="rotate(15 22 6)" />
            </g>
            
            {/* Top cluster */}
            <ellipse cx="16" cy="2" rx="8" ry="6" fill="#228b22" />
            <ellipse cx="12" cy="4" rx="4" ry="5" fill="#32a82c" transform="rotate(-10 12 4)" />
            <ellipse cx="20" cy="4" rx="4" ry="5" fill="#32a82c" transform="rotate(10 20 4)" />
            
            {/* Small accent leaves */}
            <ellipse cx="3" cy="20" rx="2" ry="4" fill="#32a82c" transform="rotate(-45 3 20)" />
            <ellipse cx="29" cy="18" rx="2" ry="4" fill="#32a82c" transform="rotate(45 29 18)" />
          </svg>
        );

      case 'coffee':
        return (
          <svg viewBox="0 0 24 24" width={24} height={24} style={{ imageRendering: 'pixelated' }}>
            {[0, 1].map(i => (
              <path 
                key={i}
                d={`${6 + i * 8} 2 Q${7 + i * 8} 0 ${6 + i * 8} -2`}
                stroke="#00ffff"
                strokeWidth="1"
                fill="none"
                opacity="0.4"
              >
                <animate attributeName="d" values={`${6 + i * 8} 2 Q${7 + i * 8} 0 ${6 + i * 8} -2;${6 + i * 8} 2 Q${5 + i * 8} 0 ${6 + i * 8} -2;${6 + i * 8} 2 Q${7 + i * 8} 0 ${6 + i * 8} -2`} dur="1s" repeatCount="indefinite" />
              </path>
            ))}
            
            <ellipse cx="12" cy="6" rx="8" ry="3" fill="#ff00ff" />
            <rect x="4" y="6" width="16" height="14" fill="#ff00ff" />
            <ellipse cx="12" cy="20" rx="8" ry="3" fill="#cc00cc" />
            <ellipse cx="12" cy="7" rx="6" ry="2" fill="#00ffff" opacity="0.5">
              <animate attributeName="opacity" values="0.5;0.8;0.5" dur="1s" repeatCount="indefinite" />
            </ellipse>
          </svg>
        );

      default:
        return null;
    }
  };

  const getZIndex = () => {
    if (item.zIndex !== undefined) return item.zIndex;
    switch (item.type) {
      case 'desk': return 20;
      case 'terminal': return 25;
      case 'plant': return 10;
      case 'coffee': return 25;
      default: return 15;
    }
  };

  return (
    <div
      style={{
        position: 'absolute',
        left: item.x * TILE_SIZE,
        top: item.y * TILE_SIZE,
        zIndex: getZIndex(),
        overflow: 'visible',
      }}
    >
      {renderItem()}
    </div>
  );
}
