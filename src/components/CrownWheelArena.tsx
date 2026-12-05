import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  Check,
  Crown,
  Download,
  Heart,
  RotateCcw,
  Sparkles,
  Trophy,
  User,
  Users,
  Volume2,
  X,
} from 'lucide-react';
import { ConfettiBurst } from './ConfettiBurst.tsx';
import { QuestionVisual } from './QuestionVisual.tsx';
import { TRANSLATIONS } from '../data/i18n.ts';
import { soundEngine } from '../lib/soundEngine.ts';
import { voiceNarrator } from '../lib/voiceNarrator.ts';
import { downloadOrShareWinnerCard } from '../lib/winnerCardGenerator.ts';
import type { Language, Question, QuestionCategory } from '../types/game.ts';

interface CrownWheelArenaProps {
  lang: Language;
  questionPool: Question[];
  playerName: string;
  liteMode?: boolean;
  onQuestionResult?: (question: Question, isCorrect: boolean, chosenIndex: number) => void;
  onComplete: (result: {
    won: boolean;
    crownsEarned: number;
    correctCount: number;
    totalAnswered: number;
    goldEarned: number;
    xpEarned: number;
    modeLabel: string;
  }) => void;
  onExit: () => void;
}

type WheelDomain = 'science' | 'history' | 'geography' | 'culture' | 'technology' | 'nature';
type SliceKind = WheelDomain | 'crown';

interface WheelSliceDef {
  id: SliceKind;
  fill: string;
  accent: string;
  short: Record<Language, string>;
}

const WHEEL_SLICES: WheelSliceDef[] = [
  {
    id: 'science',
    fill: '#0E3A4D',
    accent: '#38BDF8',
    short: { vi: 'Khoa học', en: 'Science', ja: '科学', es: 'Ciencia' },
  },
  {
    id: 'history',
    fill: '#3B2814',
    accent: '#F59E0B',
    short: { vi: 'Lịch sử', en: 'History', ja: '歴史', es: 'Historia' },
  },
  {
    id: 'geography',
    fill: '#0E3B2E',
    accent: '#34D399',
    short: { vi: 'Địa lý', en: 'Geography', ja: '地理', es: 'Geografía' },
  },
  {
    id: 'culture',
    fill: '#381B3E',
    accent: '#E879F9',
    short: { vi: 'Văn hóa', en: 'Culture', ja: '文化', es: 'Cultura' },
  },
  {
    id: 'technology',
    fill: '#192652',
    accent: '#818CF8',
    short: { vi: 'Công nghệ', en: 'Tech', ja: '技術', es: 'Tech' },
  },
  {
    id: 'nature',
    fill: '#1E3A1E',
    accent: '#84CC16',
    short: { vi: 'Tự nhiên', en: 'Nature', ja: '自然', es: 'Naturaleza' },
  },
  {
    id: 'crown',
    fill: '#9C7117',
    accent: '#FEF08A',
    short: { vi: 'VƯƠNG MIỆN', en: 'CROWN ★', ja: '王冠 ★', es: 'CORONA ★' },
  },
];

const CROWN_DOMAINS: WheelDomain[] = [
  'science',
  'history',
  'geography',
  'culture',
  'technology',
  'nature',
];

const SLICE_DEG = 360 / WHEEL_SLICES.length;
const OPTION_LETTERS = ['A', 'B', 'C', 'D'] as const;

interface CrownPlayer {
  id: number;
  name: string;
  crowns: WheelDomain[];
  charge: number; // 0..3; reaches 3 -> Crown Duel!
  correct: number;
  answered: number;
}

function polarToCartesian(cx: number, cy: number, r: number, angleDeg: number) {
  const rad = ((angleDeg - 90) * Math.PI) / 180;
  return { x: cx + r * Math.cos(rad), y: cy + r * Math.sin(rad) };
}

function buildSlicePath(cx: number, cy: number, r: number, startAngle: number, endAngle: number): string {
  const start = polarToCartesian(cx, cy, r, endAngle);
  const end = polarToCartesian(cx, cy, r, startAngle);
  const largeArc = endAngle - startAngle <= 180 ? '0' : '1';
  return `M ${cx} ${cy} L ${start.x} ${start.y} A ${r} ${r} 0 ${largeArc} 0 ${end.x} ${end.y} Z`;
}

export const CrownWheelArena: React.FC<CrownWheelArenaProps> = ({
  lang,
  questionPool,
  playerName,
  liteMode = false,
  onQuestionResult,
  onComplete,
  onExit,
}) => {
  const t = TRANSLATIONS[lang];
  const [phase, setPhase] = useState<'setup' | 'wheel' | 'pick_crown' | 'question' | 'summary'>('setup');
  const [playType, setPlayType] = useState<'solo' | 'duel'>('solo');
  const [p1Name, setP1Name] = useState(playerName || 'Player 1');
  const [p2Name, setP2Name] = useState(lang === 'vi' ? 'Người chơi 2' : 'Player 2');

  const [players, setPlayers] = useState<CrownPlayer[]>([]);
  const [turnIdx, setTurnIdx] = useState(0);
  const [soloHearts, setSoloHearts] = useState(3);
  const [rotationDeg, setRotationDeg] = useState(0);
  const [spinning, setSpinning] = useState(false);
  const [landedSlice, setLandedSlice] = useState<WheelSliceDef | null>(null);

  const [isCrownChallenge, setIsCrownChallenge] = useState(false);
  const [challengeDomain, setChallengeDomain] = useState<WheelDomain>('science');
  const [activeQuestion, setActiveQuestion] = useState<Question | null>(null);
  const [selectedOpt, setSelectedOpt] = useState<number | null>(null);
  const [revealed, setRevealed] = useState(false);
  const [timeLeft, setTimeLeft] = useState(20);
  const [usedQuestionIds, setUsedQuestionIds] = useState<Set<string>>(() => new Set());
  const [winnerIdx, setWinnerIdx] = useState<number | null>(null);

  const rafRef = useRef<number | null>(null);
  const completedRef = useRef(false);

  const activePlayer = players[turnIdx] ?? players[0];

  const pickQuestionForDomain = useCallback(
    (domain: WheelDomain, hardBias: boolean): Question => {
      const catPool = questionPool.filter((q) => q.category === domain && !usedQuestionIds.has(q.id));
      const fallbackCat = questionPool.filter((q) => q.category === domain);
      const source = catPool.length > 0 ? catPool : fallbackCat.length > 0 ? fallbackCat : questionPool;
      const preferred = hardBias
        ? source.filter((q) => q.difficulty >= 2)
        : source;
      const list = preferred.length > 0 ? preferred : source;
      const chosen = list[Math.floor(Math.random() * list.length)] ?? questionPool[0];
      setUsedQuestionIds((prev) => {
        const next = new Set(prev);
        next.add(chosen.id);
        return next;
      });
      return chosen;
    },
    [questionPool, usedQuestionIds]
  );

  const startGame = () => {
    voiceNarrator.unlockSpeaker();
    soundEngine.playClick();
    completedRef.current = false;
    setUsedQuestionIds(new Set());
    setSoloHearts(3);
    setWinnerIdx(null);
    setLandedSlice(null);
    setTurnIdx(0);

    if (playType === 'solo') {
      setPlayers([
        {
          id: 0,
          name: p1Name.trim() || playerName || 'Challenger',
          crowns: [],
          charge: 0,
          correct: 0,
          answered: 0,
        },
      ]);
    } else {
      setPlayers([
        {
          id: 0,
          name: p1Name.trim() || 'Player 1',
          crowns: [],
          charge: 0,
          correct: 0,
          answered: 0,
        },
        {
          id: 1,
          name: p2Name.trim() || 'Player 2',
          crowns: [],
          charge: 0,
          correct: 0,
          answered: 0,
        },
      ]);
    }
    setPhase('wheel');
  };

  useEffect(() => {
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      voiceNarrator.stop();
    };
  }, []);

  // Speak question when entering question phase
  useEffect(() => {
    if (phase === 'question' && activeQuestion) {
      voiceNarrator.speakQuestion(
        activeQuestion.text[lang],
        activeQuestion.options[lang],
        lang
      );
    }
    return () => {
      voiceNarrator.stop();
    };
  }, [phase, activeQuestion, lang]);

  const finishArena = useCallback(
    (finalPlayers: CrownPlayer[], winPlayerIndex: number | null) => {
      setWinnerIdx(winPlayerIndex);
      setPhase('summary');
      if (completedRef.current) return;
      completedRef.current = true;

      const primary = finalPlayers[0];
      const won = playType === 'solo' ? winPlayerIndex === 0 : winPlayerIndex !== null;
      const crownsEarned = primary?.crowns.length ?? 0;
      const goldEarned = Math.max(80, crownsEarned * 75 + (won ? 280 : 40));
      const xpEarned = Math.max(60, crownsEarned * 45 + (won ? 180 : 30));

      if (won) soundEngine.playVictory();
      onComplete({
        won,
        crownsEarned,
        correctCount: primary?.correct ?? 0,
        totalAnswered: Math.max(1, primary?.answered ?? 1),
        goldEarned,
        xpEarned,
        modeLabel: playType === 'solo' ? '6-Crown Wheel Solo' : '6-Crown Wheel 2P',
      });
    },
    [playType, onComplete]
  );

  const launchQuestion = useCallback(
    (domain: WheelDomain, crownMatch: boolean) => {
      const q = pickQuestionForDomain(domain, crownMatch);
      setChallengeDomain(domain);
      setIsCrownChallenge(crownMatch);
      setActiveQuestion(q);
      setSelectedOpt(null);
      setRevealed(false);
      setTimeLeft(crownMatch ? 22 : 18);
      setPhase('question');
    },
    [pickQuestionForDomain]
  );

  const handleSpinWheel = () => {
    if (spinning || !activePlayer) return;
    voiceNarrator.unlockSpeaker();
    soundEngine.playClick();
    setSpinning(true);
    setLandedSlice(null);

    const targetIdx = Math.floor(Math.random() * WHEEL_SLICES.length);
    const sliceCenter = targetIdx * SLICE_DEG + SLICE_DEG / 2;
    const desiredMod = (360 - sliceCenter + 360) % 360;
    const currentMod = ((rotationDeg % 360) + 360) % 360;
    const deltaMod = (desiredMod - currentMod + 360) % 360;
    const jitter = (Math.random() - 0.5) * (SLICE_DEG * 0.45);
    const extraSpins = 4 * 360;
    const startDeg = rotationDeg;
    const endDeg = startDeg + extraSpins + deltaMod + jitter;

    const durationMs = 2400;
    const startTime = performance.now();
    let lastTickSlice = Math.floor(startDeg / SLICE_DEG);

    const tick = (now: number) => {
      const elapsed = now - startTime;
      const progress = Math.min(1, elapsed / durationMs);
      const eased = 1 - Math.pow(1 - progress, 3);
      const currentDeg = startDeg + (endDeg - startDeg) * eased;
      setRotationDeg(currentDeg);

      const curSlice = Math.floor(currentDeg / SLICE_DEG);
      if (curSlice !== lastTickSlice) {
        lastTickSlice = curSlice;
        soundEngine.playWheelTick();
      }

      if (progress < 1) {
        rafRef.current = requestAnimationFrame(tick);
      } else {
        setSpinning(false);
        const landed = WHEEL_SLICES[targetIdx];
        setLandedSlice(landed);
        soundEngine.playMilestone();

        setTimeout(() => {
          if (landed.id === 'crown') {
            setPhase('pick_crown');
          } else {
            launchQuestion(landed.id, false);
          }
        }, 650);
      }
    };

    rafRef.current = requestAnimationFrame(tick);
  };

  const handleAnswer = useCallback(
    (optIdx: number) => {
      if (revealed || !activeQuestion || !activePlayer) return;
      setSelectedOpt(optIdx);
      setRevealed(true);
      const isCorrect = optIdx === activeQuestion.correctIndex;
      if (isCorrect) soundEngine.playCorrect();
      else soundEngine.playWrong();
      voiceNarrator.speakOutcome(isCorrect, lang);
      onQuestionResult?.(activeQuestion, isCorrect, optIdx);

      setPlayers((prev) =>
        prev.map((p, i) => {
          if (i !== turnIdx) return p;
          if (!isCorrect) {
            return { ...p, answered: p.answered + 1, charge: 0 };
          }
          if (isCrownChallenge) {
            const nextCrowns = p.crowns.includes(challengeDomain)
              ? p.crowns
              : [...p.crowns, challengeDomain];
            return {
              ...p,
              crowns: nextCrowns,
              charge: 0,
              correct: p.correct + 1,
              answered: p.answered + 1,
            };
          }
          return {
            ...p,
            charge: Math.min(3, p.charge + 1),
            correct: p.correct + 1,
            answered: p.answered + 1,
          };
        })
      );

      if (!isCorrect && playType === 'solo') {
        setSoloHearts((h) => Math.max(0, h - 1));
      }
    },
    [
      revealed,
      activeQuestion,
      activePlayer,
      lang,
      onQuestionResult,
      turnIdx,
      isCrownChallenge,
      challengeDomain,
      playType,
    ]
  );

  // Timer tick during question
  useEffect(() => {
    if (phase !== 'question' || revealed) return;
    if (timeLeft <= 0) {
      handleAnswer(-1);
      return;
    }
    const timer = setTimeout(() => setTimeLeft((s) => s - 1), 1000);
    return () => clearTimeout(timer);
  }, [phase, revealed, timeLeft, handleAnswer]);

  // Keyboard shortcuts 1-4 / A-D
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (phase !== 'question' || revealed) return;
      const k = e.key.toLowerCase();
      const map: Record<string, number> = { '1': 0, a: 0, '2': 1, b: 1, '3': 2, c: 2, '4': 3, d: 3 };
      if (k in map) {
        e.preventDefault();
        handleAnswer(map[k]);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [phase, revealed, handleAnswer]);

  const handleContinueAfterAnswer = () => {
    if (!activeQuestion || !activePlayer) return;
    voiceNarrator.stop();
    const isCorrect = selectedOpt === activeQuestion.correctIndex;

    // Check victory (all 6 crowns)
    if (activePlayer.crowns.length >= CROWN_DOMAINS.length) {
      finishArena(players, turnIdx);
      return;
    }

    // Check solo defeat (0 hearts)
    if (playType === 'solo' && !isCorrect && soloHearts <= 0) {
      finishArena(players, null);
      return;
    }

    // Check Crown Challenge unlock via 3-streak charge
    if (isCorrect && !isCrownChallenge && activePlayer.charge >= 3) {
      setPhase('pick_crown');
      return;
    }

    // In 2P duel, wrong answer passes turn
    if (!isCorrect && playType === 'duel') {
      setTurnIdx((prev) => (prev + 1) % players.length);
    }

    setLandedSlice(null);
    setPhase('wheel');
  };

  const missingDomains = useMemo(() => {
    if (!activePlayer) return CROWN_DOMAINS;
    return CROWN_DOMAINS.filter((d) => !activePlayer.crowns.includes(d));
  }, [activePlayer]);

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-6">
      <ConfettiBurst active={phase === 'summary' && winnerIdx !== null} liteMode={liteMode} />

      {/* Header Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-white/10">
        <button
          type="button"
          onClick={() => {
            voiceNarrator.stop();
            onExit();
          }}
          className="min-h-[42px] px-4 rounded-xl border border-white/15 bg-[#0E1A30] hover:bg-white/10 text-sm font-semibold text-slate-200 inline-flex items-center gap-2 whitespace-nowrap shrink-0"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>{lang === 'vi' ? 'Về sảnh chính' : 'Back to Hub'}</span>
        </button>

        <div className="flex items-center gap-2.5">
          <Crown className="w-5 h-5 text-[#E5B84B]" />
          <h1 className="font-display text-lg sm:text-2xl font-extrabold text-white">
            {lang === 'vi'
              ? 'Vòng Xoay Săn 6 Vương Miện'
              : lang === 'ja'
                ? '6つの王冠ルーレット決戦'
                : lang === 'es'
                  ? 'Ruleta de las 6 Coronas'
                  : '6-Crown Trivia Wheel'}
          </h1>
        </div>

        {phase !== 'setup' && playType === 'solo' && (
          <div className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-rose-500/35 bg-[#0E1A30] font-mono-num text-sm font-bold text-rose-300">
            {Array.from({ length: 3 }).map((_, idx) => (
              <Heart
                key={idx}
                className={`w-4 h-4 ${
                  idx < soloHearts ? 'fill-rose-400 text-rose-400' : 'text-slate-700'
                }`}
              />
            ))}
          </div>
        )}
      </div>

      {/* SETUP PHASE */}
      {phase === 'setup' && (
        <div className="rounded-3xl border border-white/15 bg-[#0E1A30] p-6 sm:p-8 space-y-6">
          <div className="space-y-2 max-w-2xl">
            <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-white">
              {lang === 'vi'
                ? 'Quay bánh xe 6 lĩnh vực · Chuỗi 3 câu mở Đấu Vương Miện'
                : 'Spin the 6-Domain Wheel · 3-Streak Unlocks Crown Battles'}
            </h2>
            <p className="text-sm text-slate-300 leading-relaxed">
              {lang === 'vi'
                ? 'Thu thập đủ 6 Vương Miện (Khoa học, Lịch sử, Địa lý, Văn hóa, Công nghệ, Tự nhiên). Trả lời đúng 3 câu liên tiếp hoặc quay trúng ô Vương Miện Vàng để chọn lĩnh vực tranh Vương Miện!'
                : 'Collect all 6 domain crowns (Science, History, Geography, Culture, Tech, Nature). Build a 3-answer streak or land on the Golden Crown slice to battle for any missing crown!'}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <button
              type="button"
              onClick={() => setPlayType('solo')}
              className={`p-5 rounded-2xl border text-left transition-all space-y-2 ${
                playType === 'solo'
                  ? 'border-[#E5B84B] bg-[#E5B84B]/12'
                  : 'border-white/10 bg-[#060D1C]/70 hover:border-white/25'
              }`}
            >
              <div className="flex items-center gap-2.5 text-[#F2C964] font-bold">
                <User className="w-5 h-5" />
                <span>{lang === 'vi' ? 'Chơi Đơn · Săn 6 Vương Miện (3 Tim)' : 'Solo Crown Hunt (3 Hearts)'}</span>
              </div>
              <p className="text-xs text-slate-300">
                {lang === 'vi'
                  ? 'Chinh phục trọn bộ 6 Vương Miện trước khi hết 3 trái tim để nhận thưởng lớn Vàng & Season XP.'
                  : 'Complete all 6 crowns before losing 3 hearts for massive Gold & Season XP rewards.'}
              </p>
            </button>

            <button
              type="button"
              onClick={() => setPlayType('duel')}
              className={`p-5 rounded-2xl border text-left transition-all space-y-2 ${
                playType === 'duel'
                  ? 'border-sky-400 bg-sky-500/12'
                  : 'border-white/10 bg-[#060D1C]/70 hover:border-white/25'
              }`}
            >
              <div className="flex items-center gap-2.5 text-sky-300 font-bold">
                <Users className="w-5 h-5" />
                <span>{lang === 'vi' ? 'Đấu Đôi 2 Người Trên 1 Máy' : '2-Player Pass & Play Duel'}</span>
              </div>
              <p className="text-xs text-slate-300">
                {lang === 'vi'
                  ? 'Đúng được quay tiếp, sai nhường lượt! Ai gom đủ 6 Vương Miện trước sẽ đăng quang.'
                  : 'Keep spinning while you answer right; miss and pass the wheel! First to 6 crowns wins.'}
              </p>
            </button>
          </div>

          {playType === 'duel' && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 rounded-2xl border border-white/10 bg-[#060D1C]/75 p-4">
              <input
                type="text"
                value={p1Name}
                maxLength={22}
                onChange={(e) => setP1Name(e.target.value)}
                placeholder="Player 1"
                className="h-11 px-3.5 rounded-xl bg-[#0E1A30] border border-white/15 text-sm text-white focus:outline-none focus:border-[#E5B84B]"
              />
              <input
                type="text"
                value={p2Name}
                maxLength={22}
                onChange={(e) => setP2Name(e.target.value)}
                placeholder="Player 2"
                className="h-11 px-3.5 rounded-xl bg-[#0E1A30] border border-white/15 text-sm text-white focus:outline-none focus:border-sky-400"
              />
            </div>
          )}

          <button
            type="button"
            onClick={startGame}
            className="min-h-[50px] px-7 rounded-2xl bg-[#E5B84B] hover:bg-[#F2C964] text-[#060D1C] font-display font-extrabold text-base inline-flex items-center gap-2.5 shadow-lg transition-colors whitespace-nowrap"
          >
            <Sparkles className="w-5 h-5" />
            <span>{lang === 'vi' ? 'Bắt đầu Vòng Xoay Vương Miện' : 'Launch 6-Crown Wheel'}</span>
          </button>
        </div>
      )}

      {/* PLAYER CROWN TRACKERS */}
      {phase !== 'setup' && (
        <div className={`grid gap-4 ${players.length === 2 ? 'grid-cols-1 md:grid-cols-2' : 'grid-cols-1'}`}>
          {players.map((p, idx) => {
            const isActive = idx === turnIdx && phase !== 'summary';
            return (
              <div
                key={p.id}
                className={`rounded-2xl border p-4 space-y-3 transition-colors ${
                  isActive
                    ? 'border-[#E5B84B] bg-[#132340]'
                    : 'border-white/10 bg-[#0E1A30]'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 min-w-0">
                    <span className="font-display font-bold text-base text-white truncate">{p.name}</span>
                    {isActive && players.length > 1 && (
                      <span className="text-xs font-semibold text-[#F2C964] whitespace-nowrap">
                        · {lang === 'vi' ? 'Lượt quay' : 'Active Turn'}
                      </span>
                    )}
                  </div>
                  <span className="font-mono-num text-sm font-bold text-[#F2C964]">
                    {p.crowns.length}/6 👑
                  </span>
                </div>

                {/* 6 Domain Crown Slots */}
                <div className="grid grid-cols-6 gap-1.5">
                  {CROWN_DOMAINS.map((dom) => {
                    const owned = p.crowns.includes(dom);
                    const slice = WHEEL_SLICES.find((s) => s.id === dom)!;
                    return (
                      <div
                        key={dom}
                        className={`rounded-lg border px-1.5 py-2 text-center transition-all ${
                          owned
                            ? 'bg-[#E5B84B]/18 border-[#E5B84B] text-[#F2C964]'
                            : 'bg-[#060D1C] border-white/8 text-slate-500'
                        }`}
                      >
                        <Crown
                          className={`w-4 h-4 mx-auto ${
                            owned ? 'text-[#F2C964] fill-[#F2C964]' : 'text-slate-700'
                          }`}
                        />
                        <div className="text-[10px] font-medium truncate mt-1">
                          {slice.short[lang]}
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* 3-Step Crown Charge Meter */}
                <div className="flex items-center justify-between gap-3 text-xs text-slate-400">
                  <span>{lang === 'vi' ? 'Nạp Vương Miện' : 'Crown Meter'}</span>
                  <div className="flex items-center gap-1.5">
                    {[1, 2, 3].map((step) => (
                      <div
                        key={step}
                        className={`h-2 w-8 rounded-full transition-colors ${
                          p.charge >= step ? 'bg-[#E5B84B]' : 'bg-white/10'
                        }`}
                      />
                    ))}
                    <span className="font-mono-num text-[11px] text-slate-300 ml-1">{p.charge}/3</span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* WHEEL SPIN STAGE */}
      {phase === 'wheel' && activePlayer && (
        <div className="rounded-3xl border border-white/15 bg-[#0E1A30] p-6 sm:p-8 flex flex-col items-center gap-6">
          <div className="text-center space-y-1">
            <div className="text-xs font-semibold text-[#F2C964]">
              {activePlayer.name} · {lang === 'vi' ? 'Quay để chọn chủ đề câu hỏi' : 'Spin to select your next category'}
            </div>
            {landedSlice && (
              <div className="font-display text-xl font-extrabold text-white">
                {landedSlice.short[lang]}
              </div>
            )}
          </div>

          <div className="relative w-72 h-72 sm:w-80 sm:h-80 flex items-center justify-center">
            {/* Top Pointer */}
            <div
              className="absolute -top-2.5 left-1/2 -translate-x-1/2 z-20"
              aria-hidden="true"
            >
              <svg width="28" height="32" viewBox="0 0 28 32">
                <polygon points="14,30 2,4 26,4" fill="#F2C964" stroke="#060D1C" strokeWidth="2.5" />
              </svg>
            </div>

            <svg
              viewBox="0 0 320 320"
              className="w-full h-full drop-shadow-2xl"
              style={{ transform: `rotate(${rotationDeg}deg)` }}
            >
              <circle cx="160" cy="160" r="154" fill="#060D1C" stroke="#E5B84B" strokeWidth="4" />
              {WHEEL_SLICES.map((slice, idx) => {
                const startA = idx * SLICE_DEG;
                const endA = startA + SLICE_DEG;
                const midA = startA + SLICE_DEG / 2;
                const labelPos = polarToCartesian(160, 160, 102, midA);
                return (
                  <g key={slice.id}>
                    <path
                      d={buildSlicePath(160, 160, 148, startA, endA)}
                      fill={slice.fill}
                      stroke="#060D1C"
                      strokeWidth="2.5"
                    />
                    <text
                      x={labelPos.x}
                      y={labelPos.y}
                      fill={slice.accent}
                      fontSize="11.5"
                      fontWeight="800"
                      textAnchor="middle"
                      dominantBaseline="middle"
                      transform={`rotate(${midA}, ${labelPos.x}, ${labelPos.y})`}
                    >
                      {slice.short[lang]}
                    </text>
                  </g>
                );
              })}
              <circle cx="160" cy="160" r="30" fill="#060D1C" stroke="#F2C964" strokeWidth="3.5" />
              <text
                x="160"
                y="164"
                textAnchor="middle"
                fill="#F2C964"
                fontSize="14"
                fontWeight="800"
              >
                👑
              </text>
            </svg>
          </div>

          <button
            type="button"
            disabled={spinning}
            onClick={handleSpinWheel}
            className="min-h-[50px] px-9 rounded-2xl bg-[#E5B84B] hover:bg-[#F2C964] disabled:opacity-50 text-[#060D1C] font-display font-extrabold text-base inline-flex items-center gap-2 transition-colors whitespace-nowrap"
          >
            <Sparkles className="w-5 h-5" />
            <span>
              {spinning
                ? lang === 'vi'
                  ? 'Đang quay bánh xe...'
                  : 'Spinning...'
                : lang === 'vi'
                  ? 'Quay Bánh Xe Chủ Đề'
                  : 'Spin the Wheel'}
            </span>
          </button>
        </div>
      )}

      {/* PICK CROWN DOMAIN PHASE */}
      {phase === 'pick_crown' && activePlayer && (
        <div className="rounded-3xl border-2 border-[#E5B84B] bg-[#0E1A30] p-6 sm:p-8 space-y-6 text-center">
          <div className="space-y-2">
            <Crown className="w-11 h-11 text-[#F2C964] mx-auto" />
            <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-white">
              {lang === 'vi' ? 'THỬ THÁCH TRANH VƯƠNG MIỆN!' : 'CROWN CHALLENGE UNLOCKED!'}
            </h2>
            <p className="text-sm text-slate-300">
              {lang === 'vi'
                ? `${activePlayer.name}, hãy chọn 1 lĩnh vực bạn chưa có để đấu câu hỏi giành Vương Miện:`
                : `${activePlayer.name}, pick a missing domain to battle for its Crown:`}
            </p>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 max-w-2xl mx-auto">
            {missingDomains.map((dom) => {
              const slice = WHEEL_SLICES.find((s) => s.id === dom)!;
              return (
                <button
                  key={dom}
                  type="button"
                  onClick={() => {
                    soundEngine.playClick();
                    launchQuestion(dom, true);
                  }}
                  className="min-h-[64px] px-4 py-3 rounded-2xl border border-[#E5B84B]/45 bg-[#060D1C] hover:bg-[#E5B84B]/15 hover:border-[#E5B84B] transition-all flex flex-col items-center justify-center gap-1"
                >
                  <Crown className="w-5 h-5 text-[#F2C964]" />
                  <span className="font-display font-bold text-sm text-white">
                    {t.categories[dom]}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* QUESTION PHASE */}
      {phase === 'question' && activeQuestion && activePlayer && (
        <div className="rounded-3xl border border-white/15 bg-[#0E1A30] p-5 sm:p-8 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2 text-xs sm:text-sm font-bold">
              <span className="text-[#F2C964]">{t.categories[challengeDomain]}</span>
              <span className="text-slate-500">·</span>
              <span className={isCrownChallenge ? 'text-amber-300' : 'text-slate-300'}>
                {isCrownChallenge
                  ? lang === 'vi'
                    ? 'Câu Tranh Vương Miện 👑'
                    : 'Crown Battle 👑'
                  : activePlayer.name}
              </span>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() =>
                  voiceNarrator.speakQuestion(
                    activeQuestion.text[lang],
                    activeQuestion.options[lang],
                    lang
                  )
                }
                className="min-h-[38px] px-3 rounded-xl border border-white/15 bg-white/5 hover:bg-white/10 text-xs font-semibold text-slate-200 inline-flex items-center gap-1.5 whitespace-nowrap"
              >
                <Volume2 className="w-3.5 h-3.5 text-[#E5B84B]" />
                <span>MC</span>
              </button>
              <span
                className={`font-mono-num text-sm font-extrabold px-3 py-1.5 rounded-xl border ${
                  timeLeft <= 5
                    ? 'border-rose-500/60 bg-rose-500/15 text-rose-300'
                    : 'border-white/15 bg-[#060D1C] text-white'
                }`}
              >
                {timeLeft}s
              </span>
            </div>
          </div>

          {activeQuestion.visual && <QuestionVisual visual={activeQuestion.visual} lang={lang} />}

          <h2 className="font-display text-xl sm:text-2xl font-bold text-white leading-snug">
            {activeQuestion.text[lang]}
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {activeQuestion.options[lang].map((opt, idx) => {
              const isCorrect = idx === activeQuestion.correctIndex;
              const isPicked = idx === selectedOpt;
              let cls =
                'border-white/15 bg-[#060D1C]/80 hover:border-[#E5B84B] hover:bg-[#13254A] text-white';
              if (revealed) {
                if (isCorrect) cls = 'border-emerald-400 bg-emerald-500/20 text-emerald-100';
                else if (isPicked) cls = 'border-rose-400 bg-rose-500/20 text-rose-100';
                else cls = 'border-white/10 bg-[#060D1C]/40 text-slate-400';
              }
              return (
                <button
                  key={idx}
                  type="button"
                  disabled={revealed}
                  onClick={() => handleAnswer(idx)}
                  className={`min-h-[54px] px-4 py-3 rounded-2xl border text-left transition-all flex items-center justify-between gap-3 ${cls}`}
                >
                  <span className="flex items-center gap-3 min-w-0">
                    <span className="w-8 h-8 rounded-lg bg-white/10 font-mono-num font-bold text-xs flex items-center justify-center shrink-0">
                      {OPTION_LETTERS[idx]}
                    </span>
                    <span className="text-sm sm:text-base font-medium">{opt}</span>
                  </span>
                  {revealed && isCorrect && <Check className="w-5 h-5 text-emerald-400 shrink-0" />}
                  {revealed && isPicked && !isCorrect && <X className="w-5 h-5 text-rose-400 shrink-0" />}
                </button>
              );
            })}
          </div>

          {revealed && (
            <div className="rounded-2xl border border-white/10 bg-[#060D1C]/90 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                {activeQuestion.explanation[lang]}
              </p>
              <button
                type="button"
                onClick={handleContinueAfterAnswer}
                className="min-h-[44px] px-6 rounded-xl bg-[#E5B84B] hover:bg-[#F2C964] text-[#060D1C] font-bold text-sm whitespace-nowrap shrink-0"
              >
                {lang === 'vi' ? 'Tiếp tục' : 'Continue'}
              </button>
            </div>
          )}
        </div>
      )}

      {/* SUMMARY PHASE */}
      {phase === 'summary' && (
        <div className="rounded-3xl border border-[#E5B84B]/45 bg-[#0E1A30] p-6 sm:p-8 text-center space-y-6 max-w-xl mx-auto">
          <Trophy className="w-12 h-12 text-[#F2C964] mx-auto" />
          <div className="space-y-1.5">
            <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-white">
              {winnerIdx !== null
                ? `${players[winnerIdx]?.name} ${
                    lang === 'vi' ? 'Chinh Phục Trọn Bộ 6 Vương Miện!' : 'Collected All 6 Crowns!'
                  }`
                : lang === 'vi'
                  ? 'Hết Tim! Hẹn Lượt Săn Vương Miện Sau'
                  : 'Out of Hearts! Try Again'}
            </h2>
            <p className="text-sm text-slate-300 font-mono-num">
              {players
                .map((p) => `${p.name}: ${p.crowns.length}/6 👑 (${p.correct}/${p.answered})`)
                .join(' · ')}
            </p>
          </div>

          <div className="flex flex-wrap justify-center gap-3 pt-2">
            <button
              type="button"
              onClick={() => {
                const champ = winnerIdx !== null ? players[winnerIdx] : players[0];
                void downloadOrShareWinnerCard(
                  {
                    lang,
                    playerName: champ?.name || playerName,
                    modeTitle:
                      lang === 'vi' ? 'VÒNG XOAY SĂN 6 VƯƠNG MIỆN' : '6-CROWN TRIVIA WHEEL',
                    headline:
                      winnerIdx !== null
                        ? lang === 'vi'
                          ? 'CHINH PHỤC TRỌN 6 VƯƠNG MIỆN'
                          : '6-CROWN GRAND CHAMPION'
                        : lang === 'vi'
                          ? 'THÀNH TÍCH SĂN VƯƠNG MIỆN'
                          : 'CROWN HUNT RESULT',
                    scoreValue: `${champ?.crowns.length ?? 0}/6 👑`,
                    stats: [
                      {
                        label: lang === 'vi' ? 'Câu đúng' : 'Correct',
                        value: `${champ?.correct ?? 0}/${champ?.answered ?? 0}`,
                      },
                      {
                        label: lang === 'vi' ? 'Chế độ' : 'Mode',
                        value: playType === 'solo' ? 'Solo 3♥' : '2P Duel',
                      },
                      {
                        label: lang === 'vi' ? 'Lĩnh vực' : 'Domains',
                        value: '6',
                      },
                    ],
                    accentHex: '#E5B84B',
                  },
                  'trieu-phu-6crowns'
                );
              }}
              className="min-h-[46px] px-5 rounded-xl border border-[#E5B84B]/45 bg-[#E5B84B]/12 hover:bg-[#E5B84B]/22 text-[#F2C964] font-bold text-sm inline-flex items-center gap-2 whitespace-nowrap"
            >
              <Download className="w-4 h-4" />
              <span>{lang === 'vi' ? 'Tải Thẻ PNG' : 'Winner Card PNG'}</span>
            </button>
            <button
              type="button"
              onClick={startGame}
              className="min-h-[46px] px-6 rounded-xl bg-[#E5B84B] hover:bg-[#F2C964] text-[#060D1C] font-bold text-sm inline-flex items-center gap-2 whitespace-nowrap"
            >
              <RotateCcw className="w-4 h-4" />
              <span>{lang === 'vi' ? 'Chơi ván mới' : 'Play Again'}</span>
            </button>
            <button
              type="button"
              onClick={onExit}
              className="min-h-[46px] px-5 rounded-xl border border-white/15 bg-white/5 hover:bg-white/10 text-white font-semibold text-sm whitespace-nowrap"
            >
              {lang === 'vi' ? 'Về sảnh chính' : 'Back to Hub'}
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
