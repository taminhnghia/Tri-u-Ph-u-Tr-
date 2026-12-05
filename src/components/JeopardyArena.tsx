import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  Bot,
  Coins,
  Crown,
  Download,
  Flame,
  Grid3X3,
  HelpCircle,
  Sparkles,
  Trophy,
  Users,
  Volume2,
} from 'lucide-react';
import { ALL_QUESTIONS } from '../data/questions.ts';
import { soundEngine } from '../lib/soundEngine.ts';
import { voiceNarrator } from '../lib/voiceNarrator.ts';
import { downloadOrShareWinnerCard } from '../lib/winnerCardGenerator.ts';
import { QuestionVisual } from './QuestionVisual.tsx';
import { ConfettiBurst } from './ConfettiBurst.tsx';
import type { Language, Question, QuestionCategory } from '../types/game.ts';

interface JeopardyArenaProps {
  lang: Language;
  playerName: string;
  liteMode?: boolean;
  onExit: () => void;
  onComplete: (result: {
    score: number;
    won: boolean;
    goldEarned: number;
    xpEarned: number;
    correctCount: number;
    totalAnswered: number;
    modeLabel: string;
  }) => void;
}

interface JeopardyTile {
  id: string;
  category: QuestionCategory;
  points: number;
  question: Question;
  used: boolean;
  isDailyDouble: boolean;
}

interface Contestant {
  id: string;
  name: string;
  score: number;
  isAi: boolean;
  correctCount: number;
  finalWager: number;
  finalAnswer: number | null;
}

const POINT_TIERS = [100, 200, 300, 400, 500] as const;

const CATEGORY_LABELS: Record<QuestionCategory, Record<Language, string>> = {
  science: { vi: 'Khoa học', en: 'Science', ja: '科学', es: 'Ciencia' },
  history: { vi: 'Lịch sử', en: 'History', ja: '歴史', es: 'Historia' },
  geography: { vi: 'Địa lý', en: 'Geography', ja: '地理', es: 'Geografía' },
  culture: { vi: 'Văn hóa', en: 'Culture', ja: '文化', es: 'Cultura' },
  sports: { vi: 'Thể thao', en: 'Sports', ja: 'スポーツ', es: 'Deportes' },
  technology: { vi: 'Công nghệ', en: 'Tech', ja: '技術', es: 'Tecnología' },
  nature: { vi: 'Tự nhiên', en: 'Nature', ja: '自然', es: 'Naturaleza' },
  literature: { vi: 'Văn học', en: 'Literature', ja: '文学', es: 'Literatura' },
};

const ALL_CATS: QuestionCategory[] = [
  'science',
  'history',
  'geography',
  'culture',
  'technology',
  'nature',
  'sports',
  'literature',
];

function shuffleArr<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function buildJeopardyBoard(): {
  categories: QuestionCategory[];
  tiles: JeopardyTile[];
  finalQuestion: Question;
} {
  const chosenCats = shuffleArr(ALL_CATS).slice(0, 5);
  const usedIds = new Set<string>();
  const tiles: JeopardyTile[] = [];

  for (const cat of chosenCats) {
    const pool = ALL_QUESTIONS.filter((q) => q.category === cat);
    const easy = shuffleArr(pool.filter((q) => q.difficulty === 1));
    const med = shuffleArr(pool.filter((q) => q.difficulty === 2));
    const hard = shuffleArr(pool.filter((q) => q.difficulty === 3));
    const fallback = shuffleArr(ALL_QUESTIONS);

    const pickOne = (primary: Question[]): Question => {
      for (const q of [...primary, ...pool, ...fallback]) {
        if (!usedIds.has(q.id)) {
          usedIds.add(q.id);
          return q;
        }
      }
      return fallback[0];
    };

    const rowQuestions: Question[] = [
      pickOne(easy),
      pickOne(easy.slice(1).concat(med)),
      pickOne(med),
      pickOne(med.slice(1).concat(hard)),
      pickOne(hard),
    ];

    POINT_TIERS.forEach((pts, rIdx) => {
      tiles.push({
        id: `${cat}-${pts}`,
        category: cat,
        points: pts,
        question: rowQuestions[rIdx],
        used: false,
        isDailyDouble: false,
      });
    });
  }

  // Hide 2 Daily Doubles on mid/high tiles (200..500)
  const ddCandidates = shuffleArr(tiles.filter((t) => t.points >= 200));
  if (ddCandidates[0]) ddCandidates[0].isDailyDouble = true;
  if (ddCandidates[1]) ddCandidates[1].isDailyDouble = true;

  const finalPool = shuffleArr(ALL_QUESTIONS.filter((q) => q.difficulty === 3 && !usedIds.has(q.id)));
  const finalQuestion = finalPool[0] ?? ALL_QUESTIONS[ALL_QUESTIONS.length - 1];

  return { categories: chosenCats, tiles, finalQuestion };
}

export const JeopardyArena: React.FC<JeopardyArenaProps> = ({
  lang,
  playerName,
  liteMode = false,
  onExit,
  onComplete,
}) => {
  const [phase, setPhase] = useState<'setup' | 'board' | 'daily_double' | 'question' | 'final_wager' | 'final_question' | 'summary'>('setup');
  const [playType, setPlayType] = useState<'ai' | 'local'>('ai');
  const [localCount, setLocalCount] = useState<2 | 3 | 4>(2);
  const [localNames, setLocalNames] = useState<string[]>([
    playerName || 'Player 1',
    lang === 'vi' ? 'Người chơi 2' : 'Player 2',
    lang === 'vi' ? 'Người chơi 3' : 'Player 3',
    lang === 'vi' ? 'Người chơi 4' : 'Player 4',
  ]);

  const [categories, setCategories] = useState<QuestionCategory[]>([]);
  const [tiles, setTiles] = useState<JeopardyTile[]>([]);
  const [finalQuestion, setFinalQuestion] = useState<Question | null>(null);
  const [contestants, setContestants] = useState<Contestant[]>([]);
  const [turnIdx, setTurnIdx] = useState(0);
  const [activeTileId, setActiveTileId] = useState<string | null>(null);
  const [wagerAmount, setWagerAmount] = useState(300);
  const [selectedOpt, setSelectedOpt] = useState<number | null>(null);
  const [revealed, setRevealed] = useState(false);
  const [timeLeft, setTimeLeft] = useState(18);
  const [showHint, setShowHint] = useState(false);
  const [aiFeed, setAiFeed] = useState<string | null>(null);
  const [finalStepPlayerIdx, setFinalStepPlayerIdx] = useState(0);
  const [totalHumanAnswered, setTotalHumanAnswered] = useState(0);
  const completedRef = useRef(false);

  const activeTile = useMemo(
    () => tiles.find((t) => t.id === activeTileId) ?? null,
    [tiles, activeTileId]
  );

  const currentPlayer = contestants[turnIdx] ?? contestants[0];
  const remainingTiles = useMemo(() => tiles.filter((t) => !t.used).length, [tiles]);
  const usedTilesCount = tiles.length - remainingTiles;

  const startBoard = () => {
    voiceNarrator.unlockSpeaker();
    soundEngine.playClick();
    const { categories: cats, tiles: newTiles, finalQuestion: fq } = buildJeopardyBoard();
    setCategories(cats);
    setTiles(newTiles);
    setFinalQuestion(fq);
    completedRef.current = false;
    setTotalHumanAnswered(0);
    setAiFeed(null);

    if (playType === 'ai') {
      setContestants([
        { id: 'p0', name: playerName || 'You', score: 0, isAi: false, correctCount: 0, finalWager: 0, finalAnswer: null },
        { id: 'ai1', name: 'MC Bot Minh Anh', score: 0, isAi: true, correctCount: 0, finalWager: 0, finalAnswer: null },
        { id: 'ai2', name: 'Bot Kenji Pro', score: 0, isAi: true, correctCount: 0, finalWager: 0, finalAnswer: null },
      ]);
    } else {
      setContestants(
        Array.from({ length: localCount }).map((_, idx) => ({
          id: `p${idx}`,
          name: (localNames[idx] || `Player ${idx + 1}`).trim() || `Player ${idx + 1}`,
          score: 0,
          isAi: false,
          correctCount: 0,
          finalWager: 0,
          finalAnswer: null,
        }))
      );
    }
    setTurnIdx(0);
    setPhase('board');
  };

  // Speak question when entering question phase
  useEffect(() => {
    if (phase === 'question' && activeTile) {
      voiceNarrator.speakQuestion(
        activeTile.question.text[lang],
        activeTile.question.options[lang],
        lang
      );
    } else if (phase === 'final_question' && finalQuestion) {
      voiceNarrator.speakQuestion(
        finalQuestion.text[lang],
        finalQuestion.options[lang],
        lang
      );
    }
    return () => {
      voiceNarrator.stop();
    };
  }, [phase, activeTile, finalQuestion, lang]);

  // Countdown timer during question
  useEffect(() => {
    if (phase !== 'question' || revealed) return;
    if (timeLeft <= 0) {
      handleAnswer(-1);
      return;
    }
    const t = setTimeout(() => setTimeLeft((s) => s - 1), 1000);
    return () => clearTimeout(t);
  }, [phase, revealed, timeLeft]);

  // AI turn automation when playing Solo vs AI
  useEffect(() => {
    if (phase !== 'board') return;
    const player = contestants[turnIdx];
    if (!player || !player.isAi) return;
    const open = tiles.filter((t) => !t.used);
    if (open.length === 0) {
      enterFinalWager();
      return;
    }
    const timer = setTimeout(() => {
      const pick = open[Math.floor(Math.random() * open.length)];
      const accuracy = pick.points <= 200 ? 0.78 : pick.points <= 300 ? 0.65 : 0.52;
      const correct = Math.random() < accuracy;
      const delta = pick.isDailyDouble
        ? Math.max(200, Math.min(800, Math.max(400, player.score)))
        : pick.points;

      setTiles((prev) => prev.map((t) => (t.id === pick.id ? { ...t, used: true } : t)));
      setContestants((prev) =>
        prev.map((c, idx) =>
          idx === turnIdx
            ? {
                ...c,
                score: c.score + (correct ? delta : -Math.round(delta * 0.5)),
                correctCount: c.correctCount + (correct ? 1 : 0),
              }
            : c
        )
      );
      setAiFeed(
        lang === 'vi'
          ? `${player.name} chọn ${CATEGORY_LABELS[pick.category].vi} (${pick.points}đ) → ${
              correct ? `ĐÚNG (+${delta})` : `SAI (-${Math.round(delta * 0.5)})`
            }`
          : `${player.name} picked ${CATEGORY_LABELS[pick.category][lang]} (${pick.points}) → ${
              correct ? `CORRECT (+${delta})` : `WRONG (-${Math.round(delta * 0.5)})`
            }`
      );
      if (correct) soundEngine.playCorrect();
      else soundEngine.playWrong();

      const leftAfter = open.length - 1;
      if (leftAfter <= 0) {
        enterFinalWager();
      } else {
        setTurnIdx((prev) => (prev + 1) % contestants.length);
      }
    }, 1050);
    return () => clearTimeout(timer);
  }, [phase, turnIdx, contestants, tiles, lang]);

  const enterFinalWager = useCallback(() => {
    setFinalStepPlayerIdx(0);
    setContestants((prev) =>
      prev.map((c) => {
        if (!c.isAi) return c;
        const maxBet = Math.max(400, c.score);
        const aiBet = Math.round((maxBet * (0.4 + Math.random() * 0.45)) / 50) * 50;
        const aiCorrect = Math.random() < 0.62;
        const wrongIdx = ((finalQuestion?.correctIndex ?? 0) + 1) % 4;
        return {
          ...c,
          finalWager: Math.max(100, aiBet),
          finalAnswer: aiCorrect ? (finalQuestion?.correctIndex ?? 0) : wrongIdx,
        };
      })
    );
    const firstHuman = contestants[0];
    setWagerAmount(Math.min(500, Math.max(100, firstHuman?.score || 300)));
    setPhase('final_wager');
  }, [contestants, finalQuestion]);

  const handleSelectTile = (tile: JeopardyTile) => {
    if (tile.used || currentPlayer?.isAi) return;
    soundEngine.playClick();
    setActiveTileId(tile.id);
    setSelectedOpt(null);
    setRevealed(false);
    setShowHint(false);
    setTimeLeft(18);
    setAiFeed(null);

    if (tile.isDailyDouble) {
      const maxWager = Math.max(500, currentPlayer.score);
      setWagerAmount(Math.min(maxWager, Math.max(200, tile.points)));
      setPhase('daily_double');
    } else {
      setWagerAmount(tile.points);
      setPhase('question');
    }
  };

  const handleAnswer = useCallback(
    (optIdx: number) => {
      if (revealed || !activeTile) return;
      setSelectedOpt(optIdx);
      setRevealed(true);
      const isCorrect = optIdx === activeTile.question.correctIndex;
      const stake = activeTile.isDailyDouble ? wagerAmount : activeTile.points;

      if (isCorrect) {
        soundEngine.playCorrect();
      } else {
        soundEngine.playWrong();
      }
      voiceNarrator.speakOutcome(isCorrect, lang);

      setTiles((prev) => prev.map((t) => (t.id === activeTile.id ? { ...t, used: true } : t)));
      if (!currentPlayer?.isAi) {
        setTotalHumanAnswered((c) => c + 1);
      }

      setContestants((prev) =>
        prev.map((c, idx) =>
          idx === turnIdx
            ? {
                ...c,
                score: c.score + (isCorrect ? stake : -Math.round(stake * (activeTile.isDailyDouble ? 1 : 0.5))),
                correctCount: c.correctCount + (isCorrect ? 1 : 0),
              }
            : c
        )
      );
    },
    [revealed, activeTile, wagerAmount, turnIdx, lang, currentPlayer]
  );

  // Keyboard shortcuts 1-4 / A-D
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (phase !== 'question' || revealed) return;
      const key = e.key.toLowerCase();
      const map: Record<string, number> = { '1': 0, a: 0, '2': 1, b: 1, '3': 2, c: 2, '4': 3, d: 3 };
      if (key in map) {
        e.preventDefault();
        handleAnswer(map[key]);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [phase, revealed, handleAnswer]);

  const handleContinueAfterQuestion = () => {
    voiceNarrator.stop();
    const left = tiles.filter((t) => !t.used).length;
    setActiveTileId(null);
    if (left === 0) {
      enterFinalWager();
      return;
    }
    setTurnIdx((prev) => (prev + 1) % contestants.length);
    setPhase('board');
  };

  const humanContestants = useMemo(
    () => contestants.filter((c) => !c.isAi),
    [contestants]
  );

  const handleLockFinalWager = () => {
    const targetHuman = humanContestants[finalStepPlayerIdx];
    if (!targetHuman) return;
    soundEngine.playClick();
    setContestants((prev) =>
      prev.map((c) => (c.id === targetHuman.id ? { ...c, finalWager: wagerAmount } : c))
    );
    if (finalStepPlayerIdx + 1 < humanContestants.length) {
      const nextH = humanContestants[finalStepPlayerIdx + 1];
      setFinalStepPlayerIdx(finalStepPlayerIdx + 1);
      setWagerAmount(Math.min(Math.max(500, nextH.score), 300));
    } else {
      setFinalStepPlayerIdx(0);
      setSelectedOpt(null);
      setPhase('final_question');
    }
  };

  const handleFinalAnswerChoice = (optIdx: number) => {
    const targetHuman = humanContestants[finalStepPlayerIdx];
    if (!targetHuman || !finalQuestion) return;
    soundEngine.playClick();

    const updated = contestants.map((c) =>
      c.id === targetHuman.id ? { ...c, finalAnswer: optIdx } : c
    );

    if (finalStepPlayerIdx + 1 < humanContestants.length) {
      setContestants(updated);
      setFinalStepPlayerIdx(finalStepPlayerIdx + 1);
      return;
    }

    // Score everyone's Final Wager!
    const scored = updated.map((c) => {
      const ok = c.finalAnswer === finalQuestion.correctIndex;
      return {
        ...c,
        score: c.score + (ok ? c.finalWager : -c.finalWager),
        correctCount: c.correctCount + (ok ? 1 : 0),
      };
    });
    setContestants(scored);
    setPhase('summary');

    if (!completedRef.current) {
      completedRef.current = true;
      const sorted = [...scored].sort((a, b) => b.score - a.score);
      const primary = scored[0];
      const won = sorted[0]?.id === primary?.id;
      const bestHumanScore = Math.max(0, ...scored.filter((c) => !c.isAi).map((c) => c.score));
      const goldEarned = Math.max(120, Math.round(bestHumanScore / 12) + (won ? 260 : 80));
      const xpEarned = Math.max(110, Math.round(bestHumanScore / 18) + (won ? 180 : 70));
      if (won) soundEngine.playVictory();
      onComplete({
        score: bestHumanScore,
        won,
        goldEarned,
        xpEarned,
        correctCount: primary?.correctCount ?? 0,
        totalAnswered: totalHumanAnswered + 1,
        modeLabel: playType === 'ai' ? 'Jeopardy 5x5 vs AI' : `Jeopardy Pass & Play (${localCount}P)`,
      });
    }
  };

  const sortedStandings = useMemo(
    () => [...contestants].sort((a, b) => b.score - a.score),
    [contestants]
  );

  const primaryWon = phase === 'summary' && sortedStandings[0]?.id === contestants[0]?.id;

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-6">
      <ConfettiBurst active={primaryWon} liteMode={liteMode} />

      {/* Header bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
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
          <Grid3X3 className="w-5 h-5 text-[#E5B84B]" />
          <h1 className="font-display text-lg sm:text-2xl font-extrabold text-white">
            {lang === 'vi'
              ? 'Đấu Trường Jeopardy 5×5 Cược Điểm'
              : lang === 'ja'
                ? 'Jeopardy 5×5 賭けポイント決戦'
                : lang === 'es'
                  ? 'Jeopardy 5×5 Duelo de Apuestas'
                  : '5×5 Jeopardy Wager Showdown'}
          </h1>
        </div>

        {phase === 'board' && usedTilesCount >= 5 && (
          <button
            type="button"
            onClick={enterFinalWager}
            className="min-h-[42px] px-4 rounded-xl bg-amber-500/20 border border-[#E5B84B]/50 hover:bg-amber-500/30 text-xs sm:text-sm font-bold text-[#F2C964] inline-flex items-center gap-2 whitespace-nowrap shrink-0"
          >
            <Flame className="w-4 h-4" />
            <span>{lang === 'vi' ? 'Vào Vòng Cược Cuối' : 'Jump to Final Wager'}</span>
          </button>
        )}
      </div>

      {/* SETUP PHASE */}
      {phase === 'setup' && (
        <div className="rounded-3xl border border-white/15 bg-[#0E1A30]/95 p-6 sm:p-8 space-y-6">
          <div className="space-y-2 max-w-2xl">
            <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-white">
              {lang === 'vi'
                ? 'Chọn bảng 5 Chủ đề × 5 Mức điểm & Săn Ô Cược Nhân Đôi'
                : 'Pick from 5 Categories × 5 Tiers & Hunt Hidden Daily Doubles'}
            </h2>
            <p className="text-sm text-slate-300 leading-relaxed">
              {lang === 'vi'
                ? 'Chinh phục 25 ô câu hỏi từ 100 đến 500 điểm, ẩn chứa 2 Ô Daily Double cho phép cược tất tay trước khi bước vào Vòng Cược Cuối kịch tính!'
                : 'Battle across 25 tiles worth 100–500 pts with 2 hidden Daily Doubles and a dramatic Final Wager Showdown.'}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <button
              type="button"
              onClick={() => setPlayType('ai')}
              className={`p-5 rounded-2xl border text-left transition-all space-y-2 ${
                playType === 'ai'
                  ? 'border-[#E5B84B] bg-[#E5B84B]/12'
                  : 'border-white/10 bg-[#060D1C]/70 hover:border-white/25'
              }`}
            >
              <div className="flex items-center gap-2.5 text-[#F2C964] font-bold">
                <Bot className="w-5 h-5" />
                <span>{lang === 'vi' ? 'Đấu Đơn vs 2 Đối thủ AI' : 'Solo vs 2 AI Challengers'}</span>
              </div>
              <p className="text-xs text-slate-300">
                {lang === 'vi'
                  ? 'So kè chiến thuật với MC Bot Minh Anh & Bot Kenji Pro, lập kỷ lục Jeopardy lên Bảng Xếp Hạng.'
                  : 'Outsmart two strategic AI challengers and record your Jeopardy personal best.'}
              </p>
            </button>

            <button
              type="button"
              onClick={() => setPlayType('local')}
              className={`p-5 rounded-2xl border text-left transition-all space-y-2 ${
                playType === 'local'
                  ? 'border-sky-400 bg-sky-500/12'
                  : 'border-white/10 bg-[#060D1C]/70 hover:border-white/25'
              }`}
            >
              <div className="flex items-center gap-2.5 text-sky-300 font-bold">
                <Users className="w-5 h-5" />
                <span>{lang === 'vi' ? 'Chơi Nhóm Trên 1 Máy (Pass & Play 2–4P)' : 'Pass & Play (2–4 Local Players)'}</span>
              </div>
              <p className="text-xs text-slate-300">
                {lang === 'vi'
                  ? 'Tuyệt vời cho lớp học, họp mặt bạn bè hoặc gia đình — luân phiên chọn ô & đặt cược!'
                  : 'Perfect for classrooms, family game night, or couch rivals — take turns on one device.'}
              </p>
            </button>
          </div>

          {playType === 'local' && (
            <div className="rounded-2xl border border-white/10 bg-[#060D1C]/80 p-5 space-y-4">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-xs font-semibold text-slate-300 mr-2">
                  {lang === 'vi' ? 'Số người chơi:' : 'Players:'}
                </span>
                {([2, 3, 4] as const).map((cnt) => (
                  <button
                    key={cnt}
                    type="button"
                    onClick={() => setLocalCount(cnt)}
                    className={`min-h-[38px] px-4 rounded-xl text-xs font-bold border transition-colors ${
                      localCount === cnt
                        ? 'bg-[#E5B84B] text-[#060D1C] border-[#E5B84B]'
                        : 'bg-white/5 text-slate-300 border-white/10 hover:bg-white/10'
                    }`}
                  >
                    {cnt}P
                  </button>
                ))}
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                {Array.from({ length: localCount }).map((_, idx) => (
                  <input
                    key={idx}
                    type="text"
                    value={localNames[idx] ?? ''}
                    maxLength={22}
                    onChange={(e) => {
                      const next = [...localNames];
                      next[idx] = e.target.value;
                      setLocalNames(next);
                    }}
                    placeholder={`Player ${idx + 1}`}
                    className="h-11 px-3.5 rounded-xl bg-[#0E1A30] border border-white/15 text-sm text-white focus:outline-none focus:border-[#E5B84B]"
                  />
                ))}
              </div>
            </div>
          )}

          <button
            type="button"
            onClick={startBoard}
            className="min-h-[50px] px-7 rounded-2xl bg-[#E5B84B] hover:bg-[#F2C964] text-[#060D1C] font-display font-extrabold text-base inline-flex items-center gap-2.5 shadow-lg transition-colors"
          >
            <Sparkles className="w-5 h-5" />
            <span>{lang === 'vi' ? 'Mở Bảng Jeopardy 5×5' : 'Launch 5×5 Board'}</span>
          </button>
        </div>
      )}

      {/* SCOREBOARD STRIP */}
      {phase !== 'setup' && (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
          {contestants.map((c, idx) => {
            const isTurn = phase === 'board' && idx === turnIdx;
            return (
              <div
                key={c.id}
                className={`rounded-2xl border p-3.5 transition-all ${
                  isTurn
                    ? 'border-[#E5B84B] bg-[#E5B84B]/12 shadow-md'
                    : 'border-white/10 bg-[#0E1A30]/90'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-bold text-white truncate flex items-center gap-1.5">
                    {c.isAi && <Bot className="w-3.5 h-3.5 text-sky-400 shrink-0" />}
                    {c.name}
                  </span>
                  {isTurn && (
                    <span className="text-[10px] font-bold uppercase tracking-wider text-[#F2C964] whitespace-nowrap">
                      {lang === 'vi' ? 'Đang chọn' : 'Turn'}
                    </span>
                  )}
                </div>
                <div
                  className={`font-mono-num text-xl font-extrabold mt-1 ${
                    c.score < 0 ? 'text-rose-400' : 'text-[#F2C964]'
                  }`}
                >
                  {c.score.toLocaleString()}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* 5x5 GAME BOARD */}
      {phase === 'board' && (
        <div className="space-y-4">
          {aiFeed && (
            <div className="rounded-xl border border-sky-400/30 bg-sky-500/10 px-4 py-2.5 text-xs sm:text-sm text-sky-200 font-medium">
              {aiFeed}
            </div>
          )}

          <div className="rounded-3xl border border-white/15 bg-[#0A1428] p-3 sm:p-5 overflow-x-auto">
            <div className="min-w-[540px] grid grid-cols-5 gap-2.5 sm:gap-3">
              {categories.map((cat) => (
                <div
                  key={cat}
                  className="rounded-xl bg-[#13254A] border border-[#E5B84B]/30 px-2 py-3 text-center font-display font-bold text-xs sm:text-sm text-white uppercase tracking-wide"
                >
                  {CATEGORY_LABELS[cat][lang]}
                </div>
              ))}

              {POINT_TIERS.map((pts) =>
                categories.map((cat) => {
                  const tile = tiles.find((t) => t.category === cat && t.points === pts);
                  if (!tile) return null;
                  return (
                    <button
                      key={tile.id}
                      type="button"
                      disabled={tile.used || currentPlayer?.isAi}
                      onClick={() => handleSelectTile(tile)}
                      className={`h-16 sm:h-20 rounded-xl font-mono-num font-extrabold text-xl sm:text-2xl border transition-all ${
                        tile.used
                          ? 'bg-[#060D1C]/50 border-white/5 text-slate-700 cursor-default'
                          : 'bg-[#0F2042] hover:bg-[#193264] border-sky-400/25 hover:border-[#E5B84B] text-[#F2C964] shadow-sm active:scale-[0.98]'
                      }`}
                    >
                      {tile.used ? '—' : pts}
                    </button>
                  );
                })
              )}
            </div>
          </div>

          <div className="text-xs text-slate-400 flex items-center justify-between">
            <span>
              {lang === 'vi'
                ? `Còn lại ${remainingTiles}/25 ô · Ẩn chứa 2 Ô Cược Nhân Đôi (Daily Double)`
                : `${remainingTiles}/25 tiles remaining · 2 hidden Daily Doubles`}
            </span>
          </div>
        </div>
      )}

      {/* DAILY DOUBLE WAGER MODAL */}
      {phase === 'daily_double' && activeTile && currentPlayer && (
        <div className="rounded-3xl border-2 border-[#E5B84B] bg-[#0E1A30] p-6 sm:p-8 max-w-xl mx-auto text-center space-y-5">
          <div className="inline-flex items-center gap-2 text-[#F2C964] font-display font-extrabold text-2xl sm:text-3xl">
            <Sparkles className="w-7 h-7" />
            <span>DAILY DOUBLE!</span>
          </div>
          <p className="text-sm text-slate-300">
            {lang === 'vi'
              ? `${currentPlayer.name} vừa mở trúng Ô Cược Nhân Đôi chủ đề ${CATEGORY_LABELS[activeTile.category].vi}! Chọn mức điểm cược trước khi xem câu hỏi:`
              : `${currentPlayer.name} uncovered a Daily Double in ${CATEGORY_LABELS[activeTile.category][lang]}! Set your wager before seeing the question:`}
          </p>
          <div className="font-mono-num text-4xl font-extrabold text-[#F2C964]">
            {wagerAmount.toLocaleString()} pts
          </div>
          <input
            type="range"
            min={100}
            max={Math.max(600, currentPlayer.score)}
            step={50}
            value={wagerAmount}
            onChange={(e) => setWagerAmount(Number(e.target.value))}
            className="w-full accent-[#E5B84B]"
          />
          <div className="flex justify-between text-xs font-mono-num text-slate-400">
            <span>100</span>
            <span>MAX: {Math.max(600, currentPlayer.score).toLocaleString()}</span>
          </div>
          <button
            type="button"
            onClick={() => {
              soundEngine.playClick();
              setPhase('question');
            }}
            className="min-h-[48px] px-7 rounded-xl bg-[#E5B84B] hover:bg-[#F2C964] text-[#060D1C] font-bold text-sm"
          >
            {lang === 'vi' ? 'Chốt Cược & Mở Câu Hỏi' : 'Lock Wager & Reveal Question'}
          </button>
        </div>
      )}

      {/* QUESTION VIEW */}
      {phase === 'question' && activeTile && currentPlayer && (
        <div className="rounded-3xl border border-white/15 bg-[#0E1A30] p-5 sm:p-8 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2.5 text-sm font-bold text-[#F2C964]">
              <span>{CATEGORY_LABELS[activeTile.category][lang]}</span>
              <span className="text-slate-500">·</span>
              <span className="font-mono-num">
                {activeTile.isDailyDouble ? `DAILY DOUBLE (${wagerAmount})` : `${activeTile.points} pts`}
              </span>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() =>
                  voiceNarrator.speakQuestion(
                    activeTile.question.text[lang],
                    activeTile.question.options[lang],
                    lang
                  )
                }
                className="min-h-[38px] px-3 rounded-xl border border-white/15 bg-white/5 hover:bg-white/10 text-xs font-semibold text-slate-200 inline-flex items-center gap-1.5"
              >
                <Volume2 className="w-3.5 h-3.5 text-[#E5B84B]" />
                <span>MC</span>
              </button>
              <button
                type="button"
                onClick={() => setShowHint((h) => !h)}
                className="min-h-[38px] px-3 rounded-xl border border-white/15 bg-white/5 hover:bg-white/10 text-xs font-semibold text-slate-200 inline-flex items-center gap-1.5"
              >
                <HelpCircle className="w-3.5 h-3.5 text-sky-400" />
                <span>{lang === 'vi' ? 'Gợi ý' : 'Hint'}</span>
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

          {activeTile.question.visual && (
            <QuestionVisual visual={activeTile.question.visual} lang={lang} />
          )}

          <h2 className="font-display text-xl sm:text-2xl font-bold text-white leading-snug">
            {activeTile.question.text[lang]}
          </h2>

          {showHint && (
            <div className="rounded-xl border border-sky-400/30 bg-sky-500/10 px-4 py-2.5 text-xs sm:text-sm text-sky-200">
              {activeTile.question.hint[lang]}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {activeTile.question.options[lang].map((opt, idx) => {
              const letters = ['A', 'B', 'C', 'D'];
              const isCorrect = idx === activeTile.question.correctIndex;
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
                  className={`min-h-[54px] px-4 py-3 rounded-2xl border text-left transition-all flex items-center gap-3 ${cls}`}
                >
                  <span className="w-8 h-8 rounded-lg bg-white/10 font-mono-num font-bold text-xs flex items-center justify-center shrink-0">
                    {letters[idx]}
                  </span>
                  <span className="text-sm sm:text-base font-medium">{opt}</span>
                </button>
              );
            })}
          </div>

          {revealed && (
            <div className="rounded-2xl border border-white/10 bg-[#060D1C]/90 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                {activeTile.question.explanation[lang]}
              </p>
              <button
                type="button"
                onClick={handleContinueAfterQuestion}
                className="min-h-[44px] px-6 rounded-xl bg-[#E5B84B] hover:bg-[#F2C964] text-[#060D1C] font-bold text-sm whitespace-nowrap shrink-0"
              >
                {lang === 'vi' ? 'Tiếp tục' : 'Continue'}
              </button>
            </div>
          )}
        </div>
      )}

      {/* FINAL WAGER SETUP */}
      {phase === 'final_wager' && finalQuestion && humanContestants[finalStepPlayerIdx] && (
        <div className="rounded-3xl border-2 border-[#E5B84B]/70 bg-[#0E1A30] p-6 sm:p-8 max-w-xl mx-auto text-center space-y-5">
          <div className="text-xs font-bold uppercase tracking-widest text-[#F2C964]">
            {lang === 'vi' ? 'VÒNG CƯỢC CUỐI CÙNG · FINAL JEOPARDY' : 'FINAL WAGER SHOWDOWN'}
          </div>
          <h2 className="font-display text-2xl font-extrabold text-white">
            {lang === 'vi' ? 'Chủ đề chung kết: ' : 'Final Category: '}
            <span className="text-[#F2C964]">{CATEGORY_LABELS[finalQuestion.category][lang]}</span>
          </h2>
          <p className="text-sm text-slate-300">
            {lang === 'vi'
              ? `Lượt đặt cược bí mật của ${humanContestants[finalStepPlayerIdx].name} (Điểm hiện tại: ${humanContestants[finalStepPlayerIdx].score.toLocaleString()})`
              : `Secret wager for ${humanContestants[finalStepPlayerIdx].name} (Current score: ${humanContestants[finalStepPlayerIdx].score.toLocaleString()})`}
          </p>
          <div className="font-mono-num text-4xl font-extrabold text-[#F2C964]">
            {wagerAmount.toLocaleString()} pts
          </div>
          <input
            type="range"
            min={0}
            max={Math.max(500, humanContestants[finalStepPlayerIdx].score)}
            step={50}
            value={wagerAmount}
            onChange={(e) => setWagerAmount(Number(e.target.value))}
            className="w-full accent-[#E5B84B]"
          />
          <button
            type="button"
            onClick={handleLockFinalWager}
            className="min-h-[48px] px-7 rounded-xl bg-[#E5B84B] hover:bg-[#F2C964] text-[#060D1C] font-bold text-sm"
          >
            {lang === 'vi' ? 'Chốt Cược Chung Kết' : 'Lock Final Wager'}
          </button>
        </div>
      )}

      {/* FINAL QUESTION */}
      {phase === 'final_question' && finalQuestion && humanContestants[finalStepPlayerIdx] && (
        <div className="rounded-3xl border-2 border-[#E5B84B]/60 bg-[#0E1A30] p-6 sm:p-8 space-y-5">
          <div className="flex items-center justify-between gap-2 text-xs font-bold uppercase tracking-wider text-[#F2C964]">
            <span>
              {lang === 'vi' ? 'CÂU HỎI QUYẾT ĐỊNH · ' : 'FINAL QUESTION · '}
              {humanContestants[finalStepPlayerIdx].name}
            </span>
            <span className="font-mono-num">
              {lang === 'vi' ? 'Đang cược: ' : 'Wager: '}
              {humanContestants[finalStepPlayerIdx].finalWager.toLocaleString()}
            </span>
          </div>
          {finalQuestion.visual && <QuestionVisual visual={finalQuestion.visual} lang={lang} />}
          <h2 className="font-display text-xl sm:text-2xl font-bold text-white leading-snug">
            {finalQuestion.text[lang]}
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {finalQuestion.options[lang].map((opt, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => handleFinalAnswerChoice(idx)}
                className="min-h-[54px] px-4 py-3 rounded-2xl border border-white/15 bg-[#060D1C]/80 hover:border-[#E5B84B] hover:bg-[#13254A] text-white text-left flex items-center gap-3"
              >
                <span className="w-8 h-8 rounded-lg bg-white/10 font-mono-num font-bold text-xs flex items-center justify-center shrink-0">
                  {['A', 'B', 'C', 'D'][idx]}
                </span>
                <span className="text-sm sm:text-base font-medium">{opt}</span>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* SUMMARY PODIUM */}
      {phase === 'summary' && (
        <div className="rounded-3xl border border-[#E5B84B]/40 bg-[#0E1A30] p-6 sm:p-8 space-y-6">
          <div className="text-center space-y-2">
            <Crown className="w-12 h-12 text-[#F2C964] mx-auto" />
            <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-white">
              {sortedStandings[0]?.name}{' '}
              {lang === 'vi' ? 'Vô Địch Jeopardy 5×5!' : 'Wins Jeopardy 5×5!'}
            </h2>
            {finalQuestion && (
              <p className="text-xs sm:text-sm text-slate-300 max-w-2xl mx-auto">
                {lang === 'vi' ? 'Đáp án câu cuối: ' : 'Final Answer: '}
                <strong className="text-emerald-300">
                  {finalQuestion.options[lang][finalQuestion.correctIndex]}
                </strong>{' '}
                — {finalQuestion.explanation[lang]}
              </p>
            )}
          </div>

          <div className="space-y-2.5 max-w-xl mx-auto">
            {sortedStandings.map((c, idx) => (
              <div
                key={c.id}
                className={`rounded-2xl border px-4 py-3.5 flex items-center justify-between ${
                  idx === 0
                    ? 'border-[#E5B84B] bg-[#E5B84B]/12'
                    : 'border-white/10 bg-[#060D1C]/70'
                }`}
              >
                <div className="flex items-center gap-3">
                  <span className="w-8 h-8 rounded-full bg-white/10 font-mono-num font-extrabold text-sm flex items-center justify-center text-[#F2C964]">
                    #{idx + 1}
                  </span>
                  <div>
                    <div className="font-bold text-sm text-white">{c.name}</div>
                    <div className="text-xs text-slate-400">
                      {lang === 'vi' ? `Đúng ${c.correctCount} câu` : `${c.correctCount} correct`}
                    </div>
                  </div>
                </div>
                <div className="font-mono-num text-xl font-extrabold text-[#F2C964]">
                  {c.score.toLocaleString()}
                </div>
              </div>
            ))}
          </div>

          <div className="flex flex-wrap justify-center gap-3 pt-2">
            <button
              type="button"
              onClick={() => {
                const winner = sortedStandings[0];
                void downloadOrShareWinnerCard({
                  playerName: winner?.name || playerName,
                  modeTitle:
                    playType === 'ai'
                      ? lang === 'vi'
                        ? 'JEOPARDY 5×5 VS AI'
                        : 'JEOPARDY 5×5 VS AI'
                      : `JEOPARDY ${localCount}P`,
                  headline:
                    lang === 'vi'
                      ? 'VÔ ĐỊCH BẢNG CƯỢC 5×5'
                      : '5×5 WAGER CHAMPION',
                  scoreValue: `${(winner?.score ?? 0).toLocaleString()} PTS`,
                  stats: [
                    {
                      label: lang === 'vi' ? 'Câu đúng' : 'Correct',
                      value: `${winner?.correctCount ?? 0}`,
                    },
                    {
                      label: lang === 'vi' ? 'Tuyển thủ' : 'Players',
                      value: `${contestants.length}`,
                    },
                    {
                      label: lang === 'vi' ? 'Chủ đề' : 'Board',
                      value: '5×5',
                    },
                  ],
                  lang,
                  accentHex: '#A78BFA',
                });
              }}
              className="min-h-[46px] px-5 rounded-xl border border-[#E5B84B]/45 bg-[#E5B84B]/10 hover:bg-[#E5B84B]/20 text-[#F2C964] font-bold text-sm inline-flex items-center gap-2 whitespace-nowrap"
            >
              <Download className="w-4 h-4" />
              <span>{lang === 'vi' ? 'Tải Thẻ Chiến Tích PNG' : 'Winner Card PNG'}</span>
            </button>
            <button
              type="button"
              onClick={startBoard}
              className="min-h-[46px] px-6 rounded-xl bg-[#E5B84B] hover:bg-[#F2C964] text-[#060D1C] font-bold text-sm inline-flex items-center gap-2 whitespace-nowrap"
            >
              <Trophy className="w-4 h-4" />
              <span>{lang === 'vi' ? 'Chơi ván mới' : 'Play Again'}</span>
            </button>
            <button
              type="button"
              onClick={onExit}
              className="min-h-[46px] px-6 rounded-xl border border-white/15 bg-white/5 hover:bg-white/10 text-white font-semibold text-sm inline-flex items-center gap-2 whitespace-nowrap"
            >
              <Coins className="w-4 h-4 text-[#E5B84B]" />
              <span>{lang === 'vi' ? 'Về sảnh chính' : 'Back to Hub'}</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
