import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Clock,
  Coins,
  Flame,
  RotateCcw,
  Swords,
  Trophy,
  User,
  Users,
  X,
  Zap,
} from 'lucide-react';
import { TRUE_FALSE_STATEMENTS } from '../data/wave11Modes.ts';
import { soundEngine } from '../lib/soundEngine.ts';
import type { Language, TrueFalseStatement } from '../types/game.ts';

interface TrueFalseArenaProps {
  lang: Language;
  bestScore: number;
  onExit: () => void;
  onComplete: (summary: {
    variant: '1p' | '2p';
    score: number;
    correctCount: number;
    totalRounds: number;
    goldEarned: number;
    xpEarned: number;
    detail: string;
  }) => void;
}

const SOLO_ROUNDS = 12;
const SOLO_TIME_SEC = 6;
const DUEL_TARGET_POINTS = 7;

function shuffleStatements(): TrueFalseStatement[] {
  const copy = [...TRUE_FALSE_STATEMENTS];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

const COPY: Record<
  Language,
  {
    title: string;
    subtitle: string;
    chooseMode: string;
    soloTitle: string;
    soloDesc: string;
    duelTitle: string;
    duelDesc: string;
    trueBtn: string;
    falseBtn: string;
    round: string;
    score: string;
    best: string;
    streak: string;
    correct: string;
    wrong: string;
    timeout: string;
    next: string;
    finish: string;
    playAgain: string;
    switchMode: string;
    backHome: string;
    p1Label: string;
    p2Label: string;
    p1Scored: string;
    p2Scored: string;
    p1Wins: string;
    p2Wins: string;
    duelGoal: string;
    goldEarned: string;
    xpEarned: string;
    accuracy: string;
    keysSolo: string;
    keysDuel: string;
  }
> = {
  vi: {
    title: 'Thật Hay Giả Siêu Tốc',
    subtitle: 'Phản xạ 2 nút Đúng / Sai · Hỗ trợ Chơi Đơn tốc độ & Chia đôi màn hình 2 Người',
    chooseMode: 'Chọn chế độ thi đấu',
    soloTitle: '1P Siêu Tốc (12 Câu)',
    soloDesc: '6 giây mỗi câu · Tính chuỗi combo tốc độ cao · Kỷ lục cá nhân',
    duelTitle: '2P Chia Đôi Màn Hình',
    duelDesc: 'Màn hình trên xoay ngược 180° · Hai người đối đầu trực tiếp chạm 7 điểm thắng',
    trueBtn: 'ĐÚNG',
    falseBtn: 'SAI',
    round: 'Câu',
    score: 'Điểm',
    best: 'Kỷ lục',
    streak: 'Chuỗi',
    correct: 'Chính xác!',
    wrong: 'Chưa chính xác!',
    timeout: 'Hết 6 giây!',
    next: 'Câu tiếp',
    finish: 'Xem kết quả',
    playAgain: 'Chơi lại',
    switchMode: 'Đổi chế độ',
    backHome: 'Về sảnh',
    p1Label: 'Người chơi 1',
    p2Label: 'Người chơi 2',
    p1Scored: 'Người chơi 1 ghi +1 điểm!',
    p2Scored: 'Người chơi 2 ghi +1 điểm!',
    p1Wins: 'Người chơi 1 Chiến Thắng!',
    p2Wins: 'Người chơi 2 Chiến Thắng!',
    duelGoal: 'Chạm 7 điểm thắng',
    goldEarned: 'Vàng thưởng',
    xpEarned: 'XP Mùa giải',
    accuracy: 'Độ chính xác',
    keysSolo: 'Phím tắt: 1 / T (Đúng) · 2 / F (Sai)',
    keysDuel: 'Phím bàn phím: P2 [Q=Đúng, W=Sai] · P1 [O=Đúng, P=Sai]',
  },
  en: {
    title: 'True or False Lightning',
    subtitle: '2-button Myth vs Fact reflex game · 1P Speedrun & 2P Split-Screen Duel',
    chooseMode: 'Choose Game Mode',
    soloTitle: '1P Lightning (12 Rounds)',
    soloDesc: '6 seconds per round · Streak multiplier · Personal best score',
    duelTitle: '2P Split-Screen Duel',
    duelDesc: 'Top player rotated 180° · Head-to-head on one device, first to 7 points wins',
    trueBtn: 'TRUE',
    falseBtn: 'FALSE',
    round: 'Round',
    score: 'Score',
    best: 'Best',
    streak: 'Streak',
    correct: 'Spot on!',
    wrong: 'Not quite!',
    timeout: 'Time up!',
    next: 'Next',
    finish: 'Finish',
    playAgain: 'Play Again',
    switchMode: 'Switch Mode',
    backHome: 'Lobby',
    p1Label: 'Player 1',
    p2Label: 'Player 2',
    p1Scored: 'Player 1 scores +1!',
    p2Scored: 'Player 2 scores +1!',
    p1Wins: 'Player 1 Wins the Duel!',
    p2Wins: 'Player 2 Wins the Duel!',
    duelGoal: 'First to 7 wins',
    goldEarned: 'Gold Earned',
    xpEarned: 'Season XP',
    accuracy: 'Accuracy',
    keysSolo: 'Keys: 1 / T (True) · 2 / F (False)',
    keysDuel: 'Keyboard: P2 [Q=True, W=False] · P1 [O=True, P=False]',
  },
  ja: {
    title: '超速○×クイズ',
    subtitle: '2択の反射バトル · 1人タイムアタック＆2人画面分割対戦',
    chooseMode: 'モードを選択',
    soloTitle: '1P 超速モード（全12問）',
    soloDesc: '1問6秒 · 連続コンボ倍率 · ハイスコア更新に挑戦',
    duelTitle: '2P 画面分割バトル',
    duelDesc: '上画面180°回転 · 1台の端末で向かい合って7点先取勝負',
    trueBtn: '○ 正解',
    falseBtn: '× 誤り',
    round: '問題',
    score: 'スコア',
    best: 'ベスト',
    streak: '連続',
    correct: '正解！',
    wrong: '不正解！',
    timeout: '時間切れ！',
    next: '次へ',
    finish: '結果を見る',
    playAgain: 'もう一度',
    switchMode: 'モード変更',
    backHome: 'ロビーへ',
    p1Label: 'プレイヤー1',
    p2Label: 'プレイヤー2',
    p1Scored: 'プレイヤー1が+1点！',
    p2Scored: 'プレイヤー2が+1点！',
    p1Wins: 'プレイヤー1の勝利！',
    p2Wins: 'プレイヤー2の勝利！',
    duelGoal: '7点先取',
    goldEarned: '獲得ゴールド',
    xpEarned: 'シーズンXP',
    accuracy: '正答率',
    keysSolo: 'キー: 1/T (○) · 2/F (×)',
    keysDuel: 'キー: P2 [Q=○, W=×] · P1 [O=○, P=×]',
  },
  es: {
    title: 'Verdadero o Falso Relámpago',
    subtitle: 'Reflejos de 2 botones · Modo 1P veloz y Duelo 2P en pantalla dividida',
    chooseMode: 'Elige el modo',
    soloTitle: '1P Relámpago (12 Rondas)',
    soloDesc: '6 segundos por ronda · Multiplicador de racha · Récord personal',
    duelTitle: '2P Pantalla Dividida',
    duelDesc: 'Jugador superior girado 180° · Cara a cara en el mismo dispositivo a 7 puntos',
    trueBtn: 'VERDAD',
    falseBtn: 'FALSO',
    round: 'Ronda',
    score: 'Puntos',
    best: 'Récord',
    streak: 'Racha',
    correct: '¡Correcto!',
    wrong: '¡Incorrecto!',
    timeout: '¡Tiempo agotado!',
    next: 'Siguiente',
    finish: 'Ver resultado',
    playAgain: 'Jugar otra vez',
    switchMode: 'Cambiar modo',
    backHome: 'Inicio',
    p1Label: 'Jugador 1',
    p2Label: 'Jugador 2',
    p1Scored: '¡Jugador 1 anota +1!',
    p2Scored: '¡Jugador 2 anota +1!',
    p1Wins: '¡Jugador 1 Gana!',
    p2Wins: '¡Jugador 2 Gana!',
    duelGoal: 'Primero a 7 gana',
    goldEarned: 'Oro ganado',
    xpEarned: 'XP Temporada',
    accuracy: 'Precisión',
    keysSolo: 'Teclas: 1 / T (Verdad) · 2 / F (Falso)',
    keysDuel: 'Teclado: P2 [Q=Verdad, W=Falso] · P1 [O=Verdad, P=Falso]',
  },
};

export const TrueFalseArena: React.FC<TrueFalseArenaProps> = ({
  lang,
  bestScore,
  onExit,
  onComplete,
}) => {
  const t = COPY[lang];
  const [variant, setVariant] = useState<'select' | '1p' | '2p'>('select');
  const [deck, setDeck] = useState<TrueFalseStatement[]>(() => shuffleStatements());
  const [idx, setIdx] = useState(0);
  const [phase, setPhase] = useState<'play' | 'reveal' | 'finished'>('play');

  // 1P state
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [correctCount, setCorrectCount] = useState(0);
  const [timeLeft, setTimeLeft] = useState(SOLO_TIME_SEC);
  const [soloOutcome, setSoloOutcome] = useState<'correct' | 'wrong' | 'timeout' | null>(null);

  // 2P state
  const [p1Score, setP1Score] = useState(0);
  const [p2Score, setP2Score] = useState(0);
  const [duelRoundScorer, setDuelRoundScorer] = useState<'p1' | 'p2' | null>(null);
  const [duelRoundsPlayed, setDuelRoundsPlayed] = useState(0);

  const reportedRef = useRef(false);
  const currentStmt = deck[idx % deck.length];

  const startVariant = (mode: '1p' | '2p') => {
    soundEngine.playSelect();
    reportedRef.current = false;
    setVariant(mode);
    setDeck(shuffleStatements());
    setIdx(0);
    setPhase('play');
    setScore(0);
    setStreak(0);
    setCorrectCount(0);
    setTimeLeft(SOLO_TIME_SEC);
    setSoloOutcome(null);
    setP1Score(0);
    setP2Score(0);
    setDuelRoundScorer(null);
    setDuelRoundsPlayed(0);
  };

  const finishGame = useCallback(
    (
      activeVariant: '1p' | '2p',
      finalScore: number,
      finalCorrect: number,
      totalR: number,
      detail: string
    ) => {
      setPhase('finished');
      if (!reportedRef.current) {
        reportedRef.current = true;
        const goldEarned =
          activeVariant === '1p' ? 35 + finalCorrect * 14 : 90 + totalR * 5;
        const xpEarned =
          activeVariant === '1p' ? 20 + finalCorrect * 8 : 50 + totalR * 3;
        soundEngine.playVictory();
        onComplete({
          variant: activeVariant,
          score: finalScore,
          correctCount: finalCorrect,
          totalRounds: totalR,
          goldEarned,
          xpEarned,
          detail,
        });
      }
    },
    [onComplete]
  );

  // 1P Answer
  const handleSoloAnswer = useCallback(
    (answerBool: boolean | null) => {
      if (variant !== '1p' || phase !== 'play' || !currentStmt) return;
      const isCorrect = answerBool !== null && answerBool === currentStmt.isTrue;
      if (isCorrect) {
        const nextStreak = streak + 1;
        const gained = 100 + timeLeft * 25 + nextStreak * 20;
        setScore((s) => s + gained);
        setStreak(nextStreak);
        setCorrectCount((c) => c + 1);
        setSoloOutcome('correct');
        if (nextStreak >= 3) soundEngine.playCombo(nextStreak);
        else soundEngine.playCorrect();
      } else {
        setStreak(0);
        setSoloOutcome(answerBool === null ? 'timeout' : 'wrong');
        soundEngine.playWrong();
      }
      setPhase('reveal');
    },
    [variant, phase, currentStmt, streak, timeLeft]
  );

  // 1P Timer
  useEffect(() => {
    if (variant !== '1p' || phase !== 'play') return;
    if (timeLeft <= 0) {
      handleSoloAnswer(null);
      return;
    }
    const id = window.setTimeout(() => {
      if (timeLeft <= 3 && timeLeft > 1) soundEngine.playTick(true);
      setTimeLeft((prev) => Math.max(0, prev - 1));
    }, 1000);
    return () => window.clearTimeout(id);
  }, [variant, phase, timeLeft, handleSoloAnswer]);

  // 2P Buzz-In Answer
  const handleDuelBuzz = useCallback(
    (player: 'p1' | 'p2', answerBool: boolean) => {
      if (variant !== '2p' || phase !== 'play' || !currentStmt) return;
      const isCorrect = answerBool === currentStmt.isTrue;
      const scorer: 'p1' | 'p2' = isCorrect ? player : player === 'p1' ? 'p2' : 'p1';
      soundEngine.playBuzzer(player === 'p1' ? 0 : 2);
      if (isCorrect) soundEngine.playCorrect();
      else soundEngine.playWrong();

      const nextP1 = p1Score + (scorer === 'p1' ? 1 : 0);
      const nextP2 = p2Score + (scorer === 'p2' ? 1 : 0);
      const nextRounds = duelRoundsPlayed + 1;

      setP1Score(nextP1);
      setP2Score(nextP2);
      setDuelRoundsPlayed(nextRounds);
      setDuelRoundScorer(scorer);
      setPhase('reveal');

      if (nextP1 >= DUEL_TARGET_POINTS || nextP2 >= DUEL_TARGET_POINTS) {
        window.setTimeout(() => {
          const winnerDetail = nextP1 >= DUEL_TARGET_POINTS ? t.p1Wins : t.p2Wins;
          finishGame(
            '2p',
            Math.max(nextP1, nextP2) * 200,
            Math.max(nextP1, nextP2),
            nextRounds,
            winnerDetail
          );
        }, 1200);
      }
    },
    [variant, phase, currentStmt, p1Score, p2Score, duelRoundsPlayed, finishGame, t.p1Wins, t.p2Wins]
  );

  const handleNextRound = useCallback(() => {
    if (phase !== 'reveal') return;
    if (variant === '1p') {
      if (idx + 1 >= SOLO_ROUNDS) {
        finishGame('1p', score, correctCount, SOLO_ROUNDS, `${correctCount}/${SOLO_ROUNDS}`);
        return;
      }
      setIdx((i) => i + 1);
      setTimeLeft(SOLO_TIME_SEC);
      setSoloOutcome(null);
      setPhase('play');
    } else if (variant === '2p') {
      if (p1Score >= DUEL_TARGET_POINTS || p2Score >= DUEL_TARGET_POINTS) return;
      if (idx + 1 >= deck.length) {
        setDeck(shuffleStatements());
        setIdx(0);
      } else {
        setIdx((i) => i + 1);
      }
      setDuelRoundScorer(null);
      setPhase('play');
    }
  }, [phase, variant, idx, score, correctCount, p1Score, p2Score, deck.length, finishGame]);

  // Keyboard bindings
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const k = e.key.toLowerCase();
      if (variant === '1p') {
        if (phase === 'play') {
          if (k === '1' || k === 't' || e.key === 'ArrowLeft') {
            e.preventDefault();
            handleSoloAnswer(true);
          } else if (k === '2' || k === 'f' || e.key === 'ArrowRight') {
            e.preventDefault();
            handleSoloAnswer(false);
          }
        } else if (phase === 'reveal' && (e.key === 'Enter' || e.key === ' ')) {
          e.preventDefault();
          handleNextRound();
        }
      } else if (variant === '2p') {
        if (phase === 'play') {
          if (k === 'q') {
            e.preventDefault();
            handleDuelBuzz('p2', true);
          } else if (k === 'w') {
            e.preventDefault();
            handleDuelBuzz('p2', false);
          } else if (k === 'o') {
            e.preventDefault();
            handleDuelBuzz('p1', true);
          } else if (k === 'p') {
            e.preventDefault();
            handleDuelBuzz('p1', false);
          }
        } else if (phase === 'reveal' && (e.key === 'Enter' || e.key === ' ')) {
          e.preventDefault();
          handleNextRound();
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [variant, phase, handleSoloAnswer, handleDuelBuzz, handleNextRound]);

  const soloGold = 35 + correctCount * 14;
  const soloXp = 20 + correctCount * 8;
  const duelGold = 90 + duelRoundsPlayed * 5;
  const duelXp = 50 + duelRoundsPlayed * 3;

  return (
    <div className="mx-auto w-full max-w-4xl px-4 pb-20 pt-4 sm:px-6">
      {/* Header */}
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-cyan-400/25 bg-[#0C1832]/90 px-4 py-3.5 backdrop-blur-md">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onExit}
            className="flex h-10 w-10 items-center justify-center rounded-xl border border-slate-700/80 bg-slate-900/70 text-slate-200 transition hover:border-cyan-400/50 hover:text-white"
            aria-label={t.backHome}
          >
            <ArrowLeft className="h-4 w-4" />
          </button>
          <div>
            <div className="flex items-center gap-2 text-base font-bold text-white sm:text-lg">
              <Zap className="h-5 w-5 text-cyan-400" />
              <span>{t.title}</span>
            </div>
            <p className="text-xs text-slate-400">{t.subtitle}</p>
          </div>
        </div>

        {variant !== 'select' && (
          <button
            type="button"
            onClick={() => setVariant('select')}
            className="inline-flex min-h-[38px] items-center gap-1.5 whitespace-nowrap rounded-xl border border-slate-700 bg-slate-900/70 px-3 py-1.5 text-xs font-bold text-slate-200 transition hover:border-cyan-400/50 hover:text-white"
          >
            <Swords className="h-3.5 w-3.5 text-cyan-300" />
            <span>{t.switchMode}</span>
          </button>
        )}
      </div>

      {/* MODE SELECTOR */}
      {variant === 'select' && (
        <div className="rounded-2xl border border-slate-800 bg-[#0C1832]/95 p-6 shadow-2xl">
          <h2 className="mb-5 text-center text-xl font-extrabold text-white">{t.chooseMode}</h2>
          <div className="grid gap-4 md:grid-cols-2">
            <button
              type="button"
              onClick={() => startVariant('1p')}
              className="group flex flex-col justify-between rounded-2xl border border-cyan-400/30 bg-[#081126] p-6 text-left transition hover:-translate-y-0.5 hover:border-cyan-400 hover:bg-[#0F1E3F]"
            >
              <div>
                <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-cyan-400/15 text-cyan-300">
                  <User className="h-6 w-6" />
                </div>
                <h3 className="text-lg font-extrabold text-white group-hover:text-cyan-200">
                  {t.soloTitle}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-300">{t.soloDesc}</p>
              </div>
              <div className="mt-5 flex items-center justify-between border-t border-slate-800 pt-3 text-xs font-mono text-amber-300 tabular-nums">
                <span>
                  {t.best}: {bestScore.toLocaleString()} pts
                </span>
                <ArrowRight className="h-4 w-4 text-cyan-300 transition group-hover:translate-x-0.5" />
              </div>
            </button>

            <button
              type="button"
              onClick={() => startVariant('2p')}
              className="group flex flex-col justify-between rounded-2xl border border-amber-400/30 bg-[#081126] p-6 text-left transition hover:-translate-y-0.5 hover:border-amber-400 hover:bg-[#141D3C]"
            >
              <div>
                <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-amber-400/15 text-amber-300">
                  <Users className="h-6 w-6" />
                </div>
                <h3 className="text-lg font-extrabold text-white group-hover:text-amber-200">
                  {t.duelTitle}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-300">{t.duelDesc}</p>
              </div>
              <div className="mt-5 flex items-center justify-between border-t border-slate-800 pt-3 text-xs font-semibold text-amber-300">
                <span>{t.duelGoal}</span>
                <ArrowRight className="h-4 w-4 transition group-hover:translate-x-0.5" />
              </div>
            </button>
          </div>
        </div>
      )}

      {/* 1P LIGHTNING VIEW */}
      {variant === '1p' && phase !== 'finished' && currentStmt && (
        <div className="rounded-2xl border border-slate-700/80 bg-[#0C1832]/95 p-5 shadow-2xl sm:p-6">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2 text-xs font-semibold sm:text-sm">
            <div className="flex items-center gap-2.5 text-slate-300 font-mono tabular-nums">
              <span className="text-cyan-300">
                {t.round} {idx + 1}/{SOLO_ROUNDS}
              </span>
              <span className="text-slate-600">·</span>
              <span className="text-amber-300">
                {t.score}: {score.toLocaleString()}
              </span>
              {streak > 1 && (
                <>
                  <span className="text-slate-600">·</span>
                  <span className="text-emerald-300">
                    🔥 {streak}×
                  </span>
                </>
              )}
            </div>

            <div
              className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-1 font-mono text-sm font-bold tabular-nums ${
                timeLeft <= 2
                  ? 'border-rose-400/60 bg-rose-500/15 text-rose-300'
                  : 'border-slate-700 bg-slate-900/70 text-cyan-300'
              }`}
            >
              <Clock className="h-4 w-4" />
              <span>{timeLeft}s</span>
            </div>
          </div>

          <div className="mb-5 h-1.5 w-full overflow-hidden rounded-full bg-slate-800">
            <div
              className={`h-full transition-all duration-300 ${
                timeLeft <= 2 ? 'bg-rose-500' : 'bg-gradient-to-r from-cyan-400 to-emerald-400'
              }`}
              style={{ width: `${(timeLeft / SOLO_TIME_SEC) * 100}%` }}
            />
          </div>

          <div className="mb-6 rounded-2xl border border-slate-800 bg-[#081126] p-6 text-center">
            <div className="mb-2 text-[11px] font-bold uppercase tracking-widest text-slate-400">
              {currentStmt.category}
            </div>
            <h2 className="text-lg font-bold leading-relaxed text-white sm:text-2xl">
              “{currentStmt.statement[lang]}”
            </h2>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <button
              type="button"
              disabled={phase !== 'play'}
              onClick={() => handleSoloAnswer(true)}
              className={`flex min-h-[72px] flex-col items-center justify-center gap-1 rounded-2xl border-2 text-lg font-extrabold transition ${
                phase === 'reveal' && currentStmt.isTrue
                  ? 'border-emerald-400 bg-emerald-500/25 text-emerald-100'
                  : 'border-emerald-500/40 bg-emerald-500/10 text-emerald-200 hover:border-emerald-400 hover:bg-emerald-500/20 disabled:opacity-60'
              }`}
            >
              <span className="inline-flex items-center gap-2">
                <Check className="h-6 w-6" />
                {t.trueBtn}
              </span>
            </button>

            <button
              type="button"
              disabled={phase !== 'play'}
              onClick={() => handleSoloAnswer(false)}
              className={`flex min-h-[72px] flex-col items-center justify-center gap-1 rounded-2xl border-2 text-lg font-extrabold transition ${
                phase === 'reveal' && !currentStmt.isTrue
                  ? 'border-rose-400 bg-rose-500/25 text-rose-100'
                  : 'border-rose-500/40 bg-rose-500/10 text-rose-200 hover:border-rose-400 hover:bg-rose-500/20 disabled:opacity-60'
              }`}
            >
              <span className="inline-flex items-center gap-2">
                <X className="h-6 w-6" />
                {t.falseBtn}
              </span>
            </button>
          </div>

          <p className="mt-3 text-center text-[11px] text-slate-500">{t.keysSolo}</p>

          {phase === 'reveal' && (
            <div className="mt-5 rounded-xl border border-slate-700/80 bg-[#081126] p-4">
              <div
                className={`text-sm font-extrabold ${
                  soloOutcome === 'correct' ? 'text-emerald-300' : 'text-rose-300'
                }`}
              >
                {soloOutcome === 'correct'
                  ? t.correct
                  : soloOutcome === 'timeout'
                    ? t.timeout
                    : t.wrong}
              </div>
              <p className="mt-1.5 text-xs leading-relaxed text-slate-300 sm:text-sm">
                {currentStmt.explanation[lang]}
              </p>
              <div className="mt-4 flex justify-end">
                <button
                  type="button"
                  onClick={handleNextRound}
                  className="inline-flex min-h-[44px] items-center gap-2 whitespace-nowrap rounded-xl bg-cyan-400 px-5 py-2 text-sm font-extrabold text-slate-950 transition hover:bg-cyan-300"
                >
                  <span>{idx + 1 >= SOLO_ROUNDS ? t.finish : t.next}</span>
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* 2P SPLIT-SCREEN DUEL VIEW */}
      {variant === '2p' && phase !== 'finished' && currentStmt && (
        <div className="flex flex-col gap-3">
          {/* TOP PLAYER (P2 — rotated 180° for face-to-face play) */}
          <div className="rotate-180 rounded-2xl border border-amber-400/35 bg-[#0C1832]/95 p-4 shadow-xl sm:p-5">
            <div className="mb-3 flex items-center justify-between text-xs font-bold">
              <span className="text-amber-300">{t.p2Label}</span>
              <span className="font-mono text-base font-extrabold text-white tabular-nums">
                {p2Score} / {DUEL_TARGET_POINTS}
              </span>
            </div>
            <p className="mb-4 text-center text-base font-bold leading-snug text-white sm:text-lg">
              “{currentStmt.statement[lang]}”
            </p>
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                disabled={phase !== 'play'}
                onClick={() => handleDuelBuzz('p2', true)}
                className="flex min-h-[60px] items-center justify-center gap-2 rounded-xl border-2 border-emerald-400/50 bg-emerald-500/15 text-base font-extrabold text-emerald-200 transition hover:bg-emerald-500/30 disabled:opacity-50"
              >
                <Check className="h-5 w-5" />
                {t.trueBtn}
              </button>
              <button
                type="button"
                disabled={phase !== 'play'}
                onClick={() => handleDuelBuzz('p2', false)}
                className="flex min-h-[60px] items-center justify-center gap-2 rounded-xl border-2 border-rose-400/50 bg-rose-500/15 text-base font-extrabold text-rose-200 transition hover:bg-rose-500/30 disabled:opacity-50"
              >
                <X className="h-5 w-5" />
                {t.falseBtn}
              </button>
            </div>
          </div>

          {/* CENTER DIVIDER / REVEAL STRIP */}
          <div className="rounded-xl border border-slate-700/80 bg-[#060D1C] px-4 py-3 text-center">
            {phase === 'play' ? (
              <div className="flex flex-wrap items-center justify-center gap-3 text-xs text-slate-400">
                <span className="font-semibold text-amber-300">{t.p2Label}: {p2Score}</span>
                <span>VS</span>
                <span className="font-semibold text-cyan-300">{t.p1Label}: {p1Score}</span>
                <span className="hidden text-slate-600 sm:inline">·</span>
                <span className="hidden text-slate-500 sm:inline">{t.keysDuel}</span>
              </div>
            ) : (
              <div>
                <div className="text-sm font-extrabold text-amber-300">
                  {duelRoundScorer === 'p1' ? t.p1Scored : t.p2Scored}
                </div>
                <p className="mt-1 text-xs text-slate-300">{currentStmt.explanation[lang]}</p>
                {p1Score < DUEL_TARGET_POINTS && p2Score < DUEL_TARGET_POINTS && (
                  <button
                    type="button"
                    onClick={handleNextRound}
                    className="mt-2.5 inline-flex min-h-[40px] items-center gap-1.5 whitespace-nowrap rounded-xl bg-amber-400 px-4 py-1.5 text-xs font-extrabold text-slate-950 transition hover:bg-amber-300"
                  >
                    <span>{t.next}</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>
            )}
          </div>

          {/* BOTTOM PLAYER (P1 — upright) */}
          <div className="rounded-2xl border border-cyan-400/35 bg-[#0C1832]/95 p-4 shadow-xl sm:p-5">
            <div className="mb-3 flex items-center justify-between text-xs font-bold">
              <span className="text-cyan-300">{t.p1Label}</span>
              <span className="font-mono text-base font-extrabold text-white tabular-nums">
                {p1Score} / {DUEL_TARGET_POINTS}
              </span>
            </div>
            <p className="mb-4 text-center text-base font-bold leading-snug text-white sm:text-lg">
              “{currentStmt.statement[lang]}”
            </p>
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                disabled={phase !== 'play'}
                onClick={() => handleDuelBuzz('p1', true)}
                className="flex min-h-[60px] items-center justify-center gap-2 rounded-xl border-2 border-emerald-400/50 bg-emerald-500/15 text-base font-extrabold text-emerald-200 transition hover:bg-emerald-500/30 disabled:opacity-50"
              >
                <Check className="h-5 w-5" />
                {t.trueBtn}
              </button>
              <button
                type="button"
                disabled={phase !== 'play'}
                onClick={() => handleDuelBuzz('p1', false)}
                className="flex min-h-[60px] items-center justify-center gap-2 rounded-xl border-2 border-rose-400/50 bg-rose-500/15 text-base font-extrabold text-rose-200 transition hover:bg-rose-500/30 disabled:opacity-50"
              >
                <X className="h-5 w-5" />
                {t.falseBtn}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* FINISHED SUMMARY */}
      {phase === 'finished' && variant !== 'select' && (
        <div className="rounded-2xl border border-cyan-400/35 bg-[#0C1832]/95 p-6 text-center shadow-2xl sm:p-8">
          <div className="mx-auto mb-3 flex h-16 w-16 items-center justify-center rounded-2xl bg-cyan-400/15 text-cyan-300">
            <Trophy className="h-8 w-8" />
          </div>
          <h2 className="text-2xl font-extrabold text-white">
            {variant === '1p'
              ? `${score.toLocaleString()} pts`
              : p1Score >= DUEL_TARGET_POINTS
                ? t.p1Wins
                : t.p2Wins}
          </h2>
          {variant === '2p' && (
            <p className="mt-1 font-mono text-base font-bold text-slate-300 tabular-nums">
              {t.p1Label} {p1Score} — {p2Score} {t.p2Label}
            </p>
          )}

          <div className="mx-auto mt-6 grid max-w-md grid-cols-3 gap-3">
            <div className="rounded-xl border border-slate-800 bg-[#081126] p-3">
              <div className="text-[11px] uppercase tracking-wider text-slate-400">
                {variant === '1p' ? t.accuracy : t.round}
              </div>
              <div className="mt-1 font-mono text-xl font-extrabold text-white tabular-nums">
                {variant === '1p' ? `${correctCount}/${SOLO_ROUNDS}` : duelRoundsPlayed}
              </div>
            </div>
            <div className="rounded-xl border border-slate-800 bg-[#081126] p-3">
              <div className="text-[11px] uppercase tracking-wider text-slate-400">{t.goldEarned}</div>
              <div className="mt-1 inline-flex items-center justify-center gap-1 font-mono text-xl font-extrabold text-amber-300 tabular-nums">
                <Coins className="h-4 w-4" />+{variant === '1p' ? soloGold : duelGold}
              </div>
            </div>
            <div className="rounded-xl border border-slate-800 bg-[#081126] p-3">
              <div className="text-[11px] uppercase tracking-wider text-slate-400">{t.xpEarned}</div>
              <div className="mt-1 inline-flex items-center justify-center gap-1 font-mono text-xl font-extrabold text-emerald-300 tabular-nums">
                <Flame className="h-4 w-4" />+{variant === '1p' ? soloXp : duelXp}
              </div>
            </div>
          </div>

          <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={() => startVariant(variant)}
              className="inline-flex min-h-[46px] items-center gap-2 whitespace-nowrap rounded-xl bg-cyan-400 px-6 py-2.5 text-sm font-extrabold text-slate-950 transition hover:bg-cyan-300"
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
