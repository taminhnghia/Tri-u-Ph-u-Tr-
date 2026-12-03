import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Zap,
  Clock,
  Flame,
  Trophy,
  RotateCcw,
  ArrowLeft,
  Music,
  VolumeX,
  CheckCircle2,
  XCircle,
  Coins,
} from 'lucide-react';
import type { Language, Question } from '../types/game.ts';
import { TRANSLATIONS } from '../data/i18n.ts';
import { soundEngine } from '../lib/soundEngine.ts';
import { QuestionVisual } from './QuestionVisual.tsx';

interface BlitzGameArenaProps {
  questions: Question[];
  lang: Language;
  bestScore: number;
  musicEnabled: boolean;
  onToggleMusic: () => void;
  onRecordQuestionResult: (question: Question, correct: boolean, chosenIndex: number) => void;
  onFinishBlitz: (summary: {
    score: number;
    answered: number;
    maxStreak: number;
    goldEarned: number;
  }) => void;
  onExit: () => void;
}

const OPTION_LETTERS = ['A', 'B', 'C', 'D'] as const;

function shuffleList<T>(items: T[]): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

function getMultiplier(streak: number): number {
  if (streak >= 10) return 4;
  if (streak >= 6) return 3;
  if (streak >= 3) return 2;
  return 1;
}

export const BlitzGameArena: React.FC<BlitzGameArenaProps> = ({
  questions,
  lang,
  bestScore,
  musicEnabled,
  onToggleMusic,
  onRecordQuestionResult,
  onFinishBlitz,
  onExit,
}) => {
  const t = TRANSLATIONS[lang];
  const [deck, setDeck] = useState<Question[]>(() => shuffleList(questions));
  const [index, setIndex] = useState(0);
  const [timeLeft, setTimeLeft] = useState(60);
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [maxStreak, setMaxStreak] = useState(0);
  const [answeredCount, setAnsweredCount] = useState(0);
  const [correctCount, setCorrectCount] = useState(0);
  const [feedback, setFeedback] = useState<{
    chosen: number;
    correct: number;
    isRight: boolean;
    pointsDelta: number;
    bonusTime: boolean;
  } | null>(null);
  const [finished, setFinished] = useState(false);

  const reportedRef = useRef(false);
  const advanceTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const currentQuestion = deck[index % Math.max(1, deck.length)];
  const multiplier = getMultiplier(streak);

  const goldEarned = useMemo(() => {
    return Math.min(450, Math.max(25, Math.round(score / 8)));
  }, [score]);

  // Manage 3-tier dynamic studio tension music
  useEffect(() => {
    if (finished || !musicEnabled) {
      soundEngine.stopTensionMusic();
      return;
    }
    const tier: 1 | 2 | 3 = timeLeft <= 15 ? 3 : multiplier >= 3 ? 2 : 1;
    soundEngine.startTensionMusic(tier);
    return () => {
      soundEngine.stopTensionMusic();
    };
  }, [finished, musicEnabled, timeLeft <= 15, multiplier >= 3]);

  // Countdown timer
  useEffect(() => {
    if (finished) return;
    const interval = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) return 0;
        if (prev <= 10) soundEngine.playTick(true);
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(interval);
  }, [finished]);

  // Trigger clean match finish when timer hits 0 (never inside setState updater)
  useEffect(() => {
    if (timeLeft <= 0 && !finished) {
      setFinished(true);
    }
  }, [timeLeft, finished]);

  // Report summary once when finished
  useEffect(() => {
    if (finished && !reportedRef.current) {
      reportedRef.current = true;
      soundEngine.stopTensionMusic();
      if (score >= 1200) {
        soundEngine.playVictory();
      } else {
        soundEngine.playMilestone();
      }
      onFinishBlitz({
        score,
        answered: correctCount,
        maxStreak,
        goldEarned,
      });
    }
  }, [finished, score, correctCount, maxStreak, goldEarned, onFinishBlitz]);

  useEffect(() => {
    return () => {
      if (advanceTimerRef.current) clearTimeout(advanceTimerRef.current);
      soundEngine.stopTensionMusic();
    };
  }, []);

  const handleSelectOption = useCallback(
    (optionIdx: number) => {
      if (finished || feedback || !currentQuestion) return;
      const isRight = optionIdx === currentQuestion.correctIndex;
      onRecordQuestionResult(currentQuestion, isRight, optionIdx);
      setAnsweredCount((c) => c + 1);

      if (isRight) {
        const nextStreak = streak + 1;
        const nextMult = getMultiplier(nextStreak);
        const basePts =
          currentQuestion.difficulty === 1 ? 80 : currentQuestion.difficulty === 2 ? 120 : 160;
        const gained = basePts * nextMult;
        const gotBonusTime = nextStreak > 0 && nextStreak % 3 === 0;

        setStreak(nextStreak);
        setMaxStreak((m) => Math.max(m, nextStreak));
        setScore((s) => s + gained);
        setCorrectCount((c) => c + 1);
        if (gotBonusTime) {
          setTimeLeft((prev) => Math.min(75, prev + 3));
          soundEngine.playCombo(nextMult);
        } else {
          soundEngine.playCorrect();
        }
        setFeedback({
          chosen: optionIdx,
          correct: currentQuestion.correctIndex,
          isRight: true,
          pointsDelta: gained,
          bonusTime: gotBonusTime,
        });
      } else {
        setStreak(0);
        setTimeLeft((prev) => Math.max(0, prev - 3));
        soundEngine.playWrong();
        setFeedback({
          chosen: optionIdx,
          correct: currentQuestion.correctIndex,
          isRight: false,
          pointsDelta: 0,
          bonusTime: false,
        });
      }

      advanceTimerRef.current = setTimeout(() => {
        setFeedback(null);
        setIndex((prev) => {
          const next = prev + 1;
          if (next >= deck.length) {
            setDeck(shuffleList(questions));
            return 0;
          }
          return next;
        });
      }, 420);
    },
    [finished, feedback, currentQuestion, onRecordQuestionResult, streak, deck.length, questions]
  );

  // Keyboard shortcuts (1-4 / A-D)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (finished || feedback) return;
      const key = e.key.toUpperCase();
      if (key === '1' || key === 'A') handleSelectOption(0);
      else if (key === '2' || key === 'B') handleSelectOption(1);
      else if (key === '3' || key === 'C') handleSelectOption(2);
      else if (key === '4' || key === 'D') handleSelectOption(3);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [finished, feedback, handleSelectOption]);

  const handleRestart = () => {
    if (advanceTimerRef.current) clearTimeout(advanceTimerRef.current);
    reportedRef.current = false;
    setDeck(shuffleList(questions));
    setIndex(0);
    setTimeLeft(60);
    setScore(0);
    setStreak(0);
    setMaxStreak(0);
    setAnsweredCount(0);
    setCorrectCount(0);
    setFeedback(null);
    setFinished(false);
  };

  if (finished) {
    const isNewBest = score > bestScore && score > 0;
    const accuracy = answeredCount > 0 ? Math.round((correctCount / answeredCount) * 100) : 0;

    return (
      <div className="max-w-2xl mx-auto px-4 py-8">
        <div className="rounded-2xl border border-[#E5B84B]/30 bg-[#10182B]/95 p-6 sm:p-8 text-center space-y-6 shadow-2xl">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-amber-500/15 border border-amber-400/35 mx-auto">
            <Zap className="w-8 h-8 text-[#F2C964]" />
          </div>

          <div className="space-y-1.5">
            <p className="text-xs font-semibold uppercase tracking-widest text-[#F2C964]">
              {t.blitzTitle}
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-bold text-white tabular-nums">
              {score.toLocaleString()} pts
            </h2>
            {isNewBest && (
              <p className="text-sm font-semibold text-emerald-300">
                ★ {t.blitzBestLabel}
              </p>
            )}
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-left">
            <div className="rounded-xl border border-white/10 bg-[#0B1120] p-3.5">
              <p className="text-xs text-[#94A3B8]">{t.blitzAnsweredLabel}</p>
              <p className="mt-1 text-xl font-bold text-white tabular-nums">
                {correctCount}/{answeredCount}
              </p>
            </div>
            <div className="rounded-xl border border-white/10 bg-[#0B1120] p-3.5">
              <p className="text-xs text-[#94A3B8]">{t.accuracyLabel}</p>
              <p className="mt-1 text-xl font-bold text-cyan-300 tabular-nums">{accuracy}%</p>
            </div>
            <div className="rounded-xl border border-white/10 bg-[#0B1120] p-3.5">
              <p className="text-xs text-[#94A3B8]">{t.streakLabel}</p>
              <p className="mt-1 text-xl font-bold text-amber-300 tabular-nums">{maxStreak}</p>
            </div>
            <div className="rounded-xl border border-white/10 bg-[#0B1120] p-3.5">
              <p className="text-xs text-[#94A3B8]">{t.goldEarned}</p>
              <p className="mt-1 text-xl font-bold text-[#F2C964] tabular-nums flex items-center gap-1">
                <Coins className="w-4 h-4" />+{goldEarned}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <button
              type="button"
              onClick={handleRestart}
              className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#E5B84B] to-[#D4A02E] text-[#080C17] font-bold px-6 py-3 hover:brightness-110 transition cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
              <span>{t.playAgain}</span>
            </button>
            <button
              type="button"
              onClick={onExit}
              className="inline-flex items-center gap-2 rounded-xl border border-white/15 bg-white/5 hover:bg-white/10 text-white font-semibold px-6 py-3 transition cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>{t.backToMenu}</span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (!currentQuestion) return null;
  const pct = Math.min(100, Math.max(0, (timeLeft / 60) * 100));

  return (
    <div className="max-w-4xl mx-auto px-4 py-4 sm:py-6 space-y-5">
      {/* Top Blitz HUD */}
      <div className="rounded-2xl border border-white/10 bg-[#10182B]/90 p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={onExit}
              className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 bg-white/5 hover:bg-white/10 px-3 py-1.5 text-xs font-medium text-[#CBD5E1] transition cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>{t.backToMenu}</span>
            </button>
            <div className="flex items-center gap-1.5 text-sm font-bold text-[#F2C964]">
              <Zap className="w-4 h-4" />
              <span>{t.blitzTitle}</span>
            </div>
          </div>

          <div className="flex items-center gap-4 text-sm">
            <div className="flex items-center gap-1.5 font-bold tabular-nums text-white">
              <Trophy className="w-4 h-4 text-[#E5B84B]" />
              <span>{score.toLocaleString()}</span>
            </div>
            <div
              className={`flex items-center gap-1 font-bold tabular-nums ${
                multiplier >= 3
                  ? 'text-rose-400'
                  : multiplier === 2
                    ? 'text-amber-300'
                    : 'text-[#94A3B8]'
              }`}
            >
              <Flame className="w-4 h-4" />
              <span>
                {t.blitzComboLabel} ×{multiplier}
              </span>
            </div>
            <div
              className={`flex items-center gap-1.5 font-mono text-lg font-bold tabular-nums ${
                timeLeft <= 10 ? 'text-rose-400 animate-pulse' : 'text-emerald-300'
              }`}
            >
              <Clock className="w-4 h-4" />
              <span>{timeLeft}s</span>
            </div>
            <button
              type="button"
              onClick={onToggleMusic}
              title={musicEnabled ? t.musicOn : t.musicOff}
              className="rounded-lg border border-white/10 bg-white/5 hover:bg-white/10 p-1.5 text-[#CBD5E1] transition cursor-pointer"
            >
              {musicEnabled ? (
                <Music className="w-4 h-4 text-[#F2C964]" />
              ) : (
                <VolumeX className="w-4 h-4 text-[#64748B]" />
              )}
            </button>
          </div>
        </div>

        {/* Countdown progress bar */}
        <div className="h-2 w-full rounded-full bg-white/10 overflow-hidden">
          <div
            className={`h-full transition-all duration-300 ${
              timeLeft <= 10
                ? 'bg-rose-500'
                : timeLeft <= 25
                  ? 'bg-amber-400'
                  : 'bg-gradient-to-r from-[#E5B84B] to-emerald-400'
            }`}
            style={{ width: `${pct}%` }}
          />
        </div>
      </div>

      {/* Question Stage */}
      <div className="relative rounded-2xl border border-[#E5B84B]/25 bg-gradient-to-b from-[#111B33] to-[#0B1120] p-6 sm:p-8 shadow-xl">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#94A3B8] mb-4">
          <span>
            {t.categories[currentQuestion.category]} · {t.streakLabel}: {streak} ·{' '}
            {t.blitzBestLabel}: {Math.max(bestScore, score).toLocaleString()}
          </span>
          {feedback && (
            <span
              className={`font-bold flex items-center gap-1.5 ${
                feedback.isRight ? 'text-emerald-300' : 'text-rose-400'
              }`}
            >
              {feedback.isRight ? (
                <>
                  <CheckCircle2 className="w-4 h-4" />+{feedback.pointsDelta} pts
                  {feedback.bonusTime ? ` · ${t.blitzBonusTime}` : ''}
                </>
              ) : (
                <>
                  <XCircle className="w-4 h-4" />
                  -3s
                </>
              )}
            </span>
          )}
        </div>

        <h2 className="font-display text-xl sm:text-2xl font-bold text-white leading-snug">
          {currentQuestion.text[lang] || currentQuestion.text.en}
        </h2>
        {currentQuestion.visual && (
          <div className="mt-4">
            <QuestionVisual visual={currentQuestion.visual} compact />
          </div>
        )}
      </div>

      {/* 4 Instant-Tap Options */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
        {(currentQuestion.options[lang] || currentQuestion.options.en).map((optText, idx) => {
          let stateClasses =
            'border-white/12 bg-[#10182B] hover:border-[#E5B84B]/60 hover:bg-[#16223D] text-white';
          if (feedback) {
            if (idx === feedback.correct) {
              stateClasses =
                'border-emerald-400 bg-emerald-500/20 text-emerald-100 shadow-[0_0_20px_rgba(16,185,129,0.25)]';
            } else if (idx === feedback.chosen && !feedback.isRight) {
              stateClasses = 'border-rose-500 bg-rose-500/20 text-rose-100';
            } else {
              stateClasses = 'border-white/8 bg-[#0C1324] text-[#64748B] opacity-60';
            }
          }

          return (
            <button
              key={idx}
              type="button"
              onClick={() => handleSelectOption(idx)}
              disabled={Boolean(feedback)}
              className={`group flex items-center gap-3.5 rounded-xl border px-4 py-4 text-left transition cursor-pointer ${stateClasses}`}
            >
              <span className="flex items-center justify-center w-8 h-8 rounded-lg bg-white/8 text-sm font-bold text-[#F2C964] shrink-0">
                {OPTION_LETTERS[idx]}
              </span>
              <span className="text-sm sm:text-base font-medium leading-snug">{optText}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
};
