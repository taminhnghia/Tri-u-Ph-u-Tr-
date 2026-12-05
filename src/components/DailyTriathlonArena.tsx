import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  Award,
  CheckCircle2,
  Clock,
  Coins,
  Flame,
  ListOrdered,
  RotateCcw,
  Sparkles,
  Trophy,
  XCircle,
  Zap,
} from 'lucide-react';
import { getTodayUtcDateKey } from '../data/achievements.ts';
import { ALL_QUESTIONS } from '../data/questions.ts';
import { CHRONOLOGY_ROUNDS } from '../data/wave10Modes.ts';
import { soundEngine } from '../lib/soundEngine.ts';
import type {
  ChronologyItem,
  DailyTriathlonMedal,
  DailyTriathlonRecord,
  Language,
  Question,
} from '../types/game.ts';

interface DailyTriathlonArenaProps {
  lang: Language;
  todayRecord: DailyTriathlonRecord;
  onExit: () => void;
  onComplete: (summary: {
    score: number;
    medal: DailyTriathlonMedal;
    correctCount: number;
    totalTasks: number;
    goldEarned: number;
    xpEarned: number;
  }) => void;
}

const OPTION_LETTERS = ['A', 'B', 'C', 'D'] as const;
const OPTION_SHAPES = ['●', '▲', '■', '◆'] as const;
const STAGE1_SECONDS = 14;

function seededRandom(seedStr: string): () => number {
  let h = 2166136261 >>> 0;
  for (let i = 0; i < seedStr.length; i++) {
    h ^= seedStr.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return () => {
    h += 0x6d2b79f5;
    let t = Math.imul(h ^ (h >>> 15), 1 | h);
    t ^= t + Math.imul(t ^ (t >>> 7), 61 | t);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function seededPick<T>(arr: readonly T[], count: number, rand: () => number): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy.slice(0, count);
}

function computeMedal(score: number): DailyTriathlonMedal {
  if (score >= 1750) return 'diamond';
  if (score >= 1250) return 'gold';
  if (score >= 800) return 'silver';
  return 'bronze';
}

function computeRewards(medal: DailyTriathlonMedal): { gold: number; xp: number } {
  switch (medal) {
    case 'diamond':
      return { gold: 340, xp: 160 };
    case 'gold':
      return { gold: 240, xp: 120 };
    case 'silver':
      return { gold: 160, xp: 90 };
    default:
      return { gold: 100, xp: 60 };
  }
}

const UI_TEXT: Record<
  Language,
  {
    title: string;
    subtitle: string;
    backHome: string;
    stage1: string;
    stage2: string;
    stage3: string;
    scoreLabel: string;
    todaySeed: string;
    alreadyMedal: string;
    nextStage: string;
    lockOrder: string;
    resetOrder: string;
    wagerPrompt: string;
    wagerDesc: string;
    lockWager: string;
    finalQuestion: string;
    finishTitle: string;
    goldEarned: string;
    xpEarned: string;
    playAgain: string;
    correct: string;
    wrong: string;
    medals: Record<DailyTriathlonMedal, string>;
  }
> = {
  vi: {
    title: 'Ba Môn Phối Hợp Hàng Ngày',
    subtitle: 'Chặng 1: 5 câu Tốc Độ → Chặng 2: Xếp Thứ Tự → Chặng 3: Đặt Cược Chung Kết',
    backHome: 'Về sảnh',
    stage1: 'Chặng 1 · Tốc Độ',
    stage2: 'Chặng 2 · Thứ Tự',
    stage3: 'Chặng 3 · Cược Lớn',
    scoreLabel: 'Điểm Triathlon',
    todaySeed: 'Đề chung toàn cầu ngày',
    alreadyMedal: 'Huy chương hôm nay',
    nextStage: 'Tiếp tục',
    lockOrder: 'Chốt thứ tự',
    resetOrder: 'Xếp lại',
    wagerPrompt: 'Chọn mức cược cho câu Chung Kết',
    wagerDesc: 'Trả lời đúng cộng đủ điểm cược. Sai chỉ trừ một nửa điểm cược.',
    lockWager: 'Vào câu Chung Kết',
    finalQuestion: 'Câu Hỏi Chung Kết · Cược',
    finishTitle: 'Hoàn thành Triathlon hôm nay!',
    goldEarned: 'Vàng thưởng',
    xpEarned: 'XP Mùa',
    playAgain: 'Chơi lại để phá điểm',
    correct: 'Chính xác!',
    wrong: 'Chưa chính xác',
    medals: {
      none: 'Chưa có',
      bronze: 'Huy chương Đồng',
      silver: 'Huy chương Bạc',
      gold: 'Huy chương Vàng',
      diamond: 'Huy chương Kim Cương',
    },
  },
  en: {
    title: 'Daily Medley Triathlon',
    subtitle: 'Stage 1: 5 Speed Blitz → Stage 2: Chronology → Stage 3: Final Wager',
    backHome: 'Back to Hub',
    stage1: 'Stage 1 · Speed',
    stage2: 'Stage 2 · Order',
    stage3: 'Stage 3 · Wager',
    scoreLabel: 'Triathlon Score',
    todaySeed: 'Daily global seed',
    alreadyMedal: "Today's Medal",
    nextStage: 'Continue',
    lockOrder: 'Lock Order',
    resetOrder: 'Reset',
    wagerPrompt: 'Choose Your Final Wager',
    wagerDesc: 'Win to add your full wager. Miss and you lose only half the wager.',
    lockWager: 'Reveal Final Question',
    finalQuestion: 'Final Wager Question · Stake',
    finishTitle: 'Daily Triathlon Complete!',
    goldEarned: 'Gold Bonus',
    xpEarned: 'Season XP',
    playAgain: 'Retry for Higher Score',
    correct: 'Correct!',
    wrong: 'Not quite',
    medals: {
      none: 'None',
      bronze: 'Bronze Medal',
      silver: 'Silver Medal',
      gold: 'Gold Medal',
      diamond: 'Diamond Medal',
    },
  },
  ja: {
    title: 'デイリー・トライアスロン',
    subtitle: '第1: スピード5問 → 第2: 年代並べ替え → 第3: 決勝ベット',
    backHome: 'ホームへ',
    stage1: '第1 · スピード',
    stage2: '第2 · 並べ替え',
    stage3: '第3 · 決勝ベット',
    scoreLabel: 'スコア',
    todaySeed: '本日の共通問題',
    alreadyMedal: '本日のメダル',
    nextStage: '次へ進む',
    lockOrder: '順番を確定',
    resetOrder: 'やり直す',
    wagerPrompt: '決勝問題のベット額を選択',
    wagerDesc: '正解で全額加算、不正解はベット額の半分のみ減点。',
    lockWager: '決勝問題へ',
    finalQuestion: '決勝問題 · ベット',
    finishTitle: 'デイリー・トライアスロン完走！',
    goldEarned: '獲得ゴールド',
    xpEarned: 'シーズンXP',
    playAgain: 'ハイスコア再挑戦',
    correct: '正解！',
    wrong: '不正解',
    medals: {
      none: 'なし',
      bronze: 'ブロンズメダル',
      silver: 'シルバーメダル',
      gold: 'ゴールドメダル',
      diamond: 'ダイヤモンドメダル',
    },
  },
  es: {
    title: 'Triatlón Diario',
    subtitle: 'Etapa 1: 5 Rápidas → Etapa 2: Cronología → Etapa 3: Apuesta Final',
    backHome: 'Volver',
    stage1: 'Etapa 1 · Veloz',
    stage2: 'Etapa 2 · Orden',
    stage3: 'Etapa 3 · Apuesta',
    scoreLabel: 'Puntos Triatlón',
    todaySeed: 'Desafío global del día',
    alreadyMedal: 'Medalla de hoy',
    nextStage: 'Continuar',
    lockOrder: 'Confirmar orden',
    resetOrder: 'Reiniciar',
    wagerPrompt: 'Elige tu apuesta final',
    wagerDesc: 'Si aciertas sumas tu apuesta completa. Si fallas pierdes la mitad.',
    lockWager: 'Ver pregunta final',
    finalQuestion: 'Pregunta Final · Apuesta',
    finishTitle: '¡Triatlón Diario completado!',
    goldEarned: 'Oro ganado',
    xpEarned: 'XP Temporada',
    playAgain: 'Reintentar récord',
    correct: '¡Correcto!',
    wrong: 'Incorrecto',
    medals: {
      none: 'Ninguna',
      bronze: 'Medalla de Bronce',
      silver: 'Medalla de Plata',
      gold: 'Medalla de Oro',
      diamond: 'Medalla de Diamante',
    },
  },
};

export const DailyTriathlonArena: React.FC<DailyTriathlonArenaProps> = ({
  lang,
  todayRecord,
  onExit,
  onComplete,
}) => {
  const ui = UI_TEXT[lang];
  const dateKey = useMemo(() => getTodayUtcDateKey(), []);

  // Deterministic daily bundle
  const dailyBundle = useMemo(() => {
    const rand = seededRandom(`triathlon-${dateKey}`);
    const easyMed = ALL_QUESTIONS.filter((q) => q.difficulty <= 2);
    const hardPool = ALL_QUESTIONS.filter((q) => q.difficulty === 3);
    const blitzQuestions = seededPick(easyMed, 5, rand);
    const chronoRound = seededPick(CHRONOLOGY_ROUNDS, 1, rand)[0];
    const finalQuestion = seededPick(hardPool.length > 0 ? hardPool : ALL_QUESTIONS, 1, rand)[0];
    let chronoPool: ChronologyItem[] = seededPick(chronoRound.items, 4, rand);
    if (chronoPool.every((it, idx) => it.rank === idx + 1)) {
      chronoPool = [chronoPool[1], chronoPool[0], chronoPool[3], chronoPool[2]];
    }
    return { blitzQuestions, chronoRound, chronoPool, finalQuestion };
  }, [dateKey]);

  const [stage, setStage] = useState<'stage1' | 'stage2' | 'wager_pick' | 'stage3' | 'summary'>('stage1');
  const [score, setScore] = useState(0);
  const [correctCount, setCorrectCount] = useState(0);

  // Stage 1 state
  const [s1Index, setS1Index] = useState(0);
  const [s1TimeLeft, setS1TimeLeft] = useState(STAGE1_SECONDS);
  const [s1Choice, setS1Choice] = useState<number | null>(null);

  // Stage 2 state
  const [s2OrderedIds, setS2OrderedIds] = useState<string[]>([]);
  const [s2Revealed, setS2Revealed] = useState(false);
  const [s2Matches, setS2Matches] = useState(0);

  // Stage 3 state
  const [wagerAmount, setWagerAmount] = useState(200);
  const [s3Choice, setS3Choice] = useState<number | null>(null);

  const currentS1Question: Question = dailyBundle.blitzQuestions[s1Index];

  // Stage 1 countdown timer
  useEffect(() => {
    if (stage !== 'stage1' || s1Choice !== null) return;
    if (s1TimeLeft <= 0) {
      soundEngine.playWrong();
      setS1Choice(-1);
      return;
    }
    const timer = window.setTimeout(() => {
      setS1TimeLeft((t) => t - 1);
      if (s1TimeLeft <= 4) soundEngine.playTick(true);
    }, 1000);
    return () => window.clearTimeout(timer);
  }, [stage, s1Choice, s1TimeLeft]);

  // Keyboard 1-4 shortcuts for Stage 1 & Stage 3
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      const idx = ['1', '2', '3', '4'].indexOf(e.key);
      if (idx === -1) return;
      if (stage === 'stage1' && s1Choice === null) {
        handleS1Answer(idx);
      } else if (stage === 'stage3' && s3Choice === null) {
        handleS3Answer(idx);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  });

  const handleS1Answer = (idx: number) => {
    if (s1Choice !== null) return;
    setS1Choice(idx);
    const isRight = idx === currentS1Question.correctIndex;
    if (isRight) {
      const gained = 120 + s1TimeLeft * 12;
      setScore((prev) => prev + gained);
      setCorrectCount((prev) => prev + 1);
      soundEngine.playCorrect();
    } else {
      soundEngine.playWrong();
    }
  };

  const handleS1Next = () => {
    if (s1Index + 1 < dailyBundle.blitzQuestions.length) {
      setS1Index((i) => i + 1);
      setS1TimeLeft(STAGE1_SECONDS);
      setS1Choice(null);
    } else {
      setStage('stage2');
    }
  };

  const handleS2Submit = () => {
    if (s2Revealed || s2OrderedIds.length !== 4) return;
    let matches = 0;
    s2OrderedIds.forEach((id, idx) => {
      const item = dailyBundle.chronoRound.items.find((x) => x.id === id);
      if (item && item.rank === idx + 1) matches += 1;
    });
    setS2Matches(matches);
    const gained = matches === 4 ? 420 : matches * 85;
    setScore((prev) => prev + gained);
    if (matches === 4) {
      setCorrectCount((prev) => prev + 1);
      soundEngine.playMilestone();
    } else if (matches >= 2) {
      soundEngine.playCorrect();
    } else {
      soundEngine.playWrong();
    }
    setS2Revealed(true);
  };

  const handleEnterWager = () => {
    const base = Math.max(200, score);
    setWagerAmount(Math.round(base * 0.5));
    setStage('wager_pick');
  };

  const handleS3Answer = (idx: number) => {
    if (s3Choice !== null) return;
    setS3Choice(idx);
    const isRight = idx === dailyBundle.finalQuestion.correctIndex;
    const finalScore = isRight
      ? score + wagerAmount
      : Math.max(0, score - Math.round(wagerAmount * 0.5));
    const finalCorrect = correctCount + (isRight ? 1 : 0);
    setScore(finalScore);
    setCorrectCount(finalCorrect);
    if (isRight) {
      soundEngine.playVictory();
    } else {
      soundEngine.playWrong();
    }
  };

  const handleFinishTriathlon = () => {
    const medal = computeMedal(score);
    const { gold, xp } = computeRewards(medal);
    setStage('summary');
    onComplete({
      score,
      medal,
      correctCount,
      totalTasks: 7,
      goldEarned: gold,
      xpEarned: xp,
    });
  };

  const handleRetry = () => {
    setStage('stage1');
    setScore(0);
    setCorrectCount(0);
    setS1Index(0);
    setS1TimeLeft(STAGE1_SECONDS);
    setS1Choice(null);
    setS2OrderedIds([]);
    setS2Revealed(false);
    setS2Matches(0);
    setS3Choice(null);
  };

  const currentStageNum = stage === 'stage1' ? 1 : stage === 'stage2' ? 2 : 3;

  return (
    <div className="mx-auto max-w-3xl px-4 py-4 sm:py-6">
      {/* Top Bar */}
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={onExit}
          className="inline-flex min-h-[40px] items-center gap-1.5 whitespace-nowrap rounded-xl border border-white/10 bg-white/5 px-3.5 py-2 text-sm font-medium text-slate-200 hover:bg-white/10"
        >
          <ArrowLeft className="h-4 w-4" />
          {ui.backHome}
        </button>

        <div className="flex items-center gap-3 text-xs sm:text-sm">
          <span className="font-mono-num text-amber-300">
            {ui.scoreLabel}: <strong>{score.toLocaleString()}</strong>
          </span>
          <span className="text-slate-600">·</span>
          <span className="font-mono-num text-slate-400">
            {dateKey}
          </span>
        </div>
      </div>

      {/* Stage Stepper */}
      <div className="mb-4 grid grid-cols-3 gap-2">
        {[
          { num: 1, label: ui.stage1, icon: Zap },
          { num: 2, label: ui.stage2, icon: ListOrdered },
          { num: 3, label: ui.stage3, icon: Flame },
        ].map(({ num, label, icon: Icon }) => {
          const active = currentStageNum === num && stage !== 'summary';
          const done = currentStageNum > num || stage === 'summary';
          return (
            <div
              key={num}
              className={`flex items-center justify-center gap-1.5 rounded-2xl border px-3 py-2 text-xs font-bold transition ${
                active
                  ? 'border-amber-400/50 bg-amber-400/15 text-amber-200'
                  : done
                    ? 'border-emerald-400/35 bg-emerald-500/10 text-emerald-300'
                    : 'border-white/10 bg-[#0C1832] text-slate-500'
              }`}
            >
              <Icon className="h-3.5 w-3.5 shrink-0" />
              <span className="truncate">{label}</span>
            </div>
          );
        })}
      </div>

      {/* Main Content Card */}
      <div className="rounded-3xl border border-white/10 bg-[#0C1832] p-5 shadow-2xl sm:p-6">
        {stage === 'stage1' && (
          <div>
            <div className="mb-4 flex items-center justify-between text-xs sm:text-sm">
              <span className="font-semibold text-amber-300">
                {ui.stage1} · {s1Index + 1}/5
              </span>
              <span
                className={`font-mono-num inline-flex items-center gap-1.5 font-bold ${
                  s1TimeLeft <= 4 ? 'text-rose-400' : 'text-cyan-300'
                }`}
              >
                <Clock className="h-4 w-4" />
                {s1TimeLeft}s
              </span>
            </div>

            <h2 className="question-text-lg font-display text-lg font-bold leading-snug text-white sm:text-2xl">
              {currentS1Question.text[lang]}
            </h2>

            <div className="mt-5 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              {currentS1Question.options[lang].map((opt, idx) => {
                const isSelected = s1Choice === idx;
                const isCorrect = idx === currentS1Question.correctIndex;
                let cls = 'border-white/15 bg-slate-900/80 text-white hover:border-amber-400/50';
                if (s1Choice !== null) {
                  if (isCorrect) cls = 'border-emerald-400 bg-emerald-500/20 text-emerald-100';
                  else if (isSelected) cls = 'border-rose-400 bg-rose-500/20 text-rose-100';
                  else cls = 'border-white/10 bg-slate-900/40 text-slate-500';
                }
                return (
                  <button
                    key={idx}
                    type="button"
                    disabled={s1Choice !== null}
                    onClick={() => handleS1Answer(idx)}
                    className={`option-text-lg flex min-h-[54px] items-center gap-3 rounded-2xl border px-4 py-3 text-left text-sm font-semibold transition ${cls}`}
                  >
                    <span className="font-mono-num flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-slate-950/70 text-xs font-bold text-amber-300">
                      {OPTION_LETTERS[idx]}
                    </span>
                    <span className="cb-shape-badge text-xs text-cyan-300">{OPTION_SHAPES[idx]}</span>
                    <span className="flex-1">{opt}</span>
                  </button>
                );
              })}
            </div>

            {s1Choice !== null && (
              <div className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-white/10 bg-slate-950/60 p-4">
                <div className="flex-1 text-sm text-slate-300">
                  <strong
                    className={
                      s1Choice === currentS1Question.correctIndex ? 'text-emerald-300' : 'text-rose-300'
                    }
                  >
                    {s1Choice === currentS1Question.correctIndex ? ui.correct : ui.wrong}
                  </strong>{' '}
                  {currentS1Question.explanation[lang]}
                </div>
                <button
                  type="button"
                  onClick={handleS1Next}
                  className="inline-flex min-h-[42px] items-center gap-2 whitespace-nowrap rounded-xl bg-gradient-to-r from-amber-400 to-orange-500 px-5 py-2 text-sm font-bold text-slate-950"
                >
                  {ui.nextStage}
                </button>
              </div>
            )}
          </div>
        )}

        {stage === 'stage2' && (
          <div>
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <div>
                <div className="text-xs font-semibold uppercase tracking-wider text-amber-300">
                  {dailyBundle.chronoRound.directionLabel[lang]}
                </div>
                <h2 className="font-display mt-1 text-xl font-bold text-white">
                  {dailyBundle.chronoRound.title[lang]}
                </h2>
              </div>
              {!s2Revealed && s2OrderedIds.length > 0 && (
                <button
                  type="button"
                  onClick={() => setS2OrderedIds([])}
                  className="inline-flex items-center gap-1 rounded-lg border border-white/10 bg-white/5 px-3 py-1.5 text-xs text-slate-300 hover:bg-white/10"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  {ui.resetOrder}
                </button>
              )}
            </div>

            <div className="space-y-2">
              {[0, 1, 2, 3].map((slotIdx) => {
                const chosenId = s2OrderedIds[slotIdx];
                const chosenItem = dailyBundle.chronoRound.items.find((x) => x.id === chosenId);
                const sortedTrue = [...dailyBundle.chronoRound.items].sort((a, b) => a.rank - b.rank)[slotIdx];

                if (s2Revealed) {
                  const ok = chosenItem?.rank === slotIdx + 1;
                  return (
                    <div
                      key={sortedTrue.id}
                      className={`flex items-center justify-between rounded-2xl border px-4 py-3 ${
                        ok
                          ? 'border-emerald-400/40 bg-emerald-500/15 text-emerald-100'
                          : 'border-rose-400/35 bg-rose-500/10 text-slate-100'
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <span className="font-mono-num flex h-7 w-7 items-center justify-center rounded-lg bg-slate-950/70 text-xs font-bold text-amber-300">
                          {slotIdx + 1}
                        </span>
                        <span className="text-sm font-bold">{sortedTrue.label[lang]}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="font-mono-num text-xs font-bold text-amber-300">
                          {sortedTrue.valueLabel[lang]}
                        </span>
                        {ok ? (
                          <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                        ) : (
                          <XCircle className="h-4 w-4 text-rose-400" />
                        )}
                      </div>
                    </div>
                  );
                }

                return (
                  <button
                    key={slotIdx}
                    type="button"
                    disabled={!chosenItem}
                    onClick={() =>
                      chosenItem && setS2OrderedIds((prev) => prev.filter((id) => id !== chosenItem.id))
                    }
                    className={`flex min-h-[50px] w-full items-center gap-3 rounded-2xl border px-4 py-2.5 text-left ${
                      chosenItem
                        ? 'border-amber-400/45 bg-amber-400/10 text-white'
                        : 'border-dashed border-white/15 bg-slate-900/40 text-slate-500'
                    }`}
                  >
                    <span className="font-mono-num flex h-7 w-7 items-center justify-center rounded-lg bg-slate-950/70 text-xs font-bold text-amber-300">
                      {slotIdx + 1}
                    </span>
                    <span className="text-sm font-semibold">
                      {chosenItem ? chosenItem.label[lang] : '—'}
                    </span>
                  </button>
                );
              })}
            </div>

            {!s2Revealed && (
              <div className="mt-4 grid grid-cols-1 gap-2 sm:grid-cols-2">
                {dailyBundle.chronoPool
                  .filter((it) => !s2OrderedIds.includes(it.id))
                  .map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => {
                        soundEngine.playSelect();
                        setS2OrderedIds((prev) => [...prev, item.id]);
                      }}
                      className="flex min-h-[48px] items-center justify-between rounded-2xl border border-white/15 bg-slate-900/80 px-4 py-2.5 text-left text-sm font-semibold text-white hover:border-amber-400/50"
                    >
                      <span>{item.label[lang]}</span>
                      <span className="font-mono-num text-xs text-amber-300">+{s2OrderedIds.length + 1}</span>
                    </button>
                  ))}
              </div>
            )}

            {s2Revealed && (
              <div className="mt-4 rounded-2xl border border-white/10 bg-slate-950/60 p-4 text-sm text-slate-300">
                <strong className="text-amber-300">
                  {s2Matches}/4 · +{s2Matches === 4 ? 420 : s2Matches * 85} pts
                </strong>{' '}
                — {dailyBundle.chronoRound.explanation[lang]}
              </div>
            )}

            <div className="mt-5 flex justify-end">
              {!s2Revealed ? (
                <button
                  type="button"
                  disabled={s2OrderedIds.length !== 4}
                  onClick={handleS2Submit}
                  className="inline-flex min-h-[44px] items-center gap-2 whitespace-nowrap rounded-xl bg-gradient-to-r from-amber-400 to-orange-500 px-5 py-2.5 text-sm font-bold text-slate-950 disabled:opacity-40"
                >
                  {ui.lockOrder}
                </button>
              ) : (
                <button
                  type="button"
                  onClick={handleEnterWager}
                  className="inline-flex min-h-[44px] items-center gap-2 whitespace-nowrap rounded-xl bg-gradient-to-r from-emerald-400 to-teal-500 px-5 py-2.5 text-sm font-bold text-slate-950"
                >
                  {ui.nextStage}
                </button>
              )}
            </div>
          </div>
        )}

        {stage === 'wager_pick' && (
          <div className="py-4 text-center">
            <div className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-2xl bg-orange-500/15 text-orange-300">
              <Flame className="h-7 w-7" />
            </div>
            <h2 className="font-display text-2xl font-bold text-white">{ui.wagerPrompt}</h2>
            <p className="mt-1 text-sm text-slate-400">{ui.wagerDesc}</p>

            <div className="mt-6 grid grid-cols-3 gap-3">
              {[0.25, 0.5, 1].map((pct) => {
                const stake = Math.max(100, Math.round(Math.max(200, score) * pct));
                const active = wagerAmount === stake;
                return (
                  <button
                    key={pct}
                    type="button"
                    onClick={() => {
                      soundEngine.playSelect();
                      setWagerAmount(stake);
                    }}
                    className={`rounded-2xl border p-4 transition ${
                      active
                        ? 'border-amber-400 bg-amber-400/20 text-white'
                        : 'border-white/15 bg-slate-900/70 text-slate-300 hover:border-white/30'
                    }`}
                  >
                    <div className="text-xs font-bold uppercase text-amber-300">
                      {Math.round(pct * 100)}%
                    </div>
                    <div className="font-mono-num mt-1 text-xl font-extrabold">
                      {stake.toLocaleString()}
                    </div>
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              onClick={() => setStage('stage3')}
              className="mt-6 inline-flex min-h-[46px] items-center gap-2 whitespace-nowrap rounded-xl bg-gradient-to-r from-amber-400 to-orange-500 px-6 py-2.5 text-sm font-bold text-slate-950"
            >
              <Sparkles className="h-4 w-4" />
              {ui.lockWager}
            </button>
          </div>
        )}

        {stage === 'stage3' && (
          <div>
            <div className="mb-3 flex items-center justify-between text-xs font-bold uppercase tracking-wider text-orange-300">
              <span>
                {ui.finalQuestion}: {wagerAmount.toLocaleString()} pts
              </span>
            </div>
            <h2 className="question-text-lg font-display text-lg font-bold leading-snug text-white sm:text-2xl">
              {dailyBundle.finalQuestion.text[lang]}
            </h2>

            <div className="mt-5 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              {dailyBundle.finalQuestion.options[lang].map((opt, idx) => {
                const isSelected = s3Choice === idx;
                const isCorrect = idx === dailyBundle.finalQuestion.correctIndex;
                let cls = 'border-white/15 bg-slate-900/80 text-white hover:border-amber-400/50';
                if (s3Choice !== null) {
                  if (isCorrect) cls = 'border-emerald-400 bg-emerald-500/20 text-emerald-100';
                  else if (isSelected) cls = 'border-rose-400 bg-rose-500/20 text-rose-100';
                  else cls = 'border-white/10 bg-slate-900/40 text-slate-500';
                }
                return (
                  <button
                    key={idx}
                    type="button"
                    disabled={s3Choice !== null}
                    onClick={() => handleS3Answer(idx)}
                    className={`option-text-lg flex min-h-[54px] items-center gap-3 rounded-2xl border px-4 py-3 text-left text-sm font-semibold transition ${cls}`}
                  >
                    <span className="font-mono-num flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-slate-950/70 text-xs font-bold text-amber-300">
                      {OPTION_LETTERS[idx]}
                    </span>
                    <span className="cb-shape-badge text-xs text-cyan-300">{OPTION_SHAPES[idx]}</span>
                    <span className="flex-1">{opt}</span>
                  </button>
                );
              })}
            </div>

            {s3Choice !== null && (
              <div className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-white/10 bg-slate-950/60 p-4">
                <div className="flex-1 text-sm text-slate-300">
                  <strong
                    className={
                      s3Choice === dailyBundle.finalQuestion.correctIndex
                        ? 'text-emerald-300'
                        : 'text-rose-300'
                    }
                  >
                    {s3Choice === dailyBundle.finalQuestion.correctIndex
                      ? `+${wagerAmount.toLocaleString()} pts!`
                      : `-${Math.round(wagerAmount * 0.5).toLocaleString()} pts`}
                  </strong>{' '}
                  {dailyBundle.finalQuestion.explanation[lang]}
                </div>
                <button
                  type="button"
                  onClick={handleFinishTriathlon}
                  className="inline-flex min-h-[44px] items-center gap-2 whitespace-nowrap rounded-xl bg-gradient-to-r from-emerald-400 to-teal-500 px-5 py-2.5 text-sm font-bold text-slate-950"
                >
                  <Trophy className="h-4 w-4" />
                  {ui.nextStage}
                </button>
              </div>
            )}
          </div>
        )}

        {stage === 'summary' && (() => {
          const medal = computeMedal(score);
          const { gold, xp } = computeRewards(medal);
          const medalColor =
            medal === 'diamond'
              ? 'text-cyan-300'
              : medal === 'gold'
                ? 'text-amber-300'
                : medal === 'silver'
                  ? 'text-slate-200'
                  : 'text-orange-300';
          return (
            <div className="py-4 text-center">
              <div className="mx-auto mb-3 flex h-16 w-16 items-center justify-center rounded-2xl bg-amber-400/15">
                <Award className={`h-9 w-9 ${medalColor}`} />
              </div>
              <h2 className="font-display text-2xl font-bold text-white">{ui.finishTitle}</h2>
              <div className={`mt-1 text-lg font-extrabold ${medalColor}`}>{ui.medals[medal]}</div>

              <div className="mt-6 grid grid-cols-3 gap-3">
                <div className="rounded-2xl border border-white/10 bg-slate-900/70 p-3">
                  <div className="text-xs text-slate-400">{ui.scoreLabel}</div>
                  <div className="font-mono-num mt-1 text-2xl font-bold text-white">
                    {score.toLocaleString()}
                  </div>
                </div>
                <div className="rounded-2xl border border-white/10 bg-slate-900/70 p-3">
                  <div className="text-xs text-slate-400">{ui.goldEarned}</div>
                  <div className="font-mono-num mt-1 flex items-center justify-center gap-1 text-2xl font-bold text-amber-300">
                    <Coins className="h-5 w-5" />+{gold}
                  </div>
                </div>
                <div className="rounded-2xl border border-white/10 bg-slate-900/70 p-3">
                  <div className="text-xs text-slate-400">{ui.xpEarned}</div>
                  <div className="font-mono-num mt-1 text-2xl font-bold text-indigo-300">+{xp}</div>
                </div>
              </div>

              {todayRecord.score > 0 && (
                <p className="mt-3 text-xs text-slate-400">
                  {ui.alreadyMedal}: {ui.medals[todayRecord.medal]} · {todayRecord.score.toLocaleString()} pts
                </p>
              )}

              <div className="mt-6 flex flex-wrap justify-center gap-3">
                <button
                  type="button"
                  onClick={handleRetry}
                  className="inline-flex min-h-[44px] items-center gap-2 whitespace-nowrap rounded-xl bg-gradient-to-r from-amber-400 to-orange-500 px-5 py-2.5 text-sm font-bold text-slate-950"
                >
                  <RotateCcw className="h-4 w-4" />
                  {ui.playAgain}
                </button>
                <button
                  type="button"
                  onClick={onExit}
                  className="inline-flex min-h-[44px] items-center gap-2 whitespace-nowrap rounded-xl border border-white/15 bg-white/5 px-5 py-2.5 text-sm font-semibold text-slate-200 hover:bg-white/10"
                >
                  <ArrowLeft className="h-4 w-4" />
                  {ui.backHome}
                </button>
              </div>
            </div>
          );
        })()}
      </div>
    </div>
  );
};
