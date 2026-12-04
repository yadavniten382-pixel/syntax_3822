import React from 'react';
import { MascotMood } from '../types/casino';

interface Mascot3DProps {
  mood: MascotMood;
  ceoOutfit?: boolean;
  bouncerShades?: boolean;
  size?: 'sm' | 'md' | 'lg';
  celebrate?: boolean;
  interactiveTilt?: boolean;
  className?: string;
}

export const Mascot3D: React.FC<Mascot3DProps> = ({
  mood,
  ceoOutfit = false,
  bouncerShades = false,
  size = 'md',
  celebrate = false,
  interactiveTilt = true,
  className = '',
}) => {
  const [tilt, setTilt] = React.useState({ x: 0, y: 0 });

  const dimensions =
    size === 'sm' ? 'w-14 h-14' : size === 'lg' ? 'w-44 h-44 sm:w-52 sm:h-52' : 'w-28 h-28';

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!interactiveTilt) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width - 0.5) * 24;
    const y = ((e.clientY - rect.top) / rect.height - 0.5) * -18;
    setTilt({ x, y });
  };

  const resetTilt = () => setTilt({ x: 0, y: 0 });

  // Mood-specific colors & expressions
  const visorAccent =
    mood === 'happy'
      ? '#22d3ee'
      : mood === 'bored'
      ? '#94a3b8'
      : mood === 'missed_you'
      ? '#a78bfa'
      : '#f43f5e';

  const rimGlow =
    ceoOutfit
      ? 'drop-shadow(0 0 18px rgba(245, 158, 11, 0.45))'
      : mood === 'annoyed'
      ? 'drop-shadow(0 0 18px rgba(244, 63, 94, 0.45))'
      : mood === 'missed_you'
      ? 'drop-shadow(0 0 18px rgba(167, 139, 250, 0.45))'
      : 'drop-shadow(0 0 16px rgba(34, 211, 238, 0.35))';

  const animClass = celebrate
    ? 'animate-mascot-celebrate'
    : mood === 'annoyed'
    ? 'animate-mascot-annoyed'
    : 'animate-mascot-idle';

  return (
    <div
      className={`perspective-900 select-none inline-flex items-center justify-center ${dimensions} ${className}`}
      onMouseMove={handleMouseMove}
      onMouseLeave={resetTilt}
    >
      <div
        className={`w-full h-full preserve-3d transition-transform duration-200 ${animClass}`}
        style={{
          transform: `rotateY(${tilt.x}deg) rotateX(${tilt.y}deg)`,
          filter: rimGlow,
        }}
      >
        <svg viewBox="0 0 160 160" className="w-full h-full overflow-visible" aria-label={`Chipper mascot feeling ${mood}`}>
          <defs>
            <linearGradient id="chipperBody" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor={ceoOutfit ? '#1e1b4b' : '#131c3d'} />
              <stop offset="100%" stopColor="#070b1a" />
            </linearGradient>
            <linearGradient id="chipperGold" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#fde68a" />
              <stop offset="50%" stopColor="#f59e0b" />
              <stop offset="100%" stopColor="#b45309" />
            </linearGradient>
            <linearGradient id="visorBg" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#091024" />
              <stop offset="100%" stopColor="#030712" />
            </linearGradient>
          </defs>

          {/* Subtle 3D back-rim shadow */}
          <ellipse cx="80" cy="148" rx="44" ry="8" fill="rgba(2,6,23,0.7)" />

          {/* Antenna / Crown */}
          {ceoOutfit ? (
            <g transform="translate(80, 18)">
              <path
                d="M-24 14 L-20 -6 L-7 6 L0 -12 L7 6 L20 -6 L24 14 Z"
                fill="url(#chipperGold)"
                stroke="#fef3c7"
                strokeWidth="1.5"
              />
              <circle cx="0" cy="-14" r="3.5" fill="#22d3ee" />
            </g>
          ) : (
            <g>
              <line x1="80" y1="26" x2="80" y2="12" stroke={visorAccent} strokeWidth="3" strokeLinecap="round" />
              <circle cx="80" cy="10" r="5" fill={visorAccent} />
            </g>
          )}

          {/* Side Ear Chips (3D depth ears) */}
          <rect x="16" y="64" width="12" height="32" rx="6" fill={ceoOutfit ? 'url(#chipperGold)' : '#312e81'} stroke={visorAccent} strokeWidth="1.5" />
          <rect x="132" y="64" width="12" height="32" rx="6" fill={ceoOutfit ? 'url(#chipperGold)' : '#312e81'} stroke={visorAccent} strokeWidth="1.5" />

          {/* Suit / Collar */}
          <path
            d="M36 122 C36 112 52 108 80 108 C108 108 124 112 124 122 L128 142 C128 146 122 148 80 148 C38 148 32 146 32 142 Z"
            fill={ceoOutfit ? '#1e1b4b' : '#0f172a'}
            stroke={ceoOutfit ? '#f59e0b' : '#4c1d95'}
            strokeWidth="2"
          />
          {ceoOutfit ? (
            <g>
              {/* CEO Gold Tie & Lapels */}
              <path d="M62 109 L80 126 L98 109" fill="none" stroke="#fde68a" strokeWidth="2.5" />
              <polygon points="80,118 85,134 80,145 75,134" fill="url(#chipperGold)" />
            </g>
          ) : (
            <polygon points="80,114 87,121 80,128 73,121" fill={visorAccent} opacity="0.85" />
          )}

          {/* Main Head Chassis */}
          <rect
            x="26"
            y="26"
            width="108"
            height="88"
            rx="28"
            fill="url(#chipperBody)"
            stroke={ceoOutfit ? '#f59e0b' : visorAccent}
            strokeWidth="2.5"
          />

          {/* Inner Metallic Highlight */}
          <rect
            x="31"
            y="31"
            width="98"
            height="78"
            rx="24"
            fill="none"
            stroke="rgba(255,255,255,0.08)"
            strokeWidth="1"
          />

          {/* Face Visor */}
          <rect
            x="38"
            y="43"
            width="84"
            height="54"
            rx="18"
            fill="url(#visorBg)"
            stroke={visorAccent}
            strokeOpacity="0.45"
            strokeWidth="1.5"
          />

          {/* FACIAL EXPRESSIONS BY MOOD */}
          {mood === 'happy' && (
            <g>
              {/* Happy arched eyebrows */}
              <path d="M51 54 Q59 49 67 54" fill="none" stroke={visorAccent} strokeWidth="2.5" strokeLinecap="round" />
              <path d="M93 54 Q101 49 109 54" fill="none" stroke={visorAccent} strokeWidth="2.5" strokeLinecap="round" />
              {/* Bright glowing eyes */}
              <ellipse cx="59" cy="65" rx="6.5" ry="7.5" fill={visorAccent} />
              <ellipse cx="101" cy="65" rx="6.5" ry="7.5" fill={visorAccent} />
              <circle cx="61" cy="62" r="2.2" fill="#ffffff" />
              <circle cx="103" cy="62" r="2.2" fill="#ffffff" />
              {/* Cheerful smile */}
              <path d="M66 80 Q80 91 94 80" fill="none" stroke="#fde68a" strokeWidth="3.2" strokeLinecap="round" />
              {/* Subtle blush sparks */}
              <circle cx="48" cy="76" r="2.5" fill="#22d3ee" opacity="0.35" />
              <circle cx="112" cy="76" r="2.5" fill="#22d3ee" opacity="0.35" />
            </g>
          )}

          {mood === 'bored' && (
            <g>
              {/* Flat heavy eyelids */}
              <line x1="50" y1="59" x2="68" y2="59" stroke="#94a3b8" strokeWidth="3" strokeLinecap="round" />
              <line x1="92" y1="59" x2="110" y2="59" stroke="#94a3b8" strokeWidth="3" strokeLinecap="round" />
              {/* Half-closed eyes looking sideways */}
              <path d="M52 60 A7 7 0 0 0 66 60 Z" fill="#94a3b8" />
              <path d="M94 60 A7 7 0 0 0 108 60 Z" fill="#94a3b8" />
              <circle cx="62" cy="63" r="2" fill="#0f172a" />
              <circle cx="104" cy="63" r="2" fill="#0f172a" />
              {/* Flat unimpressed mouth */}
              <line x1="68" y1="82" x2="92" y2="82" stroke="#94a3b8" strokeWidth="3" strokeLinecap="round" />
              {/* Floating Zzz accent */}
              <text x="116" y="42" fill="#94a3b8" fontSize="11" fontWeight="700" fontFamily="monospace">z</text>
            </g>
          )}

          {mood === 'missed_you' && (
            <g>
              {/* Sympathetic raised eyebrows */}
              <path d="M50 56 Q59 50 67 53" fill="none" stroke="#c4b5fd" strokeWidth="2.5" strokeLinecap="round" />
              <path d="M93 53 Q101 50 110 56" fill="none" stroke="#c4b5fd" strokeWidth="2.5" strokeLinecap="round" />
              {/* Big wide starry eyes */}
              <circle cx="59" cy="65" r="8" fill="#a78bfa" />
              <circle cx="101" cy="65" r="8" fill="#a78bfa" />
              <circle cx="62" cy="62" r="3" fill="#ffffff" />
              <circle cx="104" cy="62" r="3" fill="#ffffff" />
              <circle cx="56" cy="68" r="1.5" fill="#ffffff" />
              <circle cx="98" cy="68" r="1.5" fill="#ffffff" />
              {/* Warm relieved O-smile */}
              <path d="M68 81 Q80 88 92 81" fill="none" stroke="#f5d0fe" strokeWidth="3" strokeLinecap="round" />
              {/* Heart/spark accent */}
              <path d="M120 44 C120 41 124 41 124 44 C124 41 128 41 128 44 C128 47 124 50 124 50 C124 50 120 47 120 44 Z" fill="#c084fc" />
            </g>
          )}

          {mood === 'annoyed' && (
            <g>
              {/* Sharp angled angry eyebrows */}
              <line x1="49" y1="53" x2="67" y2="60" stroke="#fb7185" strokeWidth="3.5" strokeLinecap="round" />
              <line x1="111" y1="53" x2="93" y2="60" stroke="#fb7185" strokeWidth="3.5" strokeLinecap="round" />
              {/* Narrow crimson glare eyes */}
              <path d="M51 64 L67 64 A6 5 0 0 1 51 64 Z" fill="#f43f5e" />
              <path d="M93 64 L109 64 A6 5 0 0 1 93 64 Z" fill="#f43f5e" />
              {/* Gritting jagged/frowning mouth */}
              <path d="M64 85 Q80 76 96 85" fill="none" stroke="#fb7185" strokeWidth="3.2" strokeLinecap="round" />
              {/* Frustration vein mark */}
              <path d="M113 48 L117 52 M117 48 L113 52" stroke="#f43f5e" strokeWidth="2" strokeLinecap="round" />
            </g>
          )}

          {/* Bouncer Security Sunglasses & Lapel Badge */}
          {bouncerShades && (
            <g>
              <rect x="44" y="55" width="32" height="17" rx="5" fill="#020617" stroke="#f59e0b" strokeWidth="2" />
              <rect x="84" y="55" width="32" height="17" rx="5" fill="#020617" stroke="#f59e0b" strokeWidth="2" />
              <line x1="76" y1="61" x2="84" y2="61" stroke="#f59e0b" strokeWidth="2.5" />
              <line x1="48" y1="59" x2="57" y2="68" stroke="#22d3ee" strokeWidth="1.5" strokeOpacity="0.6" />
              <line x1="88" y1="59" x2="97" y2="68" stroke="#22d3ee" strokeWidth="1.5" strokeOpacity="0.6" />
              <rect x="92" y="122" width="24" height="12" rx="3" fill="#f59e0b" />
              <text x="104" y="131" textAnchor="middle" fill="#050816" fontSize="7.5" fontWeight="800" fontFamily="monospace">
                SEC
              </text>
            </g>
          )}
        </svg>
      </div>
    </div>
  );
};

interface RivalMascot3DProps {
  mood: 'smug' | 'shocked' | 'furious' | 'impressed';
  className?: string;
}

export const RivalMascot3D: React.FC<RivalMascot3DProps> = ({ mood, className = '' }) => {
  const glowColor =
    mood === 'furious'
      ? 'drop-shadow(0 0 18px rgba(239, 68, 68, 0.5))'
      : mood === 'shocked'
      ? 'drop-shadow(0 0 18px rgba(245, 158, 11, 0.5))'
      : 'drop-shadow(0 0 14px rgba(190, 18, 60, 0.35))';

  return (
    <div className={`perspective-900 inline-flex items-center justify-center w-40 h-40 sm:w-48 sm:h-48 ${className}`}>
      <div
        className={`w-full h-full preserve-3d transition-transform duration-300 ${
          mood === 'furious' ? 'animate-mascot-annoyed' : 'animate-float-slow'
        }`}
        style={{ filter: glowColor }}
      >
        <svg viewBox="0 0 160 160" className="w-full h-full overflow-visible" aria-label={`VaultX Mr. Ledger feeling ${mood}`}>
          <defs>
            <linearGradient id="ledgerBody" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#2a0a18" />
              <stop offset="100%" stopColor="#0f0710" />
            </linearGradient>
            <linearGradient id="ledgerGold" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#fcd34d" />
              <stop offset="100%" stopColor="#b45309" />
            </linearGradient>
          </defs>

          <ellipse cx="80" cy="148" rx="44" ry="8" fill="rgba(0,0,0,0.65)" />

          {/* Executive Suit */}
          <path
            d="M34 120 C34 110 52 106 80 106 C108 106 126 110 126 120 L130 143 C130 147 120 149 80 149 C40 149 30 147 30 143 Z"
            fill="#1f0812"
            stroke="#be123c"
            strokeWidth="2"
          />
          <polygon points="80,115 86,133 80,146 74,133" fill="#e11d48" />

          {/* Sharp Angular Corporate Chassis */}
          <rect
            x="28"
            y="24"
            width="104"
            height="86"
            rx="14"
            fill="url(#ledgerBody)"
            stroke="#fbbf24"
            strokeWidth="2.2"
          />

          {/* Top Corporate Crown / Hairline */}
          <path d="M28 38 L132 38" stroke="#be123c" strokeWidth="3" />

          {/* Screen */}
          <rect x="38" y="44" width="84" height="54" rx="8" fill="#12050b" stroke="#9f1239" strokeWidth="1.5" />

          {/* Gold Monocle on Right Eye */}
          <circle cx="101" cy="65" r="12" fill="none" stroke="url(#ledgerGold)" strokeWidth="2.5" />
          <line x1="113" y1="68" x2="122" y2="88" stroke="#fbbf24" strokeWidth="1.5" strokeDasharray="2 2" />

          {mood === 'smug' && (
            <g>
              <line x1="50" y1="56" x2="68" y2="58" stroke="#fda4af" strokeWidth="2.5" strokeLinecap="round" />
              <line x1="93" y1="55" x2="109" y2="53" stroke="#fda4af" strokeWidth="2.5" strokeLinecap="round" />
              <circle cx="59" cy="65" r="5" fill="#fb7185" />
              <circle cx="101" cy="65" r="5.5" fill="#fbbf24" />
              <path d="M66 84 Q82 80 94 78" fill="none" stroke="#fda4af" strokeWidth="2.8" strokeLinecap="round" />
            </g>
          )}

          {mood === 'shocked' && (
            <g>
              <path d="M50 53 Q59 48 67 53" fill="none" stroke="#fcd34d" strokeWidth="2.5" strokeLinecap="round" />
              <path d="M93 53 Q101 48 109 53" fill="none" stroke="#fcd34d" strokeWidth="2.5" strokeLinecap="round" />
              <circle cx="59" cy="65" r="7.5" fill="#fbbf24" />
              <circle cx="101" cy="65" r="7.5" fill="#fbbf24" />
              <ellipse cx="80" cy="84" rx="7" ry="6" fill="none" stroke="#fda4af" strokeWidth="2.5" />
            </g>
          )}

          {mood === 'furious' && (
            <g>
              <line x1="48" y1="53" x2="68" y2="60" stroke="#ef4444" strokeWidth="3.5" strokeLinecap="round" />
              <line x1="112" y1="53" x2="92" y2="60" stroke="#ef4444" strokeWidth="3.5" strokeLinecap="round" />
              <rect x="53" y="62" width="12" height="5" rx="2" fill="#ef4444" />
              <rect x="95" y="62" width="12" height="5" rx="2" fill="#ef4444" />
              <path d="M64 86 Q80 76 96 86" fill="none" stroke="#ef4444" strokeWidth="3" strokeLinecap="round" />
            </g>
          )}

          {mood === 'impressed' && (
            <g>
              <path d="M51 56 Q59 52 67 56" fill="none" stroke="#fde68a" strokeWidth="2.5" strokeLinecap="round" />
              <path d="M93 56 Q101 52 109 56" fill="none" stroke="#fde68a" strokeWidth="2.5" strokeLinecap="round" />
              <circle cx="59" cy="65" r="6" fill="#fbbf24" />
              <circle cx="101" cy="65" r="6" fill="#fbbf24" />
              <path d="M67 81 Q80 89 93 81" fill="none" stroke="#fde68a" strokeWidth="2.8" strokeLinecap="round" />
            </g>
          )}
        </svg>
      </div>
    </div>
  );
};
