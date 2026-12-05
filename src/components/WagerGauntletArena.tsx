import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Coins,
  Flame,
  LogOut,
  Play,
  RotateCcw,
  Share2,
  ShieldCheck,
  Timer,
  TrendingUp,
  Trophy,
  XCircle,
} from 'lucide-react';
import { ConfettiBurst } from './ConfettiBurst.tsx';
import { QuestionVisual } from './QuestionVisual.tsx';
import { TRANSLATIONS } from '../data/i18n.ts';
import { soundEngine } from '../lib/soundEngine.ts';
import { downloadOrShareWinnerCard } from '../lib/winnerCardGenerator.ts';
import type { Language, Question, QuestionCategory } from '../types/game.ts';

interface WagerGauntletArenaProps {
  lang: Language;
  questionPool: Question[];
  playerName: string;
  bestChips: number;
  liteMode?: boolean;
  onQuestionResult?: (category: QuestionCategory, correct: boolean, questionId: string) => void;
  onComplete: (result: {
    finalChips: number;
    cashedOut: boolean;
    roundsCleared: number;
    correctCount: number;
    totalAnswered: number;
    goldEarned: number;
    xpEarned: number;
    detail: string;
  }) => void;
  onExit: () => void;
}

const TOTAL_ROUNDS = 7;
const STARTING_CHIPS = 1000;
const QUESTION_SECONDS = 20;

const COPY: Record<
  Language,
  {
    title: string;
    subtitle: string;
    startBtn: string;
    backHome: string;
    bestChips: string;
    roundLabel: string;
    chipsLabel: string;
    categoryPreview: string;
    difficultyLabel: string;
    chooseWager: string;
    lockWager: string;
    cashOut: string;
    cashOutHint: string;
    allIn: string;
    correctPay: string;
    wrongPay: string;
    busted: string;
    nextRound: string;
    viewSummary: string;
    playAgain: string;
    shareCard: string;
    cashedOutTitle: string;
    gauntletCleared: string;
    bustedTitle: string;
    diffNames: [string, string, string];
  }
> = {
  vi: {
    title: 'Sàn Cược Trí Tuệ 7 Vòng',
    subtitle: 'Khởi đầu với 1.000 Chip. Trước mỗi câu, bạn chỉ thấy Chủ đề & Độ khó để quyết định mức cược (10% đến ALL-IN 100%). Từ vòng 5 có thể Rút Tiền Bảo Toàn!',
    startBtn: 'Vào sàn cược (1.000 Chip)',
    backHome: 'Về sảnh chính',
    bestChips: 'Kỷ lục Chip',
    roundLabel: 'Vòng',
    chipsLabel: 'Số dư Chip',
    categoryPreview: 'Chủ đề vòng này',
    difficultyLabel: 'Độ khó',
    chooseWager: 'Đặt mức cược trước khi xem câu hỏi',
    lockWager: 'Chốt cược & Mở câu hỏi',
    cashOut: 'Rút Tiền Bảo Toàn',
    cashOutHint: 'Mở khóa từ Vòng 5 — giữ nguyên toàn bộ số Chip hiện có!',
    allIn: 'ALL-IN 100%',
    correctPay: 'Thắng cược!',
    wrongPay: 'Mất cược!',
    busted: 'Cháy túi (0 Chip)!',
    nextRound: 'Sang vòng kế tiếp',
    viewSummary: 'Tổng kết sàn cược',
    playAgain: 'Đấu lại 7 vòng',
    shareCard: 'Tải Thẻ Chiến Tích',
    cashedOutTitle: 'Rút Tiền An Toàn Thành Công!',
    gauntletCleared: 'Chinh Phục Trọn 7 Vòng Cược!',
    bustedTitle: 'Hết Chip Trên Sàn Cược!',
    diffNames: ['Dễ', 'Trung bình', 'Khó'],
  },
  en: {
    title: '7-Round All-In Wager Gauntlet',
    subtitle: 'Start with 1,000 Chips. Before each question, see only its Category & Difficulty and wager 10% to ALL-IN 100%. Safe Cash-Out unlocks at Round 5!',
    startBtn: 'Enter Gauntlet (1,000 Chips)',
    backHome: 'Back to Home',
    bestChips: 'Best Chips',
    roundLabel: 'Round',
    chipsLabel: 'Chip Stack',
    categoryPreview: 'Upcoming Category',
    difficultyLabel: 'Difficulty',
    chooseWager: 'Set your wager before seeing the question',
    lockWager: 'Lock Wager & Reveal Question',
    cashOut: 'Safe Cash-Out',
    cashOutHint: 'Unlocked from Round 5 — bank all current chips safely!',
    allIn: 'ALL-IN 100%',
    correctPay: 'Wager Won!',
    wrongPay: 'Wager Lost!',
    busted: 'Busted (0 Chips)!',
    nextRound: 'Next Round',
    viewSummary: 'Final Payout',
    playAgain: 'Play 7 Rounds Again',
    shareCard: 'Save Winner Card',
    cashedOutTitle: 'Cashed Out Safely!',
    gauntletCleared: '7-Round Wager Gauntlet Cleared!',
    bustedTitle: 'Busted Out of the Gauntlet!',
    diffNames: ['Easy', 'Medium', 'Hard'],
  },
  ja: {
    title: '7ラウンド・オールイン賭けアリーナ',
    subtitle: '1,000チップから開始。問題を見る前にジャンルと難易度だけで賭け金（10%〜オールイン）を決定！第5ラウンド以降は安全キャッシュアウト可能。',
    startBtn: '参戦する（1,000チップ）',
    backHome: 'ホームへ戻る',
    bestChips: '最高チップ',
    roundLabel: 'ラウンド',
    chipsLabel: '所持チップ',
    categoryPreview: '次のジャンル',
    difficultyLabel: '難易度',
    chooseWager: '問題を見る前に賭けチップを設定',
    lockWager: 'ベット確定＆問題オープン',
    cashOut: '安全キャッシュアウト',
    cashOutHint: '第5ラウンドから解放—現在のチップを確定！',
    allIn: 'ALL-IN 100%',
    correctPay: 'ベット勝利！',
    wrongPay: 'ベット没収！',
    busted: 'チップ0で脱落！',
    nextRound: '次のラウンドへ',
    viewSummary: '最終結果を見る',
    playAgain: 'もう一度挑戦',
    shareCard: '戦績カードを保存',
    cashedOutTitle: '安全キャッシュアウト成功！',
    gauntletCleared: '7ラウンド完全制覇！',
    bustedTitle: 'チップが尽きました！',
    diffNames: ['初級', '中級', '上級'],
  },
  es: {
    title: 'Desafío de Apuestas 7 Rondas',
    subtitle: 'Empiezas con 1.000 fichas. Antes de ver cada pregunta, solo ves Categoría y Dificultad para apostar del 10% al ALL-IN 100%. ¡Retiro seguro desde Ronda 5!',
    startBtn: 'Entrar (1.000 Fichas)',
    backHome: 'Volver al inicio',
    bestChips: 'Récord Fichas',
    roundLabel: 'Ronda',
    chipsLabel: 'Fichas',
    categoryPreview: 'Próxima categoría',
    difficultyLabel: 'Dificultad',
    chooseWager: 'Elige tu apuesta antes de ver la pregunta',
    lockWager: 'Confirmar Apuesta y Ver Pregunta',
    cashOut: 'Retiro Seguro',
    cashOutHint: 'Disponible desde la Ronda 5 — asegura todas tus fichas.',
    allIn: 'ALL-IN 100%',
    correctPay: '¡Apuesta ganada!',
    wrongPay: '¡Apuesta perdida!',
    busted: '¡Sin fichas (0)!',
    nextRound: 'Siguiente Ronda',
    viewSummary: 'Ver resultado final',
    playAgain: 'Jugar 7 rondas de nuevo',
    shareCard: 'Guardar Tarjeta',
    cashedOutTitle: '¡Retiro Seguro Exitoso!',
    gauntletCleared: '¡7 Rondas de Apuestas Superadas!',
    bustedTitle: '¡Te quedaste sin fichas!',
    diffNames: ['Fácil', 'Media', 'Difícil'],
  },
};

function buildSevenRoundDeck(pool: Question[]): Question[] {
  const shuffle = <T,>(arr: T[]): T[] => {
    const copy = [...arr];
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  };
  const d1 = shuffle(pool.filter((q) => q.difficulty === 1));
  const d2 = shuffle(pool.filter((q) => q.difficulty === 2));
  const d3 = shuffle(pool.filter((q) => q.difficulty === 3));
  const picked: Question[] = [...d1.slice(0, 2), ...d2.slice(0, 3), ...d3.slice(0, 2)];
  const used = new Set(picked.map((q) => q.id));
  const rest = shuffle(pool.filter((q) => !used.has(q.id)));
  while (picked.length < TOTAL_ROUNDS && rest.length > 0) {
    picked.push(rest.pop()!);
  }
  return picked.slice(0, TOTAL_ROUNDS);
}

export const WagerGauntletArena: React.FC<WagerGauntletArenaProps> = ({
  lang,
  questionPool,
  playerName,
  bestChips,
  liteMode = false,
  onQuestionResult,
  onComplete,
  onExit,
}) => {
  const t = TRANSLATIONS[lang];
  const c = COPY[lang];

  const [phase, setPhase] = useState<'lobby' | 'wager' | 'question' | 'reveal' | 'summary'>('lobby');
  const [deck, setDeck] = useState<Question[]>([]);
  const [roundIdx, setRoundIdx] = useState(0);
  const [chips, setChips] = useState(STARTING_CHIPS);
  const [wager, setWager] = useState(250);
  const [timeLeft, setTimeLeft] = useState(QUESTION_SECONDS);
  const [selectedOpt, setSelectedOpt] = useState<number | null>(null);
  const [wasCorrect, setWasCorrect] = useState<boolean | null>(null);
  const [correctCount, setCorrectCount] = useState(0);
  const [answeredCount, setAnsweredCount] = useState(0);
  const [cashedOut, setCashedOut] = useState(false);
  const [chipHistory, setChipHistory] = useState<number[]>([STARTING_CHIPS]);
  const [showConfetti, setShowConfetti] = useState(false);
  const [summaryReported, setSummaryReported] = useState(false);

  const currentQuestion = deck[roundIdx] ?? null;
  const minWager = Math.min(chips, Math.max(50, Math.round(chips * 0.1)));

  const startGauntlet = useCallback(() => {
    const built = buildSevenRoundDeck(questionPool);
    setDeck(built);
    setRoundIdx(0);
    setChips(STARTING_CHIPS);
    setWager(Math.round(STARTING_CHIPS * 0.25));
    setSelectedOpt(null);
    setWasCorrect(null);
    setCorrectCount(0);
    setAnsweredCount(0);
    setCashedOut(false);
    setChipHistory([STARTING_CHIPS]);
    setShowConfetti(false);
    setSummaryReported(false);
    setPhase('wager');
    soundEngine.playMilestone();
  }, [questionPool]);

  const finishAndReport = useCallback(
    (finalChipsVal: number, didCashOut: boolean, roundsDone: number, corr: number, ans: number) => {
      setPhase('summary');
      const isWin = finalChipsVal >= STARTING_CHIPS;
      if (isWin) {
        soundEngine.playVictory();
        setShowConfetti(true);
      } else {
        soundEngine.playWrong();
      }
      if (!summaryReported) {
        setSummaryReported(true);
        const goldEarned = Math.max(40, Math.min(2500, Math.round(finalChipsVal * 0.12)));
        const xpEarned = Math.max(25, corr * 22 + Math.round(finalChipsVal / 120));
        const detail = didCashOut
          ? `${c.cashOut} · ${finalChipsVal.toLocaleString()} Chips`
          : finalChipsVal <= 0
            ? `${c.busted}`
            : `${finalChipsVal.toLocaleString()} Chips (${corr}/${ans})`;
        onComplete({
          finalChips: finalChipsVal,
          cashedOut: didCashOut,
          roundsCleared: roundsDone,
          correctCount: corr,
          totalAnswered: ans,
          goldEarned,
          xpEarned,
          detail,
        });
      }
    },
    [c.busted, c.cashOut, onComplete, summaryReported]
  );

  const handleLockWager = useCallback(() => {
    const safeWager = Math.max(minWager, Math.min(chips, wager));
    setWager(safeWager);
    setSelectedOpt(null);
    setWasCorrect(null);
    setTimeLeft(QUESTION_SECONDS);
    setPhase('question');
    soundEngine.playClick();
  }, [chips, minWager, wager]);

  const handleCashOut = useCallback(() => {
    setCashedOut(true);
    finishAndReport(chips, true, roundIdx, correctCount, answeredCount);
  }, [answeredCount, chips, correctCount, finishAndReport, roundIdx]);

  const resolveAnswer = useCallback(
    (optIdx: number | null) => {
      if (phase !== 'question' || !currentQuestion) return;
      const isRight = optIdx !== null && optIdx === currentQuestion.correctIndex;
      const nextChips = isRight ? chips + wager : Math.max(0, chips - wager);
      const nextCorrect = correctCount + (isRight ? 1 : 0);
      const nextAnswered = answeredCount + 1;

      setSelectedOpt(optIdx);
      setWasCorrect(isRight);
      setChips(nextChips);
      setCorrectCount(nextCorrect);
      setAnsweredCount(nextAnswered);
      setChipHistory((prev) => [...prev, nextChips]);
      setPhase('reveal');

      if (isRight) {
        soundEngine.playCorrect();
      } else {
        soundEngine.playWrong();
      }
      onQuestionResult?.(currentQuestion.category, isRight, currentQuestion.id);
    },
    [answeredCount, chips, correctCount, currentQuestion, onQuestionResult, phase, wager]
  );

  useEffect(() => {
    if (phase !== 'question') return;
    if (timeLeft <= 0) {
      resolveAnswer(null);
      return;
    }
    const id = setTimeout(() => setTimeLeft((s) => s - 1), 1000);
    return () => clearTimeout(id);
  }, [phase, resolveAnswer, timeLeft]);

  const handleContinueAfterReveal = useCallback(() => {
    if (chips <= 0 || roundIdx + 1 >= deck.length) {
      finishAndReport(chips, false, roundIdx + 1, correctCount, answeredCount);
      return;
    }
    const nextIdx = roundIdx + 1;
    setRoundIdx(nextIdx);
    const defaultNextWager = Math.min(chips, Math.max(50, Math.round((chips * 0.25) / 10) * 10));
    setWager(defaultNextWager);
    setSelectedOpt(null);
    setWasCorrect(null);
    setPhase('wager');
    soundEngine.playClick();
  }, [answeredCount, chips, correctCount, deck.length, finishAndReport, roundIdx]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const k = e.key.toLowerCase();
      if (phase === 'question') {
        if (k === '1' || k === 'a') resolveAnswer(0);
        else if (k === '2' || k === 'b') resolveAnswer(1);
        else if (k === '3' || k === 'c') resolveAnswer(2);
        else if (k === '4' || k === 'd') resolveAnswer(3);
      } else if (phase === 'reveal' && (k === 'enter' || k === ' ')) {
        e.preventDefault();
        handleContinueAfterReveal();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [handleContinueAfterReveal, phase, resolveAnswer]);

  const summaryGold = useMemo(
    () => Math.max(40, Math.min(2500, Math.round(chips * 0.12))),
    [chips]
  );

  if (phase === 'lobby') {
    return (
      <div className="mx-auto max-w-3xl px-4 py-6 sm:py-10 space-y-6">
        <div className="flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={onExit}
            className="min-h-[42px] px-3.5 rounded-xl bg-[#0E1A30] border border-white/10 text-slate-300 hover:text-white text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap"
          >
            <ArrowLeft className="w-4 h-4" />
            {c.backHome}
          </button>
          <div className="text-xs font-mono-num text-[#F2C964]">
            {c.bestChips}: {bestChips.toLocaleString()}
          </div>
        </div>

        <section className="rounded-3xl bg-[#0E1A30] border border-amber-400/35 p-6 sm:p-8 space-y-6">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 text-xs font-semibold text-amber-300">
              <Flame className="w-4 h-4" />
              HIGH-STAKES TRIVIA · 7 ROUNDS
            </div>
            <h1 className="font-display font-bold text-2xl sm:text-3xl text-white">{c.title}</h1>
            <p className="text-sm text-slate-300 leading-relaxed">{c.subtitle}</p>
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div className="rounded-2xl bg-[#060D1C] border border-white/10 p-4 text-center space-y-1">
              <div className="text-[11px] text-slate-400">{c.chipsLabel}</div>
              <div className="font-mono-num text-xl font-bold text-[#F2C964]">1,000</div>
            </div>
            <div className="rounded-2xl bg-[#060D1C] border border-white/10 p-4 text-center space-y-1">
              <div className="text-[11px] text-slate-400">{c.roundLabel}</div>
              <div className="font-mono-num text-xl font-bold text-white">7</div>
            </div>
            <div className="rounded-2xl bg-[#060D1C] border border-white/10 p-4 text-center space-y-1">
              <div className="text-[11px] text-slate-400">{c.cashOut}</div>
              <div className="font-mono-num text-xl font-bold text-emerald-300">R5+</div>
            </div>
          </div>

          <div className="flex justify-end pt-2 border-t border-white/10">
            <button
              type="button"
              onClick={startGauntlet}
              className="min-h-[48px] px-7 rounded-xl bg-[#E5B84B] hover:bg-[#F2C964] text-[#060D1C] font-bold text-sm inline-flex items-center gap-2 whitespace-nowrap"
            >
              <Play className="w-4 h-4 fill-current" />
              {c.startBtn}
            </button>
          </div>
        </section>
      </div>
    );
  }

  if (phase === 'summary') {
    const headline = cashedOut
      ? c.cashedOutTitle
      : chips <= 0
        ? c.bustedTitle
        : c.gauntletCleared;
    const maxChipInRun = Math.max(STARTING_CHIPS, ...chipHistory);

    return (
      <div className="mx-auto max-w-2xl px-4 py-8 sm:py-12 space-y-6">
        {!liteMode && <ConfettiBurst active={showConfetti} />}
        <section className="rounded-3xl bg-[#0E1A30] border border-[#E5B84B]/35 p-6 sm:p-8 text-center space-y-6">
          <div className="w-16 h-16 mx-auto rounded-2xl bg-[#E5B84B]/15 border border-[#E5B84B]/40 flex items-center justify-center">
            {chips > 0 ? (
              <Trophy className="w-8 h-8 text-[#F2C964]" />
            ) : (
              <Flame className="w-8 h-8 text-rose-400" />
            )}
          </div>
          <div className="space-y-1">
            <h2 className="font-display font-bold text-2xl sm:text-3xl text-white">{headline}</h2>
            <p className="text-xs text-slate-400">
              {correctCount}/{answeredCount} · {c.title}
            </p>
          </div>

          <div className="rounded-2xl bg-[#060D1C] border border-white/10 p-5 space-y-1">
            <div className="text-xs text-slate-400">{c.chipsLabel}</div>
            <div className="font-mono-num text-4xl font-bold text-[#F2C964]">
              {chips.toLocaleString()} Chips
            </div>
            <div className="text-xs font-mono-num text-emerald-300">
              +{summaryGold} Gold · {c.bestChips}: {Math.max(bestChips, chips).toLocaleString()}
            </div>
          </div>

          {/* Mini Chip Trajectory Bar Chart */}
          <div className="rounded-2xl bg-[#060D1C] border border-white/10 p-4 space-y-2">
            <div className="text-xs text-slate-400 flex items-center justify-center gap-1.5">
              <TrendingUp className="w-3.5 h-3.5 text-[#E5B84B]" />
              {lang === 'vi' ? 'Biến động Chip qua từng vòng' : 'Chip Stack Trajectory'}
            </div>
            <div className="h-20 flex items-end justify-center gap-2 pt-2">
              {chipHistory.map((val, idx) => {
                const pct = Math.max(8, Math.round((val / maxChipInRun) * 100));
                return (
                  <div key={idx} className="flex-1 max-w-[44px] flex flex-col items-center justify-end gap-1 h-full">
                    <span className="font-mono-num text-[10px] text-slate-400">{val}</span>
                    <div
                      className={`w-full rounded-t-md ${
                        val === 0
                          ? 'bg-rose-500/70'
                          : val >= STARTING_CHIPS
                            ? 'bg-[#E5B84B]'
                            : 'bg-sky-400/75'
                      }`}
                      style={{ height: `${pct}%` }}
                    />
                  </div>
                );
              })}
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <button
              type="button"
              onClick={() => {
                void downloadOrShareWinnerCard(
                  {
                    lang,
                    playerName,
                    modeTitle: c.title,
                    headline,
                    scoreValue: `${chips.toLocaleString()} CHIPS`,
                    accentHex: '#F59E0B',
                    stats: [
                      { label: lang === 'vi' ? 'Đúng' : 'Correct', value: `${correctCount}/${answeredCount}` },
                      { label: 'Gold', value: `+${summaryGold}` },
                      { label: c.bestChips, value: `${Math.max(bestChips, chips).toLocaleString()}` },
                    ],
                  },
                  'wager-gauntlet'
                );
              }}
              className="min-h-[44px] px-4 rounded-xl border border-amber-400/45 bg-amber-500/15 text-amber-200 hover:bg-amber-500/25 text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap"
            >
              <Share2 className="w-4 h-4" />
              {c.shareCard}
            </button>
            <button
              type="button"
              onClick={startGauntlet}
              className="min-h-[44px] px-5 rounded-xl bg-[#E5B84B] text-[#060D1C] font-bold text-xs sm:text-sm hover:bg-[#F2C964] inline-flex items-center gap-1.5 whitespace-nowrap"
            >
              <RotateCcw className="w-4 h-4" />
              {c.playAgain}
            </button>
            <button
              type="button"
              onClick={onExit}
              className="min-h-[44px] px-4 rounded-xl bg-[#060D1C] border border-white/15 text-slate-200 hover:text-white text-xs font-semibold whitespace-nowrap"
            >
              {c.backHome}
            </button>
          </div>
        </section>
      </div>
    );
  }

  if (!currentQuestion) return null;

  const canCashOut = phase === 'wager' && roundIdx >= 4 && chips > 0;
  const diffIdx = Math.max(0, Math.min(2, currentQuestion.difficulty - 1));
  const letters = ['A', 'B', 'C', 'D'];
  const options = currentQuestion.options[lang] || currentQuestion.options.en;
  const qText = currentQuestion.text[lang] || currentQuestion.text.en;
  const qExp = currentQuestion.explanation[lang] || currentQuestion.explanation.en;

  return (
    <div className="mx-auto max-w-4xl px-4 py-5 sm:py-7 space-y-5">
      {/* Top Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={onExit}
          className="min-h-[40px] px-3.5 rounded-xl bg-[#0E1A30] border border-white/10 text-slate-300 hover:text-white text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap"
        >
          <ArrowLeft className="w-4 h-4" />
          {c.backHome}
        </button>

        <div className="flex items-center gap-3 font-mono-num text-xs sm:text-sm">
          <span className="text-slate-300">
            {c.roundLabel} {roundIdx + 1}/{deck.length}
          </span>
          <span className="px-3.5 py-1.5 rounded-xl bg-[#0E1A30] border border-[#E5B84B]/40 text-[#F2C964] font-bold inline-flex items-center gap-1.5">
            <Coins className="w-4 h-4" />
            {chips.toLocaleString()}
          </span>
        </div>
      </div>

      {/* Round Progress Dots */}
      <div className="grid grid-cols-7 gap-1.5">
        {Array.from({ length: deck.length }).map((_, idx) => (
          <div
            key={idx}
            className={`h-2 rounded-full ${
              idx < roundIdx
                ? 'bg-emerald-400'
                : idx === roundIdx
                  ? 'bg-[#E5B84B]'
                  : 'bg-white/10'
            }`}
          />
        ))}
      </div>

      {phase === 'wager' ? (
        <section className="rounded-3xl bg-[#0E1A30] border border-amber-400/35 p-6 sm:p-8 space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="rounded-2xl bg-[#060D1C] border border-white/10 p-4 space-y-1">
              <div className="text-xs text-slate-400">{c.categoryPreview}</div>
              <div className="font-display font-bold text-xl text-white">
                {t.categories[currentQuestion.category]}
              </div>
            </div>
            <div className="rounded-2xl bg-[#060D1C] border border-white/10 p-4 space-y-1">
              <div className="text-xs text-slate-400">{c.difficultyLabel}</div>
              <div className="font-display font-bold text-xl text-[#F2C964]">
                {'★'.repeat(currentQuestion.difficulty)}
                <span className="text-slate-600">{'★'.repeat(3 - currentQuestion.difficulty)}</span>{' '}
                <span className="text-sm text-slate-300 font-normal">{c.diffNames[diffIdx]}</span>
              </div>
            </div>
          </div>

          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-sm font-semibold text-slate-200">{c.chooseWager}</span>
              <span className="font-mono-num text-2xl font-bold text-[#F2C964]">
                {Math.min(chips, Math.max(minWager, wager)).toLocaleString()} Chips
              </span>
            </div>

            <input
              type="range"
              min={minWager}
              max={chips}
              step={10}
              value={Math.min(chips, Math.max(minWager, wager))}
              onChange={(e) => setWager(Number(e.target.value))}
              className="w-full accent-[#E5B84B] h-2 bg-[#060D1C] rounded-lg cursor-pointer"
            />

            <div className="grid grid-cols-4 gap-2">
              {[
                { label: '10%', pct: 0.1 },
                { label: '25%', pct: 0.25 },
                { label: '50%', pct: 0.5 },
                { label: c.allIn, pct: 1 },
              ].map((btn) => {
                const targetVal =
                  btn.pct === 1
                    ? chips
                    : Math.max(minWager, Math.round((chips * btn.pct) / 10) * 10);
                const isAllIn = btn.pct === 1;
                return (
                  <button
                    key={btn.label}
                    type="button"
                    onClick={() => {
                      soundEngine.playClick();
                      setWager(targetVal);
                    }}
                    className={`min-h-[42px] rounded-xl border text-xs font-mono-num font-bold transition-colors whitespace-nowrap ${
                      isAllIn
                        ? 'border-rose-400/50 bg-rose-500/15 text-rose-200 hover:bg-rose-500/25'
                        : 'border-white/15 bg-[#060D1C] text-slate-200 hover:border-[#E5B84B]/50'
                    }`}
                  >
                    {btn.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-white/10">
            {canCashOut ? (
              <button
                type="button"
                onClick={handleCashOut}
                className="min-h-[46px] px-4 rounded-xl border border-emerald-400/50 bg-emerald-500/15 text-emerald-200 hover:bg-emerald-500/25 text-xs sm:text-sm font-bold inline-flex items-center gap-2 whitespace-nowrap"
              >
                <LogOut className="w-4 h-4" />
                {c.cashOut} ({chips.toLocaleString()})
              </button>
            ) : (
              <span className="text-xs text-slate-400 inline-flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
                {c.cashOutHint}
              </span>
            )}

            <button
              type="button"
              onClick={handleLockWager}
              className="min-h-[48px] px-6 rounded-xl bg-[#E5B84B] hover:bg-[#F2C964] text-[#060D1C] font-bold text-sm inline-flex items-center gap-2 whitespace-nowrap"
            >
              <Flame className="w-4 h-4" />
              {c.lockWager}
            </button>
          </div>
        </section>
      ) : (
        <div className="space-y-5">
          {/* Active Wager & Timer Strip */}
          <div className="rounded-2xl bg-[#0E1A30] border border-white/10 p-4 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2 text-xs sm:text-sm">
              <span className="text-slate-400">{t.categories[currentQuestion.category]}</span>
              <span className="text-slate-600">·</span>
              <span className="font-mono-num font-bold text-amber-300">
                Wager: {wager.toLocaleString()} Chips
              </span>
            </div>
            <div
              className={`font-mono-num text-sm font-bold inline-flex items-center gap-1.5 ${
                timeLeft <= 5 ? 'text-rose-400' : 'text-cyan-300'
              }`}
            >
              <Timer className="w-4 h-4" />
              {timeLeft}s
            </div>
          </div>

          {/* Question Card */}
          <div className="rounded-3xl bg-[#11203B] border border-white/15 p-5 sm:p-7 space-y-4">
            {currentQuestion.visual && (
              <div className="flex justify-center">
                <QuestionVisual visual={currentQuestion.visual} lang={lang} />
              </div>
            )}
            <h2 className="font-display font-bold text-lg sm:text-2xl text-white leading-snug">
              {qText}
            </h2>
          </div>

          {/* Options */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {options.map((opt, idx) => {
              const isCorrect = idx === currentQuestion.correctIndex;
              const isPicked = idx === selectedOpt;
              let cls =
                'bg-[#0E1A30] border-white/15 text-white hover:border-[#E5B84B]/60 hover:bg-[#132442]';
              if (phase === 'reveal') {
                if (isCorrect) {
                  cls = 'bg-emerald-500/20 border-emerald-400 text-emerald-100';
                } else if (isPicked) {
                  cls = 'bg-rose-500/20 border-rose-400 text-rose-100';
                } else {
                  cls = 'bg-[#081224] border-white/5 text-slate-500';
                }
              }

              return (
                <button
                  key={idx}
                  type="button"
                  disabled={phase !== 'question'}
                  onClick={() => resolveAnswer(idx)}
                  className={`min-h-[62px] rounded-2xl border px-4 py-3 text-left flex items-center gap-3 transition-colors ${cls}`}
                >
                  <span className="w-8 h-8 rounded-lg bg-[#060D1C] border border-white/10 font-mono-num font-bold text-xs text-[#F2C964] flex items-center justify-center shrink-0">
                    {letters[idx]}
                  </span>
                  <span className="text-sm sm:text-base font-semibold">{opt}</span>
                </button>
              );
            })}
          </div>

          {/* Reveal Banner */}
          {phase === 'reveal' && (
            <div
              className={`rounded-2xl border p-4 sm:p-5 space-y-2.5 ${
                wasCorrect
                  ? 'bg-emerald-950/40 border-emerald-400/40 text-emerald-100'
                  : 'bg-rose-950/40 border-rose-400/40 text-rose-100'
              }`}
            >
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="font-display font-bold text-base flex items-center gap-2">
                  {wasCorrect ? (
                    <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
                  ) : (
                    <XCircle className="w-5 h-5 text-rose-400 shrink-0" />
                  )}
                  <span>
                    {wasCorrect
                      ? `${c.correctPay} +${wager.toLocaleString()} Chips`
                      : chips <= 0
                        ? c.busted
                        : `${c.wrongPay} -${wager.toLocaleString()} Chips`}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={handleContinueAfterReveal}
                  className="min-h-[42px] px-4 rounded-xl bg-[#E5B84B] hover:bg-[#F2C964] text-[#060D1C] font-bold text-xs sm:text-sm inline-flex items-center gap-1.5 whitespace-nowrap shrink-0"
                >
                  {chips <= 0 || roundIdx + 1 >= deck.length ? c.viewSummary : c.nextRound}
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
              {qExp && <p className="text-xs sm:text-sm text-slate-200 leading-relaxed">{qExp}</p>}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
