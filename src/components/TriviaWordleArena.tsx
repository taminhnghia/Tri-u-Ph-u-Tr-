import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  Calendar,
  Coins,
  Delete,
  Flame,
  KeyRound,
  Lightbulb,
  Shuffle,
  Trophy,
} from 'lucide-react';
import { TRIVIA_WORDLE_ENTRIES } from '../data/wave11Modes.ts';
import { soundEngine } from '../lib/soundEngine.ts';
import type { Language, TriviaWordleEntry } from '../types/game.ts';

interface TriviaWordleArenaProps {
  lang: Language;
  totalWins: number;
  onExit: () => void;
  onComplete: (summary: {
    word: string;
    won: boolean;
    attempts: number;
    cluesUsed: number;
    goldEarned: number;
    xpEarned: number;
  }) => void;
}

type LetterState = 'correct' | 'present' | 'absent';

const MAX_ATTEMPTS = 6;
const KEYBOARD_ROWS = [
  ['Q', 'W', 'E', 'R', 'T', 'Y', 'U', 'I', 'O', 'P'],
  ['A', 'S', 'D', 'F', 'G', 'H', 'J', 'K', 'L'],
  ['ENTER', 'Z', 'X', 'C', 'V', 'B', 'N', 'M', 'BACK'],
];

function getDailyEntryIndex(): number {
  const today = new Date().toISOString().slice(0, 10);
  let hash = 0;
  for (let i = 0; i < today.length; i++) {
    hash = (hash * 31 + today.charCodeAt(i)) >>> 0;
  }
  return hash % TRIVIA_WORDLE_ENTRIES.length;
}

function evaluateGuess(guess: string, target: string): LetterState[] {
  const result: LetterState[] = Array(target.length).fill('absent');
  const remaining: Record<string, number> = {};

  for (let i = 0; i < target.length; i++) {
    if (guess[i] === target[i]) {
      result[i] = 'correct';
    } else {
      remaining[target[i]] = (remaining[target[i]] ?? 0) + 1;
    }
  }

  for (let i = 0; i < target.length; i++) {
    if (result[i] === 'correct') continue;
    const ch = guess[i];
    if ((remaining[ch] ?? 0) > 0) {
      result[i] = 'present';
      remaining[ch] -= 1;
    }
  }

  return result;
}

const STATE_PRIORITY: Record<LetterState, number> = {
  absent: 1,
  present: 2,
  correct: 3,
};

const COPY: Record<
  Language,
  {
    title: string;
    subtitle: string;
    dailyPuzzle: string;
    nextPuzzle: string;
    wins: string;
    clueLabel: string;
    unlockClue: string;
    notEnoughLetters: string;
    wonTitle: string;
    lostTitle: string;
    answerWas: string;
    goldEarned: string;
    xpEarned: string;
    playAnother: string;
    backHome: string;
    legendExact: string;
    legendPresent: string;
    legendAbsent: string;
  }
> = {
  vi: {
    title: 'Giải Mã Từ Khóa Kiến Thức',
    subtitle: 'Đoán từ khóa khoa học, lịch sử, địa lý trong 6 lượt · Gõ bàn phím hoặc chạm phím ảo',
    dailyPuzzle: 'Từ khóa hôm nay',
    nextPuzzle: 'Đổi từ khác',
    wins: 'Đã giải',
    clueLabel: 'Gợi ý',
    unlockClue: 'Mở thêm gợi ý',
    notEnoughLetters: 'Hãy nhập đủ số chữ cái trước khi gửi.',
    wonTitle: 'Giải Mã Thành Công!',
    lostTitle: 'Chưa Mở Được Khóa',
    answerWas: 'Từ khóa chính xác',
    goldEarned: 'Vàng thưởng',
    xpEarned: 'XP Mùa giải',
    playAnother: 'Giải từ tiếp theo',
    backHome: 'Về sảnh',
    legendExact: 'Đúng vị trí',
    legendPresent: 'Có chữ nhưng sai chỗ',
    legendAbsent: 'Không có trong từ',
  },
  en: {
    title: 'Trivia Wordle · Keyword Decoder',
    subtitle: 'Crack science, history & geography keywords in 6 tries · Physical or on-screen keyboard',
    dailyPuzzle: 'Daily Keyword',
    nextPuzzle: 'Next Puzzle',
    wins: 'Solved',
    clueLabel: 'Clue',
    unlockClue: 'Reveal Next Clue',
    notEnoughLetters: 'Fill all letters before submitting.',
    wonTitle: 'Keyword Decoded!',
    lostTitle: 'Out of Guesses',
    answerWas: 'Target keyword',
    goldEarned: 'Gold Earned',
    xpEarned: 'Season XP',
    playAnother: 'Next Keyword',
    backHome: 'Lobby',
    legendExact: 'Exact spot',
    legendPresent: 'Wrong spot',
    legendAbsent: 'Not in word',
  },
  ja: {
    title: '知識キーワード解読',
    subtitle: '科学・歴史・地理の英字キーワードを6回以内に解読',
    dailyPuzzle: '今日のキーワード',
    nextPuzzle: '別の問題へ',
    wins: '解読数',
    clueLabel: 'ヒント',
    unlockClue: 'ヒントを追加表示',
    notEnoughLetters: 'すべての文字を入力してください。',
    wonTitle: 'キーワード解読成功！',
    lostTitle: '解読失敗',
    answerWas: '正解キーワード',
    goldEarned: '獲得ゴールド',
    xpEarned: 'シーズンXP',
    playAnother: '次の問題へ',
    backHome: 'ロビーへ',
    legendExact: '位置一致',
    legendPresent: '文字あり',
    legendAbsent: '含まれない',
  },
  es: {
    title: 'Decodificador de Palabras Clave',
    subtitle: 'Adivina palabras clave de ciencia, historia y geografía en 6 intentos',
    dailyPuzzle: 'Palabra del día',
    nextPuzzle: 'Otra palabra',
    wins: 'Resueltas',
    clueLabel: 'Pista',
    unlockClue: 'Revelar pista',
    notEnoughLetters: 'Completa todas las letras antes de enviar.',
    wonTitle: '¡Palabra Decodificada!',
    lostTitle: 'Sin intentos',
    answerWas: 'Palabra correcta',
    goldEarned: 'Oro ganado',
    xpEarned: 'XP Temporada',
    playAnother: 'Siguiente palabra',
    backHome: 'Inicio',
    legendExact: 'Posición exacta',
    legendPresent: 'Letra presente',
    legendAbsent: 'No aparece',
  },
};

export const TriviaWordleArena: React.FC<TriviaWordleArenaProps> = ({
  lang,
  totalWins,
  onExit,
  onComplete,
}) => {
  const t = COPY[lang];
  const dailyIndex = useMemo(() => getDailyEntryIndex(), []);
  const [entryIdx, setEntryIdx] = useState<number>(dailyIndex);
  const [guesses, setGuesses] = useState<string[]>([]);
  const [currentInput, setCurrentInput] = useState('');
  const [cluesUnlocked, setCluesUnlocked] = useState(1);
  const [status, setStatus] = useState<'playing' | 'won' | 'lost'>('playing');
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const reportedRef = useRef(false);

  const entry: TriviaWordleEntry = TRIVIA_WORDLE_ENTRIES[entryIdx % TRIVIA_WORDLE_ENTRIES.length];
  const wordLength = entry.answer.length;

  const resetForIndex = (nextIdx: number) => {
    soundEngine.playClick();
    reportedRef.current = false;
    setEntryIdx(nextIdx);
    setGuesses([]);
    setCurrentInput('');
    setCluesUnlocked(1);
    setStatus('playing');
    setToastMsg(null);
  };

  const handleNextPuzzle = () => {
    resetForIndex((entryIdx + 1) % TRIVIA_WORDLE_ENTRIES.length);
  };

  const evaluations = useMemo(
    () => guesses.map((g) => evaluateGuess(g, entry.answer)),
    [guesses, entry.answer]
  );

  const keyStates = useMemo(() => {
    const map: Record<string, LetterState> = {};
    guesses.forEach((guess, rIdx) => {
      const evalRow = evaluations[rIdx];
      for (let i = 0; i < guess.length; i++) {
        const ch = guess[i];
        const st = evalRow[i];
        const prev = map[ch];
        if (!prev || STATE_PRIORITY[st] > STATE_PRIORITY[prev]) {
          map[ch] = st;
        }
      }
    });
    return map;
  }, [guesses, evaluations]);

  const computeRewards = useCallback(
    (won: boolean, attempts: number, clues: number) => {
      if (!won) return { gold: 20, xp: 15 };
      const attemptBonus = Math.max(0, (MAX_ATTEMPTS - attempts) * 18);
      const cluePenalty = (clues - 1) * 15;
      const gold = Math.max(55, 110 + attemptBonus - cluePenalty);
      const xp = Math.max(30, 55 + Math.max(0, (MAX_ATTEMPTS - attempts) * 8));
      return { gold, xp };
    },
    []
  );

  const submitGuess = useCallback(() => {
    if (status !== 'playing') return;
    if (currentInput.length < wordLength) {
      setToastMsg(t.notEnoughLetters);
      soundEngine.playWrong();
      return;
    }
    setToastMsg(null);
    const nextGuesses = [...guesses, currentInput];
    setGuesses(nextGuesses);
    setCurrentInput('');

    const isWin = currentInput === entry.answer;
    const isLoss = !isWin && nextGuesses.length >= MAX_ATTEMPTS;

    if (isWin || isLoss) {
      const nextStatus = isWin ? 'won' : 'lost';
      setStatus(nextStatus);
      if (isWin) soundEngine.playVictory();
      else soundEngine.playWrong();
      if (!reportedRef.current) {
        reportedRef.current = true;
        const { gold, xp } = computeRewards(isWin, nextGuesses.length, cluesUnlocked);
        onComplete({
          word: entry.answer,
          won: isWin,
          attempts: nextGuesses.length,
          cluesUsed: cluesUnlocked,
          goldEarned: gold,
          xpEarned: xp,
        });
      }
    } else {
      soundEngine.playSelect();
    }
  }, [
    status,
    currentInput,
    wordLength,
    guesses,
    entry.answer,
    cluesUnlocked,
    computeRewards,
    onComplete,
    t.notEnoughLetters,
  ]);

  const handleKeyPress = useCallback(
    (key: string) => {
      if (status !== 'playing') return;
      if (key === 'ENTER') {
        submitGuess();
        return;
      }
      if (key === 'BACK') {
        setCurrentInput((prev) => prev.slice(0, -1));
        setToastMsg(null);
        return;
      }
      if (/^[A-Z]$/.test(key) && currentInput.length < wordLength) {
        soundEngine.playClick();
        setCurrentInput((prev) => prev + key);
        setToastMsg(null);
      }
    },
    [status, submitGuess, currentInput.length, wordLength]
  );

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      if (status !== 'playing') return;
      if (e.key === 'Enter') {
        e.preventDefault();
        handleKeyPress('ENTER');
      } else if (e.key === 'Backspace') {
        e.preventDefault();
        handleKeyPress('BACK');
      } else if (/^[a-zA-Z]$/.test(e.key)) {
        e.preventDefault();
        handleKeyPress(e.key.toUpperCase());
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [status, handleKeyPress]);

  const lastRewards = computeRewards(status === 'won', guesses.length || 1, cluesUnlocked);

  return (
    <div className="mx-auto w-full max-w-3xl px-4 pb-20 pt-4 sm:px-6">
      {/* Header */}
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-emerald-400/25 bg-[#0C1832]/90 px-4 py-3.5 backdrop-blur-md">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onExit}
            className="flex h-10 w-10 items-center justify-center rounded-xl border border-slate-700/80 bg-slate-900/70 text-slate-200 transition hover:border-emerald-400/50 hover:text-white"
            aria-label={t.backHome}
          >
            <ArrowLeft className="h-4 w-4" />
          </button>
          <div>
            <div className="flex items-center gap-2 text-base font-bold text-white sm:text-lg">
              <KeyRound className="h-5 w-5 text-emerald-400" />
              <span>{t.title}</span>
            </div>
            <p className="text-xs text-slate-400">{t.subtitle}</p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => resetForIndex(dailyIndex)}
            className={`inline-flex min-h-[38px] items-center gap-1.5 whitespace-nowrap rounded-xl border px-3 py-1.5 text-xs font-bold transition ${
              entryIdx === dailyIndex
                ? 'border-emerald-400/50 bg-emerald-500/15 text-emerald-200'
                : 'border-slate-700 bg-slate-900/70 text-slate-300 hover:border-slate-500'
            }`}
          >
            <Calendar className="h-3.5 w-3.5" />
            <span>{t.dailyPuzzle}</span>
          </button>
          <button
            type="button"
            onClick={handleNextPuzzle}
            className="inline-flex min-h-[38px] items-center gap-1.5 whitespace-nowrap rounded-xl border border-slate-700 bg-slate-900/70 px-3 py-1.5 text-xs font-bold text-slate-200 transition hover:border-amber-400/50 hover:text-white"
          >
            <Shuffle className="h-3.5 w-3.5 text-amber-300" />
            <span>{t.nextPuzzle}</span>
          </button>
        </div>
      </div>

      {/* Progressive Clues Card */}
      <div className="mb-5 rounded-2xl border border-slate-800 bg-[#0C1832]/90 p-4">
        <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-amber-300">
            <Lightbulb className="h-4 w-4" />
            <span>
              {entry.category} · {wordLength} LETTERS
            </span>
          </div>
          <div className="flex items-center gap-3 text-xs text-slate-400">
            <span className="font-mono tabular-nums">
              {t.wins}: {totalWins}
            </span>
            {status === 'playing' && cluesUnlocked < 3 && (
              <button
                type="button"
                onClick={() => {
                  soundEngine.playLifeline();
                  setCluesUnlocked((c) => Math.min(3, c + 1));
                }}
                className="inline-flex min-h-[34px] items-center gap-1 whitespace-nowrap rounded-lg border border-amber-400/40 bg-amber-400/10 px-2.5 py-1 text-xs font-bold text-amber-200 transition hover:bg-amber-400/20"
              >
                <Lightbulb className="h-3.5 w-3.5" />
                <span>
                  {t.unlockClue} ({cluesUnlocked}/3)
                </span>
              </button>
            )}
          </div>
        </div>

        <div className="space-y-1.5">
          {entry.clues.slice(0, cluesUnlocked).map((clue, idx) => (
            <div key={idx} className="flex items-start gap-2 text-xs leading-relaxed text-slate-200 sm:text-sm">
              <span className="mt-0.5 shrink-0 font-mono text-[11px] font-bold text-emerald-300">
                #{idx + 1}
              </span>
              <span>{clue[lang]}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Wordle Grid */}
      <div className="mb-4 rounded-2xl border border-slate-800 bg-[#081126]/95 p-4 sm:p-5">
        <div className="mx-auto flex max-w-md flex-col gap-2">
          {Array.from({ length: MAX_ATTEMPTS }).map((_, rowIdx) => {
            const isSubmitted = rowIdx < guesses.length;
            const isActiveRow = rowIdx === guesses.length && status === 'playing';
            const rowWord = isSubmitted ? guesses[rowIdx] : isActiveRow ? currentInput : '';
            const evalRow = isSubmitted ? evaluations[rowIdx] : null;

            return (
              <div
                key={rowIdx}
                className="grid gap-1.5"
                style={{ gridTemplateColumns: `repeat(${wordLength}, minmax(0, 1fr))` }}
              >
                {Array.from({ length: wordLength }).map((__, colIdx) => {
                  const ch = rowWord[colIdx] || '';
                  const st = evalRow ? evalRow[colIdx] : null;
                  let cellClass = 'border-slate-700/80 bg-[#0C1832] text-white';
                  if (st === 'correct') {
                    cellClass = 'border-emerald-400 bg-emerald-500/30 text-emerald-100';
                  } else if (st === 'present') {
                    cellClass = 'border-amber-400 bg-amber-500/25 text-amber-100';
                  } else if (st === 'absent') {
                    cellClass = 'border-slate-700 bg-slate-800/80 text-slate-400';
                  } else if (isActiveRow && ch) {
                    cellClass = 'border-cyan-400/70 bg-[#112246] text-white';
                  }

                  return (
                    <div
                      key={colIdx}
                      className={`relative flex aspect-square items-center justify-center rounded-xl border-2 font-mono text-lg font-extrabold uppercase transition sm:text-2xl ${cellClass}`}
                    >
                      <span>{ch}</span>
                      {st === 'correct' && (
                        <span className="cb-shape-badge absolute right-1 top-0.5 text-[9px] text-emerald-200">
                          ✓
                        </span>
                      )}
                      {st === 'present' && (
                        <span className="cb-shape-badge absolute right-1 top-0.5 text-[9px] text-amber-200">
                          ●
                        </span>
                      )}
                    </div>
                  );
                })}
              </div>
            );
          })}
        </div>

        {/* Color Legend */}
        <div className="mt-4 flex flex-wrap items-center justify-center gap-4 text-[11px] text-slate-400">
          <span className="inline-flex items-center gap-1.5">
            <span className="h-3 w-3 rounded bg-emerald-500/70" />
            {t.legendExact}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-3 w-3 rounded bg-amber-500/70" />
            {t.legendPresent}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-3 w-3 rounded bg-slate-700" />
            {t.legendAbsent}
          </span>
        </div>

        {toastMsg && (
          <p className="mt-3 text-center text-xs font-bold text-rose-300">{toastMsg}</p>
        )}
      </div>

      {/* End Banner */}
      {status !== 'playing' && (
        <div className="mb-5 rounded-2xl border border-emerald-400/35 bg-[#0C1832]/95 p-5 text-center shadow-2xl">
          <div className="mx-auto mb-2 flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-400/15 text-emerald-300">
            <Trophy className="h-6 w-6" />
          </div>
          <h3 className="text-xl font-extrabold text-white">
            {status === 'won' ? t.wonTitle : t.lostTitle}
          </h3>
          <div className="mt-1 font-mono text-lg font-extrabold tracking-widest text-amber-300">
            {t.answerWas}: {entry.answer}
          </div>
          <p className="mx-auto mt-2 max-w-xl text-xs leading-relaxed text-slate-300 sm:text-sm">
            {entry.explanation[lang]}
          </p>

          <div className="mt-4 flex items-center justify-center gap-6 font-mono text-sm font-bold tabular-nums">
            <span className="inline-flex items-center gap-1 text-amber-300">
              <Coins className="h-4 w-4" />+{lastRewards.gold} {t.goldEarned}
            </span>
            <span className="inline-flex items-center gap-1 text-emerald-300">
              <Flame className="h-4 w-4" />+{lastRewards.xp} {t.xpEarned}
            </span>
          </div>

          <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={handleNextPuzzle}
              className="inline-flex min-h-[44px] items-center gap-2 whitespace-nowrap rounded-xl bg-emerald-400 px-5 py-2.5 text-sm font-extrabold text-slate-950 transition hover:bg-emerald-300"
            >
              <Shuffle className="h-4 w-4" />
              <span>{t.playAnother}</span>
            </button>
            <button
              type="button"
              onClick={onExit}
              className="inline-flex min-h-[44px] items-center gap-2 whitespace-nowrap rounded-xl border border-slate-700 bg-slate-900/80 px-5 py-2.5 text-sm font-bold text-slate-200 transition hover:border-slate-500 hover:text-white"
            >
              <ArrowLeft className="h-4 w-4" />
              <span>{t.backHome}</span>
            </button>
          </div>
        </div>
      )}

      {/* On-Screen QWERTY Keyboard */}
      {status === 'playing' && (
        <div className="rounded-2xl border border-slate-800 bg-[#0A1429]/95 p-3 sm:p-4">
          <div className="flex flex-col gap-1.5">
            {KEYBOARD_ROWS.map((row, rIdx) => (
              <div key={rIdx} className="flex justify-center gap-1 sm:gap-1.5">
                {row.map((key) => {
                  const st = keyStates[key];
                  const isWide = key === 'ENTER' || key === 'BACK';
                  let keyCls =
                    'border-slate-700 bg-slate-800/90 text-slate-100 hover:border-cyan-400/60 hover:bg-slate-700';
                  if (key === 'ENTER') {
                    keyCls =
                      'border-emerald-400/60 bg-emerald-500/20 text-emerald-200 hover:bg-emerald-500/30';
                  } else if (st === 'correct') {
                    keyCls = 'border-emerald-400 bg-emerald-500/35 text-emerald-100';
                  } else if (st === 'present') {
                    keyCls = 'border-amber-400 bg-amber-500/30 text-amber-100';
                  } else if (st === 'absent') {
                    keyCls = 'border-slate-800 bg-slate-950/80 text-slate-500';
                  }

                  return (
                    <button
                      key={key}
                      type="button"
                      onClick={() => handleKeyPress(key)}
                      className={`flex h-11 items-center justify-center rounded-lg border font-mono text-xs font-bold transition sm:h-12 sm:text-sm ${
                        isWide ? 'min-w-[54px] px-2.5 sm:min-w-[66px]' : 'flex-1 max-w-[42px]'
                      } ${keyCls}`}
                      aria-label={key}
                    >
                      {key === 'BACK' ? <Delete className="h-4 w-4" /> : key}
                    </button>
                  );
                })}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
