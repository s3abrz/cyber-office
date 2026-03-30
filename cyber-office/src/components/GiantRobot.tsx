import { useState, useEffect } from 'react';

interface Props {
  x: number;
  y: number;
}

export default function GiantRobot({ x, y }: Props) {
  const [frame, setFrame] = useState(0);
  const [glowColor, setGlowColor] = useState('#00ffff');

  useEffect(() => {
    const interval = setInterval(() => {
      setFrame(f => (f + 1) % 8);
      setGlowColor(c => c === '#00ffff' ? '#ff00ff' : '#00ffff');
    }, 500);
    return () => clearInterval(interval);
  }, []);

  const getHeadAngle = () => {
    switch (frame) {
      case 0: case 7: return -5;
      case 1: case 6: return 0;
      case 2: case 5: return 5;
      case 3: case 4: return 0;
      default: return 0;
    }
  };

  return (
    <div style={{
      position: 'absolute',
      left: x * 32,
      top: y * 32,
      width: 192,
      height: 224,
      zIndex: 2,
    }}>
      <svg viewBox="0 0 192 224" width={192} height={224} style={{ imageRendering: 'pixelated' }}>
        <defs>
          <filter id="robotGlow" x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur stdDeviation="3" result="coloredBlur"/>
            <feMerge>
              <feMergeNode in="coloredBlur"/>
              <feMergeNode in="SourceGraphic"/>
            </feMerge>
          </filter>
          <linearGradient id="robotBody" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#2a2a4a" />
            <stop offset="100%" stopColor="#1a1a2e" />
          </linearGradient>
          <linearGradient id="robotHighlight" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#3a3a5a" />
            <stop offset="100%" stopColor="#2a2a4a" />
          </linearGradient>
        </defs>

        <g transform={`rotate(${getHeadAngle()} 96 40)`}>
          <rect x="64" y="8" width="64" height="56" fill="url(#robotBody)" rx="8" stroke="#00ffff" strokeWidth="2" />
          <rect x="68" y="12" width="56" height="48" fill="#0a0a1e" rx="4" />
          
          <rect x="76" y="24" width="16" height="8" fill={glowColor} rx="2" filter="url(#robotGlow)">
            <animate attributeName="opacity" values="1;0.6;1" dur="1s" repeatCount="indefinite" />
          </rect>
          <rect x="100" y="24" width="16" height="8" fill={glowColor} rx="2" filter="url(#robotGlow)">
            <animate attributeName="opacity" values="1;0.6;1" dur="1s" repeatCount="indefinite" />
          </rect>
          
          <rect x="92" y="0" width="8" height="12" fill="#3a3a5a" />
          <circle cx="96" cy="0" r="6" fill={glowColor} filter="url(#robotGlow)">
            <animate attributeName="r" values="5;7;5" dur="0.5s" repeatCount="indefinite" />
          </circle>
        </g>

        <rect x="84" y="64" width="24" height="16" fill="#1a1a2e" stroke="#3a3a5a" strokeWidth="1" />

        <rect x="48" y="80" width="96" height="80" fill="url(#robotBody)" rx="8" stroke="#ff00ff" strokeWidth="2" />
        
        <rect x="64" y="92" width="64" height="40" fill="#0a0a1e" rx="4" stroke="#3a3a5a" strokeWidth="1" />
        
        <circle cx="96" cy="112" r="16" fill="#0a0a1e" stroke={glowColor} strokeWidth="2" filter="url(#robotGlow)">
          <animate attributeName="stroke" values={glowColor === '#00ffff' ? '#00ffff' : '#ff00ff'} dur="0.5s" repeatCount="indefinite" />
        </circle>
        <circle cx="96" cy="112" r="8" fill={glowColor} opacity="0.8">
          <animate attributeName="r" values="8;10;8" dur="0.8s" repeatCount="indefinite" />
          <animate attributeName="opacity" values="0.8;1;0.8" dur="0.8s" repeatCount="indefinite" />
        </circle>

        <rect x="72" y="140" width="8" height="8" fill="#00ff00" rx="2" filter="url(#robotGlow)">
          <animate attributeName="opacity" values="1;0.3;1" dur="2s" repeatCount="indefinite" />
        </rect>
        <rect x="88" y="140" width="8" height="8" fill="#ffff00" rx="2" filter="url(#robotGlow)">
          <animate attributeName="opacity" values="1;0.3;1" dur="1.5s" repeatCount="indefinite" />
        </rect>
        <rect x="104" y="140" width="8" height="8" fill="#ff0000" rx="2" filter="url(#robotGlow)">
          <animate attributeName="opacity" values="1;0.3;1" dur="1s" repeatCount="indefinite" />
        </rect>
        <rect x="120" y="140" width="8" height="8" fill="#00ffff" rx="2" filter="url(#robotGlow)">
          <animate attributeName="opacity" values="1;0.3;1" dur="1.2s" repeatCount="indefinite" />
        </rect>

        <rect x="16" y="84" width="24" height="56" fill="url(#robotBody)" rx="4" stroke="#00ffff" strokeWidth="1" />
        <rect x="20" y="140" width="16" height="48" fill="url(#robotHighlight)" rx="4" stroke="#ff00ff" strokeWidth="1" />
        <rect x="16" y="188" width="24" height="16" fill="#3a3a5a" rx="4">
          <animate attributeName="y" values="188;186;188" dur="1s" repeatCount="indefinite" />
        </rect>

        <rect x="152" y="84" width="24" height="56" fill="url(#robotBody)" rx="4" stroke="#00ffff" strokeWidth="1" />
        <rect x="156" y="140" width="16" height="48" fill="url(#robotHighlight)" rx="4" stroke="#ff00ff" strokeWidth="1" />
        <g>
          <rect x="148" y="188" width="32" height="16" fill="#3a3a5a" rx="4">
            <animate attributeName="y" values="188;190;188" dur="1s" repeatCount="indefinite" />
          </rect>
          <rect x="164" y="184" width="20" height="4" fill="#ffaa00" rx="2">
            <animate attributeName="y" values="184;182;184" dur="0.5s" repeatCount="indefinite" />
          </rect>
          <circle cx="180" cy="186" r="4" fill="#ffaa00">
            <animate attributeName="cy" values="186;184;186" dur="0.5s" repeatCount="indefinite" />
          </circle>
        </g>

        <rect x="56" y="160" width="32" height="56" fill="url(#robotBody)" rx="4" stroke="#ff00ff" strokeWidth="1" />
        <rect x="60" y="216" width="24" height="8" fill="#3a3a5a" rx="4" />
        
        <rect x="104" y="160" width="32" height="56" fill="url(#robotBody)" rx="4" stroke="#ff00ff" strokeWidth="1" />
        <rect x="108" y="216" width="24" height="8" fill="#3a3a5a" rx="4" />

        {frame % 3 === 0 && (
          <g>
            <circle cx="172" cy="180" r="3" fill="#ffff00" opacity="0.8">
              <animate attributeName="opacity" values="0.8;0;0.8" dur="0.2s" repeatCount="indefinite" />
            </circle>
          </g>
        )}
      </svg>
    </div>
  );
}
