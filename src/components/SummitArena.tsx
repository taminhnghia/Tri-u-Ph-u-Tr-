import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Award,
  CheckCircle2,
  Compass,
  Crown,
  Flame,
  Lock,
  Mountain,
  RotateCcw,
  Share2,
  Sparkles,
  Star,
  Timer,
  Volume2,
  VolumeX,
  XCircle,
  Zap,
} from 'lucide-react';
import type { Language, Question, SummitObstaclePuzzle } from '../types/game.ts';
import { ALL_QUESTIONS } from '../data/questions.ts';
import { SUMMIT_OBSTACLE_PUZZLES } from '../data/questionsWave5.ts';
import { QuestionVisual } from './QuestionVisual.tsx';
import { soundEngine } from '../lib/soundEngine.ts';
import { voiceNarrator } from '../lib/voiceNarrator.ts';

export interface SummitMatchResult {
  score: number;
  roundScores: [number, number, number, number];
  correctCount: number;
  totalQuestions: number;
  avgResponseSec: number;
  goldEarned: number;
  xpEarned: number;
  crackedObstacle: boolean;
}

interface SummitArenaProps {
  lang: Language;
  soundEnabled: boolean;
  voiceMcEnabled?: boolean;
  bestScore: number;
  onToggleSound: () => void;
  onComplete: (result: SummitMatchResult) => void;
  onExit: () => void;
  onOpenShareCard?: (score: number, detail: string) => void;
}

type SummitPhase =
  | 'intro'
  | 'round1'
  | 'round2'
  | 'round3'
  | 'round4_select'
  | 'round4'
  | 'finished';

type FinishPackageId = '40' | '60' | '80';

const OPTION_LETTERS = ['A', 'B', 'C', 'D'] as const;

const COPY: Record<
  Language,
  {
    title: string;
    subtitle: string;
    startBtn: string;
    back: string;
    rounds: [string, string, string, string];
    roundDescs: [string, string, string, string];
    pts: string;
    nextRound: string;
    nextQuestion: string;
    solveObstacle: string;
    obstacleHint: string;
    obstacleSolved: string;
    obstacleMissed: string;
    selectPackageTitle: string;
    selectPackageSub: string;
    hopeStar: string;
    hopeStarActive: string;
    hopeStarUsed: string;
    summaryTitle: string;
    playAgain: string;
    shareCard: string;
    bestLabel: string;
    speedTier: string;
    clueTile: string;
    keyboardTip: string;
  }
> = {
  vi: {
    title: 'Đường Lên Đỉnh Tri Thức',
    subtitle: 'Gameshow 4 vòng kinh điển: Khởi Động · Chướng Ngại Vật · Tăng Tốc · Về Đích',
    startBtn: 'Bước Lên Bục Vinh Quang',
    back: 'Trang chủ',
    rounds: ['Khởi Động', 'Chướng Ngại Vật', 'Tăng Tốc', 'Về Đích'],
    roundDescs: [
      '8 câu hỏi tốc độ (12 giây/câu · +10 điểm mỗi câu đúng)',
      'Giải 4 hàng ngang mở mảnh ghép bí mật & đoán Từ Khóa (+40 điểm nếu giải sớm)',
      '3 câu tư duy trực quan & âm thanh — trả lời càng nhanh điểm càng cao (40/30/20/10đ)',
      'Chọn gói 40 / 60 / 80 điểm & đặt Ngôi Sao Hy Vọng ×2 đầy kịch tính',
    ],
    pts: 'điểm',
    nextRound: 'Sang vòng tiếp theo',
    nextQuestion: 'Câu tiếp theo',
    solveObstacle: 'Giải Chướng Ngại Vật',
    obstacleHint: 'Mở từng hàng ngang hoặc bấm "Giải Chướng Ngại Vật" bất cứ lúc nào để ăn trọn điểm lớn!',
    obstacleSolved: 'Xuất sắc! Bạn đã giải mã thành công Chướng Ngại Vật!',
    obstacleMissed: 'Rất tiếc! Chưa chính xác — cùng xem đáp án bí mật:',
    selectPackageTitle: 'Vòng 4 · Chọn Gói Câu Hỏi Về Đích',
    selectPackageSub: 'Mỗi gói gồm 3 câu hỏi. Bạn có 1 Ngôi Sao Hy Vọng (đúng ×2 điểm, sai -50% điểm câu).',
    hopeStar: 'Đặt Ngôi Sao Hy Vọng (×2)',
    hopeStarActive: 'Ngôi Sao Hy Vọng ĐANG BẬT (×2)',
    hopeStarUsed: 'Đã dùng Ngôi Sao Hy Vọng',
    summaryTitle: 'Tổng Kết Đường Lên Đỉnh',
    playAgain: 'Chinh Phục Lại',
    shareCard: 'Xuất Thẻ Thành Tích',
    bestLabel: 'Kỷ lục',
    speedTier: 'Mốc điểm tốc độ',
    clueTile: 'Mảnh ghép',
    keyboardTip: 'Phím tắt: 1–4 / A–D chọn · Space tiếp · M âm thanh',
  },
  en: {
    title: 'Summit Knowledge Arena',
    subtitle: '4-Round Championship Show: Warm-Up · Obstacle · Acceleration · Finish Line',
    startBtn: 'Enter the Championship',
    back: 'Home',
    rounds: ['Warm-Up', 'The Obstacle', 'Acceleration', 'Finish Line'],
    roundDescs: [
      '8 rapid-fire questions (12s each · +10 pts per correct answer)',
      'Solve 4 clues to uncover the hidden visual & crack the Secret Keyword (+40 pts early)',
      '3 visual & audio brainteasers — faster answers earn bigger tiers (40/30/20/10 pts)',
      'Pick a 40 / 60 / 80 pt package & ignite your one-time Hope Star ×2 multiplier',
    ],
    pts: 'pts',
    nextRound: 'Next Round',
    nextQuestion: 'Continue',
    solveObstacle: 'Crack the Keyword',
    obstacleHint: 'Open clue tiles or hit "Crack the Keyword" early for maximum bonus points!',
    obstacleSolved: 'Brilliant! You cracked the Secret Obstacle!',
    obstacleMissed: 'Close call! Here is the hidden answer:',
    selectPackageTitle: 'Round 4 · Choose Your Finish Line Package',
    selectPackageSub: 'Each package has 3 questions. Activate your one-time Hope Star for ×2 points (or -50% on miss).',
    hopeStar: 'Activate Hope Star (×2)',
    hopeStarActive: 'Hope Star ACTIVE (×2)',
    hopeStarUsed: 'Hope Star Used',
    summaryTitle: 'Summit Championship Summary',
    playAgain: 'Play Again',
    shareCard: 'Share Victory Card',
    bestLabel: 'Best',
    speedTier: 'Speed Tier',
    clueTile: 'Tile',
    keyboardTip: 'Shortcuts: 1–4 / A–D answer · Space next · M mute',
  },
  ja: {
    title: '頂上決戦クイズアリーナ',
    subtitle: '4ラウンド制クイズ番組：ウォームアップ・謎解き・スピード加速・決勝',
    startBtn: 'チャンピオン戦を開始',
    back: 'ホーム',
    rounds: ['ウォームアップ', '謎解きパネル', 'スピード加速', '決勝ステージ'],
    roundDescs: [
      'スピード8問（各12秒・正解+10pt）',
      '4つのヒントで隠し画像を解放しキーワードを当てよう（早期正解+40pt）',
      'ビジュアル＆音楽3問 — 速く答えるほど高得点（40/30/20/10pt）',
      '40 / 60 / 80点パックを選び、勝負の「希望の星×2」を発動！',
    ],
    pts: 'pt',
    nextRound: '次のラウンドへ',
    nextQuestion: '次へ',
    solveObstacle: 'キーワードを解答',
    obstacleHint: 'パネルを開けるか、早めに「キーワードを解答」で高得点を狙えます！',
    obstacleSolved: '見事！秘密のキーワードを解き明かしました！',
    obstacleMissed: '惜しい！正解のキーワードはこちら：',
    selectPackageTitle: '第4ラウンド・決勝問題パックを選択',
    selectPackageSub: '全3問。1回限りの「希望の星」で正解2倍（不正解は半減）！',
    hopeStar: '希望の星を発動 (×2)',
    hopeStarActive: '希望の星 発動中 (×2)',
    hopeStarUsed: '希望の星 使用済',
    summaryTitle: '頂上決戦リザルト',
    playAgain: 'もう一度挑戦',
    shareCard: '勝利カードを共有',
    bestLabel: '自己ベスト',
    speedTier: 'スピード得点',
    clueTile: 'パネル',
    keyboardTip: 'ショートカット: 1–4 / A–D 選択 · Space 次へ · M 消音',
  },
  es: {
    title: 'Arena Cumbre del Saber',
    subtitle: 'Concurso de 4 Rondas: Calentamiento · Obstáculo · Aceleración · Recta Final',
    startBtn: 'Iniciar Campeonato',
    back: 'Inicio',
    rounds: ['Calentamiento', 'Obstáculo', 'Aceleración', 'Recta Final'],
    roundDescs: [
      '8 preguntas rápidas (12s cada una · +10 pts por acierto)',
      'Resuelve 4 pistas para destapar la imagen oculta y descifrar la Palabra Clave (+40 pts)',
      '3 retos visuales/audio — cuanto más rápido respondas, mayor puntaje (40/30/20/10 pts)',
      'Elige paquete de 40 / 60 / 80 pts y activa tu Estrella de Esperanza ×2',
    ],
    pts: 'pts',
    nextRound: 'Siguiente Ronda',
    nextQuestion: 'Continuar',
    solveObstacle: 'Resolver Palabra Clave',
    obstacleHint: 'Destapa pistas o pulsa "Resolver Palabra Clave" temprano para ganar el máximo bono.',
    obstacleSolved: '¡Brillante! Descifraste el Obstáculo Secreto.',
    obstacleMissed: '¡Casi! La palabra secreta era:',
    selectPackageTitle: 'Ronda 4 · Elige tu Paquete Final',
    selectPackageSub: '3 preguntas finales. Usa 1 Estrella de Esperanza (×2 si aciertas, -50% si fallas).',
    hopeStar: 'Activar Estrella (×2)',
    hopeStarActive: 'Estrella ACTIVA (×2)',
    hopeStarUsed: 'Estrella usada',
    summaryTitle: 'Resumen Arena Cumbre',
    playAgain: 'Jugar de Nuevo',
    shareCard: 'Tarjeta de Victoria',
    bestLabel: 'Récord',
    speedTier: 'Bono velocidad',
    clueTile: 'Panel',
    keyboardTip: 'Atajos: 1–4 / A–D elegir · Espacio seguir · M audio',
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

export const SummitArena: React.FC<SummitArenaProps> = ({
  lang,
  soundEnabled,
  voiceMcEnabled = false,
  bestScore,
  onToggleSound,
  onComplete,
  onExit,
  onOpenShareCard,
}) => {
  const c = COPY[lang];

  const [sessionSeed, setSessionSeed] = useState(0);
  const [phase, setPhase] = useState<SummitPhase>('intro');
  const [roundScores, setRoundScores] = useState<[number, number, number, number]>([0, 0, 0, 0]);
  const [correctCount, setCorrectCount] = useState(0);
  const [answeredCount, setAnsweredCount] = useState(0);
  const [totalResponseSec, setTotalResponseSec] = useState(0);

  // Build fresh pools per session
  const sessionData = useMemo(() => {
    void sessionSeed;
    const tier1 = shuffle(ALL_QUESTIONS.filter((q) => q.difficulty === 1));
    const tier2 = shuffle(ALL_QUESTIONS.filter((q) => q.difficulty === 2));
    const tier3 = shuffle(ALL_QUESTIONS.filter((q) => q.difficulty === 3));
    const visualPool = shuffle(ALL_QUESTIONS.filter((q) => Boolean(q.visual)));

    const round1Qs = [...tier1.slice(0, 5), ...tier2.slice(0, 3)];
    const usedIds = new Set(round1Qs.map((q) => q.id));

    const round3Qs = visualPool.filter((q) => !usedIds.has(q.id)).slice(0, 3);
    round3Qs.forEach((q) => usedIds.add(q.id));

    const obstacle: SummitObstaclePuzzle =
      SUMMIT_OBSTACLE_PUZZLES[Math.floor(Math.random() * SUMMIT_OBSTACLE_PUZZLES.length)];

    const finishEasy = tier1.filter((q) => !usedIds.has(q.id)).slice(0, 3);
    const finishMed = tier2.filter((q) => !usedIds.has(q.id)).slice(0, 4);
    const finishHard = tier3.filter((q) => !usedIds.has(q.id)).slice(0, 3);

    return { round1Qs, round3Qs, obstacle, finishEasy, finishMed, finishHard };
  }, [sessionSeed]);

  // Round 1 & 3 & 4 question progression
  const [qIndex, setQIndex] = useState(0);
  const [timeLeft, setTimeLeft] = useState(12);
  const [selectedIdx, setSelectedIdx] = useState<number | null>(null);
  const [revealed, setRevealed] = useState(false);
  const [lastAward, setLastAward] = useState<number | null>(null);
  const questionStartRef = useRef<number>(Date.now());

  // Round 2 Obstacle states
  const [revealedTiles, setRevealedTiles] = useState<boolean[]>([false, false, false, false]);
  const [attemptedClues, setAttemptedClues] = useState<boolean[]>([false, false, false, false]);
  const [activeClueIdx, setActiveClueIdx] = useState<number | null>(null);
  const [clueChoice, setClueChoice] = useState<number | null>(null);
  const [keywordMode, setKeywordMode] = useState(false);
  const [keywordResult, setKeywordResult] = useState<'none' | 'won' | 'lost'>('none');

  // Round 4 Finish Line states
  const [finishPackage, setFinishPackage] = useState<FinishPackageId>('60');
  const [finishQuestions, setFinishQuestions] = useState<{ q: Question; pts: number }[]>([]);
  const [hopeStarUsed, setHopeStarUsed] = useState(false);
  const [hopeStarActive, setHopeStarActive] = useState(false);

  const completedRef = useRef(false);
  const totalScore = roundScores[0] + roundScores[1] + roundScores[2] + roundScores[3];

  const activeRoundIndex =
    phase === 'round1' ? 0 : phase === 'round2' ? 1 : phase === 'round3' ? 2 : phase === 'round4_select' || phase === 'round4' ? 3 : -1;

  const currentQuestion: Question | null = useMemo(() => {
    if (phase === 'round1') return sessionData.round1Qs[qIndex] ?? null;
    if (phase === 'round3') return sessionData.round3Qs[qIndex] ?? null;
    if (phase === 'round4') return finishQuestions[qIndex]?.q ?? null;
    return null;
  }, [phase, qIndex, sessionData, finishQuestions]);

  // Voice MC readout on question change
  useEffect(() => {
    if (!voiceMcEnabled || !currentQuestion || revealed) return;
    voiceNarrator.speakQuestion(
      currentQuestion.text[lang],
      currentQuestion.options[lang],
      lang
    );
    return () => voiceNarrator.stop();
  }, [voiceMcEnabled, currentQuestion, lang, revealed]);

  // Countdown timer for Round 1 (12s), Round 3 (20s), Round 4 (18s)
  useEffect(() => {
    if (phase !== 'round1' && phase !== 'round3' && phase !== 'round4') return;
    if (revealed) return;
    const id = window.setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          window.clearInterval(id);
          return 0;
        }
        if (prev <= 5 && soundEnabled) soundEngine.playTick(true);
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [phase, qIndex, revealed, soundEnabled]);

  const addRoundPoints = useCallback((rIdx: 0 | 1 | 2 | 3, delta: number) => {
    setRoundScores((prev) => {
      const next: [number, number, number, number] = [...prev];
      next[rIdx] = Math.max(0, next[rIdx] + delta);
      return next;
    });
  }, []);

  // Handle timeout automatically
  useEffect(() => {
    if ((phase === 'round1' || phase === 'round3' || phase === 'round4') && timeLeft === 0 && !revealed) {
      setRevealed(true);
      setAnsweredCount((n) => n + 1);
      const maxSec = phase === 'round1' ? 12 : phase === 'round3' ? 20 : 18;
      setTotalResponseSec((s) => s + maxSec);
      if (phase === 'round4' && hopeStarActive) {
        const penalty = -Math.round((finishQuestions[qIndex]?.pts ?? 20) * 0.5);
        addRoundPoints(3, penalty);
        setLastAward(penalty);
        setHopeStarActive(false);
      } else {
        setLastAward(0);
      }
      if (soundEnabled) soundEngine.playWrong();
    }
  }, [timeLeft, phase, revealed, hopeStarActive, finishQuestions, qIndex, addRoundPoints, soundEnabled]);

  const startRound1 = () => {
    completedRef.current = false;
    setRoundScores([0, 0, 0, 0]);
    setCorrectCount(0);
    setAnsweredCount(0);
    setTotalResponseSec(0);
    setRevealedTiles([false, false, false, false]);
    setAttemptedClues([false, false, false, false]);
    setActiveClueIdx(null);
    setClueChoice(null);
    setKeywordMode(false);
    setKeywordResult('none');
    setHopeStarUsed(false);
    setHopeStarActive(false);
    setQIndex(0);
    setSelectedIdx(null);
    setRevealed(false);
    setLastAward(null);
    setTimeLeft(12);
    questionStartRef.current = Date.now();
    setPhase('round1');
    if (soundEnabled) soundEngine.playLockIn();
  };

  const handleSelectOption = useCallback(
    (idx: number) => {
      if (revealed || !currentQuestion) return;
      const elapsed = Math.max(0.4, (Date.now() - questionStartRef.current) / 1000);
      setSelectedIdx(idx);
      setRevealed(true);
      setAnsweredCount((n) => n + 1);
      setTotalResponseSec((s) => s + elapsed);

      const isCorrect = idx === currentQuestion.correctIndex;
      if (isCorrect) {
        setCorrectCount((c) => c + 1);
        if (soundEnabled) soundEngine.playCorrect();
      } else if (soundEnabled) {
        soundEngine.playWrong();
      }

      if (phase === 'round1') {
        const pts = isCorrect ? 10 : 0;
        addRoundPoints(0, pts);
        setLastAward(pts);
      } else if (phase === 'round3') {
        let pts = 0;
        if (isCorrect) {
          if (elapsed <= 5) pts = 40;
          else if (elapsed <= 10) pts = 30;
          else if (elapsed <= 15) pts = 20;
          else pts = 10;
        }
        addRoundPoints(2, pts);
        setLastAward(pts);
      } else if (phase === 'round4') {
        const basePts = finishQuestions[qIndex]?.pts ?? 20;
        let pts = 0;
        if (isCorrect) {
          pts = hopeStarActive ? basePts * 2 : basePts;
        } else if (hopeStarActive) {
          pts = -Math.round(basePts * 0.5);
        }
        addRoundPoints(3, pts);
        setLastAward(pts);
        setHopeStarActive(false);
      }
    },
    [revealed, currentQuestion, soundEnabled, phase, addRoundPoints, finishQuestions, qIndex, hopeStarActive]
  );

  const finishMatch = useCallback(
    (finalScores: [number, number, number, number], crackedObs: boolean) => {
      if (completedRef.current) return;
      completedRef.current = true;
      voiceNarrator.stop();
      setPhase('finished');
      const finalTotal = finalScores[0] + finalScores[1] + finalScores[2] + finalScores[3];
      const goldEarned = Math.max(80, Math.round(finalTotal * 4.5) + (crackedObs ? 120 : 0));
      const xpEarned = Math.max(60, Math.round(finalTotal * 1.4) + 50);
      const avgResponseSec =
        answeredCount > 0 ? Math.round((totalResponseSec / answeredCount) * 10) / 10 : 6.0;
      if (soundEnabled) soundEngine.playVictory();
      onComplete({
        score: finalTotal,
        roundScores: finalScores,
        correctCount,
        totalQuestions: Math.max(answeredCount, 1),
        avgResponseSec,
        goldEarned,
        xpEarned,
        crackedObstacle: crackedObs,
      });
    },
    [answeredCount, totalResponseSec, soundEnabled, onComplete, correctCount]
  );

  const handleAdvance = useCallback(() => {
    voiceNarrator.stop();
    if (phase === 'round1') {
      if (qIndex + 1 < sessionData.round1Qs.length) {
        setQIndex((i) => i + 1);
        setSelectedIdx(null);
        setRevealed(false);
        setLastAward(null);
        setTimeLeft(12);
        questionStartRef.current = Date.now();
      } else {
        setPhase('round2');
        setActiveClueIdx(0);
        setClueChoice(null);
      }
    } else if (phase === 'round2') {
      setPhase('round3');
      setQIndex(0);
      setSelectedIdx(null);
      setRevealed(false);
      setLastAward(null);
      setTimeLeft(20);
      questionStartRef.current = Date.now();
    } else if (phase === 'round3') {
      if (qIndex + 1 < sessionData.round3Qs.length) {
        setQIndex((i) => i + 1);
        setSelectedIdx(null);
        setRevealed(false);
        setLastAward(null);
        setTimeLeft(20);
        questionStartRef.current = Date.now();
      } else {
        setPhase('round4_select');
      }
    } else if (phase === 'round4') {
      if (qIndex + 1 < finishQuestions.length) {
        setQIndex((i) => i + 1);
        setSelectedIdx(null);
        setRevealed(false);
        setLastAward(null);
        setTimeLeft(18);
        questionStartRef.current = Date.now();
      } else {
        finishMatch(roundScores, keywordResult === 'won');
      }
    }
  }, [phase, qIndex, sessionData, finishQuestions.length, finishMatch, roundScores, keywordResult]);

  // Round 2 Obstacle Handlers
  const handleAnswerClue = (optIdx: number) => {
    if (activeClueIdx === null || clueChoice !== null) return;
    const clue = sessionData.obstacle.clues[activeClueIdx];
    setClueChoice(optIdx);
    setAttemptedClues((prev) => prev.map((v, i) => (i === activeClueIdx ? true : v)));
    setAnsweredCount((n) => n + 1);
    setTotalResponseSec((s) => s + 5);

    if (optIdx === clue.correctIndex) {
      setCorrectCount((n) => n + 1);
      setRevealedTiles((prev) => prev.map((v, i) => (i === activeClueIdx ? true : v)));
      addRoundPoints(1, 10);
      if (soundEnabled) soundEngine.playCorrect();
    } else if (soundEnabled) {
      soundEngine.playWrong();
    }
  };

  const handleGuessKeyword = (optIdx: number) => {
    if (keywordResult !== 'none') return;
    const openedCount = revealedTiles.filter(Boolean).length;
    setRevealedTiles([true, true, true, true]);
    if (optIdx === sessionData.obstacle.correctKeywordIndex) {
      const bonus = openedCount <= 1 ? 40 : openedCount <= 3 ? 30 : 20;
      addRoundPoints(1, bonus);
      setKeywordResult('won');
      setCorrectCount((n) => n + 1);
      if (soundEnabled) soundEngine.playVictory();
    } else {
      setKeywordResult('lost');
      if (soundEnabled) soundEngine.playWrong();
    }
  };

  // Round 4 Package Selection
  const handleStartFinishPackage = (pkg: FinishPackageId) => {
    setFinishPackage(pkg);
    const { finishEasy, finishMed, finishHard } = sessionData;
    let pack: { q: Question; pts: number }[] = [];
    if (pkg === '40') {
      pack = [
        { q: finishEasy[0] ?? ALL_QUESTIONS[0], pts: 10 },
        { q: finishEasy[1] ?? ALL_QUESTIONS[1], pts: 10 },
        { q: finishMed[0] ?? ALL_QUESTIONS[2], pts: 20 },
      ];
    } else if (pkg === '60') {
      pack = [
        { q: finishMed[0] ?? ALL_QUESTIONS[3], pts: 20 },
        { q: finishMed[1] ?? ALL_QUESTIONS[4], pts: 20 },
        { q: finishMed[2] ?? ALL_QUESTIONS[5], pts: 20 },
      ];
    } else {
      pack = [
        { q: finishMed[0] ?? ALL_QUESTIONS[6], pts: 20 },
        { q: finishHard[0] ?? ALL_QUESTIONS[7], pts: 30 },
        { q: finishHard[1] ?? ALL_QUESTIONS[8], pts: 30 },
      ];
    }
    setFinishQuestions(pack);
    setQIndex(0);
    setSelectedIdx(null);
    setRevealed(false);
    setLastAward(null);
    setTimeLeft(18);
    questionStartRef.current = Date.now();
    setPhase('round4');
    if (soundEnabled) soundEngine.playLockIn();
  };

  // Esports keyboard shortcuts (1-4 / A-D, Space/Enter to advance, M mute)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA') return;
      const key = e.key.toLowerCase();
      if (key === 'm') {
        onToggleSound();
        return;
      }
      if (phase === 'round1' || phase === 'round3' || phase === 'round4') {
        if (!revealed) {
          const map: Record<string, number> = { '1': 0, '2': 1, '3': 2, '4': 3, a: 0, b: 1, c: 2, d: 3 };
          if (key in map) {
            e.preventDefault();
            handleSelectOption(map[key]);
          }
        } else if (key === ' ' || key === 'enter') {
          e.preventDefault();
          handleAdvance();
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [phase, revealed, handleSelectOption, handleAdvance, onToggleSound]);

  // Speed tier indicator for Round 3
  const currentSpeedTier = useMemo(() => {
    if (phase !== 'round3') return 0;
    const elapsed = 20 - timeLeft;
    if (elapsed <= 5) return 40;
    if (elapsed <= 10) return 30;
    if (elapsed <= 15) return 20;
    return 10;
  }, [phase, timeLeft]);

  return (
    <div className="mx-auto max-w-5xl px-4 py-6 sm:px-6">
      {/* Top Broadcast HUD */}
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-amber-400/20 bg-slate-900/80 px-4 py-3 backdrop-blur-md">
        <div className="flex items-center gap-3">
          <button
            onClick={() => {
              voiceNarrator.stop();
              onExit();
            }}
            className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-xl border border-slate-700/80 bg-slate-950/80 px-3 py-1.5 text-xs font-semibold text-slate-200 transition hover:border-amber-400/50 hover:text-amber-200"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            {c.back}
          </button>
          <div className="flex items-center gap-2">
            <Mountain className="h-5 w-5 text-amber-400" />
            <h1 className="font-display text-base font-bold text-white sm:text-lg">{c.title}</h1>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 rounded-xl border border-amber-400/30 bg-amber-500/10 px-3.5 py-1.5">
            <Crown className="h-4 w-4 text-amber-300" />
            <span className="font-mono text-base font-black tabular-nums text-amber-200">
              {totalScore}
            </span>
            <span className="text-[11px] font-semibold text-amber-200/80">{c.pts}</span>
          </div>
          <button
            onClick={onToggleSound}
            title="Toggle sound (M)"
            className="rounded-xl border border-slate-700/80 bg-slate-950/70 p-2 text-slate-300 transition hover:border-amber-400/40 hover:text-white"
          >
            {soundEnabled ? <Volume2 className="h-4 w-4" /> : <VolumeX className="h-4 w-4 text-slate-500" />}
          </button>
        </div>
      </div>

      {/* 4-Stage Roadmap Strip */}
      <div className="mb-6 grid grid-cols-2 gap-2 sm:grid-cols-4">
        {c.rounds.map((rLabel, idx) => {
          const isCurrent = idx === activeRoundIndex;
          const isDone =
            phase === 'finished' || (activeRoundIndex !== -1 && idx < activeRoundIndex);
          return (
            <div
              key={rLabel}
              className={`flex items-center justify-between rounded-xl border px-3 py-2 text-xs transition ${
                isCurrent
                  ? 'border-amber-400/60 bg-amber-500/15 text-amber-100 shadow-lg shadow-amber-500/10'
                  : isDone
                  ? 'border-emerald-500/35 bg-emerald-500/10 text-emerald-200'
                  : 'border-slate-800 bg-slate-900/60 text-slate-400'
              }`}
            >
              <span className="truncate font-semibold">
                {idx + 1}. {rLabel}
              </span>
              <span className="ml-2 font-mono font-bold tabular-nums">
                {roundScores[idx]}
              </span>
            </div>
          );
        })}
      </div>

      {/* INTRO SCREEN */}
      {phase === 'intro' && (
        <div className="rounded-3xl border border-amber-400/25 bg-gradient-to-br from-slate-900/95 via-indigo-950/70 to-slate-950 p-6 sm:p-8 shadow-2xl">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-5">
            <div>
              <p className="text-xs font-bold uppercase tracking-widest text-amber-300">
                4-Round Studio Championship
              </p>
              <h2 className="mt-1 font-display text-2xl font-black text-white sm:text-3xl">
                {c.title}
              </h2>
              <p className="mt-1.5 text-sm text-slate-300">{c.subtitle}</p>
            </div>
            <div className="rounded-2xl border border-amber-400/30 bg-slate-950/70 px-4 py-3 text-right">
              <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                {c.bestLabel}
              </div>
              <div className="font-mono text-2xl font-black tabular-nums text-amber-300">
                {bestScore} <span className="text-xs font-semibold text-amber-200/70">{c.pts}</span>
              </div>
            </div>
          </div>

          <div className="mt-6 grid gap-3 sm:grid-cols-2">
            {c.rounds.map((name, idx) => (
              <div
                key={name}
                className="rounded-2xl border border-slate-800/90 bg-slate-950/60 p-4"
              >
                <div className="flex items-center gap-2 text-sm font-bold text-amber-200">
                  {idx === 0 && <Flame className="h-4 w-4 text-orange-400" />}
                  {idx === 1 && <Compass className="h-4 w-4 text-cyan-400" />}
                  {idx === 2 && <Zap className="h-4 w-4 text-yellow-400" />}
                  {idx === 3 && <Star className="h-4 w-4 text-amber-400" />}
                  <span>
                    Vòng {idx + 1} · {name}
                  </span>
                </div>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-300">
                  {c.roundDescs[idx]}
                </p>
              </div>
            ))}
          </div>

          <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
            <span className="text-xs text-slate-400">{c.keyboardTip}</span>
            <button
              onClick={startRound1}
              className="inline-flex items-center gap-2 whitespace-nowrap rounded-2xl bg-gradient-to-r from-amber-400 via-yellow-400 to-amber-500 px-6 py-3.5 text-sm font-black text-slate-950 shadow-lg shadow-amber-500/25 transition hover:brightness-110"
            >
              <Crown className="h-4 w-4" />
              {c.startBtn}
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}

      {/* ROUNDS 1, 3, 4 QUESTION STAGE */}
      {(phase === 'round1' || phase === 'round3' || phase === 'round4') && currentQuestion && (
        <div className="rounded-3xl border border-slate-800 bg-slate-900/90 p-5 sm:p-7 shadow-2xl">
          {/* Sub-header */}
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-amber-300">
              <span>
                {phase === 'round1'
                  ? `${c.rounds[0]} · ${qIndex + 1}/${sessionData.round1Qs.length}`
                  : phase === 'round3'
                  ? `${c.rounds[2]} · ${qIndex + 1}/${sessionData.round3Qs.length}`
                  : `${c.rounds[3]} (${finishPackage} ${c.pts}) · ${qIndex + 1}/${finishQuestions.length}`}
              </span>
              {phase === 'round3' && !revealed && (
                <span className="rounded-lg border border-yellow-400/40 bg-yellow-500/15 px-2 py-0.5 font-mono text-yellow-200">
                  {c.speedTier}: +{currentSpeedTier}
                </span>
              )}
              {phase === 'round4' && (
                <span className="rounded-lg border border-amber-400/40 bg-amber-500/15 px-2 py-0.5 font-mono text-amber-200">
                  {finishQuestions[qIndex]?.pts} {c.pts}
                </span>
              )}
            </div>

            <div className="flex items-center gap-3">
              {phase === 'round4' && !revealed && (
                <button
                  disabled={hopeStarUsed && !hopeStarActive}
                  onClick={() => {
                    if (hopeStarUsed || hopeStarActive) return;
                    setHopeStarUsed(true);
                    setHopeStarActive(true);
                    if (soundEnabled) soundEngine.playLifeline();
                  }}
                  className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-xl border px-3 py-1.5 text-xs font-bold transition ${
                    hopeStarActive
                      ? 'border-amber-300 bg-amber-400/25 text-amber-100 shadow-md shadow-amber-400/20'
                      : hopeStarUsed
                      ? 'cursor-not-allowed border-slate-800 bg-slate-950/50 text-slate-500'
                      : 'border-amber-400/50 bg-amber-500/15 text-amber-200 hover:bg-amber-400/25'
                  }`}
                >
                  <Star className={`h-3.5 w-3.5 ${hopeStarActive ? 'fill-amber-300 text-amber-300' : ''}`} />
                  {hopeStarActive ? c.hopeStarActive : hopeStarUsed ? c.hopeStarUsed : c.hopeStar}
                </button>
              )}

              <div
                className={`flex items-center gap-1.5 rounded-xl border px-3 py-1.5 font-mono text-sm font-black tabular-nums ${
                  timeLeft <= 5 && !revealed
                    ? 'border-rose-500/60 bg-rose-500/20 text-rose-200'
                    : 'border-slate-700 bg-slate-950/80 text-slate-100'
                }`}
              >
                <Timer className="h-4 w-4 text-amber-400" />
                {timeLeft}s
              </div>
            </div>
          </div>

          {/* Optional SVG / Audio visual */}
          {currentQuestion.visual && (
            <div className="mb-4">
              <QuestionVisual visual={currentQuestion.visual} lang={lang} />
            </div>
          )}

          {/* Question Text */}
          <div className="mb-5 rounded-2xl border border-indigo-400/25 bg-slate-950/75 p-5">
            <p className="question-text-lg text-base font-bold leading-relaxed text-white sm:text-xl">
              {currentQuestion.text[lang]}
            </p>
          </div>

          {/* 4 Options */}
          <div className="grid gap-3 sm:grid-cols-2">
            {currentQuestion.options[lang].map((opt, idx) => {
              const isSelected = selectedIdx === idx;
              const isCorrect = idx === currentQuestion.correctIndex;
              let btnStyle =
                'border-slate-700/80 bg-slate-950/70 text-slate-100 hover:border-amber-400/60 hover:bg-slate-900';
              if (revealed) {
                if (isCorrect) {
                  btnStyle = 'border-emerald-400 bg-emerald-500/20 text-emerald-100';
                } else if (isSelected) {
                  btnStyle = 'border-rose-500 bg-rose-500/20 text-rose-100';
                } else {
                  btnStyle = 'border-slate-800/80 bg-slate-950/40 text-slate-500';
                }
              }
              return (
                <button
                  key={idx}
                  disabled={revealed}
                  onClick={() => handleSelectOption(idx)}
                  className={`flex items-center gap-3 rounded-2xl border px-4 py-3.5 text-left transition ${btnStyle}`}
                >
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-white/15 bg-white/5 font-mono text-xs font-black text-amber-300">
                    {OPTION_LETTERS[idx]}
                  </span>
                  <span className="option-text-lg flex-1 text-sm font-semibold sm:text-base">{opt}</span>
                  {revealed && isCorrect && <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-400" />}
                  {revealed && isSelected && !isCorrect && <XCircle className="h-5 w-5 shrink-0 text-rose-400" />}
                </button>
              );
            })}
          </div>

          {/* Reveal Explanation & Next */}
          {revealed && (
            <div className="mt-5 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-800 bg-slate-950/80 p-4">
              <div className="flex-1 min-w-[220px]">
                <div className="flex items-center gap-2 text-xs font-bold">
                  {lastAward !== null && lastAward > 0 ? (
                    <span className="text-emerald-300">+{lastAward} {c.pts}</span>
                  ) : lastAward !== null && lastAward < 0 ? (
                    <span className="text-rose-300">{lastAward} {c.pts}</span>
                  ) : (
                    <span className="text-slate-400">+0 {c.pts}</span>
                  )}
                </div>
                <p className="mt-1 text-xs leading-relaxed text-slate-300">
                  {currentQuestion.explanation[lang]}
                </p>
              </div>
              <button
                onClick={handleAdvance}
                className="inline-flex items-center gap-2 whitespace-nowrap rounded-xl bg-amber-400 px-5 py-2.5 text-sm font-black text-slate-950 transition hover:bg-amber-300"
              >
                {c.nextQuestion}
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          )}
        </div>
      )}

      {/* ROUND 2: OBSTACLE (VƯỢT CHƯỚNG NGẠI VẬT) */}
      {phase === 'round2' && (
        <div className="grid gap-5 lg:grid-cols-12">
          {/* Left: Hidden Visual Covered by 4 Tiles */}
          <div className="lg:col-span-5 flex flex-col justify-between rounded-3xl border border-cyan-400/25 bg-slate-900/90 p-5">
            <div>
              <div className="mb-3 flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-cyan-300">
                  Vòng 2 · {c.rounds[1]}
                </span>
                <span className="font-mono text-xs font-bold text-amber-300">
                  {revealedTiles.filter(Boolean).length}/4 {c.clueTile}
                </span>
              </div>

              {/* Hidden Visual + 2x2 Frosted Tile Overlay */}
              <div className="relative overflow-hidden rounded-2xl border border-slate-700/80 bg-slate-950 p-3 min-h-[210px] flex items-center justify-center">
                <div className="w-full">
                  <QuestionVisual visual={sessionData.obstacle.visual} lang={lang} />
                </div>
                {keywordResult === 'none' && (
                  <div className="absolute inset-0 grid grid-cols-2 grid-rows-2 gap-1 p-1">
                    {[0, 1, 2, 3].map((tileIdx) =>
                      revealedTiles[tileIdx] ? (
                        <div key={tileIdx} className="pointer-events-none rounded-xl border border-emerald-400/20 bg-transparent" />
                      ) : (
                        <button
                          key={tileIdx}
                          onClick={() => {
                            setKeywordMode(false);
                            setActiveClueIdx(tileIdx);
                            setClueChoice(null);
                          }}
                          className={`flex flex-col items-center justify-center rounded-xl border backdrop-blur-md transition ${
                            activeClueIdx === tileIdx
                              ? 'border-amber-400 bg-slate-900/95 text-amber-200'
                              : 'border-slate-700 bg-slate-950/92 text-slate-300 hover:border-cyan-400/60'
                          }`}
                        >
                          <Lock className="h-4 w-4 text-cyan-400" />
                          <span className="mt-1 font-mono text-xs font-bold">#{tileIdx + 1}</span>
                        </button>
                      )
                    )}
                  </div>
                )}
              </div>

              {/* Revealed Clue Keywords Strip */}
              <div className="mt-4 grid grid-cols-2 gap-2">
                {sessionData.obstacle.clues.map((clue, idx) => (
                  <button
                    key={idx}
                    disabled={attemptedClues[idx] || keywordResult !== 'none'}
                    onClick={() => {
                      setKeywordMode(false);
                      setActiveClueIdx(idx);
                      setClueChoice(null);
                    }}
                    className={`rounded-xl border px-3 py-2 text-left text-xs font-bold transition ${
                      revealedTiles[idx]
                        ? 'border-emerald-500/40 bg-emerald-500/15 text-emerald-200'
                        : attemptedClues[idx]
                        ? 'border-rose-500/30 bg-rose-500/10 text-rose-300/70'
                        : activeClueIdx === idx
                        ? 'border-amber-400 bg-amber-500/15 text-amber-100'
                        : 'border-slate-800 bg-slate-950/70 text-slate-300 hover:border-cyan-400/50'
                    }`}
                  >
                    <span className="mr-1.5 font-mono text-[10px] opacity-70">#{idx + 1}</span>
                    {revealedTiles[idx] ? clue.revealedWord[lang] : attemptedClues[idx] ? '✕' : '???'}
                  </button>
                ))}
              </div>
            </div>

            {keywordResult === 'none' ? (
              <button
                onClick={() => setKeywordMode(true)}
                className="mt-4 flex w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-cyan-400 to-amber-400 px-4 py-3 text-sm font-black text-slate-950 shadow-lg transition hover:brightness-110"
              >
                <Sparkles className="h-4 w-4" />
                {c.solveObstacle} (+{revealedTiles.filter(Boolean).length <= 1 ? 40 : revealedTiles.filter(Boolean).length <= 3 ? 30 : 20})
              </button>
            ) : (
              <button
                onClick={handleAdvance}
                className="mt-4 flex w-full items-center justify-center gap-2 rounded-2xl bg-amber-400 px-4 py-3 text-sm font-black text-slate-950 transition hover:bg-amber-300"
              >
                {c.nextRound}
                <ArrowRight className="h-4 w-4" />
              </button>
            )}
          </div>

          {/* Right: Active Clue or Keyword Solve Panel */}
          <div className="lg:col-span-7 rounded-3xl border border-slate-800 bg-slate-900/90 p-5 sm:p-6">
            {keywordResult !== 'none' ? (
              <div className="flex h-full flex-col justify-center">
                <div
                  className={`inline-flex w-fit items-center gap-2 rounded-xl border px-3 py-1 text-xs font-bold ${
                    keywordResult === 'won'
                      ? 'border-emerald-400/50 bg-emerald-500/15 text-emerald-200'
                      : 'border-rose-400/50 bg-rose-500/15 text-rose-200'
                  }`}
                >
                  {keywordResult === 'won' ? <CheckCircle2 className="h-4 w-4" /> : <XCircle className="h-4 w-4" />}
                  {keywordResult === 'won' ? c.obstacleSolved : c.obstacleMissed}
                </div>
                <h3 className="mt-4 font-display text-2xl font-black tracking-wide text-amber-300 sm:text-3xl">
                  {sessionData.obstacle.keyword[lang]}
                </h3>
                <p className="mt-3 text-sm leading-relaxed text-slate-300">
                  {sessionData.obstacle.explanation[lang]}
                </p>
              </div>
            ) : keywordMode ? (
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-amber-300">
                  {c.solveObstacle}
                </p>
                <h3 className="mt-1 font-display text-xl font-bold text-white">
                  {c.obstacleHint}
                </h3>
                <div className="mt-5 grid gap-3">
                  {sessionData.obstacle.keywordOptions[lang].map((kw, idx) => (
                    <button
                      key={kw}
                      onClick={() => handleGuessKeyword(idx)}
                      className="flex items-center gap-3 rounded-2xl border border-cyan-400/35 bg-slate-950/80 px-4 py-3.5 text-left font-bold text-white transition hover:border-amber-400 hover:bg-amber-500/10"
                    >
                      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-cyan-500/20 font-mono text-xs font-black text-cyan-200">
                        {OPTION_LETTERS[idx]}
                      </span>
                      <span>{kw}</span>
                    </button>
                  ))}
                </div>
              </div>
            ) : activeClueIdx !== null ? (
              <div>
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold uppercase tracking-wider text-amber-300">
                    Hàng ngang #{activeClueIdx + 1} · +10 {c.pts}
                  </span>
                </div>
                <p className="mt-3 text-base font-bold leading-relaxed text-white sm:text-lg">
                  {sessionData.obstacle.clues[activeClueIdx].question[lang]}
                </p>
                <div className="mt-4 grid gap-2.5 sm:grid-cols-2">
                  {sessionData.obstacle.clues[activeClueIdx].options[lang].map((opt, idx) => {
                    const clue = sessionData.obstacle.clues[activeClueIdx];
                    const isPicked = clueChoice === idx;
                    const isCorrect = idx === clue.correctIndex;
                    let cls = 'border-slate-700 bg-slate-950/75 text-slate-100 hover:border-amber-400/60';
                    if (clueChoice !== null) {
                      if (isCorrect) cls = 'border-emerald-400 bg-emerald-500/20 text-emerald-100';
                      else if (isPicked) cls = 'border-rose-500 bg-rose-500/20 text-rose-100';
                      else cls = 'border-slate-800 bg-slate-950/40 text-slate-500';
                    }
                    return (
                      <button
                        key={idx}
                        disabled={clueChoice !== null}
                        onClick={() => handleAnswerClue(idx)}
                        className={`flex items-center gap-2.5 rounded-2xl border px-3.5 py-3 text-left text-sm font-semibold transition ${cls}`}
                      >
                        <span className="font-mono text-xs font-black text-amber-300">
                          {OPTION_LETTERS[idx]}
                        </span>
                        <span className="flex-1">{opt}</span>
                      </button>
                    );
                  })}
                </div>
                {clueChoice !== null && (
                  <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-800 pt-4">
                    <span className="text-xs text-slate-400">{c.obstacleHint}</span>
                    {attemptedClues.some((done) => !done) ? (
                      <button
                        onClick={() => {
                          const nextUnopened = attemptedClues.findIndex((done) => !done);
                          setActiveClueIdx(nextUnopened >= 0 ? nextUnopened : null);
                          setClueChoice(null);
                        }}
                        className="rounded-xl border border-cyan-400/50 bg-cyan-500/15 px-4 py-2 text-xs font-bold text-cyan-200 hover:bg-cyan-500/25"
                      >
                        Mở hàng ngang tiếp
                      </button>
                    ) : (
                      <button
                        onClick={() => setKeywordMode(true)}
                        className="rounded-xl bg-amber-400 px-4 py-2 text-xs font-black text-slate-950"
                      >
                        {c.solveObstacle}
                      </button>
                    )}
                  </div>
                )}
              </div>
            ) : (
              <div className="flex h-full items-center justify-center text-sm text-slate-400">
                {c.obstacleHint}
              </div>
            )}
          </div>
        </div>
      )}

      {/* ROUND 4 PACKAGE SELECTOR */}
      {phase === 'round4_select' && (
        <div className="rounded-3xl border border-amber-400/30 bg-slate-900/90 p-6 sm:p-8 shadow-2xl">
          <p className="text-xs font-bold uppercase tracking-widest text-amber-300">Final Sprint</p>
          <h2 className="mt-1 font-display text-2xl font-black text-white">{c.selectPackageTitle}</h2>
          <p className="mt-1.5 text-sm text-slate-300">{c.selectPackageSub}</p>

          <div className="mt-6 grid gap-4 sm:grid-cols-3">
            {(
              [
                { id: '40' as const, label: '40', breakdown: '10 + 10 + 20', badge: 'An Toàn' },
                { id: '60' as const, label: '60', breakdown: '20 + 20 + 20', badge: 'Cân Bằng' },
                { id: '80' as const, label: '80', breakdown: '20 + 30 + 30', badge: 'Bứt Phá' },
              ] as const
            ).map((pkg) => (
              <button
                key={pkg.id}
                onClick={() => handleStartFinishPackage(pkg.id)}
                className="group rounded-2xl border border-slate-700/90 bg-slate-950/80 p-5 text-left transition hover:border-amber-400 hover:bg-amber-500/10"
              >
                <div className="text-xs font-bold uppercase tracking-wider text-amber-300">
                  {pkg.badge}
                </div>
                <div className="mt-2 font-mono text-4xl font-black tabular-nums text-white group-hover:text-amber-200">
                  {pkg.label}
                  <span className="ml-1.5 text-sm font-semibold text-slate-400">{c.pts}</span>
                </div>
                <div className="mt-2 text-xs text-slate-400">{pkg.breakdown}</div>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* FINISHED SUMMARY */}
      {phase === 'finished' && (
        <div className="rounded-3xl border border-amber-400/35 bg-gradient-to-br from-slate-900 via-indigo-950/70 to-slate-950 p-6 sm:p-8 shadow-2xl">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-5">
            <div className="flex items-center gap-3">
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-amber-400 to-yellow-500 text-slate-950 shadow-lg shadow-amber-500/25">
                <Award className="h-8 w-8" />
              </div>
              <div>
                <h2 className="font-display text-2xl font-black text-white">{c.summaryTitle}</h2>
                <p className="text-xs text-slate-300">
                  {correctCount}/{Math.max(answeredCount, 1)} chính xác · {c.bestLabel}: {Math.max(bestScore, totalScore)} {c.pts}
                </p>
              </div>
            </div>
            <div className="text-right">
              <div className="font-mono text-4xl font-black tabular-nums text-amber-300">
                {totalScore}
              </div>
              <div className="text-xs font-semibold uppercase tracking-wider text-amber-200/70">
                {c.pts}
              </div>
            </div>
          </div>

          <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
            {c.rounds.map((name, idx) => (
              <div key={name} className="rounded-2xl border border-slate-800 bg-slate-950/70 p-3.5">
                <div className="text-[11px] font-semibold text-slate-400">{name}</div>
                <div className="mt-1 font-mono text-2xl font-black tabular-nums text-white">
                  {roundScores[idx]}
                </div>
              </div>
            ))}
          </div>

          <div className="mt-6 flex flex-wrap items-center justify-end gap-3">
            {onOpenShareCard && (
              <button
                onClick={() =>
                  onOpenShareCard(
                    totalScore,
                    `${c.title} · ${totalScore} ${c.pts} (${roundScores.join('/')})`
                  )
                }
                className="inline-flex items-center gap-2 whitespace-nowrap rounded-xl border border-amber-400/50 bg-amber-500/15 px-4 py-2.5 text-sm font-bold text-amber-200 transition hover:bg-amber-500/25"
              >
                <Share2 className="h-4 w-4" />
                {c.shareCard}
              </button>
            )}
            <button
              onClick={() => {
                setSessionSeed((s) => s + 1);
                setPhase('intro');
              }}
              className="inline-flex items-center gap-2 whitespace-nowrap rounded-xl bg-amber-400 px-5 py-2.5 text-sm font-black text-slate-950 transition hover:bg-amber-300"
            >
              <RotateCcw className="h-4 w-4" />
              {c.playAgain}
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
