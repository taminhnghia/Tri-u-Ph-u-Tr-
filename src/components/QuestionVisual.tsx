import React, { useEffect, useRef, useState } from 'react';
import { Volume2 } from 'lucide-react';
import { soundEngine } from '../lib/soundEngine.ts';
import type { ConstellationId, LandmarkVisualId, Language, VisualSpec } from '../types/game.ts';

interface QuestionVisualProps {
  visual?: VisualSpec;
  compact?: boolean;
  lang?: Language;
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

function renderLandmark(landmark: LandmarkVisualId) {
  return (
    <svg viewBox="0 0 260 130" className="w-full h-full" role="img" aria-label="Architectural landmark visual">
      <rect width="260" height="130" rx="12" fill="#060D1C" />
      <line x1="20" y1="112" x2="240" y2="112" stroke="rgba(255,255,255,0.2)" strokeWidth="1.5" />
      {landmark === 'eiffel' && (
        <g stroke="#E5B84B" strokeWidth="2.2" fill="none">
          <path d="M130,14 L125,52 L114,82 L90,112 M130,14 L135,52 L146,82 L170,112" />
          <line x1="117" y1="54" x2="143" y2="54" />
          <line x1="106" y1="80" x2="154" y2="80" />
          <path d="M108,112 A22,20 0 0,1 152,112" />
          <line x1="130" y1="8" x2="130" y2="18" stroke="#F2C964" />
        </g>
      )}
      {landmark === 'pyramid' && (
        <g>
          <polygon points="98,36 168,112 28,112" fill="rgba(229,184,75,0.2)" stroke="#E5B84B" strokeWidth="2.2" />
          <polygon points="175,54 228,112 122,112" fill="rgba(242,201,100,0.14)" stroke="#F2C964" strokeWidth="2" />
          <line x1="98" y1="36" x2="118" y2="112" stroke="#E5B84B" strokeWidth="1.5" opacity="0.65" />
          <circle cx="206" cy="28" r="11" fill="#F59E0B" opacity="0.85" />
        </g>
      )}
      {landmark === 'taj' && (
        <g stroke="#E2E8F0" strokeWidth="1.8" fill="rgba(226,232,240,0.12)">
          <rect x="78" y="68" width="104" height="44" />
          <path d="M104,68 C104,34 130,26 130,18 C130,26 156,34 156,68 Z" fill="rgba(229,184,75,0.2)" stroke="#F2C964" />
          <path d="M118,112 L118,86 A12,12 0 0,1 142,86 L142,112" />
          <rect x="52" y="46" width="8" height="66" />
          <rect x="200" y="46" width="8" height="66" />
          <circle cx="88" cy="60" r="8" />
          <circle cx="172" cy="60" r="8" />
        </g>
      )}
      {landmark === 'torii' && (
        <g fill="rgba(239,68,68,0.22)" stroke="#EF4444" strokeWidth="2.5">
          <path d="M56,30 Q130,40 204,30 L198,40 Q130,48 62,40 Z" />
          <rect x="72" y="52" width="116" height="8" />
          <rect x="86" y="38" width="12" height="74" />
          <rect x="162" y="38" width="12" height="74" />
          <rect x="124" y="40" width="12" height="14" fill="#E5B84B" stroke="none" />
        </g>
      )}
      {landmark === 'colosseum' && (
        <g stroke="#E5B84B" strokeWidth="2" fill="rgba(229,184,75,0.12)">
          <path d="M46,112 L46,42 L152,42 L176,68 L214,68 L214,112 Z" />
          {[62, 86, 110, 134, 158, 184].map((x) => (
            <path key={`b-${x}`} d={`M${x},112 L${x},92 A7,7 0 0,1 ${x + 14},92 L${x + 14},112`} fill="#060D1C" />
          ))}
          {[62, 86, 110, 134].map((x) => (
            <path key={`t-${x}`} d={`M${x},74 L${x},58 A7,7 0 0,1 ${x + 14},58 L${x + 14},74`} fill="#060D1C" />
          ))}
        </g>
      )}
      {landmark === 'onepillar' && (
        <g stroke="#E5B84B" strokeWidth="2" fill="rgba(229,184,75,0.16)">
          <rect x="122" y="72" width="16" height="40" />
          <polygon points="82,72 178,72 162,56 98,56" />
          <path d="M72,56 Q130,24 188,56 L172,42 Q130,18 88,42 Z" />
          <path d="M52,112 Q130,104 208,112" stroke="#38BDF8" fill="none" />
        </g>
      )}
    </svg>
  );
}

function renderTimeline(
  title: string,
  events: { year: string; label: string; highlight?: boolean }[]
) {
  const safeEvents = events.slice(0, 4);
  const xs =
    safeEvents.length === 4
      ? [44, 128, 212, 296]
      : safeEvents.length === 3
        ? [62, 170, 278]
        : [110, 230];
  return (
    <svg viewBox="0 0 340 124" className="w-full h-full" role="img" aria-label="Historical timeline visual">
      <rect width="340" height="124" rx="12" fill="#060D1C" />
      <text
        x="170"
        y="20"
        textAnchor="middle"
        fill="#94A3B8"
        fontSize="10"
        fontFamily="monospace"
      >
        {title}
      </text>
      <line x1="28" y1="62" x2="312" y2="62" stroke="rgba(229,184,75,0.35)" strokeWidth="2.5" />
      <polygon points="312,58 320,62 312,66" fill="#E5B84B" />
      {safeEvents.map((ev, idx) => {
        const cx = xs[idx] ?? 170;
        const isHi = Boolean(ev.highlight);
        return (
          <g key={`${ev.year}-${idx}`}>
            {isHi && (
              <circle
                cx={cx}
                cy="62"
                r="13"
                fill="rgba(229,184,75,0.18)"
                stroke="#E5B84B"
                strokeWidth="1.8"
                strokeDasharray="3 2"
              />
            )}
            <circle
              cx={cx}
              cy="62"
              r={isHi ? 6.5 : 4.5}
              fill={isHi ? '#F2C964' : '#38BDF8'}
            />
            <text
              x={cx}
              y="44"
              textAnchor="middle"
              fill={isHi ? '#F2C964' : '#E2E8F0'}
              fontSize={isHi ? '12' : '11'}
              fontWeight={isHi ? 'bold' : 'normal'}
              fontFamily="monospace"
            >
              {ev.year}
            </text>
            <text
              x={cx}
              y="88"
              textAnchor="middle"
              fill={isHi ? '#FDE68A' : '#94A3B8'}
              fontSize="9.5"
            >
              {ev.label.slice(0, 14)}
            </text>
          </g>
        );
      })}
    </svg>
  );
}

const CONSTELLATION_DATA: Record<
  ConstellationId,
  { stars: [number, number, number][]; edges: [number, number][] }
> = {
  orion: {
    stars: [
      [88, 26, 3.6], // Betelgeuse
      [172, 32, 3.0], // Bellatrix
      [114, 66, 2.8], // Belt 1
      [130, 63, 2.8], // Belt 2
      [146, 60, 2.8], // Belt 3
      [96, 106, 2.8], // Saiph
      [168, 102, 3.8], // Rigel
    ],
    edges: [
      [0, 1],
      [0, 2],
      [1, 4],
      [2, 3],
      [3, 4],
      [2, 5],
      [4, 6],
      [5, 6],
    ],
  },
  ursa_major: {
    stars: [
      [48, 38, 3.2],
      [84, 44, 2.9],
      [114, 58, 2.9],
      [148, 66, 3.0],
      [162, 98, 2.8],
      [210, 92, 3.2],
      [212, 54, 3.5],
    ],
    edges: [
      [0, 1],
      [1, 2],
      [2, 3],
      [3, 4],
      [4, 5],
      [5, 6],
      [6, 3],
    ],
  },
  cassiopeia: {
    stars: [
      [56, 42, 3.2],
      [96, 86, 3.5],
      [134, 54, 3.4],
      [172, 92, 3.1],
      [212, 44, 3.2],
    ],
    edges: [
      [0, 1],
      [1, 2],
      [2, 3],
      [3, 4],
    ],
  },
  scorpius: {
    stars: [
      [66, 32, 2.8],
      [74, 46, 2.8],
      [68, 60, 2.6],
      [96, 48, 3.8], // Antares
      [126, 58, 2.6],
      [152, 76, 2.7],
      [172, 96, 2.8],
      [196, 98, 2.9],
      [206, 80, 3.1],
      [194, 72, 2.8],
    ],
    edges: [
      [0, 3],
      [1, 3],
      [2, 3],
      [3, 4],
      [4, 5],
      [5, 6],
      [6, 7],
      [7, 8],
      [8, 9],
    ],
  },
  crux: {
    stars: [
      [130, 22, 3.4], // Gacrux
      [130, 108, 4.0], // Acrux
      [92, 56, 3.2], // Delta
      [172, 62, 3.6], // Mimosa
      [154, 82, 2.2], // Epsilon
    ],
    edges: [
      [0, 1],
      [2, 3],
    ],
  },
  cygnus: {
    stars: [
      [130, 22, 3.8], // Deneb
      [130, 62, 3.2], // Sadr
      [130, 108, 3.0], // Albireo
      [76, 68, 3.0], // Wing L
      [184, 56, 3.0], // Wing R
    ],
    edges: [
      [0, 1],
      [1, 2],
      [3, 1],
      [1, 4],
    ],
  },
};

function renderConstellation(id: ConstellationId) {
  const data = CONSTELLATION_DATA[id] ?? CONSTELLATION_DATA.orion;
  const bgStars: [number, number, number][] = [
    [22, 18, 0.9],
    [40, 104, 0.8],
    [72, 14, 0.7],
    [118, 16, 0.8],
    [232, 24, 1.0],
    [244, 76, 0.8],
    [228, 112, 0.9],
    [32, 66, 0.7],
    [186, 22, 0.8],
    [80, 116, 0.7],
  ];
  return (
    <svg viewBox="0 0 260 130" className="w-full h-full" role="img" aria-label="Star constellation diagram">
      <defs>
        <radialGradient id="skyGlow" cx="50%" cy="50%" r="60%">
          <stop offset="0%" stopColor="#122245" />
          <stop offset="100%" stopColor="#050A17" />
        </radialGradient>
      </defs>
      <rect width="260" height="130" rx="12" fill="url(#skyGlow)" />
      {bgStars.map(([x, y, r], i) => (
        <circle key={`bg-${i}`} cx={x} cy={y} r={r} fill="#94A3B8" opacity="0.45" />
      ))}
      {data.edges.map(([a, b], idx) => {
        const s1 = data.stars[a];
        const s2 = data.stars[b];
        if (!s1 || !s2) return null;
        return (
          <line
            key={`edge-${idx}`}
            x1={s1[0]}
            y1={s1[1]}
            x2={s2[0]}
            y2={s2[1]}
            stroke="#38BDF8"
            strokeWidth="1.5"
            strokeDasharray="4 3"
            opacity="0.75"
          />
        );
      })}
      {data.stars.map(([x, y, r], idx) => (
        <g key={`star-${idx}`}>
          <circle cx={x} cy={y} r={r + 3.5} fill="#E5B84B" opacity="0.2" />
          <circle cx={x} cy={y} r={r} fill="#F8FAFC" />
        </g>
      ))}
    </svg>
  );
}

function renderWorldPin(lat: number, lon: number, regionHint?: string) {
  // Equirectangular projection onto 340x160 viewBox
  const px = Math.max(12, Math.min(328, ((lon + 180) / 360) * 340));
  const py = Math.max(12, Math.min(148, ((90 - lat) / 180) * 160));
  const latLabel = `${Math.abs(lat).toFixed(1)}°${lat >= 0 ? 'N' : 'S'}`;
  const lonLabel = `${Math.abs(lon).toFixed(1)}°${lon >= 0 ? 'E' : 'W'}`;
  return (
    <svg viewBox="0 0 340 160" className="w-full h-full" role="img" aria-label="World map coordinate pin">
      <rect width="340" height="160" rx="12" fill="#060D1C" />
      {[40, 80, 120].map((y) => (
        <line key={`lat-${y}`} x1="0" y1={y} x2="340" y2={y} stroke="rgba(148,163,184,0.12)" strokeDasharray="2 3" />
      ))}
      {[85, 170, 255].map((x) => (
        <line key={`lon-${x}`} x1={x} y1="0" x2={x} y2="160" stroke="rgba(148,163,184,0.12)" strokeDasharray="2 3" />
      ))}
      <g fill="#16294A" stroke="rgba(56,189,248,0.28)" strokeWidth="0.9">
        <path d="M22,28 L66,22 L92,38 L104,54 L84,74 L68,78 L58,64 L36,54 Z" />
        <path d="M84,84 L106,86 L120,104 L110,136 L94,142 L86,112 Z" />
        <path d="M150,24 L188,22 L196,42 L176,50 L152,48 Z" />
        <path d="M152,56 L192,56 L208,78 L192,126 L174,128 L162,92 L148,76 Z" />
        <path d="M196,24 L276,22 L302,42 L288,74 L256,82 L228,74 L204,56 Z" />
        <path d="M266,102 L304,100 L312,124 L288,132 L268,120 Z" />
      </g>
      <line x1={px} y1="6" x2={px} y2="154" stroke="rgba(229,184,75,0.28)" strokeDasharray="3 3" />
      <line x1="6" y1={py} x2="334" y2={py} stroke="rgba(229,184,75,0.28)" strokeDasharray="3 3" />
      <circle cx={px} cy={py} r="13" fill="rgba(229,184,75,0.18)" stroke="#E5B84B" strokeWidth="1.4" />
      <circle cx={px} cy={py} r="5.5" fill="#F2C964" stroke="#060D1C" strokeWidth="1.5" />
      <rect x="8" y="136" width="154" height="18" rx="4" fill="rgba(6,13,28,0.86)" />
      <text x="14" y="149" fill="#F2C964" fontSize="9.5" fontFamily="monospace" fontWeight="bold">
        {latLabel} · {lonLabel}{regionHint ? ` · ${regionHint.slice(0, 12)}` : ''}
      </text>
    </svg>
  );
}

function renderSpectrum(title: string, bars: number[], frequencyLabel?: string) {
  const safeBars = (bars.length > 0 ? bars : [25, 55, 85, 100, 72, 45, 68, 90, 50, 32, 60, 40]).slice(0, 16);
  const maxVal = Math.max(1, ...safeBars);
  const barStep = 280 / safeBars.length;
  return (
    <svg viewBox="0 0 320 120" className="w-full h-full" role="img" aria-label="Audio spectrum waveform">
      <rect width="320" height="120" rx="12" fill="#060D1C" />
      <text x="16" y="20" fill="#94A3B8" fontSize="10" fontFamily="monospace">
        {title.slice(0, 34)}
      </text>
      {frequencyLabel && (
        <text x="304" y="20" textAnchor="end" fill="#F2C964" fontSize="10" fontFamily="monospace" fontWeight="bold">
          {frequencyLabel.slice(0, 16)}
        </text>
      )}
      <line x1="20" y1="68" x2="300" y2="68" stroke="rgba(255,255,255,0.12)" strokeDasharray="3 3" />
      {safeBars.map((val, idx) => {
        const norm = Math.max(0.14, val / maxVal);
        const halfH = norm * 34;
        const x = 24 + idx * barStep;
        const w = Math.max(5, barStep - 6);
        const isPeak = norm >= 0.85;
        return (
          <rect
            key={`spec-${idx}`}
            x={x}
            y={68 - halfH}
            width={w}
            height={halfH * 2}
            rx={w / 2}
            fill={isPeak ? '#E5B84B' : '#38BDF8'}
            opacity={isPeak ? 0.95 : 0.72}
          />
        );
      })}
    </svg>
  );
}

const AudioTriviaPlayer: React.FC<{ preset: string; label: string; compact?: boolean }> = ({
  preset,
  label,
  compact,
}) => {
  const [playing, setPlaying] = useState(false);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    setPlaying(false);
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, [preset]);

  const handlePlay = () => {
    if (timerRef.current) clearTimeout(timerRef.current);
    const ms = soundEngine.playAudioTrivia(preset);
    setPlaying(true);
    timerRef.current = setTimeout(() => setPlaying(false), Math.max(900, ms));
  };

  const bars = [35, 65, 90, 55, 100, 72, 42, 85, 60, 48, 92, 50];

  return (
    <div className="flex justify-center">
      <div
        className={`w-full ${
          compact ? 'max-w-xs p-3' : 'max-w-md p-4'
        } rounded-xl border border-[#E5B84B]/40 bg-[#060D1C] flex items-center justify-between gap-4`}
      >
        <button
          type="button"
          onClick={handlePlay}
          className="min-h-[44px] px-4 rounded-xl bg-[#E5B84B] text-[#060D1C] font-bold text-xs sm:text-sm hover:bg-[#F2C964] transition-colors inline-flex items-center gap-2 whitespace-nowrap shrink-0"
        >
          <Volume2 className={`w-4 h-4 ${playing ? 'animate-pulse' : ''}`} />
          <span>{label}</span>
        </button>
        <div className="flex items-end gap-1 h-9 flex-1 justify-end" aria-hidden="true">
          {bars.map((h, i) => (
            <div
              key={i}
              className={`w-1.5 rounded-full transition-all duration-200 ${
                playing ? 'bg-[#E5B84B]' : 'bg-sky-400/40'
              }`}
              style={{ height: `${playing ? Math.max(22, ((h + i * 17) % 100)) : Math.round(h * 0.45)}%` }}
            />
          ))}
        </div>
      </div>
    </div>
  );
};

export const QuestionVisual: React.FC<QuestionVisualProps> = ({ visual, compact = false, lang = 'vi' }) => {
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

  if (visual.kind === 'element') {
    return (
      <div className="flex justify-center">
        <div
          className={`${
            compact ? 'w-32 h-32 p-2.5' : 'w-36 h-36 p-3.5'
          } rounded-xl border-2 border-[#E5B84B]/60 bg-[#060D1C] flex flex-col justify-between text-center`}
        >
          <div className="flex items-center justify-between font-mono-num text-[11px] text-sky-300">
            <span className="font-bold">{visual.atomicNumber}</span>
            <span className="text-slate-400">{visual.mass}</span>
          </div>
          <div className="font-display text-4xl font-extrabold text-[#F2C964] tracking-tight">
            {visual.symbol}
          </div>
          <div className="text-[11px] font-medium text-slate-300 truncate">{visual.group}</div>
        </div>
      </div>
    );
  }

  if (visual.kind === 'landmark') {
    return (
      <div className="flex justify-center">
        <div
          className={`${
            compact ? 'w-56 h-28' : 'w-72 h-36'
          } rounded-xl overflow-hidden border border-white/15 bg-[#060D1C]`}
        >
          {renderLandmark(visual.landmark)}
        </div>
      </div>
    );
  }

  if (visual.kind === 'audio') {
    const fallbackLabel: Record<Language, string> = {
      vi: 'Nghe đoạn âm thanh',
      en: 'Play Audio Clue',
      ja: '音声を再生',
      es: 'Escuchar pista',
    };
    return (
      <AudioTriviaPlayer
        preset={visual.preset}
        label={visual.label || fallbackLabel[lang]}
        compact={compact}
      />
    );
  }

  if (visual.kind === 'timeline') {
    return (
      <div className="flex justify-center">
        <div
          className={`${
            compact ? 'w-full max-w-xs h-24' : 'w-full max-w-md h-32'
          } rounded-xl overflow-hidden border border-white/15 bg-[#060D1C]`}
        >
          {renderTimeline(visual.title, visual.events)}
        </div>
      </div>
    );
  }

  if (visual.kind === 'constellation') {
    return (
      <div className="flex justify-center">
        <div
          className={`${
            compact ? 'w-56 h-28' : 'w-72 h-36'
          } rounded-xl overflow-hidden border border-white/15 bg-[#060D1C]`}
        >
          {renderConstellation(visual.constellation)}
        </div>
      </div>
    );
  }

  if (visual.kind === 'world_pin') {
    return (
      <div className="flex justify-center">
        <div
          className={`${
            compact ? 'w-full max-w-xs h-32' : 'w-full max-w-md h-44'
          } rounded-xl overflow-hidden border border-white/15 bg-[#060D1C]`}
        >
          {renderWorldPin(visual.lat, visual.lon, visual.regionHint)}
        </div>
      </div>
    );
  }

  if (visual.kind === 'spectrum') {
    return (
      <div className="flex justify-center">
        <div
          className={`${
            compact ? 'w-full max-w-xs h-24' : 'w-full max-w-md h-32'
          } rounded-xl overflow-hidden border border-white/15 bg-[#060D1C]`}
        >
          {renderSpectrum(visual.title, visual.bars, visual.frequencyLabel)}
        </div>
      </div>
    );
  }

  return null;
};
