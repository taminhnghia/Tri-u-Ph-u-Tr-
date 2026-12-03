import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  Check,
  Clock,
  Crown,
  Flame,
  Share2,
  ShieldAlert,
  Swords,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { AiExplainCard } from './AiExplainCard.tsx';
import { QuestionVisual } from './QuestionVisual.tsx';
import { TRANSLATIONS } from '../data/i18n.ts';
import { KNOWLEDGE_BOSSES } from '../data/progression.ts';
import { ALL_QUESTIONS } from '../data/questions.ts';
import { soundEngine } from '../lib/soundEngine.ts';
import { voiceNarrator } from '../lib/voiceNarrator.ts';
import type {
  KnowledgeBossDef,
  Language,
  Question,
  QuestionCategory,
  UserProfileData,
} from '../types/game.ts';

export interface BossMatchResult {
  boss: KnowledgeBossDef;
  won: boolean;
  playerScore: number;
  bossScore: number;
  correctCount: number;
  totalRounds: number;
  avgResponseSec: number;
  goldEarned: number;
  xpEarned: number;
}

interface BossBattleArenaProps {
  lang: Language;
  profile: UserProfileData;
  isOnline: boolean;
  voiceEnabled: boolean;
  onToggleVoice: () => void;
  onExit: () => void;
  onOpenVictoryCard: () => void;
  onRecordAnswerOutcome: (question: Question, chosenIndex: number, isCorrect: boolean) => void;
  onCompleteBossMatch: (result: BossMatchResult) => void;
}

const LETTERS = ['A', 'B', 'C', 'D'] as const;
const ROUND_SECONDS = 20;

const COPY: Record<
  Language,
  {
    title: string;
    subtitle: string;
    challengeBtn: string;
    rematchBtn: string;
    defeated: string;
    rounds: string;
    accuracy: string;
    youLabel: string;
    bossThinking: string;
    bossLocked: string;
    nextRound: string;
    finishBattle: string;
    victoryTitle: string;
    defeatTitle: string;
    shareCard: string;
    chooseOther: string;
    backHome: string;
  }
> = {
  vi: {
    title: 'Thử Thách Boss Chuyên Ngành',
    subtitle: 'Đấu trí 1v1 trực diện với 5 Đại Cao Thủ AI theo từng lĩnh vực để săn Vàng, XP và Danh hiệu.',
    challengeBtn: 'Khiêu chiến ngay',
    rematchBtn: 'Tái đấu',
    defeated: 'Đã hạ gục',
    rounds: 'vòng',
    accuracy: 'Độ chuẩn',
    youLabel: 'Bạn',
    bossThinking: 'Boss đang suy nghĩ...',
    bossLocked: 'Boss đã chốt đáp án',
    nextRound: 'Vòng tiếp theo',
    finishBattle: 'Xem kết quả chung cuộc',
    victoryTitle: 'Chiến thắng Boss thành công!',
    defeatTitle: 'Boss đã giữ vững ngôi vương!',
    shareCard: 'Xuất Thẻ Chiến Tích',
    chooseOther: 'Chọn Boss khác',
    backHome: 'Về trang chủ',
  },
  en: {
    title: 'Knowledge Boss Gauntlet',
    subtitle: 'Duel 5 specialist AI Bosses 1v1 to earn Gold, Season XP, and the Boss Slayer title.',
    challengeBtn: 'Challenge Boss',
    rematchBtn: 'Rematch',
    defeated: 'Defeated',
    rounds: 'rounds',
    accuracy: 'Accuracy',
    youLabel: 'You',
    bossThinking: 'Boss is thinking...',
    bossLocked: 'Boss locked in',
    nextRound: 'Next Round',
    finishBattle: 'View Final Result',
    victoryTitle: 'Boss Defeated!',
    defeatTitle: 'The Boss Prevailed',
    shareCard: 'Export Victory Card',
    chooseOther: 'Choose Another Boss',
    backHome: 'Back Home',
  },
  ja: {
    title: '知識ボス討伐チャレンジ',
    subtitle: '各分野のスペシャリストAIボス5体と1対1で対決し、ゴールドと限定称号を獲得。',
    challengeBtn: '挑戦する',
    rematchBtn: '再戦する',
    defeated: '撃破済み',
    rounds: '問',
    accuracy: '正答率',
    youLabel: 'あなた',
    bossThinking: 'ボスが思考中...',
    bossLocked: 'ボス解答完了',
    nextRound: '次の問題へ',
    finishBattle: '最終結果を見る',
    victoryTitle: 'ボス撃破成功！',
    defeatTitle: 'ボスに惜敗...',
    shareCard: '戦績カードを出力',
    chooseOther: '別のボスを選ぶ',
    backHome: 'ホームへ戻る',
  },
  es: {
    title: 'Desafío de Jefes del Saber',
    subtitle: 'Reta 1v1 a 5 Jefes IA especializados para ganar Oro, XP de Temporada y títulos exclusivos.',
    challengeBtn: 'Desafiar',
    rematchBtn: 'Revancha',
    defeated: 'Derrotado',
    rounds: 'rondas',
    accuracy: 'Precisión',
    youLabel: 'Tú',
    bossThinking: 'El Jefe está pensando...',
    bossLocked: 'El Jefe ya respondió',
    nextRound: 'Siguiente ronda',
    finishBattle: 'Ver resultado final',
    victoryTitle: '¡Jefe derrotado!',
    defeatTitle: 'El Jefe defendió su trono',
    shareCard: 'Exportar Tarjeta',
    chooseOther: 'Elegir otro Jefe',
    backHome: 'Volver al inicio',
  },
};

function pickBossQuestions(category: QuestionCategory | 'all', count: number): Question[] {
  const shuffle = <T,>(arr: T[]): T[] => {
    const copy = [...arr];
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  };

  const primary =
    category === 'all'
      ? shuffle(ALL_QUESTIONS)
      : shuffle(ALL_QUESTIONS.filter((q) => q.category === category));
  const fallback =
    category === 'all'
      ? []
      : shuffle(ALL_QUESTIONS.filter((q) => q.category !== category));
  const combined = [...primary, ...fallback];
  const selected = combined.slice(0, count);
  // Sort roughly by difficulty so tension escalates
  return selected.sort((a, b) => a.difficulty - b.difficulty);
}

export const BossBattleArena: React.FC<BossBattleArenaProps> = ({
  lang,
  profile,
  isOnline,
  voiceEnabled,
  onToggleVoice,
  onExit,
  onOpenVictoryCard,
  onRecordAnswerOutcome,
  onCompleteBossMatch,
}) => {
  const t = TRANSLATIONS[lang];
  const c = COPY[lang];

  const [selectedBoss, setSelectedBoss] = useState<KnowledgeBossDef | null>(null);
  const [questions, setQuestions] = useState<Question[]>([]);
  const [roundIdx, setRoundIdx] = useState(0);
  const [timeLeft, setTimeLeft] = useState(ROUND_SECONDS);
  const [phase, setPhase] = useState<'select' | 'question' | 'reveal' | 'finished'>('select');
  const [playerChoice, setPlayerChoice] = useState<number | null>(null);
  const [bossChoice, setBossChoice] = useState<number | null>(null);
  const [bossLocked, setBossLocked] = useState(false);
  const [playerScore, setPlayerScore] = useState(0);
  const [bossScore, setBossScore] = useState(0);
  const [playerCorrectCount, setPlayerCorrectCount] = useState(0);
  const [lastResult, setLastResult] = useState<BossMatchResult | null>(null);

  const responseTimesRef = useRef<number[]>([]);
  const roundStartMsRef = useRef<number>(Date.now());
  const bossTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const completedRef = useRef(false);

  const currentQuestion = questions[roundIdx] ?? null;

  const clearBossTimer = () => {
    if (bossTimerRef.current) {
      clearTimeout(bossTimerRef.current);
      bossTimerRef.current = null;
    }
  };

  const startBossMatch = useCallback(
    (boss: KnowledgeBossDef) => {
      soundEngine.playClick();
      clearBossTimer();
      voiceNarrator.stop();
      const qs = pickBossQuestions(boss.category, boss.rounds);
      setSelectedBoss(boss);
      setQuestions(qs);
      setRoundIdx(0);
      setTimeLeft(ROUND_SECONDS);
      setPlayerChoice(null);
      setBossChoice(null);
      setBossLocked(false);
      setPlayerScore(0);
      setBossScore(0);
      setPlayerCorrectCount(0);
      setLastResult(null);
      responseTimesRef.current = [];
      completedRef.current = false;
      roundStartMsRef.current = Date.now();
      setPhase('question');
      soundEngine.startTensionMusic(2);
    },
    []
  );

  useEffect(() => {
    return () => {
      clearBossTimer();
      voiceNarrator.stop();
      soundEngine.stopTensionMusic();
    };
  }, []);

  // Voice MC speaks question when entering a new round
  useEffect(() => {
    if (phase === 'question' && currentQuestion && voiceEnabled) {
      voiceNarrator.speakQuestion(
        currentQuestion.text[lang],
        currentQuestion.options[lang],
        lang,
        roundIdx + 1
      );
    }
  }, [phase, currentQuestion, lang, roundIdx, voiceEnabled]);

  // Schedule Boss answer simulation for current round
  useEffect(() => {
    if (phase !== 'question' || !selectedBoss || !currentQuestion) return;
    clearBossTimer();
    roundStartMsRef.current = Date.now();
    const delay =
      selectedBoss.minDelayMs +
      Math.random() * (selectedBoss.maxDelayMs - selectedBoss.minDelayMs);

    bossTimerRef.current = setTimeout(() => {
      const willBeRight = Math.random() < selectedBoss.accuracy;
      let pick = currentQuestion.correctIndex;
      if (!willBeRight) {
        const wrongs = [0, 1, 2, 3].filter((i) => i !== currentQuestion.correctIndex);
        pick = wrongs[Math.floor(Math.random() * wrongs.length)] as 0 | 1 | 2 | 3;
      }
      setBossChoice(pick);
      setBossLocked(true);
    }, delay);

    return () => clearBossTimer();
  }, [phase, roundIdx, selectedBoss, currentQuestion]);

  const resolveRound = useCallback(
    (chosenIdx: number | null) => {
      if (!currentQuestion || !selectedBoss || phase !== 'question') return;
      clearBossTimer();
      voiceNarrator.stop();

      const elapsedSec = Math.min(
        ROUND_SECONDS,
        Math.max(0.4, (Date.now() - roundStartMsRef.current) / 1000)
      );
      responseTimesRef.current.push(elapsedSec);

      const playerRight = chosenIdx === currentQuestion.correctIndex;
      const speedBonus = playerRight ? Math.round(Math.max(0, ROUND_SECONDS - elapsedSec) * 12) : 0;
      const pPts = playerRight ? 200 + currentQuestion.difficulty * 60 + speedBonus : 0;

      // Ensure boss choice is finalized if player answered super fast
      let finalBossPick = bossChoice;
      if (finalBossPick === null) {
        const willBeRight = Math.random() < selectedBoss.accuracy;
        if (willBeRight) {
          finalBossPick = currentQuestion.correctIndex;
        } else {
          const wrongs = [0, 1, 2, 3].filter((i) => i !== currentQuestion.correctIndex);
          finalBossPick = wrongs[Math.floor(Math.random() * wrongs.length)];
        }
        setBossChoice(finalBossPick);
        setBossLocked(true);
      }

      const bossRight = finalBossPick === currentQuestion.correctIndex;
      const bPts = bossRight
        ? 200 + currentQuestion.difficulty * 60 + Math.round(Math.random() * 110 + 40)
        : 0;

      setPlayerChoice(chosenIdx);
      setPlayerScore((prev) => prev + pPts);
      setBossScore((prev) => prev + bPts);
      if (playerRight) {
        setPlayerCorrectCount((prev) => prev + 1);
        soundEngine.playCorrect();
      } else {
        soundEngine.playWrong();
      }
      if (voiceEnabled) voiceNarrator.speakOutcome(playerRight, lang);
      onRecordAnswerOutcome(currentQuestion, chosenIdx ?? -1, playerRight);
      setPhase('reveal');
    },
    [bossChoice, currentQuestion, lang, onRecordAnswerOutcome, phase, selectedBoss, voiceEnabled]
  );

  // Countdown timer
  useEffect(() => {
    if (phase !== 'question') return;
    if (timeLeft <= 0) {
      resolveRound(null);
      return;
    }
    const id = setTimeout(() => {
      if (timeLeft <= 5) soundEngine.playTick(true);
      setTimeLeft((prev) => prev - 1);
    }, 1000);
    return () => clearTimeout(id);
  }, [phase, timeLeft, resolveRound]);

  const handleNext = useCallback(() => {
    if (!selectedBoss) return;
    if (roundIdx + 1 >= questions.length) {
      soundEngine.stopTensionMusic();
      const won = playerScore >= bossScore && playerCorrectCount > 0;
      const avgSec =
        responseTimesRef.current.length > 0
          ? Number(
              (
                responseTimesRef.current.reduce((a, b) => a + b, 0) /
                responseTimesRef.current.length
              ).toFixed(1)
            )
          : 0;
      const goldEarned = won
        ? selectedBoss.goldReward
        : Math.max(40, playerCorrectCount * 25);
      const xpEarned = won ? selectedBoss.xpReward : Math.max(30, playerCorrectCount * 12);
      const result: BossMatchResult = {
        boss: selectedBoss,
        won,
        playerScore,
        bossScore,
        correctCount: playerCorrectCount,
        totalRounds: questions.length,
        avgResponseSec: avgSec,
        goldEarned,
        xpEarned,
      };
      setLastResult(result);
      setPhase('finished');
      if (won) soundEngine.playVictory();
      if (!completedRef.current) {
        completedRef.current = true;
        onCompleteBossMatch(result);
      }
    } else {
      soundEngine.playClick();
      setRoundIdx((prev) => prev + 1);
      setTimeLeft(ROUND_SECONDS);
      setPlayerChoice(null);
      setBossChoice(null);
      setBossLocked(false);
      setPhase('question');
      if (roundIdx + 1 >= questions.length - 2) {
        soundEngine.startTensionMusic(3);
      }
    }
  }, [
    bossScore,
    onCompleteBossMatch,
    playerCorrectCount,
    playerScore,
    questions.length,
    roundIdx,
    selectedBoss,
  ]);

  // Keyboard shortcuts
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (phase === 'question') {
        const keyMap: Record<string, number> = {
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
        if (e.key in keyMap) {
          e.preventDefault();
          resolveRound(keyMap[e.key]);
        }
      } else if (phase === 'reveal' && e.key === 'Enter') {
        e.preventDefault();
        handleNext();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [phase, resolveRound, handleNext]);

  // ================= BOSS SELECTION SCREEN =================
  if (phase === 'select' || !selectedBoss) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-6 sm:py-8 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4 pb-5 border-b border-white/10">
          <div className="space-y-1.5">
            <h1 className="text-2xl sm:text-3xl font-display font-bold text-white flex items-center gap-2.5">
              <Swords className="w-7 h-7 text-[#E5B84B]" />
              {c.title}
            </h1>
            <p className="text-sm text-slate-400 max-w-2xl">{c.subtitle}</p>
          </div>
          <button
            onClick={onExit}
            className="min-h-[42px] px-4 rounded-xl bg-[#0E1A30] border border-white/15 text-xs font-semibold text-slate-200 hover:border-white/30 inline-flex items-center gap-1.5 whitespace-nowrap"
          >
            <ArrowLeft className="w-4 h-4" />
            {c.backHome}
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {KNOWLEDGE_BOSSES.map((boss) => {
            const isDefeated = (profile.defeatedBosses ?? []).includes(boss.id);
            return (
              <div
                key={boss.id}
                className={`rounded-2xl border p-5 flex flex-col justify-between gap-5 ${
                  isDefeated
                    ? 'bg-[#10213A] border-emerald-500/40'
                    : 'bg-[#0E1A30] border-white/10 hover:border-[#E5B84B]/45'
                } transition-colors`}
              >
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-3">
                    <div
                      className="w-12 h-12 rounded-xl flex items-center justify-center font-mono-num text-xs font-extrabold border border-white/15 shrink-0"
                      style={{
                        backgroundColor: `${boss.accentHex}22`,
                        color: boss.accentHex,
                      }}
                    >
                      {boss.badgeText}
                    </div>
                    {isDefeated && (
                      <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-400">
                        <Check className="w-4 h-4" />
                        {c.defeated}
                      </span>
                    )}
                  </div>

                  <div>
                    <h2 className="font-display font-bold text-lg text-white">
                      {boss.name[lang]}
                    </h2>
                    <div className="text-xs text-slate-400 mt-0.5">{boss.role[lang]}</div>
                  </div>

                  <p className="text-xs text-slate-300 leading-relaxed italic">
                    “{boss.quote[lang]}”
                  </p>

                  <div className="flex flex-wrap items-center gap-2 text-xs text-slate-400 font-mono-num pt-1">
                    <span>
                      {boss.rounds} {c.rounds}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>
                      {c.accuracy} {Math.round(boss.accuracy * 100)}%
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="text-[#F2C964]">+{boss.goldReward} Gold</span>
                    <span aria-hidden="true">·</span>
                    <span className="text-sky-300">+{boss.xpReward} XP</span>
                  </div>
                </div>

                <button
                  onClick={() => startBossMatch(boss)}
                  className="w-full min-h-[44px] rounded-xl bg-[#E5B84B] text-[#060D1C] font-bold text-xs hover:bg-[#F2C964] transition-colors inline-flex items-center justify-center gap-1.5"
                >
                  <Flame className="w-4 h-4" />
                  {isDefeated ? c.rematchBtn : c.challengeBtn}
                </button>
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  // ================= FINISHED SUMMARY =================
  if (phase === 'finished' && lastResult) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-10">
        <div className="rounded-2xl bg-[#0E1A30] border border-[#E5B84B]/40 p-6 sm:p-8 text-center space-y-6">
          <div className="w-16 h-16 rounded-2xl mx-auto flex items-center justify-center bg-[#060D1C] border border-[#E5B84B]/40">
            {lastResult.won ? (
              <Crown className="w-8 h-8 text-[#E5B84B]" />
            ) : (
              <ShieldAlert className="w-8 h-8 text-rose-400" />
            )}
          </div>

          <div className="space-y-2">
            <h2 className="font-display font-bold text-2xl sm:text-3xl text-white">
              {lastResult.won ? c.victoryTitle : c.defeatTitle}
            </h2>
            <p className="text-sm text-slate-400">
              {selectedBoss.name[lang]} · {lastResult.correctCount}/{lastResult.totalRounds} ·{' '}
              {lastResult.avgResponseSec}s/q
            </p>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="rounded-xl bg-[#060D1C] border border-white/10 p-4">
              <div className="text-xs text-slate-400">{c.youLabel}</div>
              <div className="font-mono-num text-2xl font-bold text-[#F2C964] mt-1">
                {lastResult.playerScore.toLocaleString()}
              </div>
            </div>
            <div className="rounded-xl bg-[#060D1C] border border-white/10 p-4">
              <div className="text-xs text-slate-400">{selectedBoss.name[lang]}</div>
              <div className="font-mono-num text-2xl font-bold text-rose-300 mt-1">
                {lastResult.bossScore.toLocaleString()}
              </div>
            </div>
          </div>

          <div className="flex items-center justify-center gap-4 text-sm font-mono-num">
            <span className="text-[#F2C964] font-bold">+{lastResult.goldEarned} Gold</span>
            <span className="text-slate-600">·</span>
            <span className="text-sky-300 font-bold">+{lastResult.xpEarned} Season XP</span>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <button
              onClick={() => startBossMatch(selectedBoss)}
              className="min-h-[44px] px-5 rounded-xl bg-[#E5B84B] text-[#060D1C] font-bold text-xs hover:bg-[#F2C964] transition-colors"
            >
              {c.rematchBtn}
            </button>
            <button
              onClick={onOpenVictoryCard}
              className="min-h-[44px] px-4 rounded-xl bg-[#060D1C] border border-[#E5B84B]/45 text-[#F2C964] font-semibold text-xs hover:bg-[#132340] inline-flex items-center gap-1.5"
            >
              <Share2 className="w-4 h-4" />
              {c.shareCard}
            </button>
            <button
              onClick={() => {
                setSelectedBoss(null);
                setPhase('select');
              }}
              className="min-h-[44px] px-4 rounded-xl bg-[#060D1C] border border-white/15 text-slate-200 font-semibold text-xs hover:border-white/30"
            >
              {c.chooseOther}
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (!currentQuestion) return null;

  // ================= ACTIVE BOSS DUEL =================
  const totalScorePool = Math.max(1, playerScore + bossScore);
  const playerShare = Math.round((playerScore / totalScorePool) * 100);

  return (
    <div className="mx-auto max-w-4xl px-4 py-5 sm:py-7 space-y-5">
      {/* Top Duel HUD */}
      <div className="rounded-2xl bg-[#0E1A30] border border-white/10 p-4 sm:p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <button
            onClick={() => {
              voiceNarrator.stop();
              soundEngine.stopTensionMusic();
              setSelectedBoss(null);
              setPhase('select');
            }}
            className="min-h-[38px] px-3 rounded-lg bg-[#060D1C] border border-white/10 text-xs text-slate-300 hover:text-white inline-flex items-center gap-1.5"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            {c.chooseOther}
          </button>

          <div className="flex items-center gap-3 font-mono-num text-xs">
            <span className="text-slate-300">
              {t.questionLabel} <strong className="text-white">{roundIdx + 1}</strong>/
              {questions.length}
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

        {/* Score Tug-of-War */}
        <div className="space-y-2">
          <div className="flex items-center justify-between text-xs sm:text-sm">
            <div className="font-semibold text-white">
              {c.youLabel}:{' '}
              <span className="font-mono-num text-[#F2C964] font-bold">
                {playerScore.toLocaleString()}
              </span>
            </div>
            <div className="text-xs text-slate-400">
              {phase === 'question' ? (bossLocked ? c.bossLocked : c.bossThinking) : ''}
            </div>
            <div className="font-semibold text-white">
              {selectedBoss.name[lang]}:{' '}
              <span className="font-mono-num text-rose-300 font-bold">
                {bossScore.toLocaleString()}
              </span>
            </div>
          </div>
          <div className="h-2.5 rounded-full bg-rose-500/35 overflow-hidden">
            <div
              className="h-full bg-[#E5B84B] transition-all duration-300"
              style={{ width: `${playerScore === 0 && bossScore === 0 ? 50 : playerShare}%` }}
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
            const isBossPick = phase === 'reveal' && bossChoice === idx;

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
                onClick={() => resolveRound(idx)}
                className={`min-h-[58px] rounded-xl border px-4 py-3 text-left flex items-center justify-between gap-3 transition-colors ${btnStyle}`}
              >
                <div className="flex items-center gap-3 min-w-0">
                  <span className="font-mono-num text-xs font-bold text-[#F2C964] shrink-0">
                    {LETTERS[idx]}
                  </span>
                  <span className="text-sm font-medium leading-snug">{opt}</span>
                </div>
                {isBossPick && (
                  <span
                    className="text-[10px] font-mono-num font-bold shrink-0"
                    style={{ color: selectedBoss.accentHex }}
                  >
                    BOSS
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
                className="min-h-[44px] px-6 rounded-xl bg-[#E5B84B] text-[#060D1C] font-bold text-xs hover:bg-[#F2C964] transition-colors"
              >
                {roundIdx + 1 >= questions.length ? c.finishBattle : c.nextRound}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
