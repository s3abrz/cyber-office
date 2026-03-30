import { useState, useEffect } from 'react';

interface Props {
  x: number;
  y: number;
}

export default function HolographicScreen({ x, y }: Props) {
  const [frame, setFrame] = useState(0);
  const [lines, setLines] = useState<string[]>([
    'INITIALIZING...',
    'NEURAL NET: OK',
    'SYNAPSE: 87%',
    'COGNITION: ACTIVE',
  ]);

  useEffect(() => {
    const interval = setInterval(() => {
      setFrame(f => (f + 1) % 20);
      
      setLines(prev => {
        const newLines = [...prev];
        if (frame % 5 === 0) {
          const updates = [
            `DATA STREAM: ${Math.floor(Math.random() * 100)}%`,
            `LATENCY: ${Math.floor(Math.random() * 50)}ms`,
            `PROCESSES: ${Math.floor(Math.random() * 999)}`,
            `MEMORY: ${Math.floor(Math.random() * 100)}%`,
            `UPLOAD: ${Math.floor(Math.random() * 1000)}MB/s`,
            `DOWNLOAD: ${Math.floor(Math.random() * 1000)}MB/s`,
            `TEMP: ${Math.floor(Math.random() * 80 + 20)}°C`,
            `THROUGHPUT: ${Math.floor(Math.random() * 100)}TB`,
          ];
          newLines[Math.floor(Math.random() * newLines.length)] = updates[Math.floor(Math.random() * updates.length)];
        }
        return newLines;
      });
    }, 300);
    return () => clearInterval(interval);
  }, [frame]);

  return (
    <div style={{
      position: 'absolute',
      left: x * 32,
      top: y * 32,
      width: 160,
      height: 192,
      zIndex: 15,
    }}>
      <svg viewBox="0 0 160 192" width={160} height={192} style={{ imageRendering: 'pixelated' }}>
        <defs>
          <linearGradient id="holoGradient" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#00ffff" stopOpacity="0.4" />
            <stop offset="50%" stopColor="#ff00ff" stopOpacity="0.2" />
            <stop offset="100%" stopColor="#00ffff" stopOpacity="0.4" />
          </linearGradient>
          <filter id="holoGlow" x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur stdDeviation="2" result="coloredBlur"/>
            <feMerge>
              <feMergeNode in="coloredBlur"/>
              <feMergeNode in="SourceGraphic"/>
            </feMerge>
          </filter>
        </defs>

        <ellipse cx="80" cy="188" rx="32" ry="4" fill="#1a1a2e" />
        <rect x="72" y="170" width="16" height="20" fill="#2a2a4a" />
        
        <rect x="8" y="8" width="144" height="160" fill="none" stroke="#00ffff" strokeWidth="2" rx="4" opacity="0.6">
          <animate attributeName="opacity" values="0.6;1;0.6" dur="2s" repeatCount="indefinite" />
        </rect>
        
        <path d="M8 24 L8 8 L24 8" fill="none" stroke="#ff00ff" strokeWidth="2" />
        <path d="M136 8 L152 8 L152 24" fill="none" stroke="#ff00ff" strokeWidth="2" />
        <path d="M152 168 L152 184 L136 184" fill="none" stroke="#ff00ff" strokeWidth="2" />
        <path d="M24 184 L8 184 L8 168" fill="none" stroke="#ff00ff" strokeWidth="2" />

        <rect x="12" y="12" width="136" height="152" fill="url(#holoGradient)" rx="2" />

        {[0, 1, 2, 3, 4].map(i => (
          <line 
            key={`h${i}`}
            x1="12" y1={32 + i * 30}
            x2="148" y2={32 + i * 30}
            stroke="#00ffff"
            strokeWidth="0.5"
            opacity="0.3"
          />
        ))}
        {[0, 1, 2, 3].map(i => (
          <line 
            key={`v${i}`}
            x1={46 + i * 34}
            y1="12"
            x2={46 + i * 34}
            y2="164"
            stroke="#00ffff"
            strokeWidth="0.5"
            opacity="0.3"
          />
        ))}

        <g filter="url(#holoGlow)">
          <text x="80" y="32" textAnchor="middle" fill="#00ffff" fontSize="10" fontFamily="monospace">
            HOLOGRAM DISPLAY
          </text>
          <line x1="20" y1="38" x2="140" y2="38" stroke="#ff00ff" strokeWidth="1" />

          {lines.map((line, i) => (
            <g key={i}>
              <text 
                x="20" 
                y={56 + i * 24} 
                fill={i === 0 ? '#ff00ff' : '#00ffff'} 
                fontSize="10" 
                fontFamily="monospace"
                opacity={0.7 + (frame % 10) * 0.03}
              >
                {line}
              </text>
              {frame % 4 === i % 4 && (
                <rect x="20" y={48 + i * 24} width={line.length * 5.5} height="12" fill="#00ffff" opacity="0.1">
                  <animate attributeName="opacity" values="0.1;0.3;0.1" dur="0.3s" repeatCount="indefinite" />
                </rect>
              )}
            </g>
          ))}

          <rect 
            x="20" 
            y={56 + (frame % 4) * 24} 
            width="8" 
            height="10" 
            fill="#00ffff"
          >
            <animate attributeName="opacity" values="1;0;1" dur="0.5s" repeatCount="indefinite" />
          </rect>

          {frame % 10 < 5 && (
            <>
              <circle cx="130" cy="140" r="12" fill="none" stroke="#ff00ff" strokeWidth="1" opacity="0.5">
                <animate attributeName="r" values="12;14;12" dur="1s" repeatCount="indefinite" />
                <animate attributeName="opacity" values="0.5;0.2;0.5" dur="1s" repeatCount="indefinite" />
              </circle>
              <circle cx="30" cy="140" r="8" fill="none" stroke="#00ffff" strokeWidth="1" opacity="0.5">
                <animate attributeName="r" values="8;10;8" dur="1.2s" repeatCount="indefinite" />
                <animate attributeName="opacity" values="0.5;0.2;0.5" dur="1.2s" repeatCount="indefinite" />
              </circle>
            </>
          )}
        </g>

        <rect x="12" y="12" width="136" height="2" fill="#00ffff" opacity="0.3">
          <animate 
            attributeName="y" 
            values="12;164;12" 
            dur="3s" 
            repeatCount="indefinite" 
          />
          <animate 
            attributeName="opacity" 
            values="0.3;0.6;0.3" 
            dur="3s" 
            repeatCount="indefinite" 
          />
        </rect>

        <rect x="8" y="8" width="144" height="160" fill="none" stroke="#00ffff" strokeWidth="1" rx="4" opacity="0.3" filter="url(#holoGlow)">
          <animate attributeName="opacity" values="0.3;0.6;0.3" dur="2s" repeatCount="indefinite" />
        </rect>
      </svg>

      <div style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', pointerEvents: 'none' }}>
        {[...Array(6)].map((_, i) => (
          <div
            key={i}
            style={{
              position: 'absolute',
              width: 3,
              height: 3,
              background: i % 2 === 0 ? '#00ffff' : '#ff00ff',
              borderRadius: '50%',
              left: `${20 + i * 12}%`,
              top: `${20 + (frame * 5 + i * 15) % 60}%`,
              opacity: 0.5 + Math.sin(frame * 0.2 + i) * 0.3,
              boxShadow: `0 0 6px ${i % 2 === 0 ? '#00ffff' : '#ff00ff'}`,
              animation: `float ${2 + i * 0.3}s ease-in-out infinite`,
            }}
          />
        ))}
      </div>
    </div>
  );
}
