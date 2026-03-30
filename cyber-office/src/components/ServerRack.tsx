import { useState, useEffect } from 'react';

interface Props {
  x: number;
  y: number;
  zIndex?: number;
  compact?: boolean;
  long?: boolean;
  medium?: boolean;
}

export default function ServerRack({ x, y, zIndex = 1, compact = false, long = false, medium = false }: Props) {
  const [blinkFrame, setBlinkFrame] = useState(0);
  const [lights, setLights] = useState<boolean[]>([]);

  useEffect(() => {
    const lightCount = compact ? 6 : (long ? 18 : (medium ? 15 : 12));
    const generatedLights = Array.from({ length: lightCount }, () => Math.random() > 0.3);
    setLights(generatedLights);

    const interval = setInterval(() => {
      setBlinkFrame(f => (f + 1) % 4);
      setLights(prev => prev.map((_, i) => 
        Math.random() > (i % 3 === 0 ? 0.15 : 0.3)
      ));
    }, 300);

    return () => clearInterval(interval);
  }, [compact, long, medium]);

  const getLightColor = (index: number) => {
    const colors = ['#00ff00', '#00ffff', '#ff00ff', '#ffff00', '#ff6b6b'];
    return colors[index % colors.length];
  };

  if (long) {
    return (
      <div style={{
        position: 'absolute',
        left: x * 32,
        top: y * 32,
        width: 112,
        height: 288,
        zIndex,
      }}>
        <svg viewBox="0 0 112 288" width={112} height={288} style={{ imageRendering: 'pixelated' }}>
          <defs>
            <linearGradient id="serverBodyLong" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#2a2a4a" />
              <stop offset="50%" stopColor="#1a1a2e" />
              <stop offset="100%" stopColor="#0d0d1a" />
            </linearGradient>
            <filter id="serverGlowLong">
              <feGaussianBlur stdDeviation="1.5" result="coloredBlur"/>
              <feMerge>
                <feMergeNode in="coloredBlur"/>
                <feMergeNode in="SourceGraphic"/>
              </feMerge>
            </filter>
          </defs>

          <rect x="4" y="4" width="104" height="280" fill="#1a1a2e" stroke="#3a3a5a" strokeWidth="2" rx="2" />
          <rect x="8" y="8" width="96" height="272" fill="url(#serverBodyLong)" rx="1" />

          {[0, 1, 2, 3, 4, 5, 6, 7].map(row => (
            <g key={row}>
              <rect x="12" y={14 + row * 32} width="60" height="28" fill="#0a0a1a" stroke="#2a2a4a" strokeWidth="1" rx="1" />
              
              {[0, 1].map(col => (
                <rect 
                  key={col} 
                  x={16 + col * 28} 
                  y={18 + row * 32} 
                  width="22" 
                  height="20" 
                  fill="#151530" 
                  stroke="#252550"
                  strokeWidth="1"
                />
              ))}

              {[0, 1].map((col) => {
                const lightIdx = row * 2 + col;
                return (
                  <g key={col}>
                    <circle 
                      cx={28 + col * 28} 
                      cy={28 + row * 32} 
                      r="3" 
                      fill={lights[lightIdx] ? getLightColor(lightIdx) : '#333'}
                      filter={lights[lightIdx] ? "url(#serverGlowLong)" : undefined}
                    />
                    <circle 
                      cx={42 + col * 28} 
                      cy={28 + row * 32} 
                      r="2" 
                      fill={lights[lightIdx + 16] ? '#00ffff' : '#222'}
                      filter={lights[lightIdx + 16] ? "url(#serverGlowLong)" : undefined}
                    />
                  </g>
                );
              })}
            </g>
          ))}

          <rect x="80" y="14" width="24" height="248" fill="#0a0a15" stroke="#2a2a4a" strokeWidth="1" rx="1" />
          
          {[0, 1, 2, 3, 4, 5, 6, 7].map(i => (
            <rect 
              key={i}
              x="84" 
              y={18 + i * 30} 
              width="16" 
              height="24" 
              fill={lights[i] ? '#003300' : '#0a0a0a'}
              stroke="#1a1a2a"
              strokeWidth="1"
            >
              {lights[i] && (
                <animate 
                  attributeName="fill" 
                  values="#003300;#005500;#003300" 
                  dur={`${0.5 + (i * 0.1)}s`} 
                  repeatCount="indefinite"
                />
              )}
            </rect>
          ))}

          <text x="92" y="272" fill="#00ffff" fontSize="6" textAnchor="middle" fontFamily="monospace">
            CLUSTER-{blinkFrame}
          </text>

          <rect x="12" y="268" width="60" height="6" fill="#0a0a15" />
          {[0, 1, 2, 3, 4].map(i => (
            <rect 
              key={i}
              x={16 + i * 12} 
              y="270" 
              width="8" 
              height="2" 
              fill={lights[i] ? '#00ff00' : '#004400'}
              opacity={lights[i] ? 1 : 0.3}
            />
          ))}
        </svg>
      </div>
    );
  }

  if (medium) {
    return (
      <div style={{
        position: 'absolute',
        left: x * 32,
        top: y * 32,
        width: 320,
        height: 128,
        zIndex,
      }}>
        <svg viewBox="0 0 320 128" width={320} height={128} style={{ imageRendering: 'pixelated' }}>
          <defs>
            <linearGradient id="serverBodyMedium" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#2a2a4a" />
              <stop offset="50%" stopColor="#1a1a2e" />
              <stop offset="100%" stopColor="#0d0d1a" />
            </linearGradient>
            <filter id="serverGlowMedium">
              <feGaussianBlur stdDeviation="2" result="coloredBlur"/>
              <feMerge>
                <feMergeNode in="coloredBlur"/>
                <feMergeNode in="SourceGraphic"/>
              </feMerge>
            </filter>
          </defs>

          <rect x="4" y="4" width="312" height="120" fill="#1a1a2e" stroke="#3a3a5a" strokeWidth="2" rx="2" />
          <rect x="8" y="8" width="304" height="112" fill="url(#serverBodyMedium)" rx="1" />

          {[0, 1, 2, 3].map(row => (
            <g key={row}>
              <rect x="12" y={14 + row * 28} width="200" height="24" fill="#0a0a1a" stroke="#2a2a4a" strokeWidth="1" rx="1" />
              
              {[0, 1, 2, 3, 4].map(col => (
                <rect 
                  key={col} 
                  x={16 + col * 38} 
                  y={18 + row * 28} 
                  width="32" 
                  height="16" 
                  fill="#151530" 
                  stroke="#252550"
                  strokeWidth="1"
                />
              ))}

              {[0, 1, 2, 3, 4].map((col) => {
                const lightIdx = row * 5 + col;
                return (
                  <g key={col}>
                    <circle 
                      cx={34 + col * 38} 
                      cy={26 + row * 28} 
                      r="3" 
                      fill={lights[lightIdx] ? getLightColor(lightIdx) : '#333'}
                      filter={lights[lightIdx] ? "url(#serverGlowMedium)" : undefined}
                    />
                    <circle 
                      cx={50 + col * 38} 
                      cy={26 + row * 28} 
                      r="2" 
                      fill={lights[lightIdx + 20] ? '#00ffff' : '#222'}
                      filter={lights[lightIdx + 20] ? "url(#serverGlowMedium)" : undefined}
                    />
                  </g>
                );
              })}
            </g>
          ))}

          <rect x="220" y="14" width="84" height="96" fill="#0a0a15" stroke="#2a2a4a" strokeWidth="1" rx="1" />
          
          {[0, 1, 2, 3, 4, 5, 6].map(i => (
            <rect 
              key={i}
              x="224" 
              y={18 + i * 13} 
              width="76" 
              height="10" 
              fill={lights[i + 8] ? '#003300' : '#0a0a0a'}
              stroke="#1a1a2a"
              strokeWidth="1"
            >
              {lights[i + 8] && (
                <animate 
                  attributeName="fill" 
                  values="#003300;#005500;#003300" 
                  dur={`${0.5 + (i * 0.1)}s`} 
                  repeatCount="indefinite"
                />
              )}
            </rect>
          ))}

          <text x="262" y="118" fill="#00ffff" fontSize="8" textAnchor="middle" fontFamily="monospace">
            CLUSTER-{blinkFrame}
          </text>

          <rect x="12" y="110" width="200" height="6" fill="#0a0a15" />
          {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map(i => (
            <rect 
              key={i}
              x={16 + i * 20} 
              y="112" 
              width="14" 
              height="2" 
              fill={lights[i] ? '#00ff00' : '#004400'}
              opacity={lights[i] ? 1 : 0.3}
            >
              {lights[i] && (
                <animate 
                  attributeName="opacity" 
                  values="1;0.5;1" 
                  dur={`${0.3 + (i * 0.05)}s`} 
                  repeatCount="indefinite"
                />
              )}
            </rect>
          ))}
        </svg>
      </div>
    );
  }

  if (compact) {
    return (
      <div style={{
        position: 'absolute',
        left: x * 32,
        top: y * 32,
        width: 112,
        height: 128,
        zIndex,
      }}>
        <svg viewBox="0 0 112 128" width={112} height={128} style={{ imageRendering: 'pixelated' }}>
          <defs>
            <linearGradient id="serverBodyCompact" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#2a2a4a" />
              <stop offset="50%" stopColor="#1a1a2e" />
              <stop offset="100%" stopColor="#0d0d1a" />
            </linearGradient>
            <filter id="serverGlowCompact">
              <feGaussianBlur stdDeviation="1.5" result="coloredBlur"/>
              <feMerge>
                <feMergeNode in="coloredBlur"/>
                <feMergeNode in="SourceGraphic"/>
              </feMerge>
            </filter>
          </defs>

          <rect x="4" y="4" width="104" height="120" fill="#1a1a2e" stroke="#3a3a5a" strokeWidth="2" rx="2" />
          <rect x="8" y="8" width="96" height="112" fill="url(#serverBodyCompact)" rx="1" />

          {[0, 1, 2, 3].map(row => (
            <g key={row}>
              <rect x="12" y={14 + row * 28} width="60" height="24" fill="#0a0a1a" stroke="#2a2a4a" strokeWidth="1" rx="1" />
              
              {[0, 1].map(col => (
                <rect 
                  key={col} 
                  x={16 + col * 28} 
                  y={18 + row * 28} 
                  width="22" 
                  height="16" 
                  fill="#151530" 
                  stroke="#252550"
                  strokeWidth="1"
                />
              ))}

              {[0, 1].map((col) => {
                const lightIdx = row * 2 + col;
                return (
                  <g key={col}>
                    <circle 
                      cx={28 + col * 28} 
                      cy={26 + row * 28} 
                      r="2.5" 
                      fill={lights[lightIdx] ? getLightColor(lightIdx) : '#333'}
                      filter={lights[lightIdx] ? "url(#serverGlowCompact)" : undefined}
                    />
                    <circle 
                      cx={40 + col * 28} 
                      cy={26 + row * 28} 
                      r="2" 
                      fill={lights[lightIdx + 6] ? '#00ffff' : '#222'}
                      filter={lights[lightIdx + 6] ? "url(#serverGlowCompact)" : undefined}
                    />
                  </g>
                );
              })}
            </g>
          ))}

          <rect x="80" y="14" width="24" height="96" fill="#0a0a15" stroke="#2a2a4a" strokeWidth="1" rx="1" />
          
          {[0, 1, 2, 3, 4, 5].map(i => (
            <rect 
              key={i}
              x="84" 
              y={18 + i * 15} 
              width="16" 
              height="10" 
              fill={lights[i] ? '#003300' : '#0a0a0a'}
              stroke="#1a1a2a"
              strokeWidth="1"
            >
              {lights[i] && (
                <animate 
                  attributeName="fill" 
                  values="#003300;#005500;#003300" 
                  dur={`${0.5 + (i * 0.1)}s`} 
                  repeatCount="indefinite"
                />
              )}
            </rect>
          ))}

          <text x="92" y="118" fill="#00ffff" fontSize="6" textAnchor="middle" fontFamily="monospace">
            NODE-{blinkFrame}
          </text>

          <rect x="12" y="108" width="60" height="6" fill="#0a0a15" />
          {[0, 1, 2, 3].map(i => (
            <rect 
              key={i}
              x={16 + i * 14} 
              y="110" 
              width="10" 
              height="2" 
              fill={lights[i] ? '#00ff00' : '#004400'}
              opacity={lights[i] ? 1 : 0.3}
            />
          ))}
        </svg>
      </div>
    );
  }

  return (
    <div style={{
      position: 'absolute',
      left: x * 32,
      top: y * 32,
      width: 224,
      height: 128,
      zIndex,
    }}>
      <svg viewBox="0 0 224 128" width={224} height={128} style={{ imageRendering: 'pixelated' }}>
        <defs>
          <linearGradient id="serverBody" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#2a2a4a" />
            <stop offset="50%" stopColor="#1a1a2e" />
            <stop offset="100%" stopColor="#0d0d1a" />
          </linearGradient>
          <filter id="serverGlow">
            <feGaussianBlur stdDeviation="2" result="coloredBlur"/>
            <feMerge>
              <feMergeNode in="coloredBlur"/>
              <feMergeNode in="SourceGraphic"/>
            </feMerge>
          </filter>
        </defs>

        <rect x="8" y="4" width="208" height="120" fill="#1a1a2e" stroke="#3a3a5a" strokeWidth="2" rx="2" />
        <rect x="12" y="8" width="200" height="112" fill="url(#serverBody)" rx="1" />

        {[0, 1, 2, 3].map(row => (
          <g key={row}>
            <rect x="16" y={16 + row * 28} width="160" height="24" fill="#0a0a1a" stroke="#2a2a4a" strokeWidth="1" rx="1" />
            
            {[0, 1, 2, 3].map(col => (
              <rect 
                key={col} 
                x={20 + col * 38} 
                y={20 + row * 28} 
                width="32" 
                height="16" 
                fill="#151530" 
                stroke="#252550"
                strokeWidth="1"
              />
            ))}

            {[0, 1, 2, 3].map((col) => {
              const lightIdx = row * 4 + col;
              return (
                <g key={col}>
                  <circle 
                    cx={56 + col * 38} 
                    cy={28 + row * 28} 
                    r="3" 
                    fill={lights[lightIdx] ? getLightColor(lightIdx) : '#333'}
                    filter={lights[lightIdx] ? "url(#serverGlow)" : undefined}
                  />
                  <circle 
                    cx={72 + col * 38} 
                    cy={28 + row * 28} 
                    r="2" 
                    fill={lights[lightIdx + 12] ? '#00ffff' : '#222'}
                    filter={lights[lightIdx + 12] ? "url(#serverGlow)" : undefined}
                  />
                </g>
              );
            })}
          </g>
        ))}

        <rect x="184" y="16" width="24" height="96" fill="#0a0a15" stroke="#2a2a4a" strokeWidth="1" rx="1" />
        
        {[0, 1, 2, 3, 4, 5].map(i => (
          <rect 
            key={i}
            x="188" 
            y={20 + i * 16} 
            width="16" 
            height="12" 
            fill={lights[i + 6] ? '#003300' : '#0a0a0a'}
            stroke="#1a1a2a"
            strokeWidth="1"
          >
            {lights[i + 6] && (
              <animate 
                attributeName="fill" 
                values="#003300;#005500;#003300" 
                dur={`${0.5 + (i * 0.1)}s`} 
                repeatCount="indefinite"
              />
            )}
          </rect>
        ))}

        <text x="196" y="118" fill="#00ffff" fontSize="8" textAnchor="middle" fontFamily="monospace">
          CLUSTER-{blinkFrame}
        </text>

        <rect x="16" y="110" width="160" height="6" fill="#0a0a15" />
        {[0, 1, 2, 3, 4, 5, 6, 7].map(i => (
          <rect 
            key={i}
            x={20 + i * 20} 
            y="112" 
            width="14" 
            height="2" 
            fill={lights[i] ? '#00ff00' : '#004400'}
            opacity={lights[i] ? 1 : 0.3}
          >
            {lights[i] && (
              <animate 
                attributeName="opacity" 
                values="1;0.5;1" 
                dur={`${0.3 + (i * 0.05)}s`} 
                repeatCount="indefinite"
              />
            )}
          </rect>
        ))}
      </svg>
    </div>
  );
}
