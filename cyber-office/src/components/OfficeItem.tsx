import { useState, useEffect } from 'react';
import { OfficeItem } from '../types';

interface Props {
  item: OfficeItem;
}

export default function OfficeItemComponent({ item }: Props) {
  const TILE_SIZE = 32;
  const [glowIntensity, setGlowIntensity] = useState(0);

  useEffect(() => {
    if (item.type === 'terminal') {
      const interval = setInterval(() => {
        setGlowIntensity(g => (g + 1) % 10);
      }, 500);
      return () => clearInterval(interval);
    }
  }, [item.type]);

  const renderItem = () => {
    switch (item.type) {
      case 'desk':
        return (
          <svg viewBox="0 0 64 48" width={64} height={48} style={{ imageRendering: 'pixelated' }}>
            {/* Desk surface */}
            <rect x="2" y="4" width="60" height="8" fill="#8b6914" />
            <rect x="2" y="4" width="60" height="2" fill="#a07818" />
            
            {/* Desk legs */}
            <rect x="4" y="12" width="8" height="36" fill="#5a400d" />
            <rect x="52" y="12" width="8" height="36" fill="#5a400d" />
            
            {/* Monitor */}
            <rect x="20" y="-8" width="24" height="18" fill="#222" rx="2" />
            <rect x="22" y="-6" width="20" height="14" fill="#0a0a0a" />
            <rect x="24" y="-4" width="8" height="2" fill="#00d4ff" opacity={0.5 + glowIntensity * 0.05} />
            <rect x="24" y="0" width="12" height="2" fill="#00ff88" opacity={0.5 + glowIntensity * 0.05} />
            <rect x="24" y="4" width="6" height="2" fill="#00d4ff" opacity={0.5 + glowIntensity * 0.05} />
            
            {/* Monitor stand */}
            <rect x="28" y="10" width="8" height="4" fill="#333" />
            
            {/* Keyboard */}
            <rect x="22" y="14" width="20" height="6" fill="#444" rx="1" />
            <rect x="24" y="16" width="16" height="2" fill="#555" />
            
            {/* Coffee mug */}
            <ellipse cx="52" cy="6" rx="5" ry="3" fill="#e74c3c" />
            <rect x="47" y="2" width="10" height="6" fill="#e74c3c" rx="1" />
          </svg>
        );

      case 'terminal':
        return (
          <svg viewBox="0 0 16 20" width={16} height={20} style={{ imageRendering: 'pixelated' }}>
            {/* Screen glow */}
            <rect x="1" y="1" width="14" height="10" fill="#00d4ff" opacity={0.1 + glowIntensity * 0.03} rx="1" />
            
            {/* Screen */}
            <rect x="2" y="2" width="12" height="8" fill="#0a0a0a" rx="1" />
            
            {/* Terminal text */}
            <rect x="4" y="4" width="6" height="1" fill="#00d4ff" opacity={0.5 + glowIntensity * 0.05} />
            <rect x="4" y="6" width="8" height="1" fill="#00ff88" opacity={0.5 + glowIntensity * 0.05} />
            <rect x="4" y="8" width="4" height="1" fill="#ff6b6b" opacity={0.5 + glowIntensity * 0.05} />
            
            {/* Screen frame */}
            <rect x="0" y="0" width="16" height="2" fill="#333" />
            <rect x="0" y="10" width="16" height="2" fill="#333" />
            
            {/* Keyboard */}
            <rect x="1" y="12" width="14" height="6" fill="#444" rx="1" />
            <rect x="3" y="14" width="10" height="2" fill="#555" />
          </svg>
        );

      case 'plant':
        return (
          <svg viewBox="0 0 32 40" width={32} height={40} style={{ imageRendering: 'pixelated' }}>
            {/* Pot */}
            <path d="M6 36 L8 30 L24 30 L26 36 Z" fill="#8b4513" />
            <rect x="7" y="28" width="18" height="4" fill="#a0522d" rx="1" />
            
            {/* Soil */}
            <ellipse cx="16" cy="30" rx="7" ry="2" fill="#3d2914" />
            
            {/* Main stem */}
            <rect x="15" y="12" width="2" height="18" fill="#228b22" />
            
            {/* Left branch */}
            <rect x="12" y="16" width="6" height="2" fill="#228b22" transform="rotate(-30 15 17)" />
            <rect x="8" y="12" width="5" height="2" fill="#228b22" transform="rotate(-45 10 13)" />
            
            {/* Right branch */}
            <rect x="14" y="14" width="6" height="2" fill="#228b22" transform="rotate(25 17 15)" />
            <rect x="19" y="10" width="5" height="2" fill="#228b22" transform="rotate(50 21 11)" />
            
            {/* Leaves - main cluster */}
            <ellipse cx="16" cy="8" rx="6" ry="8" fill="#228b22" />
            <ellipse cx="12" cy="10" rx="4" ry="6" fill="#2ca01c" />
            <ellipse cx="20" cy="10" rx="4" ry="6" fill="#2ca01c" />
            <ellipse cx="16" cy="4" rx="5" ry="6" fill="#32a82c" />
            
            {/* Side leaves */}
            <ellipse cx="6" cy="14" rx="4" ry="6" fill="#3cb371" transform="rotate(-30 6 14)" />
            <ellipse cx="26" cy="12" rx="4" ry="5" fill="#3cb371" transform="rotate(30 26 12)" />
            
            {/* Top leaves */}
            <ellipse cx="10" cy="6" rx="3" ry="5" fill="#3cb371" transform="rotate(-20 10 6)" />
            <ellipse cx="22" cy="6" rx="3" ry="5" fill="#3cb371" transform="rotate(20 22 6)" />
            <ellipse cx="16" cy="0" rx="4" ry="4" fill="#228b22" />
            
            {/* Small accent leaves */}
            <ellipse cx="4" cy="18" rx="2" ry="3" fill="#32a82c" transform="rotate(-45 4 18)" />
            <ellipse cx="28" cy="16" rx="2" ry="3" fill="#32a82c" transform="rotate(45 28 16)" />
          </svg>
        );

      case 'whiteboard':
        return (
          <svg viewBox="0 0 96 64" width={96} height={64} style={{ imageRendering: 'pixelated' }}>
            {/* Frame */}
            <rect x="0" y="0" width="96" height="64" fill="#888" />
            
            {/* White board */}
            <rect x="4" y="4" width="88" height="56" fill="#f5f5f5" />
            
            {/* Writing */}
            <rect x="12" y="12" width="40" height="4" fill="#333" />
            <rect x="12" y="20" width="60" height="4" fill="#333" />
            <rect x="12" y="28" width="50" height="4" fill="#333" />
            
            {/* Diagram */}
            <rect x="70" y="12" width="16" height="16" fill="none" stroke="#3498db" strokeWidth="2" />
            <rect x="76" y="32" width="16" height="16" fill="none" stroke="#3498db" strokeWidth="2" />
            <line x1="78" y1="28" x2="78" y2="32" stroke="#3498db" strokeWidth="2" />
            <line x1="84" y1="28" x2="84" y2="32" stroke="#3498db" strokeWidth="2" />
            
            {/* Marker tray */}
            <rect x="8" y="52" width="80" height="4" fill="#666" />
            <rect x="16" y="51" width="8" height="3" fill="#e74c3c" />
            <rect x="28" y="51" width="8" height="3" fill="#3498db" />
            <rect x="40" y="51" width="8" height="3" fill="#2ecc71" />
            
            {/* Eraser */}
            <rect x="60" y="50" width="16" height="6" fill="#ddd" rx="1" />
          </svg>
        );

      case 'coffee':
        return (
          <svg viewBox="0 0 16 16" width={16} height={16} style={{ imageRendering: 'pixelated' }}>
            {/* Steam */}
            <path d="M5 2 Q6 0 5 -2" stroke="#fff" strokeWidth="1" fill="none" opacity="0.3">
              <animate attributeName="d" values="M5 2 Q6 0 5 -2;M5 2 Q4 0 5 -2;M5 2 Q6 0 5 -2" dur="1s" repeatCount="indefinite" />
            </path>
            <path d="M8 1 Q9 -1 8 -3" stroke="#fff" strokeWidth="1" fill="none" opacity="0.3">
              <animate attributeName="d" values="M8 1 Q9 -1 8 -3;M8 1 Q7 -1 8 -3;M8 1 Q9 -1 8 -3" dur="1.2s" repeatCount="indefinite" />
            </path>
            
            {/* Mug */}
            <ellipse cx="8" cy="4" rx="6" ry="2" fill="#e74c3c" />
            <rect x="2" y="4" width="12" height="10" fill="#e74c3c" />
            <ellipse cx="8" cy="14" rx="6" ry="2" fill="#c0392b" />
            
            {/* Handle */}
            <path d="M14 6 Q18 8 14 12" stroke="#e74c3c" strokeWidth="2" fill="none" />
            
            {/* Coffee surface */}
            <ellipse cx="8" cy="5" rx="5" ry="1.5" fill="#8b4513" />
          </svg>
        );

      default:
        return null;
    }
  };

  return (
    <div
      style={{
        position: 'absolute',
        left: item.x * TILE_SIZE,
        top: item.y * TILE_SIZE,
        zIndex: item.type === 'desk' || item.type === 'whiteboard' ? 10 : 15,
      }}
    >
      {renderItem()}
    </div>
  );
}
