import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  Clock,
  Crown,
  Flame,
  RotateCcw,
  Share2,
  ShieldAlert,
  Swords,
  Trophy,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { AiExplainCard } from './AiExplainCard.tsx';
import { QuestionVisual } from './QuestionVisual.tsx';
import { TRANSLATIONS } from '../data/i18n.ts';
import { ALL_QUESTIONS } from '../data/questions.ts';
import { soundEngine } from '../lib/soundEngine.ts';
import { voiceNarrator } from '../lib/voiceNarrator.ts';
import type { Language, Question, UserProfileData } from '../types/game.ts';

export interface TournamentMatchResult {
  wonCup: boolean;
  roundReached: 1 | 2 | 3;
  score: number;
  correctCount: number;
  totalQuestions: number;
  avgResponseSec: number;
  goldEarned: number;
  xpEarned: number;
}

interface TournamentArenaProps {
  lang: Language;
  profile: UserProfileData;
  isOnline: boolean;
  voiceEnabled: boolean;
  onToggleVoice: () => void;
  onExit: () => void;
  onOpenVictoryCard: () => void;
  onRecordAnswerOutcome: (question: Question, chosenIndex: number, isCorrect: boolean) => void;
  onCompleteTournament: (result: TournamentMatchResult) => void;
}

interface Contender {
  id: string;
  name: string;
  clanTag?: string;
  rating: number;
  accuracy: number;
  isPlayer: boolean;
}

interface BracketSlot {
  a: Contender | null;
  b: Contender | null;
  winner: Contender | null;
  scoreText?: string;
}

const LETTERS = ['A', 'B', 'C', 'D'] as const;
const QUESTIONS_PER_ROUND = 5;
const ROUND_SECONDS = 18;

const BOT_POOL: { name: string; clanTag?: string; offset: number }[] = [
  { name: 'Minh Khôi', clanTag: 'HN', offset: -55 },
  { name: 'Sakura Ren', clanTag: 'JP', offset: -25 },
  { name: 'Elena Vance', clanTag: 'OXF', offset: 10 },
  { name: 'Hoàng Bách', clanTag: 'SGN', offset: 35 },
  { name: 'Lucas Silva', clanTag: 'MAD', offset: -15 },
  { name: 'Ngọc Hân', clanTag: 'VIE', offset: 50 },
  { name: 'Kenji Sato', clanTag: 'TKY', offset: 75 },
  { name: 'Aria Chen', clanTag: 'MIT', offset: 95 },
  { name: 'Quốc Bảo', clanTag: 'DN', offset: -40 },
  { name: 'Sofia Cruz', clanTag: 'BCN', offset: 20 },
];

const COPY: Record<
  Language,
  {
    title: string;
    subtitle: string;
    cupsLabel: string;
    qf: string;
    sf: string;
    final: string;
    champion: string;
    startRound: string;
    nextRound: string;
    finishRound: string;
    youLabel: string;
    rivalThinking: string;
    rivalLocked: string;
    wonCupTitle: string;
    eliminatedTitle: string;
    newTournament: string;
    shareCard: string;
    backHome: string;
    roundWinBanner: string;
    rewardPreview: string;
    tbd: string;
  }
> = {
  vi: {
    title: 'Cúp Triệu Phú 8 Người',
    subtitle: 'Giải đấu loại trực tiếp 3 vòng (Tứ kết → Bán kết → Chung kết) để nâng Cúp Vàng và nhận +600 Gold.',
    cupsLabel: 'Cúp đã đoạt',
    qf: 'Tứ kết',
    sf: 'Bán kết',
    final: 'Chung kết',
    champion: 'Nhà Vô Địch',
    startRound: 'Vào trận',
    nextRound: 'Câu tiếp theo',
    finishRound: 'Chốt kết quả vòng đấu',
    youLabel: 'Bạn',
    rivalThinking: 'Đối thủ đang cân nhắc...',
    rivalLocked: 'Đối thủ đã chốt đáp án',
    wonCupTitle: 'Đăng quang Cúp Triệu Phú!',
    eliminatedTitle: 'Dừng bước tại giải đấu',
    newTournament: 'Đấu giải mới',
    shareCard: 'Xuất Thẻ Chiến Tích',
    backHome: 'Về trang chủ',
    roundWinBanner: 'Chiến thắng vòng đấu! Nhánh đấu đã cập nhật.',
    rewardPreview: 'Thưởng Vô địch: +600 Gold · +220 XP · +1 Cúp',
    tbd: 'Chờ kết quả',
  },
  en: {
    title: '8-Player Millionaire Cup',
    subtitle: '3-round knockout bracket (Quarterfinals → Semifinals → Grand Final) for +600 Gold & Cup glory.',
    cupsLabel: 'Cups Won',
    qf: 'Quarterfinals',
    sf: 'Semifinals',
    final: 'Grand Final',
    champion: 'Champion',
    startRound: 'Enter Match',
    nextRound: 'Next Question',
    finishRound: 'Finish Round',
    youLabel: 'You',
    rivalThinking: 'Opponent is thinking...',
    rivalLocked: 'Opponent locked in',
    wonCupTitle: 'Millionaire Cup Champion!',
    eliminatedTitle: 'Eliminated from the Cup',
    newTournament: 'New Tournament',
    shareCard: 'Export Victory Card',
    backHome: 'Back Home',
    roundWinBanner: 'Round Victory! Bracket updated.',
    rewardPreview: 'Champion Prize: +600 Gold · +220 XP · +1 Cup',
    tbd: 'TBD',
  },
  ja: {
    title: '8人トーナメント杯',
    subtitle: '準々決勝→準決勝→決勝の3連勝で優勝カップと+600ゴールドを獲得。',
    cupsLabel: '獲得カップ',
    qf: '準々決勝',
    sf: '準決勝',
    final: '決勝戦',
    champion: '優勝者',
    startRound: '対戦開始',
    nextRound: '次の問題',
    finishRound: 'ラウンド結果を見る',
    youLabel: 'あなた',
    rivalThinking: '対戦相手が思考中...',
    rivalLocked: '相手が解答完了',
    wonCupTitle: 'トーナメント制覇！',
    eliminatedTitle: 'トーナメント敗退',
    newTournament: '新しい大会へ',
    shareCard: '戦績カードを出力',
    backHome: 'ホームへ戻る',
    roundWinBanner: 'ラウンド勝利！トーナメント表を更新しました。',
    rewardPreview: '優勝報酬: +600 Gold · +220 XP · +1 カップ',
    tbd: '未定',
  },
  es: {
    title: 'Copa Millonario 8P',
    subtitle: 'Eliminatoria directa de 3 rondas (Cuartos → Semifinal → Gran Final) por +600 Oro y la Copa.',
    cupsLabel: 'Copas ganadas',
    qf: 'Cuartos',
    sf: 'Semifinales',
    final: 'Gran Final',
    champion: 'Campeón',
    startRound: 'Jugar Ronda',
    nextRound: 'Siguiente pregunta',
    finishRound: 'Finalizar ronda',
    youLabel: 'Tú',
    rivalThinking: 'El rival está pensando...',
    rivalLocked: 'Rival listo',
    wonCupTitle: '¡Campeón de la Copa!',
    eliminatedTitle: 'Eliminado del torneo',
    newTournament: 'Nuevo torneo',
    shareCard: 'Exportar Tarjeta',
    backHome: 'Volver al inicio',
    roundWinBanner: '¡Victoria de ronda! Cuadro actualizado.',
    rewardPreview: 'Premio Campeón: +600 Oro · +220 XP · +1 Copa',
    tbd: 'Por definir',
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

function createInitialBracket(profile: UserProfileData): {
  qf: BracketSlot[];
  sf: BracketSlot[];
  final: BracketSlot;
  player: Contender;
} {
  const baseElo = Math.max(850, profile.pvpRating || 1000);
  const player: Contender = {
    id: 'player',
    name: profile.displayName,
    clanTag: profile.clanTag || undefined,
    rating: baseElo,
    accuracy: 1,
    isPlayer: true,
  };

  const bots: Contender[] = shuffle(BOT_POOL)
    .slice(0, 7)
    .map((b, idx) => {
      const rating = Math.max(800, baseElo + b.offset + Math.round((Math.random() - 0.5) * 40));
      const acc = Math.min(0.84, Math.max(0.62, 0.68 + (rating - baseElo) / 700));
      return {
        id: `bot-${idx}`,
        name: b.name,
        clanTag: b.clanTag,
        rating,
        accuracy: acc,
        isPlayer: false,
      };
    });

  const qf: BracketSlot[] = [
    { a: player, b: bots[0], winner: null },
    { a: bots[1], b: bots[2], winner: null },
    { a: bots[3], b: bots[4], winner: null },
    { a: bots[5], b: bots[6], winner: null },
  ];
  const sf: BracketSlot[] = [
    { a: null, b: null, winner: null },
    { a: null, b: null, winner: null },
  ];
  const final: BracketSlot = { a: null, b: null, winner: null };

  return { qf, sf, final, player };
}

function simulateBotMatch(a: Contender, b: Contender): { winner: Contender; scoreText: string } {
  const aChance = 0.5 + (a.rating - b.rating) / 600;
  const aWins = Math.random() < Math.min(0.78, Math.max(0.22, aChance));
  const winScore = 1150 + Math.round(Math.random() * 480);
  const loseScore = Math.max(420, winScore - 140 - Math.round(Math.random() * 340));
  return {
    winner: aWins ? a : b,
    scoreText: aWins ? `${winScore}-${loseScore}` : `${loseScore}-${winScore}`,
  };
}

function pickRoundQuestions(round: 1 | 2 | 3, usedIds: Set<string>): Question[] {
  const fresh = ALL_QUESTIONS.filter((q) => !usedIds.has(q.id));
  const pool = fresh.length >= QUESTIONS_PER_ROUND ? fresh : ALL_QUESTIONS;
  const targetTiers: (1 | 2 | 3)[] =
    round === 1 ? [1, 1, 2, 2, 2] : round === 2 ? [1, 2, 2, 3, 3] : [2, 2, 3, 3, 3];
  const chosen: Question[] = [];
  const localUsed = new Set<string>();
  for (const tier of targetTiers) {
    const candidates = shuffle(pool.filter((q) => q.difficulty === tier && !localUsed.has(q.id)));
    const pick = candidates[0] ?? shuffle(pool.filter((q) => !localUsed.has(q.id)))[0];
    if (pick) {
      chosen.push(pick);
      localUsed.add(pick.id);
    }
  }
  return chosen;
}

export const TournamentArena: React.FC<TournamentArenaProps> = ({
  lang,
  profile,
  isOnline,
  voiceEnabled,
  onToggleVoice,
  onExit,
  onOpenVictoryCard,
  onRecordAnswerOutcome,
  onCompleteTournament,
}) => {
  const t = TRANSLATIONS[lang];
  const c = COPY[lang];

  const [bracket, setBracket] = useState(() => createInitialBracket(profile));
  const [currentRound, setCurrentRound] = useState<1 | 2 | 3>(1);
  const [phase, setPhase] = useState<'bracket' | 'question' | 'reveal' | 'finished'>('bracket');
  const [bannerMsg, setBannerMsg] = useState<string>('');

  const [questions, setQuestions] = useState<Question[]>([]);
  const [qIdx, setQIdx] = useState(0);
  const [timeLeft, setTimeLeft] = useState(ROUND_SECONDS);
  const [playerChoice, setPlayerChoice] = useState<number | null>(null);
  const [rivalChoice, setRivalChoice] = useState<number | null>(null);
  const [rivalLocked, setRivalLocked] = useState(false);
  const [roundPlayerScore, setRoundPlayerScore] = useState(0);
  const [roundRivalScore, setRoundRivalScore] = useState(0);

  const [totalScore, setTotalScore] = useState(0);
  const [totalCorrect, setTotalCorrect] = useState(0);
  const [totalAsked, setTotalAsked] = useState(0);
  const [finalResult, setFinalResult] = useState<TournamentMatchResult | null>(null);

  const usedQuestionIdsRef = useRef<Set<string>>(new Set());
  const responseTimesRef = useRef<number[]>([]);
  const questionStartMsRef = useRef<number>(Date.now());
  const rivalTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const reportedRef = useRef(false);

  const currentOpponent: Contender | null = useMemo(() => {
    if (currentRound === 1) return bracket.qf[0].b;
    if (currentRound === 2) return bracket.sf[0].b;
    return bracket.final.b;
  }, [bracket, currentRound]);

  const currentQuestion = questions[qIdx] ?? null;

  const clearRivalTimer = () => {
    if (rivalTimerRef.current) {
      clearTimeout(rivalTimerRef.current);
      rivalTimerRef.current = null;
    }
  };

  useEffect(() => {
    return () => {
      clearRivalTimer();
      voiceNarrator.stop();
      soundEngine.stopTensionMusic();
    };
  }, []);

  const resetTournament = useCallback(() => {
    clearRivalTimer();
    voiceNarrator.stop();
    soundEngine.stopTensionMusic();
    soundEngine.playClick();
    usedQuestionIdsRef.current = new Set();
    responseTimesRef.current = [];
    reportedRef.current = false;
    setBracket(createInitialBracket(profile));
    setCurrentRound(1);
    setPhase('bracket');
    setBannerMsg('');
    setTotalScore(0);
    setTotalCorrect(0);
    setTotalAsked(0);
    setFinalResult(null);
  }, [profile]);

  const startRoundMatch = useCallback(() => {
    if (!currentOpponent) return;
    soundEngine.playClick();
    clearRivalTimer();
    const qs = pickRoundQuestions(currentRound, usedQuestionIdsRef.current);
    qs.forEach((q) => usedQuestionIdsRef.current.add(q.id));
    setQuestions(qs);
    setQIdx(0);
    setTimeLeft(ROUND_SECONDS);
    setPlayerChoice(null);
    setRivalChoice(null);
    setRivalLocked(false);
    setRoundPlayerScore(0);
    setRoundRivalScore(0);
    setBannerMsg('');
    questionStartMsRef.current = Date.now();
    setPhase('question');
    soundEngine.startTensionMusic(currentRound);
  }, [currentOpponent, currentRound]);

  // Voice MC
  useEffect(() => {
    if (phase === 'question' && currentQuestion && voiceEnabled) {
      voiceNarrator.speakQuestion(
        currentQuestion.text[lang],
        currentQuestion.options[lang],
        lang,
        qIdx + 1
      );
    }
  }, [phase, currentQuestion, lang, qIdx, voiceEnabled]);

  // Rival answer timer
  useEffect(() => {
    if (phase !== 'question' || !currentQuestion || !currentOpponent) return;
    clearRivalTimer();
    questionStartMsRef.current = Date.now();
    const roundAccBonus = currentRound === 3 ? 0.06 : currentRound === 2 ? 0.03 : 0;
    const effectiveAcc = Math.min(0.86, currentOpponent.accuracy + roundAccBonus);
    const delayMs = 2600 + Math.random() * 5200;

    rivalTimerRef.current = setTimeout(() => {
      const right = Math.random() < effectiveAcc;
      let pick = currentQuestion.correctIndex;
      if (!right) {
        const wrongs = [0, 1, 2, 3].filter((i) => i !== currentQuestion.correctIndex);
        pick = wrongs[Math.floor(Math.random() * wrongs.length)] as 0 | 1 | 2 | 3;
      }
      setRivalChoice(pick);
      setRivalLocked(true);
    }, delayMs);

    return () => clearRivalTimer();
  }, [phase, qIdx, currentQuestion, currentOpponent, currentRound]);

  const resolveQuestion = useCallback(
    (chosenIdx: number | null) => {
      if (phase !== 'question' || !currentQuestion || !currentOpponent) return;
      clearRivalTimer();
      voiceNarrator.stop();

      const elapsedSec = Math.min(
        ROUND_SECONDS,
        Math.max(0.4, (Date.now() - questionStartMsRef.current) / 1000)
      );
      responseTimesRef.current.push(elapsedSec);

      const playerRight = chosenIdx === currentQuestion.correctIndex;
      const speedBonus = playerRight
        ? Math.round(Math.max(0, ROUND_SECONDS - elapsedSec) * 14)
        : 0;
      const pPts = playerRight ? 200 + currentQuestion.difficulty * 55 + speedBonus : 0;

      let finalRivalPick = rivalChoice;
      if (finalRivalPick === null) {
        const roundAccBonus = currentRound === 3 ? 0.06 : currentRound === 2 ? 0.03 : 0;
        const right = Math.random() < Math.min(0.86, currentOpponent.accuracy + roundAccBonus);
        if (right) {
          finalRivalPick = currentQuestion.correctIndex;
        } else {
          const wrongs = [0, 1, 2, 3].filter((i) => i !== currentQuestion.correctIndex);
          finalRivalPick = wrongs[Math.floor(Math.random() * wrongs.length)];
        }
        setRivalChoice(finalRivalPick);
        setRivalLocked(true);
      }

      const rivalRight = finalRivalPick === currentQuestion.correctIndex;
      const rPts = rivalRight
        ? 200 + currentQuestion.difficulty * 55 + Math.round(45 + Math.random() * 125)
        : 0;

      setPlayerChoice(chosenIdx);
      setRoundPlayerScore((s) => s + pPts);
      setRoundRivalScore((s) => s + rPts);
      setTotalScore((s) => s + pPts);
      setTotalAsked((n) => n + 1);
      if (playerRight) {
        setTotalCorrect((n) => n + 1);
        soundEngine.playCorrect();
      } else {
        soundEngine.playWrong();
      }
      if (voiceEnabled) voiceNarrator.speakOutcome(playerRight, lang);
      onRecordAnswerOutcome(currentQuestion, chosenIdx ?? -1, playerRight);
      setPhase('reveal');
    },
    [
      currentOpponent,
      currentQuestion,
      currentRound,
      lang,
      onRecordAnswerOutcome,
      phase,
      rivalChoice,
      voiceEnabled,
    ]
  );

  // Countdown
  useEffect(() => {
    if (phase !== 'question') return;
    if (timeLeft <= 0) {
      resolveQuestion(null);
      return;
    }
    const id = setTimeout(() => {
      if (timeLeft <= 5) soundEngine.playTick(true);
      setTimeLeft((prev) => prev - 1);
    }, 1000);
    return () => clearTimeout(id);
  }, [phase, timeLeft, resolveQuestion]);

  const finishCurrentRound = useCallback(() => {
    soundEngine.stopTensionMusic();
    if (!currentOpponent) return;
    const playerWonRound = roundPlayerScore >= roundRivalScore && roundPlayerScore > 0;
    const scoreStr = `${roundPlayerScore}-${roundRivalScore}`;

    const finalizeTournament = (wonCup: boolean, reached: 1 | 2 | 3) => {
      const avgSec =
        responseTimesRef.current.length > 0
          ? Number(
              (
                responseTimesRef.current.reduce((a, b) => a + b, 0) /
                responseTimesRef.current.length
              ).toFixed(1)
            )
          : 0;
      const goldEarned = wonCup ? 600 : reached === 3 ? 280 : reached === 2 ? 150 : 60;
      const xpEarned = wonCup ? 220 : reached === 3 ? 120 : reached === 2 ? 75 : 35;
      const result: TournamentMatchResult = {
        wonCup,
        roundReached: reached,
        score: totalScore,
        correctCount: totalCorrect,
        totalQuestions: totalAsked,
        avgResponseSec: avgSec,
        goldEarned,
        xpEarned,
      };
      setFinalResult(result);
      setPhase('finished');
      if (wonCup) soundEngine.playVictory();
      if (!reportedRef.current) {
        reportedRef.current = true;
        onCompleteTournament(result);
      }
    };

    if (currentRound === 1) {
      const nextQf = [...bracket.qf];
      nextQf[0] = {
        ...nextQf[0],
        winner: playerWonRound ? bracket.player : currentOpponent,
        scoreText: scoreStr,
      };
      for (let i = 1; i < 4; i++) {
        const slot = nextQf[i];
        if (slot.a && slot.b) {
          const sim = simulateBotMatch(slot.a, slot.b);
          nextQf[i] = { ...slot, winner: sim.winner, scoreText: sim.scoreText };
        }
      }
      const nextSf: BracketSlot[] = [
        { a: nextQf[0].winner, b: nextQf[1].winner, winner: null },
        { a: nextQf[2].winner, b: nextQf[3].winner, winner: null },
      ];
      setBracket((prev) => ({ ...prev, qf: nextQf, sf: nextSf }));

      if (playerWonRound) {
        soundEngine.playMilestone();
        setCurrentRound(2);
        setBannerMsg(c.roundWinBanner);
        setPhase('bracket');
      } else {
        finalizeTournament(false, 1);
      }
    } else if (currentRound === 2) {
      const nextSf = [...bracket.sf];
      nextSf[0] = {
        ...nextSf[0],
        winner: playerWonRound ? bracket.player : currentOpponent,
        scoreText: scoreStr,
      };
      if (nextSf[1].a && nextSf[1].b) {
        const sim = simulateBotMatch(nextSf[1].a, nextSf[1].b);
        nextSf[1] = { ...nextSf[1], winner: sim.winner, scoreText: sim.scoreText };
      }
      const nextFinal: BracketSlot = {
        a: nextSf[0].winner,
        b: nextSf[1].winner,
        winner: null,
      };
      setBracket((prev) => ({ ...prev, sf: nextSf, final: nextFinal }));

      if (playerWonRound) {
        soundEngine.playMilestone();
        setCurrentRound(3);
        setBannerMsg(c.roundWinBanner);
        setPhase('bracket');
      } else {
        finalizeTournament(false, 2);
      }
    } else {
      const nextFinal: BracketSlot = {
        ...bracket.final,
        winner: playerWonRound ? bracket.player : currentOpponent,
        scoreText: scoreStr,
      };
      setBracket((prev) => ({ ...prev, final: nextFinal }));
      finalizeTournament(playerWonRound, 3);
    }
  }, [
    bracket,
    c.roundWinBanner,
    currentOpponent,
    currentRound,
    onCompleteTournament,
    roundPlayerScore,
    roundRivalScore,
    totalAsked,
    totalCorrect,
    totalScore,
  ]);

  const handleNext = useCallback(() => {
    if (qIdx + 1 >= questions.length) {
      finishCurrentRound();
    } else {
      soundEngine.playClick();
      setQIdx((i) => i + 1);
      setTimeLeft(ROUND_SECONDS);
      setPlayerChoice(null);
      setRivalChoice(null);
      setRivalLocked(false);
      setPhase('question');
    }
  }, [finishCurrentRound, qIdx, questions.length]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (phase === 'question') {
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
          resolveQuestion(map[e.key]);
        }
      } else if (phase === 'reveal' && e.key === 'Enter') {
        e.preventDefault();
        handleNext();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [phase, resolveQuestion, handleNext]);

  const roundLabel = currentRound === 1 ? c.qf : currentRound === 2 ? c.sf : c.final;

  const renderMatchBox = (slot: BracketSlot, idxKey: string, highlightPlayerMatch = false) => {
    const renderRow = (contender: Contender | null) => {
      if (!contender) {
        return <div className="px-3 py-2 text-xs text-slate-500 italic">{c.tbd}</div>;
      }
      const isWinner = slot.winner?.id === contender.id;
      const isElim = Boolean(slot.winner) && !isWinner;
      return (
        <div
          className={`px-3 py-2 flex items-center justify-between gap-2 text-xs ${
            contender.isPlayer
              ? 'bg-[#E5B84B]/12 text-[#F2C964] font-bold'
              : isWinner
                ? 'bg-emerald-500/10 text-emerald-200 font-semibold'
                : isElim
                  ? 'text-slate-500 line-through'
                  : 'text-slate-200'
          }`}
        >
          <span className="truncate">
            {contender.clanTag ? `[${contender.clanTag}] ` : ''}
            {contender.name}
          </span>
          <span className="font-mono-num text-[11px] opacity-80 shrink-0">{contender.rating}</span>
        </div>
      );
    };

    return (
      <div
        key={idxKey}
        className={`rounded-xl border overflow-hidden bg-[#060D1C] divide-y divide-white/10 ${
          highlightPlayerMatch ? 'border-[#E5B84B]/70 shadow-lg shadow-[#E5B84B]/10' : 'border-white/10'
        }`}
      >
        {renderRow(slot.a)}
        {renderRow(slot.b)}
        {slot.scoreText && (
          <div className="px-3 py-1 bg-[#0E1A30] text-[10px] font-mono-num text-slate-400 text-right">
            {slot.scoreText}
          </div>
        )}
      </div>
    );
  };

  // ================= BRACKET OVERVIEW =================
  if (phase === 'bracket') {
    return (
      <div className="mx-auto max-w-6xl px-4 py-6 sm:py-8 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4 pb-5 border-b border-white/10">
          <div className="space-y-1.5">
            <h1 className="text-2xl sm:text-3xl font-display font-bold text-white flex items-center gap-2.5">
              <Trophy className="w-7 h-7 text-[#E5B84B]" />
              {c.title}
            </h1>
            <p className="text-sm text-slate-400 max-w-2xl">{c.subtitle}</p>
            <div className="flex flex-wrap items-center gap-3 text-xs font-mono-num pt-1">
              <span className="text-[#F2C964] font-semibold">
                {c.cupsLabel}: {profile.tournamentCups ?? 0}
              </span>
              <span className="text-slate-600">·</span>
              <span className="text-slate-300">{c.rewardPreview}</span>
            </div>
          </div>

          <button
            onClick={onExit}
            className="min-h-[42px] px-4 rounded-xl bg-[#0E1A30] border border-white/15 text-xs font-semibold text-slate-200 hover:border-white/30 inline-flex items-center gap-1.5 whitespace-nowrap"
          >
            <ArrowLeft className="w-4 h-4" />
            {c.backHome}
          </button>
        </div>

        {bannerMsg && (
          <div className="rounded-xl bg-emerald-950/50 border border-emerald-400/40 px-4 py-3 text-sm text-emerald-200 font-medium">
            {bannerMsg}
          </div>
        )}

        {/* 3-Column Visual Bracket Tree */}
        <div className="rounded-2xl bg-[#0E1A30] border border-white/10 p-5 sm:p-6">
          <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 items-center">
            {/* Quarterfinals */}
            <div className="space-y-3">
              <div className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                {c.qf}
              </div>
              {bracket.qf.map((slot, i) => renderMatchBox(slot, `qf-${i}`, currentRound === 1 && i === 0))}
            </div>

            {/* Semifinals */}
            <div className="space-y-6">
              <div className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                {c.sf}
              </div>
              {bracket.sf.map((slot, i) => renderMatchBox(slot, `sf-${i}`, currentRound === 2 && i === 0))}
            </div>

            {/* Grand Final */}
            <div className="space-y-3">
              <div className="text-xs font-semibold uppercase tracking-wider text-[#F2C964]">
                {c.final}
              </div>
              {renderMatchBox(bracket.final, 'final', currentRound === 3)}
            </div>

            {/* Champion Podium */}
            <div className="rounded-2xl bg-[#060D1C] border border-[#E5B84B]/35 p-5 text-center space-y-3">
              <Crown className="w-9 h-9 text-[#E5B84B] mx-auto" />
              <div className="text-xs uppercase tracking-wider text-slate-400">{c.champion}</div>
              <div className="font-display font-bold text-lg text-white">
                {bracket.final.winner ? bracket.final.winner.name : c.tbd}
              </div>
              {currentOpponent && (
                <div className="pt-3 border-t border-white/10 space-y-2.5">
                  <div className="text-xs text-slate-400">
                    {roundLabel}: <strong className="text-white">{currentOpponent.name}</strong>{' '}
                    <span className="font-mono-num text-[#F2C964]">({currentOpponent.rating})</span>
                  </div>
                  <button
                    onClick={startRoundMatch}
                    className="w-full min-h-[44px] rounded-xl bg-[#E5B84B] text-[#060D1C] font-bold text-xs hover:bg-[#F2C964] transition-colors inline-flex items-center justify-center gap-1.5"
                  >
                    <Swords className="w-4 h-4" />
                    {c.startRound} {roundLabel}
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    );
  }

  // ================= FINISHED SUMMARY =================
  if (phase === 'finished' && finalResult) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-10">
        <div className="rounded-2xl bg-[#0E1A30] border border-[#E5B84B]/40 p-6 sm:p-8 text-center space-y-6">
          <div className="w-16 h-16 rounded-2xl mx-auto flex items-center justify-center bg-[#060D1C] border border-[#E5B84B]/40">
            {finalResult.wonCup ? (
              <Crown className="w-8 h-8 text-[#E5B84B]" />
            ) : (
              <ShieldAlert className="w-8 h-8 text-rose-400" />
            )}
          </div>

          <div className="space-y-1.5">
            <h2 className="font-display font-bold text-2xl sm:text-3xl text-white">
              {finalResult.wonCup ? c.wonCupTitle : c.eliminatedTitle}
            </h2>
            <p className="text-sm text-slate-400 font-mono-num">
              {finalResult.roundReached === 3 ? c.final : finalResult.roundReached === 2 ? c.sf : c.qf} ·{' '}
              {finalResult.correctCount}/{finalResult.totalQuestions} · {finalResult.avgResponseSec}s/q
            </p>
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div className="rounded-xl bg-[#060D1C] border border-white/10 p-3.5">
              <div className="text-xs text-slate-400">Score</div>
              <div className="font-mono-num text-xl font-bold text-white mt-1">
                {finalResult.score.toLocaleString()}
              </div>
            </div>
            <div className="rounded-xl bg-[#060D1C] border border-white/10 p-3.5">
              <div className="text-xs text-slate-400">Gold</div>
              <div className="font-mono-num text-xl font-bold text-[#F2C964] mt-1">
                +{finalResult.goldEarned}
              </div>
            </div>
            <div className="rounded-xl bg-[#060D1C] border border-white/10 p-3.5">
              <div className="text-xs text-slate-400">Season XP</div>
              <div className="font-mono-num text-xl font-bold text-sky-300 mt-1">
                +{finalResult.xpEarned}
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <button
              onClick={resetTournament}
              className="min-h-[44px] px-5 rounded-xl bg-[#E5B84B] text-[#060D1C] font-bold text-xs hover:bg-[#F2C964] inline-flex items-center gap-1.5"
            >
              <RotateCcw className="w-4 h-4" />
              {c.newTournament}
            </button>
            <button
              onClick={onOpenVictoryCard}
              className="min-h-[44px] px-4 rounded-xl bg-[#060D1C] border border-[#E5B84B]/45 text-[#F2C964] font-semibold text-xs hover:bg-[#132340] inline-flex items-center gap-1.5"
            >
              <Share2 className="w-4 h-4" />
              {c.shareCard}
            </button>
            <button
              onClick={onExit}
              className="min-h-[44px] px-4 rounded-xl bg-[#060D1C] border border-white/15 text-slate-200 font-semibold text-xs hover:border-white/30"
            >
              {c.backHome}
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (!currentQuestion || !currentOpponent) return null;

  const poolTotal = Math.max(1, roundPlayerScore + roundRivalScore);
  const playerPct =
    roundPlayerScore === 0 && roundRivalScore === 0
      ? 50
      : Math.round((roundPlayerScore / poolTotal) * 100);

  return (
    <div className="mx-auto max-w-4xl px-4 py-5 sm:py-7 space-y-5">
      {/* Top Match HUD */}
      <div className="rounded-2xl bg-[#0E1A30] border border-white/10 p-4 sm:p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 text-sm font-bold text-[#F2C964]">
            <Flame className="w-4 h-4" />
            <span>{roundLabel}</span>
          </div>

          <div className="flex items-center gap-3 font-mono-num text-xs">
            <span className="text-slate-300">
              {t.questionLabel} <strong className="text-white">{qIdx + 1}</strong>/{questions.length}
            </span>
            <span
              className={`inline-flex items-center gap-1 font-bold ${
                timeLeft <= 5 ? 'text-rose-400' : 'text-[#F2C964]'
              }`}
            >
              <Clock className="w-3.5 h-3.5" />
              {timeLeft}s
            </span>
            <button
              onClick={onToggleVoice}
              className={`min-h-[34px] px-2.5 rounded-lg border text-xs inline-flex items-center gap-1 ${
                voiceEnabled
                  ? 'border-[#E5B84B]/50 text-[#F2C964] bg-[#E5B84B]/10'
                  : 'border-white/10 text-slate-400 bg-[#060D1C]'
              }`}
              title="Voice MC"
            >
              {voiceEnabled ? <Volume2 className="w-3.5 h-3.5" /> : <VolumeX className="w-3.5 h-3.5" />}
              MC
            </button>
          </div>
        </div>

        <div className="space-y-2">
          <div className="flex items-center justify-between text-xs sm:text-sm">
            <div className="font-semibold text-white">
              {c.youLabel}:{' '}
              <span className="font-mono-num text-[#F2C964] font-bold">
                {roundPlayerScore.toLocaleString()}
              </span>
            </div>
            <div className="text-xs text-slate-400">
              {phase === 'question' ? (rivalLocked ? c.rivalLocked : c.rivalThinking) : ''}
            </div>
            <div className="font-semibold text-white">
              {currentOpponent.name}:{' '}
              <span className="font-mono-num text-sky-300 font-bold">
                {roundRivalScore.toLocaleString()}
              </span>
            </div>
          </div>
          <div className="h-2.5 rounded-full bg-sky-500/35 overflow-hidden">
            <div
              className="h-full bg-[#E5B84B] transition-all duration-300"
              style={{ width: `${playerPct}%` }}
            />
          </div>
        </div>
      </div>

      {/* Question Card */}
      <div className="rounded-2xl bg-[#0E1A30] border border-white/10 p-5 sm:p-7 space-y-5">
        <div className="text-xs text-slate-400">
          {t.categories[currentQuestion.category]} · Tier {currentQuestion.difficulty}
        </div>
        <h2 className="font-display font-bold text-lg sm:text-2xl text-white leading-snug">
          {currentQuestion.text[lang]}
        </h2>

        {currentQuestion.visual && <QuestionVisual visual={currentQuestion.visual} />}

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {currentQuestion.options[lang].map((opt, idx) => {
            const isCorrectOpt = idx === currentQuestion.correctIndex;
            const isPlayerPick = playerChoice === idx;
            const isRivalPick = phase === 'reveal' && rivalChoice === idx;

            let btnStyle =
              'bg-[#060D1C] border-white/15 text-slate-100 hover:border-[#E5B84B]/60 hover:bg-[#11223D]';
            if (phase === 'reveal') {
              if (isCorrectOpt) {
                btnStyle = 'bg-emerald-950/75 border-emerald-400 text-emerald-100';
              } else if (isPlayerPick) {
                btnStyle = 'bg-rose-950/75 border-rose-500 text-rose-100';
              } else {
                btnStyle = 'bg-[#060D1C]/60 border-white/10 text-slate-400';
              }
            }

            return (
              <button
                key={idx}
                disabled={phase !== 'question'}
                onClick={() => resolveQuestion(idx)}
                className={`min-h-[58px] rounded-xl border px-4 py-3 text-left flex items-center justify-between gap-3 transition-colors ${btnStyle}`}
              >
                <div className="flex items-center gap-3 min-w-0">
                  <span className="font-mono-num text-xs font-bold text-[#F2C964] shrink-0">
                    {LETTERS[idx]}
                  </span>
                  <span className="text-sm font-medium leading-snug">{opt}</span>
                </div>
                {isRivalPick && (
                  <span className="text-[10px] font-mono-num font-bold text-sky-300 shrink-0">
                    RIVAL
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {phase === 'reveal' && (
          <div className="space-y-4 pt-3 border-t border-white/10">
            <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
              {currentQuestion.explanation[lang]}
            </p>
            <AiExplainCard question={currentQuestion} lang={lang} isOnline={isOnline} compact />
            <div className="flex justify-end">
              <button
                onClick={handleNext}
                className="min-h-[44px] px-6 rounded-xl bg-[#E5B84B] text-[#060D1C] font-bold text-xs hover:bg-[#F2C964]"
              >
                {qIdx + 1 >= questions.length ? c.finishRound : c.nextRound}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
