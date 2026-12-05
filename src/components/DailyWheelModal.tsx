import React, { useEffect, useRef, useState } from 'react';
import { Gift, Sparkles, X } from 'lucide-react';
import { ConfettiBurst } from './ConfettiBurst.tsx';
import { getTodayUtcDateKey } from '../data/achievements.ts';
import { TRANSLATIONS } from '../data/i18n.ts';
import { soundEngine } from '../lib/soundEngine.ts';
import type { ItemType, Language } from '../types/game.ts';

export interface WheelReward {
  id: string;
  gold: number;
  xp: number;
  item?: ItemType;
  itemCount?: number;
  isJackpot?: boolean;
  label: Record<Language, string>;
  shortLabel: string;
  sliceFill: string;
  textColor: string;
}

const WHEEL_SLICES: WheelReward[] = [
  {
    id: 'gold_120',
    gold: 120,
    xp: 20,
    label: { vi: '+120 Vàng & +20 XP', en: '+120 Gold & +20 XP', ja: '+120ゴールド & +20 XP', es: '+120 Oro y +20 XP' },
    shortLabel: '+120G',
    sliceFill: '#0F2242',
    textColor: '#F8FAFC',
  },
  {
    id: 'time_freeze',
    gold: 40,
    xp: 15,
    item: 'timeFreeze',
    itemCount: 1,
    label: { vi: 'Đóng Băng Giờ ×1 (+40G)', en: 'Time Freeze ×1 (+40G)', ja: '時間停止×1 (+40G)', es: 'Congelar Tiempo ×1 (+40G)' },
    shortLabel: 'FREEZE',
    sliceFill: '#13315C',
    textColor: '#7DD3FC',
  },
  {
    id: 'gold_250',
    gold: 250,
    xp: 35,
    label: { vi: '+250 Vàng & +35 XP', en: '+250 Gold & +35 XP', ja: '+250ゴールド & +35 XP', es: '+250 Oro y +35 XP' },
    shortLabel: '+250G',
    sliceFill: '#0B1A33',
    textColor: '#FDE68A',
  },
  {
    id: 'safety_shield',
    gold: 50,
    xp: 20,
    item: 'safetyShield',
    itemCount: 1,
    label: { vi: 'Khiên Bảo Vệ ×1 (+50G)', en: 'Safety Shield ×1 (+50G)', ja: '安全シールド×1 (+50G)', es: 'Escudo ×1 (+50G)' },
    shortLabel: 'SHIELD',
    sliceFill: '#102C49',
    textColor: '#6EE7B7',
  },
  {
    id: 'season_xp',
    gold: 80,
    xp: 140,
    label: { vi: '+140 Season XP (+80G)', en: '+140 Season XP (+80G)', ja: '+140シーズンXP (+80G)', es: '+140 XP Temporada (+80G)' },
    shortLabel: '+140 XP',
    sliceFill: '#1B1B46',
    textColor: '#DDD6FE',
  },
  {
    id: 'double_prize',
    gold: 60,
    xp: 25,
    item: 'doublePrize',
    itemCount: 1,
    label: { vi: 'Nhân Đôi Thưởng ×1 (+60G)', en: 'Double Prize ×1 (+60G)', ja: '賞金2倍×1 (+60G)', es: 'Premio Doble ×1 (+60G)' },
    shortLabel: '×2 CARD',
    sliceFill: '#152A4A',
    textColor: '#FCD34D',
  },
  {
    id: 'expert_hint',
    gold: 50,
    xp: 20,
    item: 'expertHint',
    itemCount: 1,
    label: { vi: 'Gợi Ý Chuyên Gia ×1 (+50G)', en: 'Expert Hint ×1 (+50G)', ja: '専門家ヒント×1 (+50G)', es: 'Pista Experta ×1 (+50G)' },
    shortLabel: 'HINT',
    sliceFill: '#0E243F',
    textColor: '#FDBA74',
  },
  {
    id: 'jackpot_1000',
    gold: 1000,
    xp: 120,
    isJackpot: true,
    label: { vi: 'JACKPOT +1.000 Vàng!', en: 'JACKPOT +1,000 Gold!', ja: 'ジャックポット +1,000G！', es: '¡JACKPOT +1.000 Oro!' },
    shortLabel: '1,000G ★',
    sliceFill: '#B68624',
    textColor: '#060D1C',
  },
];

const SLICE_WEIGHTS = [20, 14, 15, 12, 13, 10, 12, 4]; // Jackpot 4%
const BONUS_SPIN_COST = 150;

interface DailyWheelModalProps {
  lang: Language;
  goldCoins: number;
  lastSpinDate: string;
  onClaimReward: (reward: WheelReward, paidCost: number, usedFreeSpin: boolean) => void;
  onClose: () => void;
}

const COPY: Record<
  Language,
  {
    title: string;
    subtitle: string;
    freeSpinBtn: string;
    bonusSpinBtn: string;
    spinning: string;
    needGold: string;
    freeReady: string;
    freeUsed: string;
    wonPrefix: string;
  }
> = {
  vi: {
    title: 'Vòng Quay Trường Quay Mỗi Ngày',
    subtitle: '1 lượt quay MIỄN PHÍ mỗi ngày (UTC) để săn Vàng, Vật phẩm chiến thuật, Season XP và Jackpot 1.000 Vàng!',
    freeSpinBtn: 'Quay Miễn Phí Hôm Nay',
    bonusSpinBtn: `Quay Thêm (${BONUS_SPIN_COST} Vàng)`,
    spinning: 'Đang quay...',
    needGold: `Cần ${BONUS_SPIN_COST} Vàng để quay thêm`,
    freeReady: 'Lượt miễn phí hôm nay đã sẵn sàng!',
    freeUsed: 'Đã nhận lượt miễn phí hôm nay — có thể quay thêm bằng Vàng.',
    wonPrefix: 'Chúc mừng bạn trúng',
  },
  en: {
    title: 'Daily Studio Prize Wheel',
    subtitle: '1 FREE spin every UTC day for Gold, Tactical Items, Season XP, and the 1,000G Studio Jackpot!',
    freeSpinBtn: 'Spin Free Today',
    bonusSpinBtn: `Bonus Spin (${BONUS_SPIN_COST}G)`,
    spinning: 'Spinning...',
    needGold: `Need ${BONUS_SPIN_COST}G for bonus spin`,
    freeReady: 'Your daily free spin is ready!',
    freeUsed: 'Free daily spin used — spin again for 150 Gold.',
    wonPrefix: 'You won',
  },
  ja: {
    title: 'デイリー・スタジオルーレット',
    subtitle: '毎日1回無料でゴールド・戦略アイテム・シーズンXP・1,000Gジャックポットに挑戦！',
    freeSpinBtn: '本日の無料スピンを回す',
    bonusSpinBtn: `追加スピン（${BONUS_SPIN_COST}G）`,
    spinning: '回転中...',
    needGold: `追加スピンには${BONUS_SPIN_COST}G必要です`,
    freeReady: '本日の無料スピンが利用可能です！',
    freeUsed: '本日の無料分は使用済み（150Gで追加回転可）',
    wonPrefix: '獲得報酬',
  },
  es: {
    title: 'Ruleta Diaria del Estudio',
    subtitle: '¡1 giro GRATIS cada día UTC para ganar Oro, Objetos tácticos, XP de Temporada y el Jackpot de 1.000G!',
    freeSpinBtn: 'Girar Gratis Hoy',
    bonusSpinBtn: `Giro Extra (${BONUS_SPIN_COST}G)`,
    spinning: 'Girando...',
    needGold: `Necesitas ${BONUS_SPIN_COST}G para girar otra vez`,
    freeReady: '¡Tu giro gratis de hoy está listo!',
    freeUsed: 'Giro gratis usado hoy — gira de nuevo por 150 Oro.',
    wonPrefix: 'Has ganado',
  },
};

function pickWeightedSliceIndex(): number {
  const total = SLICE_WEIGHTS.reduce((a, b) => a + b, 0);
  let r = Math.random() * total;
  for (let i = 0; i < SLICE_WEIGHTS.length; i++) {
    r -= SLICE_WEIGHTS[i];
    if (r <= 0) return i;
  }
  return 0;
}

function polarToCartesian(cx: number, cy: number, r: number, angleDeg: number) {
  const rad = ((angleDeg - 90) * Math.PI) / 180;
  return { x: cx + r * Math.cos(rad), y: cy + r * Math.sin(rad) };
}

function slicePath(cx: number, cy: number, r: number, startAngle: number, endAngle: number): string {
  const start = polarToCartesian(cx, cy, r, endAngle);
  const end = polarToCartesian(cx, cy, r, startAngle);
  const largeArc = endAngle - startAngle <= 180 ? '0' : '1';
  return `M ${cx} ${cy} L ${start.x} ${start.y} A ${r} ${r} 0 ${largeArc} 0 ${end.x} ${end.y} Z`;
}

export const DailyWheelModal: React.FC<DailyWheelModalProps> = ({
  lang,
  goldCoins,
  lastSpinDate,
  onClaimReward,
  onClose,
}) => {
  const t = TRANSLATIONS[lang];
  const c = COPY[lang];
  const todayKey = getTodayUtcDateKey();
  const hasFreeSpin = lastSpinDate !== todayKey;

  const [rotation, setRotation] = useState(0);
  const [spinning, setSpinning] = useState(false);
  const [wonReward, setWonReward] = useState<WheelReward | null>(null);
  const rafRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    };
  }, []);

  const triggerSpin = (useFree: boolean) => {
    if (spinning) return;
    if (!useFree && goldCoins < BONUS_SPIN_COST) return;

    const targetIdx = pickWeightedSliceIndex();
    const sliceDeg = 360 / WHEEL_SLICES.length; // 45 deg
    const sliceCenter = targetIdx * sliceDeg + sliceDeg / 2;
    // Align target slice center with top pointer (0 deg)
    const desiredMod = (360 - sliceCenter + (Math.random() * 18 - 9) + 360) % 360;
    const currentMod = ((rotation % 360) + 360) % 360;
    const deltaMod = (desiredMod - currentMod + 360) % 360;
    const fullTurns = 5 * 360;
    const startRot = rotation;
    const targetRot = startRot + fullTurns + deltaMod;

    setSpinning(true);
    setWonReward(null);

    const durationMs = 4200;
    const startTime = performance.now();
    let lastTickBucket = Math.floor(startRot / sliceDeg);

    const step = (now: number) => {
      const elapsed = now - startTime;
      const progress = Math.min(1, elapsed / durationMs);
      // Smooth cubic ease-out deceleration
      const eased = 1 - Math.pow(1 - progress, 3.2);
      const currentDeg = startRot + (targetRot - startRot) * eased;
      setRotation(currentDeg);

      const bucket = Math.floor(currentDeg / sliceDeg);
      if (bucket !== lastTickBucket) {
        lastTickBucket = bucket;
        soundEngine.playWheelTick();
      }

      if (progress < 1) {
        rafRef.current = requestAnimationFrame(step);
      } else {
        setSpinning(false);
        const reward = WHEEL_SLICES[targetIdx];
        setWonReward(reward);
        if (reward.isJackpot) soundEngine.playVictory();
        else soundEngine.playMilestone();
        onClaimReward(reward, useFree ? 0 : BONUS_SPIN_COST, useFree);
      }
    };

    rafRef.current = requestAnimationFrame(step);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-3 sm:p-6">
      <ConfettiBurst active={Boolean(wonReward)} />
      <div className="w-full max-w-xl max-h-[92vh] overflow-y-auto rounded-2xl bg-[#0E1A30] border border-[#E5B84B]/40 p-5 sm:p-7 space-y-5">
        <div className="flex items-start justify-between gap-4 pb-3 border-b border-white/10">
          <div className="space-y-1">
            <h2 className="font-display font-bold text-xl sm:text-2xl text-white flex items-center gap-2">
              <Gift className="w-5 h-5 text-[#E5B84B]" />
              {c.title}
            </h2>
            <p className="text-xs sm:text-sm text-slate-400">{c.subtitle}</p>
          </div>
          <button
            onClick={onClose}
            disabled={spinning}
            className="min-h-[42px] min-w-[42px] rounded-xl bg-[#060D1C] border border-white/10 text-slate-400 hover:text-white flex items-center justify-center shrink-0 disabled:opacity-40"
            aria-label={t.close}
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* SVG Broadcast Studio Wheel */}
        <div className="relative mx-auto w-72 h-72 sm:w-80 sm:h-80 flex items-center justify-center">
          {/* Top Pointer */}
          <div
            className="absolute -top-2 left-1/2 -translate-x-1/2 z-20"
            aria-hidden="true"
          >
            <svg width="28" height="32" viewBox="0 0 28 32">
              <polygon points="14,30 2,4 26,4" fill="#F2C964" stroke="#060D1C" strokeWidth="2.5" />
            </svg>
          </div>

          <svg
            viewBox="0 0 320 320"
            className="w-full h-full drop-shadow-2xl"
            style={{ transform: `rotate(${rotation}deg)` }}
          >
            {/* Outer gold bezel */}
            <circle cx="160" cy="160" r="154" fill="#060D1C" stroke="#E5B84B" strokeWidth="6" />
            {WHEEL_SLICES.map((slice, idx) => {
              const startA = idx * 45;
              const endA = startA + 45;
              const midA = startA + 22.5;
              const labelPos = polarToCartesian(160, 160, 102, midA);
              return (
                <g key={slice.id}>
                  <path
                    d={slicePath(160, 160, 148, startA, endA)}
                    fill={slice.sliceFill}
                    stroke="#E5B84B"
                    strokeWidth="1.5"
                    strokeOpacity="0.45"
                  />
                  <text
                    x={labelPos.x}
                    y={labelPos.y}
                    fill={slice.textColor}
                    fontSize="12"
                    fontWeight="bold"
                    fontFamily="monospace"
                    textAnchor="middle"
                    dominantBaseline="middle"
                    transform={`rotate(${midA}, ${labelPos.x}, ${labelPos.y})`}
                  >
                    {slice.shortLabel}
                  </text>
                </g>
              );
            })}
            {/* Rim pegs */}
            {WHEEL_SLICES.map((_, idx) => {
              const p = polarToCartesian(160, 160, 148, idx * 45);
              return <circle key={`peg-${idx}`} cx={p.x} cy={p.y} r="3.5" fill="#FDE68A" />;
            })}
            {/* Center hub */}
            <circle cx="160" cy="160" r="28" fill="#060D1C" stroke="#E5B84B" strokeWidth="4" />
            <text
              x="160"
              y="164"
              fill="#F2C964"
              fontSize="11"
              fontWeight="bold"
              fontFamily="monospace"
              textAnchor="middle"
            >
              SPIN
            </text>
          </svg>
        </div>

        {/* Status / Reward Banner */}
        <div className="rounded-xl bg-[#060D1C] border border-white/10 p-4 text-center space-y-1">
          {wonReward ? (
            <div className="flex items-center justify-center gap-2 text-sm sm:text-base font-bold text-[#F2C964]">
              <Sparkles className="w-4 h-4 shrink-0" />
              <span>
                {c.wonPrefix}: {wonReward.label[lang]}
              </span>
            </div>
          ) : (
            <div className="text-xs sm:text-sm text-slate-300">
              {hasFreeSpin ? c.freeReady : c.freeUsed}
            </div>
          )}
          <div className="text-xs font-mono-num text-slate-400">
            {{ vi: 'Vàng hiện có', en: 'Gold Balance', ja: '所持ゴールド', es: 'Oro actual' }[lang]}:{' '}
            <strong className="text-[#F2C964]">{goldCoins.toLocaleString()}</strong>
          </div>
        </div>

        {/* Spin Action */}
        <div className="flex flex-col sm:flex-row gap-3">
          {hasFreeSpin ? (
            <button
              onClick={() => triggerSpin(true)}
              disabled={spinning}
              className="flex-1 min-h-[48px] rounded-xl bg-[#E5B84B] text-[#060D1C] font-bold text-sm hover:bg-[#F2C964] transition-colors disabled:opacity-50"
            >
              {spinning ? c.spinning : c.freeSpinBtn}
            </button>
          ) : (
            <button
              onClick={() => triggerSpin(false)}
              disabled={spinning || goldCoins < BONUS_SPIN_COST}
              className="flex-1 min-h-[48px] rounded-xl bg-[#E5B84B] text-[#060D1C] font-bold text-sm hover:bg-[#F2C964] transition-colors disabled:opacity-40"
            >
              {spinning ? c.spinning : goldCoins < BONUS_SPIN_COST ? c.needGold : c.bonusSpinBtn}
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
