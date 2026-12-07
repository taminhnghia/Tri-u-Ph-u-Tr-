import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Castle,
  CheckCircle2,
  Clock,
  Coins,
  Flame,
  Heart,
  RefreshCw,
  RotateCcw,
  Shield,
  Sparkles,
  Trophy,
  XCircle,
} from 'lucide-react';
import { SPIRE_RELICS } from '../data/wave11Modes.ts';
import {
  clearRunCheckpoint,
  saveRunCheckpoint,
  type SpireRunCheckpoint,
} from '../lib/offlineStorage.ts';
import { soundEngine } from '../lib/soundEngine.ts';
import type { Language, Question, SpireRelicDef, SpireRelicId } from '../types/game.ts';
import { QuestionVisual } from './QuestionVisual.tsx';

interface KnowledgeSpireArenaProps {
  lang: Language;
  questionPool: Question[];
  bestFloor: number;
  resumeCheckpoint?: SpireRunCheckpoint | null;
  onExit: () => void;
  onComplete: (summary: {
    floorsCleared: number;
    score: number;
    goldEarned: number;
    xpEarned: number;
    relicsCount: number;
    correctCount: number;
    totalAnswered: number;
    victory: boolean;
  }) => void;
}

const TOTAL_FLOORS = 10;
const DRAFT_AFTER_FLOORS = new Set([2, 4, 6, 8]);
const BASE_TIME_SEC = 18;
const OPTION_LETTERS = ['A', 'B', 'C', 'D'] as const;
const OPTION_SHAPES = ['●', '▲', '■', '◆'] as const;

function shuffle<T>(arr: readonly T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function buildSpireRun(pool: Question[]): { floors: Question[]; spares: Question[] } {
  const tier1 = shuffle(pool.filter((q) => q.difficulty === 1));
  const tier2 = shuffle(pool.filter((q) => q.difficulty === 2));
  const tier3 = shuffle(pool.filter((q) => q.difficulty === 3));
  const fallback = shuffle(pool);
  const used = new Set<string>();

  const pick = (preferred: Question[]): Question => {
    for (const q of preferred) {
      if (!used.has(q.id)) {
        used.add(q.id);
        return q;
      }
    }
    for (const q of fallback) {
      if (!used.has(q.id)) {
        used.add(q.id);
        return q;
      }
    }
    return fallback[0];
  };

  const floors: Question[] = [];
  for (let f = 1; f <= TOTAL_FLOORS; f++) {
    if (f <= 3) floors.push(pick(tier1));
    else if (f <= 7) floors.push(pick(tier2));
    else floors.push(pick(tier3));
  }

  const spares = fallback.filter((q) => !used.has(q.id)).slice(0, 12);
  return { floors, spares };
}

const COPY: Record<
  Language,
  {
    title: string;
    subtitle: string;
    floor: string;
    best: string;
    score: string;
    hearts: string;
    shield: string;
    relics: string;
    swapBtn: string;
    draftTitle: string;
    draftSub: string;
    pickRelic: string;
    correctBanner: string;
    shieldBanner: string;
    wrongBanner: string;
    timeoutBanner: string;
    nextFloor: string;
    openRelicDraft: string;
    finishRun: string;
    victoryTitle: string;
    defeatTitle: string;
    floorsCleared: string;
    goldEarned: string;
    xpEarned: string;
    relicsCollected: string;
    playAgain: string;
    backHome: string;
    doubleTriggered: string;
  }
> = {
  vi: {
    title: 'Tháp Tri Thức 10 Tầng',
    subtitle: 'Leo 10 tầng độ khó tăng dần · Chọn Cổ Vật chiến thuật sau tầng 2, 4, 6, 8',
    floor: 'Tầng',
    best: 'Đỉnh cao',
    score: 'Điểm',
    hearts: 'Sinh lực',
    shield: 'Khiên',
    relics: 'Cổ vật đang mang',
    swapBtn: 'Đổi câu',
    draftTitle: 'Chọn 1 Cổ Vật Chiến Thuật',
    draftSub: 'Sức mạnh này sẽ đồng hành cùng bạn đến hết Tháp Tri Thức',
    pickRelic: 'Trang bị cổ vật',
    correctBanner: 'Chính xác! Bạn đã chinh phục tầng này.',
    shieldBanner: 'Khiên Aegis đã đỡ đòn! Không mất tim sinh tồn.',
    wrongBanner: 'Sai mất rồi — mất 1 tim sinh tồn.',
    timeoutBanner: 'Hết giờ suy nghĩ — mất 1 tim sinh tồn.',
    nextFloor: 'Tiến lên tầng tiếp theo',
    openRelicDraft: 'Chọn Cổ Vật Thưởng',
    finishRun: 'Xem tổng kết',
    victoryTitle: 'Chinh Phục Đỉnh Tháp Tri Thức!',
    defeatTitle: 'Hành Trình Dừng Lại',
    floorsCleared: 'Tầng vượt qua',
    goldEarned: 'Vàng nhận được',
    xpEarned: 'XP Mùa giải',
    relicsCollected: 'Cổ vật đã thu',
    playAgain: 'Leo tháp lại',
    backHome: 'Về sảnh',
    doubleTriggered: 'Nhân đôi điểm cổ vật!',
  },
  en: {
    title: 'Knowledge Spire · 10 Floors',
    subtitle: 'Climb 10 escalating floors · Draft a tactical Relic after floors 2, 4, 6, 8',
    floor: 'Floor',
    best: 'Best',
    score: 'Score',
    hearts: 'Hearts',
    shield: 'Shield',
    relics: 'Active Relics',
    swapBtn: 'Swap Q',
    draftTitle: 'Draft 1 Tactical Relic',
    draftSub: 'This perk stays active for the rest of your Spire climb',
    pickRelic: 'Equip Relic',
    correctBanner: 'Floor cleared! Climbing higher.',
    shieldBanner: 'Aegis Shield absorbed the hit! No heart lost.',
    wrongBanner: 'Incorrect — lost 1 survival heart.',
    timeoutBanner: 'Time expired — lost 1 survival heart.',
    nextFloor: 'Ascend to Next Floor',
    openRelicDraft: 'Draft Relic Reward',
    finishRun: 'View Summary',
    victoryTitle: 'Knowledge Spire Conquered!',
    defeatTitle: 'Climb Ended',
    floorsCleared: 'Floors Cleared',
    goldEarned: 'Gold Earned',
    xpEarned: 'Season XP',
    relicsCollected: 'Relics Equipped',
    playAgain: 'Climb Again',
    backHome: 'Lobby',
    doubleTriggered: 'Relic ×2 Multiplier!',
  },
  ja: {
    title: '知識の尖塔・全10層',
    subtitle: '難易度上昇の10層を登破 · 2・4・6・8層後に戦術レリックを獲得',
    floor: 'フロア',
    best: '最高到達',
    score: 'スコア',
    hearts: 'ライフ',
    shield: 'シールド',
    relics: '装備レリック',
    swapBtn: '問題入替',
    draftTitle: '戦術レリックを1つ選択',
    draftSub: '選んだ効果はこの挑戦の最後まで発動します',
    pickRelic: '装備する',
    correctBanner: '正解！このフロアを突破しました。',
    shieldBanner: 'アイギスの盾がダメージを無効化！',
    wrongBanner: '不正解 — ライフを1消費しました。',
    timeoutBanner: '時間切れ — ライフを1消費しました。',
    nextFloor: '次のフロアへ進む',
    openRelicDraft: 'レリック報酬を選ぶ',
    finishRun: '結果を見る',
    victoryTitle: '知識の尖塔を完全制覇！',
    defeatTitle: '挑戦終了',
    floorsCleared: '突破フロア',
    goldEarned: '獲得ゴールド',
    xpEarned: 'シーズンXP',
    relicsCollected: '獲得レリック',
    playAgain: 'もう一度登る',
    backHome: 'ロビーへ',
    doubleTriggered: 'レリック2倍発動！',
  },
  es: {
    title: 'Torre del Saber · 10 Pisos',
    subtitle: 'Escala 10 pisos · Elige una Reliquia táctica tras los pisos 2, 4, 6 y 8',
    floor: 'Piso',
    best: 'Récord',
    score: 'Puntos',
    hearts: 'Vidas',
    shield: 'Escudo',
    relics: 'Reliquias activas',
    swapBtn: 'Cambiar',
    draftTitle: 'Elige 1 Reliquia Táctica',
    draftSub: 'Esta mejora te acompañará el resto de la subida',
    pickRelic: 'Equipar',
    correctBanner: '¡Piso superado! Sigues subiendo.',
    shieldBanner: '¡Escudo de Égida absorbió el error! Sin perder vidas.',
    wrongBanner: 'Incorrecto — pierdes 1 vida.',
    timeoutBanner: 'Tiempo agotado — pierdes 1 vida.',
    nextFloor: 'Subir al siguiente piso',
    openRelicDraft: 'Elegir Reliquia',
    finishRun: 'Ver resumen',
    victoryTitle: '¡Torre del Saber Conquistada!',
    defeatTitle: 'Fin del Ascenso',
    floorsCleared: 'Pisos superados',
    goldEarned: 'Oro ganado',
    xpEarned: 'XP Temporada',
    relicsCollected: 'Reliquias',
    playAgain: 'Subir otra vez',
    backHome: 'Inicio',
    doubleTriggered: '¡Reliquia ×2!',
  },
};

export const KnowledgeSpireArena: React.FC<KnowledgeSpireArenaProps> = ({
  lang,
  questionPool,
  bestFloor,
  resumeCheckpoint = null,
  onExit,
  onComplete,
}) => {
  const t = COPY[lang];
  const [runData, setRunData] = useState(() =>
    resumeCheckpoint && resumeCheckpoint.floors.length > 0
      ? { floors: resumeCheckpoint.floors, spares: resumeCheckpoint.spares }
      : buildSpireRun(questionPool)
  );
  const [floorIdx, setFloorIdx] = useState(() =>
    resumeCheckpoint
      ? Math.min(resumeCheckpoint.floorIdx, Math.max(0, resumeCheckpoint.floors.length - 1))
      : 0
  ); // 0..9
  const [phase, setPhase] = useState<'question' | 'reveal' | 'relic_draft' | 'finished'>('question');
  const [hearts, setHearts] = useState(() => resumeCheckpoint?.hearts ?? 2);
  const [shieldCharges, setShieldCharges] = useState(() => resumeCheckpoint?.shieldCharges ?? 0);
  const [swapCharges, setSwapCharges] = useState(() => resumeCheckpoint?.swapCharges ?? 0);
  const [relics, setRelics] = useState<SpireRelicId[]>(() => resumeCheckpoint?.relics ?? []);
  const [draftChoices, setDraftChoices] = useState<SpireRelicDef[]>([]);
  const [score, setScore] = useState(() => resumeCheckpoint?.score ?? 0);
  const [streak, setStreak] = useState(() => resumeCheckpoint?.streak ?? 0);
  const [floorsCleared, setFloorsCleared] = useState(() => resumeCheckpoint?.floorsCleared ?? 0);
  const [correctCount, setCorrectCount] = useState(() => resumeCheckpoint?.correctCount ?? 0);
  const [totalAnswered, setTotalAnswered] = useState(() => resumeCheckpoint?.totalAnswered ?? 0);
  const [goldBonus, setGoldBonus] = useState(() => resumeCheckpoint?.goldBonus ?? 0);
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);
  const [outcomeType, setOutcomeType] = useState<'correct' | 'shielded' | 'wrong' | 'timeout' | null>(null);
  const [lastPointsGain, setLastPointsGain] = useState(0);
  const [lastDoubleHit, setLastDoubleHit] = useState(false);
  const [timeLeft, setTimeLeft] = useState(BASE_TIME_SEC);
  const [trimmedIndex, setTrimmedIndex] = useState<number | null>(null);
  const reportedRef = useRef(false);

  // Auto-save checkpoint whenever the player advances past floor 1 (and clear once finished)
  useEffect(() => {
    if (phase === 'finished') {
      clearRunCheckpoint('spire');
      return;
    }
    if (floorIdx > 0 && runData.floors.length > 0) {
      saveRunCheckpoint({
        type: 'spire',
        savedAt: Date.now(),
        floors: runData.floors,
        spares: runData.spares,
        floorIdx,
        hearts,
        shieldCharges,
        swapCharges,
        relics,
        score,
        streak,
        floorsCleared,
        correctCount,
        totalAnswered,
        goldBonus,
      });
    }
  }, [
    phase,
    runData,
    floorIdx,
    hearts,
    shieldCharges,
    swapCharges,
    relics,
    score,
    streak,
    floorsCleared,
    correctCount,
    totalAnswered,
    goldBonus,
  ]);

  const currentQuestion = runData.floors[floorIdx];
  const hasExtraTime = relics.includes('extra_time');
  const hasAutoTrim = relics.includes('auto_trim');
  const maxTimeForFloor = BASE_TIME_SEC + (hasExtraTime ? 6 : 0);

  const computeTrimIndex = useCallback((q: Question | undefined, autoTrim: boolean): number | null => {
    if (!q || !autoTrim) return null;
    const wrongIndices = [0, 1, 2, 3].filter((idx) => idx !== q.correctIndex);
    return wrongIndices[Math.floor(Math.random() * wrongIndices.length)] ?? null;
  }, []);

  // Initialize trim whenever question changes in question phase
  useEffect(() => {
    if (phase === 'question' && currentQuestion) {
      setTrimmedIndex(computeTrimIndex(currentQuestion, hasAutoTrim));
      setTimeLeft(BASE_TIME_SEC + (hasExtraTime ? 6 : 0));
    }
  }, [phase, floorIdx, currentQuestion?.id, hasAutoTrim, hasExtraTime, computeTrimIndex]);

  const finishSpire = useCallback(
    (finalCleared: number, finalScore: number, finalGoldBonus: number, finalCorrect: number, finalTotal: number, victory: boolean) => {
      setPhase('finished');
      if (!reportedRef.current) {
        reportedRef.current = true;
        const goldEarned = 40 + finalCleared * 32 + (victory ? 180 : 0) + finalGoldBonus;
        const xpEarned = 25 + finalCleared * 16 + (victory ? 90 : 0);
        if (victory) soundEngine.playVictory();
        else soundEngine.playMilestone();
        onComplete({
          floorsCleared: finalCleared,
          score: finalScore,
          goldEarned,
          xpEarned,
          relicsCount: relics.length,
          correctCount: finalCorrect,
          totalAnswered: finalTotal,
          victory,
        });
      }
    },
    [onComplete, relics.length]
  );

  const handleAnswer = useCallback(
    (choiceIdx: number | null) => {
      if (phase !== 'question' || !currentQuestion) return;
      setSelectedIndex(choiceIdx);
      setTotalAnswered((prev) => prev + 1);

      const isCorrect = choiceIdx !== null && choiceIdx === currentQuestion.correctIndex;
      if (isCorrect) {
        const nextStreak = streak + 1;
        const floorNumber = floorIdx + 1;
        const basePts = 200 * floorNumber + timeLeft * 12;
        const sciMatch =
          relics.includes('double_science') &&
          (currentQuestion.category === 'science' ||
            currentQuestion.category === 'technology' ||
            currentQuestion.category === 'nature');
        const histMatch =
          relics.includes('double_history') &&
          (currentQuestion.category === 'history' ||
            currentQuestion.category === 'geography' ||
            currentQuestion.category === 'culture' ||
            currentQuestion.category === 'literature');
        const mult = sciMatch || histMatch ? 2 : 1;
        const streakPts = Math.round(nextStreak * 80 * (relics.includes('combo_surge') ? 1.5 : 1));
        const gained = basePts * mult + streakPts;

        setScore((s) => s + gained);
        setStreak(nextStreak);
        setFloorsCleared((f) => Math.max(f, floorNumber));
        setCorrectCount((c) => c + 1);
        setLastPointsGain(gained);
        setLastDoubleHit(mult > 1);
        if (relics.includes('gold_magnet')) {
          setGoldBonus((g) => g + 40);
        }
        setOutcomeType('correct');
        setPhase('reveal');
        if (nextStreak >= 3) soundEngine.playCombo(nextStreak);
        else soundEngine.playCorrect();
      } else if (shieldCharges > 0) {
        setShieldCharges((c) => c - 1);
        setStreak(0);
        setFloorsCleared((f) => Math.max(f, floorIdx + 1));
        setLastPointsGain(0);
        setLastDoubleHit(false);
        setOutcomeType('shielded');
        setPhase('reveal');
        soundEngine.playLifeline();
      } else {
        setHearts((h) => Math.max(0, h - 1));
        setStreak(0);
        setLastPointsGain(0);
        setLastDoubleHit(false);
        setOutcomeType(choiceIdx === null ? 'timeout' : 'wrong');
        setPhase('reveal');
        soundEngine.playWrong();
      }
    },
    [phase, currentQuestion, streak, floorIdx, timeLeft, relics, shieldCharges]
  );

  // Countdown timer
  useEffect(() => {
    if (phase !== 'question') return;
    if (timeLeft <= 0) {
      handleAnswer(null);
      return;
    }
    const timer = window.setTimeout(() => {
      if (timeLeft <= 5 && timeLeft > 1) {
        soundEngine.playTick(true);
      }
      setTimeLeft((prev) => Math.max(0, prev - 1));
    }, 1000);
    return () => window.clearTimeout(timer);
  }, [phase, timeLeft, handleAnswer]);

  const handleAdvanceFromReveal = useCallback(() => {
    if (phase !== 'reveal') return;
    const isDefeated = hearts <= 0;
    const isLastFloor = floorIdx >= TOTAL_FLOORS - 1;
    if (isDefeated) {
      finishSpire(floorsCleared, score, goldBonus, correctCount, totalAnswered, false);
      return;
    }
    if (isLastFloor) {
      finishSpire(TOTAL_FLOORS, score, goldBonus, correctCount, totalAnswered, true);
      return;
    }

    const completedFloorNumber = floorIdx + 1;
    if (DRAFT_AFTER_FLOORS.has(completedFloorNumber)) {
      const unowned = SPIRE_RELICS.filter((r) => !relics.includes(r.id));
      if (unowned.length > 0) {
        setDraftChoices(shuffle(unowned).slice(0, 3));
        setPhase('relic_draft');
        soundEngine.playMilestone();
        return;
      }
    }

    setSelectedIndex(null);
    setOutcomeType(null);
    setFloorIdx((idx) => idx + 1);
    setPhase('question');
  }, [phase, hearts, floorIdx, floorsCleared, score, goldBonus, correctCount, totalAnswered, relics, finishSpire]);

  // Keyboard shortcuts
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (phase === 'question') {
        const idxMap: Record<string, number> = {
          '1': 0,
          '2': 1,
          '3': 2,
          '4': 3,
          a: 0,
          b: 1,
          c: 2,
          d: 3,
        };
        const idx = idxMap[e.key.toLowerCase()];
        if (idx !== undefined && idx !== trimmedIndex) {
          e.preventDefault();
          handleAnswer(idx);
        }
      } else if (phase === 'reveal' && (e.key === 'Enter' || e.key === ' ')) {
        e.preventDefault();
        handleAdvanceFromReveal();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [phase, trimmedIndex, handleAnswer, handleAdvanceFromReveal]);

  const handlePickRelic = (relic: SpireRelicDef) => {
    soundEngine.playItemUse();
    setRelics((prev) => [...prev, relic.id]);
    if (relic.id === 'iron_shield') setShieldCharges((c) => c + 1);
    if (relic.id === 'free_skip') setSwapCharges((c) => c + 2);
    setSelectedIndex(null);
    setOutcomeType(null);
    setFloorIdx((idx) => idx + 1);
    setPhase('question');
  };

  const handleSwapQuestion = () => {
    if (phase !== 'question' || swapCharges <= 0 || runData.spares.length === 0) return;
    soundEngine.playLifeline();
    const [replacement, ...restSpares] = runData.spares;
    setRunData((prev) => {
      const nextFloors = [...prev.floors];
      nextFloors[floorIdx] = replacement;
      return { floors: nextFloors, spares: restSpares };
    });
    setSwapCharges((c) => c - 1);
    setTimeLeft(maxTimeForFloor);
  };

  const handleRestart = () => {
    soundEngine.playClick();
    reportedRef.current = false;
    setRunData(buildSpireRun(questionPool));
    setFloorIdx(0);
    setPhase('question');
    setHearts(2);
    setShieldCharges(0);
    setSwapCharges(0);
    setRelics([]);
    setDraftChoices([]);
    setScore(0);
    setStreak(0);
    setFloorsCleared(0);
    setCorrectCount(0);
    setTotalAnswered(0);
    setGoldBonus(0);
    setSelectedIndex(null);
    setOutcomeType(null);
    setLastPointsGain(0);
    setLastDoubleHit(false);
    setTimeLeft(BASE_TIME_SEC);
  };

  const ownedRelicDefs = useMemo(
    () => relics.map((id) => SPIRE_RELICS.find((r) => r.id === id)).filter((x): x is SpireRelicDef => Boolean(x)),
    [relics]
  );

  const summaryGold = 40 + floorsCleared * 32 + (floorsCleared >= TOTAL_FLOORS && hearts > 0 ? 180 : 0) + goldBonus;
  const summaryXp = 25 + floorsCleared * 16 + (floorsCleared >= TOTAL_FLOORS && hearts > 0 ? 90 : 0);

  if (!currentQuestion) return null;

  return (
    <div className="mx-auto w-full max-w-4xl px-4 pb-20 pt-4 sm:px-6">
      {/* Top Bar */}
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-amber-400/25 bg-[#0C1832]/90 px-4 py-3.5 backdrop-blur-md">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onExit}
            className="flex h-10 w-10 items-center justify-center rounded-xl border border-slate-700/80 bg-slate-900/70 text-slate-200 transition hover:border-amber-400/50 hover:text-white"
            aria-label={t.backHome}
          >
            <ArrowLeft className="h-4 w-4" />
          </button>
          <div>
            <div className="flex items-center gap-2 text-base font-bold text-white sm:text-lg">
              <Castle className="h-5 w-5 text-amber-400" />
              <span>{t.title}</span>
            </div>
            <p className="text-xs text-slate-400">{t.subtitle}</p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-4 text-xs font-semibold sm:text-sm">
          <div className="flex items-center gap-1.5 text-rose-400">
            {Array.from({ length: 2 }).map((_, i) => (
              <Heart
                key={i}
                className={`h-4 w-4 ${i < hearts ? 'fill-rose-500 text-rose-400' : 'text-slate-700'}`}
              />
            ))}
            {shieldCharges > 0 && (
              <span className="ml-1 inline-flex items-center gap-1 text-cyan-300 font-mono tabular-nums">
                <Shield className="h-4 w-4 fill-cyan-400/20 text-cyan-300" />
                {shieldCharges}
              </span>
            )}
          </div>
          <span className="text-slate-600">·</span>
          <div className="font-mono tabular-nums text-amber-300">
            {t.score}: {score.toLocaleString()}
          </div>
          <span className="hidden text-slate-600 sm:inline">·</span>
          <div className="hidden font-mono tabular-nums text-slate-300 sm:block">
            {t.best}: {Math.max(bestFloor, floorsCleared)}/{TOTAL_FLOORS}
          </div>
        </div>
      </div>

      {/* 10-Floor Vertical Progress Strip */}
      <div className="mb-5 rounded-2xl border border-slate-800/90 bg-[#0A1328]/85 p-3.5">
        <div className="mb-2 flex items-center justify-between text-xs text-slate-400">
          <span className="font-semibold uppercase tracking-wider text-amber-300">
            {t.floor} {Math.min(TOTAL_FLOORS, floorIdx + 1)} / {TOTAL_FLOORS}
          </span>
          <span className="font-mono tabular-nums text-slate-400">
            {streak > 0 ? `🔥 ${streak}×` : ''} {ownedRelicDefs.length > 0 ? `· ${ownedRelicDefs.length} Relics` : ''}
          </span>
        </div>
        <div className="grid grid-cols-10 gap-1.5">
          {Array.from({ length: TOTAL_FLOORS }).map((_, idx) => {
            const floorNum = idx + 1;
            const isDraftFloor = DRAFT_AFTER_FLOORS.has(floorNum);
            const isCleared = idx < floorIdx || (phase === 'finished' && floorNum <= floorsCleared);
            const isCurrent = idx === floorIdx && phase !== 'finished';
            return (
              <div
                key={floorNum}
                className={`flex flex-col items-center justify-center rounded-lg border py-1.5 text-center font-mono text-[11px] font-bold tabular-nums transition ${
                  isCleared
                    ? 'border-emerald-400/50 bg-emerald-500/20 text-emerald-300'
                    : isCurrent
                      ? 'border-amber-400 bg-amber-400/20 text-amber-200 shadow-sm shadow-amber-500/20'
                      : 'border-slate-800 bg-slate-900/60 text-slate-500'
                }`}
              >
                <span>{floorNum}</span>
                {isDraftFloor && (
                  <Sparkles className={`mt-0.5 h-2.5 w-2.5 ${isCleared ? 'text-emerald-300' : 'text-amber-400/80'}`} />
                )}
              </div>
            );
          })}
        </div>

        {ownedRelicDefs.length > 0 && (
          <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 border-t border-slate-800/80 pt-2.5 text-xs text-slate-300">
            <span className="font-semibold text-amber-300">{t.relics}:</span>
            {ownedRelicDefs.map((r, i) => (
              <span key={r.id} className="inline-flex items-center gap-1.5 text-slate-200">
                {i > 0 && <span className="text-slate-600">·</span>}
                <span className="font-mono text-[11px] font-bold text-amber-300">[{r.badge}]</span>
                <span>{r.title[lang]}</span>
              </span>
            ))}
          </div>
        )}
      </div>

      {/* RELIC DRAFT PHASE */}
      {phase === 'relic_draft' && (
        <div className="rounded-2xl border border-amber-400/35 bg-[#0C1832]/95 p-6 shadow-2xl">
          <div className="mb-5 text-center">
            <div className="mx-auto mb-2 flex h-12 w-12 items-center justify-center rounded-2xl bg-amber-400/15 text-amber-300">
              <Sparkles className="h-6 w-6" />
            </div>
            <h2 className="text-xl font-extrabold text-white sm:text-2xl">{t.draftTitle}</h2>
            <p className="mt-1 text-sm text-slate-300">{t.draftSub}</p>
          </div>

          <div className="grid gap-4 md:grid-cols-3">
            {draftChoices.map((relic) => (
              <button
                key={relic.id}
                type="button"
                onClick={() => handlePickRelic(relic)}
                className="group flex flex-col justify-between rounded-2xl border border-slate-700/90 bg-[#081126] p-5 text-left transition hover:-translate-y-0.5 hover:border-amber-400 hover:bg-[#101F42]"
              >
                <div>
                  <div className="mb-3 font-mono text-xs font-bold tracking-wider text-amber-300">
                    {relic.badge}
                  </div>
                  <h3 className="text-base font-bold text-white group-hover:text-amber-200">
                    {relic.title[lang]}
                  </h3>
                  <p className="mt-2 text-xs leading-relaxed text-slate-300">
                    {relic.description[lang]}
                  </p>
                </div>
                <div className="mt-5 flex items-center justify-between border-t border-slate-800 pt-3 text-xs font-bold text-amber-300">
                  <span>{t.pickRelic}</span>
                  <ArrowRight className="h-4 w-4 transition group-hover:translate-x-0.5" />
                </div>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* QUESTION / REVEAL PHASE */}
      {(phase === 'question' || phase === 'reveal') && (
        <div className="rounded-2xl border border-slate-700/80 bg-[#0C1832]/95 p-5 shadow-2xl sm:p-6">
          {/* Timer + Swap Row */}
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-slate-300">
              <span className="text-amber-300">
                {t.floor} {floorIdx + 1}
              </span>
              <span className="text-slate-600">·</span>
              <span>{currentQuestion.category}</span>
              <span className="text-slate-600">·</span>
              <span>Tier {currentQuestion.difficulty}</span>
            </div>

            <div className="flex items-center gap-2.5">
              {swapCharges > 0 && phase === 'question' && runData.spares.length > 0 && (
                <button
                  type="button"
                  onClick={handleSwapQuestion}
                  className="inline-flex min-h-[40px] items-center gap-1.5 whitespace-nowrap rounded-xl border border-cyan-400/40 bg-cyan-500/15 px-3 py-1.5 text-xs font-bold text-cyan-200 transition hover:bg-cyan-500/25"
                >
                  <RefreshCw className="h-3.5 w-3.5" />
                  <span>
                    {t.swapBtn} ({swapCharges})
                  </span>
                </button>
              )}

              <div
                className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 font-mono text-sm font-bold tabular-nums ${
                  timeLeft <= 5
                    ? 'border-rose-400/60 bg-rose-500/15 text-rose-300'
                    : 'border-slate-700 bg-slate-900/70 text-amber-300'
                }`}
              >
                <Clock className="h-4 w-4" />
                <span>{timeLeft}s</span>
              </div>
            </div>
          </div>

          {/* Timer Bar */}
          <div className="mb-5 h-1.5 w-full overflow-hidden rounded-full bg-slate-800">
            <div
              className={`h-full transition-all duration-500 ${
                timeLeft <= 5 ? 'bg-rose-500' : 'bg-gradient-to-r from-amber-400 to-yellow-300'
              }`}
              style={{ width: `${Math.max(0, Math.min(100, (timeLeft / maxTimeForFloor) * 100))}%` }}
            />
          </div>

          {currentQuestion.visual && (
            <div className="mb-5">
              <QuestionVisual visual={currentQuestion.visual} lang={lang} />
            </div>
          )}

          <h2 className="mb-6 text-lg font-bold leading-snug text-white sm:text-xl">
            {currentQuestion.text[lang]}
          </h2>

          {/* 4 Options */}
          <div className="grid gap-3 sm:grid-cols-2">
            {currentQuestion.options[lang].map((optText, idx) => {
              const isTrimmed = idx === trimmedIndex && phase === 'question';
              const isCorrect = idx === currentQuestion.correctIndex;
              const isSelected = idx === selectedIndex;

              let btnStyle =
                'border-slate-700/80 bg-[#081126] text-slate-100 hover:border-amber-400/70 hover:bg-[#101E40]';
              if (isTrimmed) {
                btnStyle = 'border-slate-800/60 bg-slate-950/40 text-slate-600 line-through opacity-40 cursor-not-allowed';
              } else if (phase === 'reveal') {
                if (isCorrect) {
                  btnStyle = 'border-emerald-400 bg-emerald-500/20 text-emerald-100';
                } else if (isSelected) {
                  btnStyle = 'border-rose-400 bg-rose-500/20 text-rose-100';
                } else {
                  btnStyle = 'border-slate-800 bg-[#081126]/60 text-slate-500';
                }
              }

              return (
                <button
                  key={idx}
                  type="button"
                  disabled={phase !== 'question' || isTrimmed}
                  onClick={() => handleAnswer(idx)}
                  className={`flex min-h-[56px] items-center gap-3 rounded-xl border px-4 py-3 text-left text-sm font-semibold transition sm:text-base ${btnStyle}`}
                >
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-current/25 bg-slate-900/60 font-mono text-xs font-bold">
                    {OPTION_LETTERS[idx]}
                  </span>
                  <span className="cb-shape-badge text-xs text-amber-300" aria-hidden="true">
                    {OPTION_SHAPES[idx]}
                  </span>
                  <span className="flex-1 leading-snug">{optText}</span>
                </button>
              );
            })}
          </div>

          {/* Reveal Banner */}
          {phase === 'reveal' && (
            <div className="mt-5 rounded-xl border border-slate-700/80 bg-[#081126]/95 p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-sm font-bold">
                  {outcomeType === 'correct' && (
                    <>
                      <CheckCircle2 className="h-5 w-5 text-emerald-400" />
                      <span className="text-emerald-300">{t.correctBanner}</span>
                    </>
                  )}
                  {outcomeType === 'shielded' && (
                    <>
                      <Shield className="h-5 w-5 text-cyan-400" />
                      <span className="text-cyan-300">{t.shieldBanner}</span>
                    </>
                  )}
                  {(outcomeType === 'wrong' || outcomeType === 'timeout') && (
                    <>
                      <XCircle className="h-5 w-5 text-rose-400" />
                      <span className="text-rose-300">
                        {outcomeType === 'timeout' ? t.timeoutBanner : t.wrongBanner}
                      </span>
                    </>
                  )}
                </div>
                {lastPointsGain > 0 && (
                  <div className="flex items-center gap-2 font-mono text-sm font-bold text-amber-300 tabular-nums">
                    <span>+{lastPointsGain.toLocaleString()}</span>
                    {lastDoubleHit && <span className="text-xs text-cyan-300">{t.doubleTriggered}</span>}
                  </div>
                )}
              </div>

              <p className="mt-2 text-xs leading-relaxed text-slate-300 sm:text-sm">
                {currentQuestion.explanation[lang]}
              </p>

              <div className="mt-4 flex justify-end">
                <button
                  type="button"
                  onClick={handleAdvanceFromReveal}
                  className="inline-flex min-h-[44px] items-center gap-2 whitespace-nowrap rounded-xl bg-amber-400 px-5 py-2.5 text-sm font-extrabold text-slate-950 transition hover:bg-amber-300"
                >
                  <span>
                    {hearts <= 0 || floorIdx >= TOTAL_FLOORS - 1
                      ? t.finishRun
                      : DRAFT_AFTER_FLOORS.has(floorIdx + 1)
                        ? t.openRelicDraft
                        : t.nextFloor}
                  </span>
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* FINISHED SUMMARY */}
      {phase === 'finished' && (
        <div className="rounded-2xl border border-amber-400/35 bg-[#0C1832]/95 p-6 text-center shadow-2xl sm:p-8">
          <div className="mx-auto mb-3 flex h-16 w-16 items-center justify-center rounded-2xl bg-amber-400/15 text-amber-300">
            <Trophy className="h-8 w-8" />
          </div>
          <h2 className="text-2xl font-extrabold text-white">
            {floorsCleared >= TOTAL_FLOORS && hearts > 0 ? t.victoryTitle : t.defeatTitle}
          </h2>
          <p className="mt-1 font-mono text-lg font-bold text-amber-300 tabular-nums">
            {score.toLocaleString()} pts
          </p>

          <div className="mx-auto mt-6 grid max-w-xl grid-cols-2 gap-3 sm:grid-cols-4">
            <div className="rounded-xl border border-slate-800 bg-[#081126] p-3">
              <div className="text-[11px] uppercase tracking-wider text-slate-400">{t.floorsCleared}</div>
              <div className="mt-1 font-mono text-xl font-extrabold text-white tabular-nums">
                {floorsCleared}/{TOTAL_FLOORS}
              </div>
            </div>
            <div className="rounded-xl border border-slate-800 bg-[#081126] p-3">
              <div className="text-[11px] uppercase tracking-wider text-slate-400">{t.relicsCollected}</div>
              <div className="mt-1 font-mono text-xl font-extrabold text-cyan-300 tabular-nums">
                {relics.length}
              </div>
            </div>
            <div className="rounded-xl border border-slate-800 bg-[#081126] p-3">
              <div className="text-[11px] uppercase tracking-wider text-slate-400">{t.goldEarned}</div>
              <div className="mt-1 inline-flex items-center justify-center gap-1 font-mono text-xl font-extrabold text-amber-300 tabular-nums">
                <Coins className="h-4 w-4" />+{summaryGold}
              </div>
            </div>
            <div className="rounded-xl border border-slate-800 bg-[#081126] p-3">
              <div className="text-[11px] uppercase tracking-wider text-slate-400">{t.xpEarned}</div>
              <div className="mt-1 inline-flex items-center justify-center gap-1 font-mono text-xl font-extrabold text-emerald-300 tabular-nums">
                <Flame className="h-4 w-4" />+{summaryXp}
              </div>
            </div>
          </div>

          <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={handleRestart}
              className="inline-flex min-h-[46px] items-center gap-2 whitespace-nowrap rounded-xl bg-amber-400 px-6 py-2.5 text-sm font-extrabold text-slate-950 transition hover:bg-amber-300"
            >
              <RotateCcw className="h-4 w-4" />
              <span>{t.playAgain}</span>
            </button>
            <button
              type="button"
              onClick={onExit}
              className="inline-flex min-h-[46px] items-center gap-2 whitespace-nowrap rounded-xl border border-slate-700 bg-slate-900/80 px-6 py-2.5 text-sm font-bold text-slate-200 transition hover:border-slate-500 hover:text-white"
            >
              <ArrowLeft className="h-4 w-4" />
              <span>{t.backHome}</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
