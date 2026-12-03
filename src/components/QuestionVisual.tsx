import React from 'react';
import type { VisualSpec } from '../types/game.ts';

interface QuestionVisualProps {
  visual?: VisualSpec;
  compact?: boolean;
}

function renderFlag(code: string) {
  switch (code) {
    case 'JP':
      return (
        <svg viewBox="0 0 180 120" className="w-full h-full" role="img" aria-label="National flag visual">
          <rect width="180" height="120" fill="#FFFFFF" />
          <circle cx="90" cy="60" r="34" fill="#BC002D" />
        </svg>
      );
    case 'CH':
      return (
        <svg viewBox="0 0 180 120" className="w-full h-full" role="img" aria-label="National flag visual">
          <rect width="180" height="120" fill="#D52B1E" />
          <rect x="76" y="26" width="28" height="68" fill="#FFFFFF" />
          <rect x="56" y="46" width="68" height="28" fill="#FFFFFF" />
        </svg>
      );
    case 'FR':
      return (
        <svg viewBox="0 0 180 120" className="w-full h-full" role="img" aria-label="National flag visual">
          <rect width="60" height="120" fill="#002395" />
          <rect x="60" width="60" height="120" fill="#FFFFFF" />
          <rect x="120" width="60" height="120" fill="#ED2939" />
        </svg>
      );
    case 'IT':
      return (
        <svg viewBox="0 0 180 120" className="w-full h-full" role="img" aria-label="National flag visual">
          <rect width="60" height="120" fill="#009246" />
          <rect x="60" width="60" height="120" fill="#FFFFFF" />
          <rect x="120" width="60" height="120" fill="#CE2B37" />
        </svg>
      );
    case 'DE':
      return (
        <svg viewBox="0 0 180 120" className="w-full h-full" role="img" aria-label="National flag visual">
          <rect width="180" height="40" fill="#111111" />
          <rect y="40" width="180" height="40" fill="#DD0000" />
          <rect y="80" width="180" height="40" fill="#FFCE00" />
        </svg>
      );
    case 'SE':
      return (
        <svg viewBox="0 0 180 120" className="w-full h-full" role="img" aria-label="National flag visual">
          <rect width="180" height="120" fill="#006AA7" />
          <rect x="52" width="22" height="120" fill="#FECC00" />
          <rect y="49" width="180" height="22" fill="#FECC00" />
        </svg>
      );
    case 'NO':
      return (
        <svg viewBox="0 0 180 120" className="w-full h-full" role="img" aria-label="National flag visual">
          <rect width="180" height="120" fill="#BA0C2F" />
          <rect x="48" width="30" height="120" fill="#FFFFFF" />
          <rect y="45" width="180" height="30" fill="#FFFFFF" />
          <rect x="55" width="16" height="120" fill="#00205B" />
          <rect y="52" width="180" height="16" fill="#00205B" />
        </svg>
      );
    case 'VN':
      return (
        <svg viewBox="0 0 180 120" className="w-full h-full" role="img" aria-label="National flag visual">
          <rect width="180" height="120" fill="#DA251D" />
          <polygon
            points="90,24 98,50 125,50 103,65 111,92 90,76 69,92 77,65 55,50 82,50"
            fill="#FFFF00"
          />
        </svg>
      );
    case 'BR':
      return (
        <svg viewBox="0 0 180 120" className="w-full h-full" role="img" aria-label="National flag visual">
          <rect width="180" height="120" fill="#009C3B" />
          <polygon points="90,14 162,60 90,106 18,60" fill="#FFDF00" />
          <circle cx="90" cy="60" r="24" fill="#002776" />
          <path d="M67,56 Q90,48 113,62" stroke="#FFFFFF" strokeWidth="4" fill="none" />
        </svg>
      );
    case 'CA':
      return (
        <svg viewBox="0 0 180 120" className="w-full h-full" role="img" aria-label="National flag visual">
          <rect width="45" height="120" fill="#FF0000" />
          <rect x="45" width="90" height="120" fill="#FFFFFF" />
          <rect x="135" width="45" height="120" fill="#FF0000" />
          <polygon
            points="90,26 96,46 112,42 104,58 114,66 96,68 94,86 86,86 84,68 66,66 76,58 68,42 84,46"
            fill="#FF0000"
          />
        </svg>
      );
    case 'KR':
      return (
        <svg viewBox="0 0 180 120" className="w-full h-full" role="img" aria-label="National flag visual">
          <rect width="180" height="120" fill="#FFFFFF" />
          <circle cx="90" cy="60" r="26" fill="#CD2E3A" />
          <path d="M64,60 A26,26 0 0,0 116,60 A13,13 0 0,1 90,60 A13,13 0 0,0 64,60 Z" fill="#0047A0" />
          <g stroke="#111111" strokeWidth="4">
            <line x1="36" y1="28" x2="52" y2="18" />
            <line x1="40" y1="34" x2="56" y2="24" />
            <line x1="44" y1="40" x2="60" y2="30" />
            <line x1="128" y1="18" x2="144" y2="28" />
            <line x1="124" y1="24" x2="140" y2="34" />
            <line x1="120" y1="30" x2="136" y2="40" />
            <line x1="36" y1="92" x2="52" y2="102" />
            <line x1="40" y1="86" x2="56" y2="96" />
            <line x1="128" y1="102" x2="144" y2="92" />
            <line x1="124" y1="96" x2="140" y2="86" />
          </g>
        </svg>
      );
    case 'GR':
      return (
        <svg viewBox="0 0 180 120" className="w-full h-full" role="img" aria-label="National flag visual">
          <rect width="180" height="120" fill="#0D5EAF" />
          {[1, 3, 5, 7].map((idx) => (
            <rect key={idx} y={idx * 13.33} width="180" height="13.33" fill="#FFFFFF" />
          ))}
          <rect width="66" height="66" fill="#0D5EAF" />
          <rect x="26" width="14" height="66" fill="#FFFFFF" />
          <rect y="26" width="66" height="14" fill="#FFFFFF" />
        </svg>
      );
    case 'TR':
      return (
        <svg viewBox="0 0 180 120" className="w-full h-full" role="img" aria-label="National flag visual">
          <rect width="180" height="120" fill="#E30A17" />
          <circle cx="72" cy="60" r="28" fill="#FFFFFF" />
          <circle cx="79" cy="60" r="22" fill="#E30A17" />
          <polygon
            points="114,48 118,58 128,58 120,64 123,74 114,68 105,74 108,64 100,58 110,58"
            fill="#FFFFFF"
          />
        </svg>
      );
    case 'AR':
      return (
        <svg viewBox="0 0 180 120" className="w-full h-full" role="img" aria-label="National flag visual">
          <rect width="180" height="40" fill="#74ACDF" />
          <rect y="40" width="180" height="40" fill="#FFFFFF" />
          <rect y="80" width="180" height="40" fill="#74ACDF" />
          <circle cx="90" cy="60" r="12" fill="#F6B40E" />
        </svg>
      );
    case 'IN':
    default:
      return (
        <svg viewBox="0 0 180 120" className="w-full h-full" role="img" aria-label="National flag visual">
          <rect width="180" height="40" fill="#FF9933" />
          <rect y="40" width="180" height="40" fill="#FFFFFF" />
          <rect y="80" width="180" height="40" fill="#138808" />
          <circle cx="90" cy="60" r="13" fill="none" stroke="#000080" strokeWidth="3" />
          <circle cx="90" cy="60" r="3" fill="#000080" />
        </svg>
      );
  }
}

function renderGeometry(shape: Extract<VisualSpec, { kind: 'geometry' }>['shape']) {
  return (
    <svg viewBox="0 0 260 130" className="w-full h-full" role="img" aria-label="Geometry diagram">
      <rect width="260" height="130" rx="12" fill="#060D1C" />
      {shape === 'pythagoras' && (
        <g>
          <polygon points="65,105 185,105 65,25" fill="rgba(229,184,75,0.14)" stroke="#E5B84B" strokeWidth="2.5" />
          <rect x="65" y="91" width="14" height="14" fill="none" stroke="#38BDF8" strokeWidth="2" />
          <text x="48" y="70" fill="#E2E8F0" fontSize="13" fontFamily="monospace">a=6</text>
          <text x="115" y="122" fill="#E2E8F0" fontSize="13" fontFamily="monospace">b=8</text>
          <text x="132" y="58" fill="#F2C964" fontSize="14" fontWeight="bold" fontFamily="monospace">c=?</text>
        </g>
      )}
      {shape === 'circle_pi' && (
        <g>
          <circle cx="130" cy="65" r="46" fill="rgba(56,189,248,0.12)" stroke="#38BDF8" strokeWidth="2.5" />
          <line x1="130" y1="65" x2="176" y2="65" stroke="#E5B84B" strokeWidth="2.5" />
          <circle cx="130" cy="65" r="3.5" fill="#E5B84B" />
          <text x="144" y="57" fill="#F2C964" fontSize="13" fontWeight="bold" fontFamily="monospace">r = 5</text>
        </g>
      )}
      {shape === 'hexagon' && (
        <g>
          <polygon
            points="130,18 174,42 174,88 130,112 86,88 86,42"
            fill="rgba(16,185,129,0.14)"
            stroke="#10B981"
            strokeWidth="2.5"
          />
          <text x="112" y="70" fill="#E2E8F0" fontSize="13" fontFamily="monospace">n = 6</text>
        </g>
      )}
      {shape === 'cube_net' && (
        <g stroke="#E5B84B" strokeWidth="2" fill="rgba(229,184,75,0.14)">
          <rect x="52" y="48" width="32" height="32" />
          <rect x="84" y="48" width="32" height="32" />
          <rect x="116" y="48" width="32" height="32" />
          <rect x="148" y="48" width="32" height="32" />
          <rect x="84" y="16" width="32" height="32" />
          <rect x="84" y="80" width="32" height="32" />
          <text x="95" y="69" fill="#FFFFFF" fontSize="12" stroke="none" fontFamily="monospace">6</text>
        </g>
      )}
      {shape === 'golden_rect' && (
        <g>
          <rect x="50" y="22" width="160" height="86" fill="rgba(229,184,75,0.12)" stroke="#E5B84B" strokeWidth="2" />
          <line x1="136" y1="22" x2="136" y2="108" stroke="#38BDF8" strokeWidth="2" strokeDasharray="4 3" />
          <text x="82" y="70" fill="#F2C964" fontSize="15" fontWeight="bold" fontFamily="monospace">1 : φ</text>
          <text x="150" y="70" fill="#94A3B8" fontSize="12" fontFamily="monospace">≈ 1.618</text>
        </g>
      )}
      {shape === 'equilateral' && (
        <g>
          <polygon points="130,20 185,105 75,105" fill="rgba(167,139,250,0.16)" stroke="#A78BFA" strokeWidth="2.5" />
          <text x="122" y="52" fill="#E2E8F0" fontSize="12" fontFamily="monospace">?</text>
          <text x="90" y="98" fill="#E2E8F0" fontSize="12" fontFamily="monospace">?</text>
          <text x="160" y="98" fill="#E2E8F0" fontSize="12" fontFamily="monospace">?</text>
        </g>
      )}
      {shape === 'parallelogram' && (
        <g>
          <polygon points="75,30 205,30 175,102 45,102" fill="rgba(244,63,94,0.14)" stroke="#FB7185" strokeWidth="2.5" />
          <line x1="75" y1="30" x2="75" y2="102" stroke="#E5B84B" strokeWidth="2" strokeDasharray="4 3" />
          <text x="80" y="70" fill="#F2C964" fontSize="12" fontFamily="monospace">h=5</text>
          <text x="108" y="118" fill="#E2E8F0" fontSize="12" fontFamily="monospace">b=10</text>
        </g>
      )}
      {shape === 'cylinder' && (
        <g>
          <ellipse cx="130" cy="34" rx="44" ry="13" fill="rgba(56,189,248,0.16)" stroke="#38BDF8" strokeWidth="2" />
          <line x1="86" y1="34" x2="86" y2="96" stroke="#38BDF8" strokeWidth="2" />
          <line x1="174" y1="34" x2="174" y2="96" stroke="#38BDF8" strokeWidth="2" />
          <path d="M86,96 A44,13 0 0,0 174,96" fill="none" stroke="#38BDF8" strokeWidth="2" />
          <text x="182" y="68" fill="#F2C964" fontSize="12" fontFamily="monospace">h</text>
          <text x="126" y="38" fill="#E2E8F0" fontSize="11" fontFamily="monospace">r</text>
        </g>
      )}
    </svg>
  );
}

function renderOrbit(highlightIndex: number) {
  const planets = [
    { name: '1', r: 3.5, color: '#94A3B8' },
    { name: '2', r: 5, color: '#F59E0B' },
    { name: '3', r: 5.5, color: '#38BDF8' },
    { name: '4', r: 4.5, color: '#EF4444' },
    { name: '5', r: 10, color: '#D97706' },
    { name: '6', r: 8.5, color: '#EAB308' },
    { name: '7', r: 6.5, color: '#22D3EE' },
    { name: '8', r: 6.5, color: '#3B82F6' },
  ];
  return (
    <svg viewBox="0 0 320 110" className="w-full h-full" role="img" aria-label="Solar system orbit diagram">
      <rect width="320" height="110" rx="12" fill="#060D1C" />
      <circle cx="20" cy="55" r="24" fill="#F59E0B" opacity="0.9" />
      <line x1="44" y1="55" x2="305" y2="55" stroke="rgba(255,255,255,0.12)" strokeDasharray="3 3" />
      {planets.map((p, idx) => {
        const cx = 64 + idx * 32;
        const isTarget = idx + 1 === highlightIndex;
        return (
          <g key={p.name}>
            {isTarget && (
              <circle cx={cx} cy="55" r={p.r + 7} fill="none" stroke="#E5B84B" strokeWidth="2" strokeDasharray="3 2" />
            )}
            <circle cx={cx} cy="55" r={p.r} fill={p.color} />
            {idx === 5 && (
              <ellipse cx={cx} cy="55" rx="14" ry="4" fill="none" stroke="#FDE68A" strokeWidth="1.5" />
            )}
            <text
              x={cx}
              y="92"
              textAnchor="middle"
              fill={isTarget ? '#F2C964' : '#64748B'}
              fontSize="11"
              fontWeight={isTarget ? 'bold' : 'normal'}
              fontFamily="monospace"
            >
              {isTarget ? '?' : idx + 1}
            </text>
          </g>
        );
      })}
    </svg>
  );
}

export const QuestionVisual: React.FC<QuestionVisualProps> = ({ visual, compact = false }) => {
  if (!visual) return null;

  if (visual.kind === 'flag') {
    return (
      <div className="flex justify-center">
        <div
          className={`${
            compact ? 'w-36 h-24' : 'w-48 h-32'
          } rounded-xl overflow-hidden border border-white/20 shadow-lg bg-[#060D1C]`}
        >
          {renderFlag(visual.code)}
        </div>
      </div>
    );
  }

  if (visual.kind === 'geometry') {
    return (
      <div className="flex justify-center">
        <div
          className={`${
            compact ? 'w-56 h-28' : 'w-72 h-36'
          } rounded-xl overflow-hidden border border-white/15 bg-[#060D1C]`}
        >
          {renderGeometry(visual.shape)}
        </div>
      </div>
    );
  }

  if (visual.kind === 'orbit') {
    return (
      <div className="flex justify-center">
        <div
          className={`${
            compact ? 'w-full max-w-xs h-24' : 'w-full max-w-sm h-28'
          } rounded-xl overflow-hidden border border-white/15 bg-[#060D1C]`}
        >
          {renderOrbit(visual.highlightIndex)}
        </div>
      </div>
    );
  }

  if (visual.kind === 'chart') {
    const maxVal = Math.max(1, ...visual.bars.map((b) => b.value));
    return (
      <div className="mx-auto max-w-md rounded-xl border border-white/15 bg-[#060D1C] p-3.5 space-y-2.5">
        <div className="text-[11px] font-mono-num text-slate-400 text-center">{visual.title}</div>
        <div className="grid grid-cols-4 gap-2 items-end h-24 pt-2">
          {visual.bars.map((bar) => {
            const pct = Math.max(12, Math.round((bar.value / maxVal) * 100));
            return (
              <div key={bar.label} className="flex flex-col items-center justify-end h-full gap-1">
                <span className="text-[10px] font-mono-num text-slate-300">
                  {bar.value}
                  {visual.unit ?? ''}
                </span>
                <div className="w-full flex-1 flex items-end justify-center">
                  <div
                    className={`w-8 rounded-t-md ${bar.accent ? 'bg-[#E5B84B]' : 'bg-sky-500/70'}`}
                    style={{ height: `${pct}%` }}
                  />
                </div>
                <span className="text-[10px] font-mono-num text-slate-400 truncate max-w-full">
                  {bar.label}
                </span>
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  return null;
};
