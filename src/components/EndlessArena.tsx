import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  CheckCircle2,
  Clock,
  Flame,
  Infinity as InfinityIcon,
  ListOrdered,
  RotateCcw,
  Sparkles,
  Undo2,
  Volume2,
  VolumeX,
  XCircle,
} from 'lucide-react';
import { QuestionVisual } from './QuestionVisual.tsx';
import { TRANSLATIONS } from '../data/i18n.ts';
import { ALL_QUESTIONS } from '../data/questions.ts';
import { FASTEST_FINGER_PUZZLES } from '../data/questionsWave4.ts';
import { soundEngine } from '../lib/soundEngine.ts';
import { voiceNarrator } from '../lib/voiceNarrator.ts';
import type {
  FastestFingerPuzzle,
  ItemType,
  Language,
  Question,
  UserProfileData,
} from '../types/game.ts';

export interface EndlessRunResult {
  streak: number;
  goldEarned: number;
  xpEarned: number;
  avgResponseSec: number;
}

export interface FastestFingerResult {
  won: boolean;
  elapsedSec: number;
  goldEarned: number;
  xpEarned: number;
  bonusItem?: ItemType;
}

interface EndlessArenaProps {
  lang: Language;
  profile: UserProfileData;
  voiceEnabled: boolean;
  onToggleVoice: () => void;
  onExit: () => void;
  onRecordAnswerOutcome: (question: Question, chosenIndex: number, isCorrect: boolean) => void;
  onCompleteEndless: (result: EndlessRunResult) => void;
  onCompleteFastestFinger: (result: FastestFingerResult) => void;
}

const LETTERS = ['A', 'B', 'C', 'D'] as const;
const ENDLESS_SECONDS = 18;
const FFF_SECONDS = 15;

const COPY: Record<
  Language,
  {
    endlessTab: string;
    fffTab: string;
    endlessSubtitle: string;
    fffSubtitle: string;
    streakLabel: string;
    bestStreak: string;
    oneLifeRule: string;
    gameOverTitle: string;
    newRecord: string;
    playAgain: string;
    backHome: string;
    startEndless: string;
    startFff: string;
    undo: string;
    clear: string;
    submitOrder: string;
    fffWin: string;
    fffLose: string;
    correctOrder: string;
    bonusItemWon: string;
    nextPuzzle: string;
    yourOrder: string;
  }
> = {
  vi: {
    endlessTab: 'Vô Tận 1 Mạng',
    fffTab: 'Xếp Thứ Tự Nhanh',
    endlessSubtitle: 'Độ khó tăng dần qua hơn 255 câu hỏi. Sai 1 câu dừng cuộc chơi ngay — phá kỷ lục chuỗi thắng!',
    fffSubtitle: 'Mini-game kinh điển 15 giây: xếp 4 sự kiện đúng thứ tự để săn Vàng và Vật phẩm chiến thuật miễn phí.',
    streakLabel: 'Chuỗi đúng',
    bestStreak: 'Kỷ lục',
    oneLifeRule: '1 Mạng · Sai là dừng',
    gameOverTitle: 'Kết thúc chuỗi Vô Tận',
    newRecord: 'Kỷ lục cá nhân mới!',
    playAgain: 'Thử lại ngay',
    backHome: 'Về trang chủ',
    startEndless: 'Bắt đầu Vô Tận',
    startFff: 'Bắt đầu 15 giây',
    undo: 'Lùi 1 bước',
    clear: 'Xóa hết',
    submitOrder: 'Chốt thứ tự',
    fffWin: 'Chính xác tuyệt đối!',
    fffLose: 'Thứ tự chưa đúng hoặc hết giờ!',
    correctOrder: 'Thứ tự chính xác',
    bonusItemWon: 'Quà thưởng thêm: +1 vật phẩm chiến thuật',
    nextPuzzle: 'Thử thách mới',
    yourOrder: 'Thứ tự bạn chọn',
  },
  en: {
    endlessTab: 'Endless Sudden Death',
    fffTab: 'Fastest Finger First',
    endlessSubtitle: 'Escalating difficulty across 255+ questions. One mistake ends the run — set a new streak record!',
    fffSubtitle: 'Classic 15-second ordering sprint: sort 4 items in exact order for Gold and a free tactical item.',
    streakLabel: 'Streak',
    bestStreak: 'Best',
    oneLifeRule: '1 Life · Sudden Death',
    gameOverTitle: 'Sudden Death Ended',
    newRecord: 'New Personal Record!',
    playAgain: 'Run Again',
    backHome: 'Back Home',
    startEndless: 'Start Endless Run',
    startFff: 'Start 15s Sprint',
    undo: 'Undo',
    clear: 'Clear',
    submitOrder: 'Lock Order',
    fffWin: 'Exact Order Locked!',
    fffLose: 'Incorrect order or time up!',
    correctOrder: 'Correct Order',
    bonusItemWon: 'Bonus Drop: +1 Tactical Item',
    nextPuzzle: 'Next Puzzle',
    yourOrder: 'Your Order',
  },
  ja: {
    endlessTab: 'エンドレス1ライフ',
    fffTab: '早押し並べ替え',
    endlessSubtitle: '255問以上から難易度が上昇。1問ミスで即終了の極限サドンデス！',
    fffSubtitle: '15秒以内に4項目を正しい順に並べてゴールドと戦術アイテムを獲得。',
    streakLabel: '連続正解',
    bestStreak: '自己ベスト',
    oneLifeRule: '1ライフ・即終了',
    gameOverTitle: 'エンドレス終了',
    newRecord: '自己ベスト更新！',
    playAgain: 'もう一度挑戦',
    backHome: 'ホームへ戻る',
    startEndless: 'エンドレス開始',
    startFff: '15秒チャレンジ開始',
    undo: '1つ戻す',
    clear: 'リセット',
    submitOrder: '順序を確定',
    fffWin: '完全正解！',
    fffLose: '不正解または時間切れ',
    correctOrder: '正しい順序',
    bonusItemWon: 'ボーナス獲得：戦術アイテム×1',
    nextPuzzle: '次の問題へ',
    yourOrder: 'あなたの解答',
  },
  es: {
    endlessTab: 'Infinito 1 Vida',
    fffTab: 'Orden Rápido 15s',
    endlessSubtitle: 'Dificultad creciente entre 255+ preguntas. Un error termina la partida.',
    fffSubtitle: 'Minijuego clásico de 15s: ordena 4 elementos para ganar Oro y un objeto táctico gratis.',
    streakLabel: 'Racha',
    bestStreak: 'Récord',
    oneLifeRule: '1 Vida · Muerte súbita',
    gameOverTitle: 'Fin de racha',
    newRecord: '¡Nuevo récord personal!',
    playAgain: 'Jugar de nuevo',
    backHome: 'Volver al inicio',
    startEndless: 'Iniciar Infinito',
    startFff: 'Iniciar reto 15s',
    undo: 'Deshacer',
    clear: 'Limpiar',
    submitOrder: 'Confirmar orden',
    fffWin: '¡Orden exacto!',
    fffLose: 'Orden incorrecto o tiempo agotado',
    correctOrder: 'Orden correcto',
    bonusItemWon: 'Bono extra: +1 objeto táctico',
    nextPuzzle: 'Siguiente reto',
    yourOrder: 'Tu orden',
  },
};

function shuffle<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function buildEndlessDeck(): Question[] {
  const t1 = shuffle(ALL_QUESTIONS.filter((q) => q.difficulty === 1));
  const t2 = shuffle(ALL_QUESTIONS.filter((q) => q.difficulty === 2));
  const t3 = shuffle(ALL_QUESTIONS.filter((q) => q.difficulty === 3));
  // Escalating wave: 5 Tier 1 -> 8 Tier 2 -> 12 Tier 3 -> rest shuffled
  const wave = [...t1.slice(0, 5), ...t2.slice(0, 8), ...t3.slice(0, 12)];
  const used = new Set(wave.map((q) => q.id));
  const remainder = shuffle(ALL_QUESTIONS.filter((q) => !used.has(q.id)));
  return [...wave, ...remainder];
}

export const EndlessArena: React.FC<EndlessArenaProps> = ({
  lang,
  profile,
  voiceEnabled,
  onToggleVoice,
  onExit,
  onRecordAnswerOutcome,
  onCompleteEndless,
  onCompleteFastestFinger,
}) => {
  const t = TRANSLATIONS[lang];
  const c = COPY[lang];

  const [subMode, setSubMode] = useState<'endless' | 'fastest'>('endless');

  // --- Endless state ---
  const [endlessPhase, setEndlessPhase] = useState<'ready' | 'playing' | 'gameover'>('ready');
  const [deck, setDeck] = useState<Question[]>(() => buildEndlessDeck());
  const [eIdx, setEIdx] = useState(0);
  const [eTimeLeft, setETimeLeft] = useState(ENDLESS_SECONDS);
  const [streak, setStreak] = useState(0);
  const [eFeedback, setEFeedback] = useState<{ chosen: number | null; isRight: boolean } | null>(
    null
  );
  const [endlessSummary, setEndlessSummary] = useState<EndlessRunResult | null>(null);
  const eStartMsRef = useRef(Date.now());
  const eTimesRef = useRef<number[]>([]);
  const eAdvanceTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // --- Fastest Finger First state ---
  const [fffPhase, setFffPhase] = useState<'ready' | 'playing' | 'result'>('ready');
  const [puzzleIdx, setPuzzleIdx] = useState(() =>
    Math.floor(Math.random() * FASTEST_FINGER_PUZZLES.length)
  );
  const [shuffledOrder, setShuffledOrder] = useState<number[]>([0, 1, 2, 3]);
  const [pickedOrder, setPickedOrder] = useState<number[]>([]);
  const [fffTimeMs, setFffTimeMs] = useState(FFF_SECONDS * 1000);
  const [fffResult, setFffResult] = useState<FastestFingerResult | null>(null);
  const fffStartMsRef = useRef(Date.now());

  const currentEndlessQuestion = deck[eIdx % Math.max(1, deck.length)] ?? null;
  const currentPuzzle: FastestFingerPuzzle =
    FASTEST_FINGER_PUZZLES[puzzleIdx % FASTEST_FINGER_PUZZLES.length];

  useEffect(() => {
    return () => {
      if (eAdvanceTimerRef.current) clearTimeout(eAdvanceTimerRef.current);
      voiceNarrator.stop();
      soundEngine.stopTensionMusic();
    };
  }, []);

  // ================= ENDLESS LOGIC =================
  const startEndless = useCallback(() => {
    if (eAdvanceTimerRef.current) clearTimeout(eAdvanceTimerRef.current);
    soundEngine.playClick();
    setDeck(buildEndlessDeck());
    setEIdx(0);
    setETimeLeft(ENDLESS_SECONDS);
    setStreak(0);
    setEFeedback(null);
    setEndlessSummary(null);
    eTimesRef.current = [];
    eStartMsRef.current = Date.now();
    setEndlessPhase('playing');
    soundEngine.startTensionMusic(2);
  }, []);

  useEffect(() => {
    if (subMode === 'endless' && endlessPhase === 'playing' && currentEndlessQuestion && voiceEnabled && !eFeedback) {
      voiceNarrator.speakQuestion(
        currentEndlessQuestion.text[lang],
        currentEndlessQuestion.options[lang],
        lang,
        streak + 1
      );
    }
  }, [subMode, endlessPhase, currentEndlessQuestion, lang, streak, voiceEnabled, eFeedback]);

  const finishEndlessRun = useCallback(
    (finalStreak: number) => {
      soundEngine.stopTensionMusic();
      const avgSec =
        eTimesRef.current.length > 0
          ? Number(
              (
                eTimesRef.current.reduce((a, b) => a + b, 0) / eTimesRef.current.length
              ).toFixed(1)
            )
          : 0;
      const goldEarned = Math.min(1200, Math.max(15, finalStreak * 25));
      const xpEarned = Math.min(400, Math.max(10, finalStreak * 12));
      const summary: EndlessRunResult = {
        streak: finalStreak,
        goldEarned,
        xpEarned,
        avgResponseSec: avgSec,
      };
      setEndlessSummary(summary);
      setEndlessPhase('gameover');
      onCompleteEndless(summary);
    },
    [onCompleteEndless]
  );

  const handleEndlessChoice = useCallback(
    (chosenIdx: number | null) => {
      if (endlessPhase !== 'playing' || eFeedback || !currentEndlessQuestion) return;
      voiceNarrator.stop();
      const elapsedSec = Math.min(
        ENDLESS_SECONDS,
        Math.max(0.3, (Date.now() - eStartMsRef.current) / 1000)
      );
      eTimesRef.current.push(elapsedSec);

      const isRight = chosenIdx === currentEndlessQuestion.correctIndex;
      onRecordAnswerOutcome(currentEndlessQuestion, chosenIdx ?? -1, isRight);
      setEFeedback({ chosen: chosenIdx, isRight });

      if (isRight) {
        const nextStreak = streak + 1;
        setStreak(nextStreak);
        if (nextStreak % 5 === 0) {
          soundEngine.playCombo(3);
          soundEngine.startTensionMusic(3);
        } else {
          soundEngine.playCorrect();
        }
        eAdvanceTimerRef.current = setTimeout(() => {
          setEFeedback(null);
          setEIdx((prev) => prev + 1);
          setETimeLeft(ENDLESS_SECONDS);
          eStartMsRef.current = Date.now();
        }, 550);
      } else {
        soundEngine.playWrong();
        eAdvanceTimerRef.current = setTimeout(() => {
          finishEndlessRun(streak);
        }, 900);
      }
    },
    [currentEndlessQuestion, eFeedback, endlessPhase, finishEndlessRun, onRecordAnswerOutcome, streak]
  );

  useEffect(() => {
    if (subMode !== 'endless' || endlessPhase !== 'playing' || eFeedback) return;
    if (eTimeLeft <= 0) {
      handleEndlessChoice(null);
      return;
    }
    const id = setTimeout(() => {
      if (eTimeLeft <= 5) soundEngine.playTick(true);
      setETimeLeft((s) => s - 1);
    }, 1000);
    return () => clearTimeout(id);
  }, [subMode, endlessPhase, eFeedback, eTimeLeft, handleEndlessChoice]);

  // Keyboard shortcuts for Endless
  useEffect(() => {
    if (subMode !== 'endless' || endlessPhase !== 'playing' || eFeedback) return;
    const onKeyDown = (e: KeyboardEvent) => {
      const map: Record<string, number> = {
        '1': 0,
        a: 0,
        A: 0,
        '2': 1,
        b: 1,
        B: 1,
        '3': 2,
        c: 2,
        C: 2,
        '4': 3,
        d: 3,
        D: 3,
      };
      if (e.key in map) {
        e.preventDefault();
        handleEndlessChoice(map[e.key]);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [subMode, endlessPhase, eFeedback, handleEndlessChoice]);

  // ================= FASTEST FINGER FIRST LOGIC =================
  const startFastestFinger = useCallback((advancePuzzle = false) => {
    soundEngine.playClick();
    if (advancePuzzle) {
      setPuzzleIdx((idx) => (idx + 1) % FASTEST_FINGER_PUZZLES.length);
    }
    setShuffledOrder(shuffle([0, 1, 2, 3]));
    setPickedOrder([]);
    setFffTimeMs(FFF_SECONDS * 1000);
    setFffResult(null);
    fffStartMsRef.current = Date.now();
    setFffPhase('playing');
    soundEngine.startTensionMusic(2);
  }, []);

  const resolveFastestFinger = useCallback(
    (finalOrder: number[]) => {
      if (fffPhase !== 'playing') return;
      soundEngine.stopTensionMusic();
      const elapsedSec = Number(
        Math.min(FFF_SECONDS, Math.max(0.5, (Date.now() - fffStartMsRef.current) / 1000)).toFixed(
          2
        )
      );
      const isExact =
        finalOrder.length === 4 &&
        finalOrder[0] === 0 &&
        finalOrder[1] === 1 &&
        finalOrder[2] === 2 &&
        finalOrder[3] === 3;

      const bonusItem: ItemType | undefined = isExact
        ? Math.random() < 0.5
          ? 'timeFreeze'
          : 'expertHint'
        : undefined;
      const speedGold = isExact ? Math.round(Math.max(0, FFF_SECONDS - elapsedSec) * 5) : 0;
      const result: FastestFingerResult = {
        won: isExact,
        elapsedSec,
        goldEarned: isExact ? 85 + speedGold : 15,
        xpEarned: isExact ? 55 : 15,
        bonusItem,
      };
      if (isExact) {
        soundEngine.playVictory();
      } else {
        soundEngine.playWrong();
      }
      setFffResult(result);
      setFffPhase('result');
      onCompleteFastestFinger(result);
    },
    [fffPhase, onCompleteFastestFinger]
  );

  useEffect(() => {
    if (subMode !== 'fastest' || fffPhase !== 'playing') return;
    const id = setInterval(() => {
      const remaining = FFF_SECONDS * 1000 - (Date.now() - fffStartMsRef.current);
      if (remaining <= 0) {
        setFffTimeMs(0);
        clearInterval(id);
        resolveFastestFinger(pickedOrder);
      } else {
        setFffTimeMs(remaining);
      }
    }, 100);
    return () => clearInterval(id);
  }, [subMode, fffPhase, pickedOrder, resolveFastestFinger]);

  const handleToggleFffItem = (canonicalIndex: number) => {
    if (fffPhase !== 'playing') return;
    if (pickedOrder.includes(canonicalIndex)) return;
    soundEngine.playClick();
    const next = [...pickedOrder, canonicalIndex];
    setPickedOrder(next);
    if (next.length === 4) {
      resolveFastestFinger(next);
    }
  };

  const displayItems = useMemo(() => {
    return shuffledOrder.map((canonicalIdx, displaySlot) => {
      const item = currentPuzzle.items[canonicalIdx];
      return {
        canonicalIdx,
        letter: LETTERS[displaySlot],
        label: item ? item.label[lang] || item.label.en : '',
      };
    });
  }, [currentPuzzle, lang, shuffledOrder]);

  return (
    <div className="mx-auto max-w-4xl px-4 py-6 sm:py-8 space-y-6">
      {/* Header & Sub-mode Switcher */}
      <div className="flex flex-wrap items-center justify-between gap-4 pb-5 border-b border-white/10">
        <div className="flex items-center gap-2 rounded-xl bg-[#0E1A30] border border-white/10 p-1">
          <button
            onClick={() => {
              soundEngine.stopTensionMusic();
              voiceNarrator.stop();
              setSubMode('endless');
            }}
            className={`min-h-[38px] px-4 rounded-lg text-xs font-bold inline-flex items-center gap-1.5 transition-colors whitespace-nowrap ${
              subMode === 'endless'
                ? 'bg-[#E5B84B] text-[#060D1C]'
                : 'text-slate-300 hover:text-white'
            }`}
          >
            <InfinityIcon className="w-4 h-4" />
            {c.endlessTab}
          </button>
          <button
            onClick={() => {
              soundEngine.stopTensionMusic();
              voiceNarrator.stop();
              setSubMode('fastest');
            }}
            className={`min-h-[38px] px-4 rounded-lg text-xs font-bold inline-flex items-center gap-1.5 transition-colors whitespace-nowrap ${
              subMode === 'fastest'
                ? 'bg-[#E5B84B] text-[#060D1C]'
                : 'text-slate-300 hover:text-white'
            }`}
          >
            <ListOrdered className="w-4 h-4" />
            {c.fffTab}
          </button>
        </div>

        <button
          onClick={() => {
            soundEngine.stopTensionMusic();
            voiceNarrator.stop();
            onExit();
          }}
          className="min-h-[40px] px-4 rounded-xl bg-[#0E1A30] border border-white/15 text-xs font-semibold text-slate-200 hover:border-white/30 inline-flex items-center gap-1.5 whitespace-nowrap"
        >
          <ArrowLeft className="w-4 h-4" />
          {c.backHome}
        </button>
      </div>

      {/* ================= SUB-MODE 1: ENDLESS SUDDEN DEATH ================= */}
      {subMode === 'endless' && (
        <>
          {endlessPhase === 'ready' && (
            <div className="rounded-2xl bg-[#0E1A30] border border-white/10 p-6 sm:p-8 text-center space-y-5">
              <div className="w-16 h-16 rounded-2xl mx-auto flex items-center justify-center bg-rose-500/15 border border-rose-400/35">
                <Flame className="w-8 h-8 text-rose-400" />
              </div>
              <div className="space-y-2 max-w-xl mx-auto">
                <h1 className="font-display font-bold text-2xl sm:text-3xl text-white">
                  {c.endlessTab}
                </h1>
                <p className="text-sm text-slate-400">{c.endlessSubtitle}</p>
              </div>
              <div className="flex items-center justify-center gap-4 text-xs font-mono-num text-slate-300">
                <span>{c.oneLifeRule}</span>
                <span className="text-slate-600">·</span>
                <span className="text-[#F2C964] font-bold">
                  {c.bestStreak}: {profile.endlessBestStreak ?? 0}
                </span>
              </div>
              <button
                onClick={startEndless}
                className="min-h-[46px] px-7 rounded-xl bg-[#E5B84B] text-[#060D1C] font-bold text-sm hover:bg-[#F2C964] transition-colors inline-flex items-center gap-2"
              >
                <InfinityIcon className="w-4 h-4" />
                {c.startEndless}
              </button>
            </div>
          )}

          {endlessPhase === 'playing' && currentEndlessQuestion && (
            <div className="space-y-5">
              <div className="rounded-2xl bg-[#0E1A30] border border-white/10 p-4 flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-4 font-mono-num text-sm">
                  <span className="font-bold text-[#F2C964] flex items-center gap-1.5">
                    <Flame className="w-4 h-4 text-rose-400" />
                    {c.streakLabel}: {streak}
                  </span>
                  <span className="text-xs text-slate-400">
                    {c.bestStreak}: {Math.max(profile.endlessBestStreak ?? 0, streak)}
                  </span>
                </div>
                <div className="flex items-center gap-3 font-mono-num text-xs">
                  <span
                    className={`inline-flex items-center gap-1 font-bold text-sm ${
                      eTimeLeft <= 5 ? 'text-rose-400' : 'text-emerald-300'
                    }`}
                  >
                    <Clock className="w-4 h-4" />
                    {eTimeLeft}s
                  </span>
                  <button
                    onClick={onToggleVoice}
                    className={`min-h-[34px] px-2.5 rounded-lg border text-xs inline-flex items-center gap-1 ${
                      voiceEnabled
                        ? 'border-[#E5B84B]/50 text-[#F2C964] bg-[#E5B84B]/10'
                        : 'border-white/10 text-slate-400 bg-[#060D1C]'
                    }`}
                  >
                    {voiceEnabled ? <Volume2 className="w-3.5 h-3.5" /> : <VolumeX className="w-3.5 h-3.5" />}
                    MC
                  </button>
                </div>
              </div>

              <div className="rounded-2xl bg-[#0E1A30] border border-white/10 p-5 sm:p-7 space-y-5">
                <div className="text-xs text-slate-400">
                  {t.categories[currentEndlessQuestion.category]} · Tier{' '}
                  {currentEndlessQuestion.difficulty} · {c.oneLifeRule}
                </div>
                <h2 className="font-display font-bold text-lg sm:text-2xl text-white leading-snug">
                  {currentEndlessQuestion.text[lang]}
                </h2>

                {currentEndlessQuestion.visual && (
                  <QuestionVisual visual={currentEndlessQuestion.visual} />
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {currentEndlessQuestion.options[lang].map((opt, idx) => {
                    let style =
                      'bg-[#060D1C] border-white/15 text-slate-100 hover:border-[#E5B84B]/60 hover:bg-[#11223D]';
                    if (eFeedback) {
                      if (idx === currentEndlessQuestion.correctIndex) {
                        style = 'bg-emerald-950/75 border-emerald-400 text-emerald-100';
                      } else if (idx === eFeedback.chosen) {
                        style = 'bg-rose-950/75 border-rose-500 text-rose-100';
                      } else {
                        style = 'bg-[#060D1C]/60 border-white/10 text-slate-400';
                      }
                    }

                    return (
                      <button
                        key={idx}
                        disabled={Boolean(eFeedback)}
                        onClick={() => handleEndlessChoice(idx)}
                        className={`min-h-[58px] rounded-xl border px-4 py-3 text-left flex items-center gap-3 transition-colors ${style}`}
                      >
                        <span className="font-mono-num text-xs font-bold text-[#F2C964] shrink-0">
                          {LETTERS[idx]}
                        </span>
                        <span className="text-sm font-medium leading-snug">{opt}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {endlessPhase === 'gameover' && endlessSummary && (
            <div className="rounded-2xl bg-[#0E1A30] border border-[#E5B84B]/35 p-6 sm:p-8 text-center space-y-6">
              <div className="space-y-2">
                <h2 className="font-display font-bold text-2xl sm:text-3xl text-white">
                  {c.gameOverTitle}
                </h2>
                {endlessSummary.streak > (profile.endlessBestStreak ?? 0) && endlessSummary.streak > 0 && (
                  <p className="text-sm font-semibold text-emerald-300">★ {c.newRecord}</p>
                )}
              </div>

              {currentEndlessQuestion && (
                <div className="rounded-xl bg-[#060D1C] border border-white/10 p-4 text-left space-y-1.5">
                  <div className="text-xs text-slate-400">{currentEndlessQuestion.text[lang]}</div>
                  <div className="text-xs text-emerald-300 font-semibold">
                    {LETTERS[currentEndlessQuestion.correctIndex]}.{' '}
                    {currentEndlessQuestion.options[lang][currentEndlessQuestion.correctIndex]}
                  </div>
                  <div className="text-xs text-slate-400">
                    {currentEndlessQuestion.explanation[lang]}
                  </div>
                </div>
              )}

              <div className="grid grid-cols-3 gap-3">
                <div className="rounded-xl bg-[#060D1C] border border-white/10 p-3.5">
                  <div className="text-xs text-slate-400">{c.streakLabel}</div>
                  <div className="font-mono-num text-2xl font-bold text-white mt-1">
                    {endlessSummary.streak}
                  </div>
                </div>
                <div className="rounded-xl bg-[#060D1C] border border-white/10 p-3.5">
                  <div className="text-xs text-slate-400">Gold</div>
                  <div className="font-mono-num text-2xl font-bold text-[#F2C964] mt-1">
                    +{endlessSummary.goldEarned}
                  </div>
                </div>
                <div className="rounded-xl bg-[#060D1C] border border-white/10 p-3.5">
                  <div className="text-xs text-slate-400">Season XP</div>
                  <div className="font-mono-num text-2xl font-bold text-sky-300 mt-1">
                    +{endlessSummary.xpEarned}
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-center gap-3">
                <button
                  onClick={startEndless}
                  className="min-h-[44px] px-6 rounded-xl bg-[#E5B84B] text-[#060D1C] font-bold text-xs hover:bg-[#F2C964] inline-flex items-center gap-1.5"
                >
                  <RotateCcw className="w-4 h-4" />
                  {c.playAgain}
                </button>
                <button
                  onClick={onExit}
                  className="min-h-[44px] px-4 rounded-xl bg-[#060D1C] border border-white/15 text-slate-200 font-semibold text-xs hover:border-white/30"
                >
                  {c.backHome}
                </button>
              </div>
            </div>
          )}
        </>
      )}

      {/* ================= SUB-MODE 2: FASTEST FINGER FIRST ================= */}
      {subMode === 'fastest' && (
        <>
          {fffPhase === 'ready' && (
            <div className="rounded-2xl bg-[#0E1A30] border border-white/10 p-6 sm:p-8 text-center space-y-5">
              <div className="w-16 h-16 rounded-2xl mx-auto flex items-center justify-center bg-[#E5B84B]/15 border border-[#E5B84B]/35">
                <ListOrdered className="w-8 h-8 text-[#F2C964]" />
              </div>
              <div className="space-y-2 max-w-xl mx-auto">
                <h1 className="font-display font-bold text-2xl sm:text-3xl text-white">
                  {c.fffTab}
                </h1>
                <p className="text-sm text-slate-400">{c.fffSubtitle}</p>
              </div>
              <button
                onClick={() => startFastestFinger(false)}
                className="min-h-[46px] px-7 rounded-xl bg-[#E5B84B] text-[#060D1C] font-bold text-sm hover:bg-[#F2C964] inline-flex items-center gap-2"
              >
                <Sparkles className="w-4 h-4" />
                {c.startFff}
              </button>
            </div>
          )}

          {fffPhase === 'playing' && (
            <div className="rounded-2xl bg-[#0E1A30] border border-white/10 p-5 sm:p-7 space-y-5">
              <div className="flex items-center justify-between gap-3">
                <span className="text-xs font-semibold uppercase tracking-wider text-[#F2C964]">
                  {c.fffTab}
                </span>
                <span
                  className={`font-mono-num text-lg font-bold inline-flex items-center gap-1.5 ${
                    fffTimeMs <= 5000 ? 'text-rose-400' : 'text-emerald-300'
                  }`}
                >
                  <Clock className="w-4 h-4" />
                  {(fffTimeMs / 1000).toFixed(1)}s
                </span>
              </div>

              <div className="h-2 rounded-full bg-white/10 overflow-hidden">
                <div
                  className={`h-full transition-all duration-100 ${
                    fffTimeMs <= 5000 ? 'bg-rose-500' : 'bg-[#E5B84B]'
                  }`}
                  style={{ width: `${Math.max(0, (fffTimeMs / (FFF_SECONDS * 1000)) * 100)}%` }}
                />
              </div>

              <h2 className="font-display font-bold text-lg sm:text-2xl text-white leading-snug">
                {currentPuzzle.prompt[lang]}
              </h2>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {displayItems.map((item) => {
                  const orderRank = pickedOrder.indexOf(item.canonicalIdx);
                  const isPicked = orderRank >= 0;
                  return (
                    <button
                      key={item.canonicalIdx}
                      disabled={isPicked}
                      onClick={() => handleToggleFffItem(item.canonicalIdx)}
                      className={`min-h-[60px] rounded-xl border px-4 py-3 text-left flex items-center justify-between gap-3 transition-colors ${
                        isPicked
                          ? 'bg-[#E5B84B]/15 border-[#E5B84B] text-[#F2C964]'
                          : 'bg-[#060D1C] border-white/15 text-white hover:border-[#E5B84B]/60 hover:bg-[#11223D]'
                      }`}
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <span className="font-mono-num text-xs font-bold text-[#F2C964] shrink-0">
                          {item.letter}
                        </span>
                        <span className="text-sm font-medium leading-snug">{item.label}</span>
                      </div>
                      {isPicked && (
                        <span className="w-6 h-6 rounded-full bg-[#E5B84B] text-[#060D1C] font-mono-num text-xs font-extrabold flex items-center justify-center shrink-0">
                          {orderRank + 1}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-white/10">
                <div className="text-xs text-slate-400">
                  {c.yourOrder}:{' '}
                  <span className="font-mono-num text-white font-bold">
                    {pickedOrder.length > 0
                      ? pickedOrder
                          .map((cIdx) => displayItems.find((d) => d.canonicalIdx === cIdx)?.letter)
                          .join(' → ')
                      : '—'}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setPickedOrder((prev) => prev.slice(0, -1))}
                    disabled={pickedOrder.length === 0}
                    className="min-h-[38px] px-3 rounded-lg bg-[#060D1C] border border-white/15 text-xs text-slate-200 disabled:opacity-40 inline-flex items-center gap-1"
                  >
                    <Undo2 className="w-3.5 h-3.5" />
                    {c.undo}
                  </button>
                  <button
                    onClick={() => setPickedOrder([])}
                    disabled={pickedOrder.length === 0}
                    className="min-h-[38px] px-3 rounded-lg bg-[#060D1C] border border-white/15 text-xs text-slate-200 disabled:opacity-40"
                  >
                    {c.clear}
                  </button>
                </div>
              </div>
            </div>
          )}

          {fffPhase === 'result' && fffResult && (
            <div className="rounded-2xl bg-[#0E1A30] border border-[#E5B84B]/35 p-6 sm:p-8 space-y-5">
              <div className="flex items-center gap-3">
                {fffResult.won ? (
                  <CheckCircle2 className="w-8 h-8 text-emerald-400 shrink-0" />
                ) : (
                  <XCircle className="w-8 h-8 text-rose-400 shrink-0" />
                )}
                <div>
                  <h2 className="font-display font-bold text-xl sm:text-2xl text-white">
                    {fffResult.won ? c.fffWin : c.fffLose}
                  </h2>
                  <p className="text-xs text-slate-400 font-mono-num">
                    {fffResult.elapsedSec}s · +{fffResult.goldEarned} Gold · +{fffResult.xpEarned}{' '}
                    XP
                  </p>
                </div>
              </div>

              {fffResult.bonusItem && (
                <div className="rounded-xl bg-emerald-950/50 border border-emerald-400/35 px-4 py-2.5 text-xs text-emerald-200 font-semibold">
                  ★ {c.bonusItemWon} (
                  {
                    {
                      timeFreeze: t.itemTimeFreeze,
                      safetyShield: t.itemSafetyShield,
                      doublePrize: t.itemDoublePrize,
                      expertHint: t.itemExpertHint,
                    }[fffResult.bonusItem]
                  }
                  )
                </div>
              )}

              <div className="rounded-xl bg-[#060D1C] border border-white/10 p-4 space-y-2">
                <div className="text-xs font-semibold text-[#F2C964]">{c.correctOrder}:</div>
                <ol className="space-y-1.5 text-sm text-slate-200 list-decimal list-inside">
                  {currentPuzzle.items.map((item) => (
                    <li key={item.id}>
                      {item.label[lang] || item.label.en}{' '}
                      <span className="font-mono-num text-xs text-[#F2C964]">({item.subValue})</span>
                    </li>
                  ))}
                </ol>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <button
                  onClick={() => startFastestFinger(true)}
                  className="min-h-[44px] px-6 rounded-xl bg-[#E5B84B] text-[#060D1C] font-bold text-xs hover:bg-[#F2C964] inline-flex items-center gap-1.5"
                >
                  <RotateCcw className="w-4 h-4" />
                  {c.nextPuzzle}
                </button>
                <button
                  onClick={onExit}
                  className="min-h-[44px] px-4 rounded-xl bg-[#060D1C] border border-white/15 text-slate-200 font-semibold text-xs hover:border-white/30"
                >
                  {c.backHome}
                </button>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
};
