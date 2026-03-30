import { useState, useEffect, useMemo } from 'react';

export default function FutureOffice() {
  const [frame, setFrame] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => setFrame(f => (f + 1) % 100), 100);
    return () => clearInterval(interval);
  }, []);

  const particles = useMemo(() => {
    return [...Array(20)].map((_, i) => ({
      id: i,
      left: Math.random() * 100,
      top: Math.random() * 100,
      opacity: Math.random() * 0.5 + 0.2,
      delay: Math.random() * 2,
      duration: 3 + Math.random() * 4,
    }));
  }, []);

  const verticalLines = useMemo(() => 
    [...Array(30)].map((_, i) => ({ key: `v${i}`, x: i * 40 })), []
  );
  
  const horizontalLines = useMemo(() => 
    [...Array(20)].map((_, i) => ({ key: `h${i}`, y: i * 40 })), []
  );

  return (
    <div style={{
      position: 'absolute',
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      overflow: 'hidden',
    }}>
      <svg 
        width="100%" 
        height="100%" 
        style={{ position: 'absolute', opacity: 0.3 }}
      >
        <defs>
          <linearGradient id="floorGrad" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#0a0a1e" />
            <stop offset="100%" stopColor="#1a1a3e" />
          </linearGradient>
        </defs>
        
        <rect width="100%" height="100%" fill="url(#floorGrad)" />
        
        {verticalLines.map(l => (
          <line
            key={l.key}
            x1={l.x}
            y1="0"
            x2={l.x}
            y2="100%"
            stroke="#00ffff"
            strokeWidth="0.5"
            opacity={0.1 + (frame % 20) * 0.01}
          />
        ))}
        {horizontalLines.map(l => (
          <line
            key={l.key}
            x1="0"
            y1={l.y}
            x2="100%"
            y2={l.y}
            stroke="#ff00ff"
            strokeWidth="0.5"
            opacity={0.1 + ((frame + 10) % 20) * 0.01}
          />
        ))}
      </svg>

      <div style={{
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        height: '48px',
        background: 'linear-gradient(180deg, #0a0a1e 0%, #1a1a3e 100%)',
        borderBottom: '3px solid #00ffff',
        boxShadow: '0 0 20px #00ffff40, 0 4px 40px #00ffff20',
      }}>
        <svg width="100%" height="48" style={{ opacity: 0.3 }}>
          <path 
            d="M0 24 L100 24 L150 12 L200 24 L300 24 L350 36 L400 24 L500 24"
            fill="none"
            stroke="#ff00ff"
            strokeWidth="2"
          />
          <path 
            d="M200 0 L200 24 M400 24 L400 48"
            fill="none"
            stroke="#ff00ff"
            strokeWidth="2"
          />
          <circle cx="100" cy="24" r="4" fill="#00ffff">
            <animate attributeName="opacity" values="1;0.3;1" dur="1s" repeatCount="indefinite" />
          </circle>
          <circle cx="300" cy="24" r="4" fill="#00ffff">
            <animate attributeName="opacity" values="1;0.3;1" dur="1.2s" repeatCount="indefinite" />
          </circle>
          <circle cx="500" cy="24" r="4" fill="#00ffff">
            <animate attributeName="opacity" values="1;0.3;1" dur="0.8s" repeatCount="indefinite" />
          </circle>
        </svg>

        <div style={{
          position: 'absolute',
          top: '8px',
          left: '50%',
          transform: 'translateX(-50%)',
          display: 'flex',
          gap: '32px',
        }}>
          {[0, 1, 2].map(i => (
            <div key={i} style={{
              width: '120px',
              height: '32px',
              background: '#0a0a1e',
              border: '2px solid #00ffff',
              borderRadius: '4px',
              boxShadow: `0 0 10px #00ffff40, inset 0 0 20px #00ffff10`,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontFamily: 'monospace',
              fontSize: '8px',
              color: '#00ffff',
              overflow: 'hidden',
            }}>
              <span style={{ opacity: 0.7 }}>
                SYS_{i + 1}: ONLINE
              </span>
              <div className={`sys-bar sys-bar-${i}`} />
            </div>
          ))}
        </div>
      </div>

      <div style={{
        position: 'absolute',
        top: '48px',
        left: 0,
        width: '4px',
        height: 'calc(100% - 48px)',
        background: 'linear-gradient(180deg, #ff00ff, #00ffff)',
        boxShadow: '0 0 20px #ff00ff, 0 0 40px #00ffff',
      }} />
      <div style={{
        position: 'absolute',
        top: '48px',
        right: 0,
        width: '4px',
        height: 'calc(100% - 48px)',
        background: 'linear-gradient(180deg, #00ffff, #ff00ff)',
        boxShadow: '0 0 20px #00ffff, 0 0 40px #ff00ff',
      }} />

      <div style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', pointerEvents: 'none' }}>
        {particles.map(p => (
          <div
            key={p.id}
            style={{
              position: 'absolute',
              width: 2,
              height: 2,
              background: p.id % 3 === 0 ? '#00ffff' : p.id % 3 === 1 ? '#ff00ff' : '#ffff00',
              borderRadius: '50%',
              left: `${p.left}%`,
              top: `${p.top}%`,
              opacity: p.opacity,
              boxShadow: `0 0 4px ${p.id % 3 === 0 ? '#00ffff' : p.id % 3 === 1 ? '#ff00ff' : '#ffff00'}`,
              animation: `float ${p.duration}s ease-in-out infinite`,
              animationDelay: `${p.delay}s`,
            }}
          />
        ))}
      </div>

      <div style={{
        position: 'absolute',
        top: '50%',
        left: '50%',
        transform: 'translate(-50%, -50%)',
        width: '600px',
        height: '600px',
        background: 'radial-gradient(ellipse at center, rgba(0,255,255,0.1) 0%, rgba(255,0,255,0.05) 30%, transparent 70%)',
        pointerEvents: 'none',
      }}>
        <div style={{
          position: 'absolute',
          top: '50%',
          left: '50%',
          transform: 'translate(-50%, -50%)',
          width: '300px',
          height: '300px',
          borderRadius: '50%',
          background: 'radial-gradient(ellipse at center, rgba(0,255,255,0.15) 0%, transparent 70%)',
          animation: 'pulse 2s ease-in-out infinite',
        }} />
      </div>

      <div style={{
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        background: 'radial-gradient(ellipse at center, transparent 50%, rgba(0,0,0,0.5) 100%)',
        pointerEvents: 'none',
      }} />

      <style>{`
        @keyframes float {
          0%, 100% { transform: translateY(0) translateX(0); }
          25% { transform: translateY(-10px) translateX(5px); }
          50% { transform: translateY(-5px) translateX(-5px); }
          75% { transform: translateY(-15px) translateX(3px); }
        }
        
        @keyframes pulse {
          0%, 100% { opacity: 0.5; transform: translate(-50%, -50%) scale(1); }
          50% { opacity: 0.8; transform: translate(-50%, -50%) scale(1.1); }
        }

        .sys-bar {
          position: absolute;
          bottom: 0;
          left: 0;
          height: 2px;
          background: #00ff88;
          box-shadow: 0 0 8px #00ff88;
          animation: sysBar 3s ease-in-out infinite;
        }

        .sys-bar-0 { width: 50%; animation-delay: 0s; }
        .sys-bar-1 { width: 60%; animation-delay: 0.5s; }
        .sys-bar-2 { width: 40%; animation-delay: 1s; }

        @keyframes sysBar {
          0%, 100% { width: 30%; }
          50% { width: 80%; }
        }
      `}</style>
    </div>
  );
}
