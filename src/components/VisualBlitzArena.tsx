import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Check,
  Clock,
  Download,
  Eye,
  Flame,
  LogOut,
  Mic,
  MicOff,
  RotateCcw,
  Sparkles,
  Trophy,
  X,
} from 'lucide-react';
import { ConfettiBurst } from './ConfettiBurst.tsx';
import { QuestionVisual } from './QuestionVisual.tsx';
import { TRANSLATIONS } from '../data/i18n.ts';
import { soundEngine } from '../lib/soundEngine.ts';
import { voiceNarrator } from '../lib/voiceNarrator.ts';
import { downloadOrShareWinnerCard } from '../lib/winnerCardGenerator.ts';
import type { Language, Question } from '../types/game.ts';

interface VisualBlitzArenaProps {
  lang: Language;
  questionPool: Question[];
  bestScore: number;
  playerName: string;
  playerClanTag?: string;
  voiceEnabled: boolean;
  onToggleVoice: () => void;
  onQuestionResult?: (question: Question, isCorrect: boolean, chosenIndex: number) => void;
  onFinishRun: (result: {
    score: number;
    correctCount: number;
    totalQuestions: number;
    maxStreak: number;
    goldEarned: number;
    avgResponseSec: number;
  }) => void;
  onExit: () => void;
}

const OPTION_LETTERS = ['A', 'B', 'C', 'D'] as const;
const TOTAL_TIME_SEC = 75;
const MAX_QUESTIONS = 14;

const COPY: Record<
  Language,
  {
    title: string;
    subtitle: string;
    startBtn: string;
    score: string;
    best: string;
    combo: string;
    progress: string;
    doneTitle: string;
    accuracy: string;
    goldEarned: string;
    maxCombo: string;
    sharePng: string;
    playAgain: string;
    visualKinds: string;
    newRecord: string;
  }
> = {
  vi: {
    title: 'Đấu Trường Nhìn Hình & Nghe Nhạc',
    subtitle: '75 giây tốc độ với 100% câu hỏi trực quan: Quốc kỳ, Bản đồ tọa độ, Chòm sao, Kỳ quan, Âm thanh & Biểu đồ!',
    startBtn: 'Bắt đầu Tốc Chiến Hình & Âm',
    score: 'Điểm số',
    best: 'Kỷ lục',
    combo: 'Combo',
    progress: 'Câu',
    doneTitle: 'Hoàn Thành Đấu Trường Hình & Âm!',
    accuracy: 'Chính xác',
    goldEarned: 'Vàng thưởng',
    maxCombo: 'Chuỗi tối đa',
    sharePng: 'Tải / Chia sẻ Ảnh Chiến Tích PNG',
    playAgain: 'Chơi ván mới',
    visualKinds: 'Quốc kỳ · Tọa độ · Chòm sao · Âm thanh · Phổ tần số · Kỳ quan · Hình học',
    newRecord: 'KỶ LỤC MỚI!',
  },
  en: {
    title: 'Visual & Audio Blitz Arena',
    subtitle: '75-second high-speed blitz featuring 100% visual & audio trivia: Flags, World Map Pins, Constellations, Melodies, Spectrums & Landmarks!',
    startBtn: 'Start Visual & Audio Blitz',
    score: 'Score',
    best: 'Best',
    combo: 'Combo',
    progress: 'Q',
    doneTitle: 'Visual & Audio Blitz Complete!',
    accuracy: 'Accuracy',
    goldEarned: 'Gold Earned',
    maxCombo: 'Best Streak',
    sharePng: 'Download / Share Winner Card PNG',
    playAgain: 'Play Again',
    visualKinds: 'Flags · World Pins · Constellations · Audio Clues · Spectrums · Landmarks · Geometry',
    newRecord: 'NEW PERSONAL BEST!',
  },
  ja: {
    title: 'ビジュアル＆サウンド連戦',
    subtitle: '国旗・世界地図ピン・星座・名曲音声・周波数・図形など100%ビジュアル問題に75秒で挑戦！',
    startBtn: 'ビジュアル連戦を開始',
    score: 'スコア',
    best: 'ベスト',
    combo: 'コンボ',
    progress: '問題',
    doneTitle: 'ビジュアル＆サウンド連戦 終了！',
    accuracy: '正答率',
    goldEarned: '獲得ゴールド',
    maxCombo: '最大連続正解',
    sharePng: '戦績ポスターPNGを保存・共有',
    playAgain: 'もう一度挑戦',
    visualKinds: '国旗・世界地図ピン・星座・音声・周波数・世界遺産・図形',
    newRecord: '自己ベスト更新！',
  },
  es: {
    title: 'Arena Visual y Sonora',
    subtitle: '75 segundos a toda velocidad con preguntas 100% visuales y de audio: Banderas, Pines del Mapa, Constelaciones, Melodías y Gráficos.',
    startBtn: 'Iniciar Arena Visual y Sonora',
    score: 'Puntos',
    best: 'Récord',
    combo: 'Combo',
    progress: 'P',
    doneTitle: '¡Arena Visual Completada!',
    accuracy: 'Precisión',
    goldEarned: 'Oro ganado',
    maxCombo: 'Racha máx.',
    sharePng: 'Descargar / Compartir Póster PNG',
    playAgain: 'Jugar de nuevo',
    visualKinds: 'Banderas · Pines · Constelaciones · Audio · Espectros · Monumentos · Geometría',
    newRecord: '¡NUEVO RÉCORD!',
  },
};

function buildVisualRun(pool: Question[]): Question[] {
  const visualPool = pool.filter((q) => Boolean(q.visual));
  const shuffled = [...visualPool];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  // Ensure visual variety by putting one of each kind near the front when available
  const seenKinds = new Set<string>();
  const diverse: Question[] = [];
  const rest: Question[] = [];
  for (const q of shuffled) {
    const k = q.visual?.kind ?? 'other';
    if (!seenKinds.has(k)) {
      seenKinds.add(k);
      diverse.push(q);
    } else {
      rest.push(q);
    }
  }
  return [...diverse, ...rest].slice(0, MAX_QUESTIONS);
}

export const VisualBlitzArena: React.FC<VisualBlitzArenaProps> = ({
  lang,
  questionPool,
  bestScore,
  playerName,
  playerClanTag = '',
  voiceEnabled,
  onToggleVoice,
  onQuestionResult,
  onFinishRun,
  onExit,
}) => {
  const t = TRANSLATIONS[lang];
  const c = COPY[lang];

  const [phase, setPhase] = useState<'READY' | 'PLAYING' | 'FINISHED'>('READY');
  const [questions, setQuestions] = useState<Question[]>(() => buildVisualRun(questionPool));
  const [idx, setIdx] = useState(0);
  const [timeLeft, setTimeLeft] = useState(TOTAL_TIME_SEC);
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [maxStreak, setMaxStreak] = useState(0);
  const [correctCount, setCorrectCount] = useState(0);
  const [answeredCount, setAnsweredCount] = useState(0);
  const [feedback, setFeedback] = useState<{ chosen: number; correct: boolean } | null>(null);
  const [totalResponseSec, setTotalResponseSec] = useState(0);

  const qStartRef = useRef(Date.now());
  const reportedRef = useRef(false);
  const nextTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const visualCount = useMemo(
    () => questionPool.filter((q) => Boolean(q.visual)).length,
    [questionPool]
  );

  const currentQ = questions[idx];

  const finishGame = useCallback(
    (finalScore: number, finalCorrect: number, finalAnswered: number, finalMaxStreak: number, finalTotalSec: number) => {
      voiceNarrator.stop();
      if (nextTimerRef.current) clearTimeout(nextTimerRef.current);
      setPhase('FINISHED');
      if (!reportedRef.current) {
        reportedRef.current = true;
        const goldEarned = Math.max(30, Math.round(finalScore / 22) + finalCorrect * 12);
        const avgSec = finalAnswered > 0 ? Number((finalTotalSec / finalAnswered).toFixed(1)) : 0;
        if (finalCorrect >= 7) soundEngine.playVictory();
        else soundEngine.playMilestone();
        onFinishRun({
          score: finalScore,
          correctCount: finalCorrect,
          totalQuestions: Math.max(1, finalAnswered),
          maxStreak: finalMaxStreak,
          goldEarned,
          avgResponseSec: avgSec,
        });
      }
    },
    [onFinishRun]
  );

  const startRun = () => {
    soundEngine.playClick();
    if (nextTimerRef.current) clearTimeout(nextTimerRef.current);
    reportedRef.current = false;
    setQuestions(buildVisualRun(questionPool));
    setIdx(0);
    setTimeLeft(TOTAL_TIME_SEC);
    setScore(0);
    setStreak(0);
    setMaxStreak(0);
    setCorrectCount(0);
    setAnsweredCount(0);
    setFeedback(null);
    setTotalResponseSec(0);
    qStartRef.current = Date.now();
    setPhase('PLAYING');
  };

  useEffect(() => {
    if (phase !== 'PLAYING') return;
    const interval = setInterval(() => {
      setTimeLeft((prev) => (prev <= 1 ? 0 : prev - 1));
    }, 1000);
    return () => clearInterval(interval);
  }, [phase]);

  useEffect(() => {
    if (phase !== 'PLAYING') return;
    if (timeLeft === 0) {
      finishGame(score, correctCount, answeredCount, maxStreak, totalResponseSec);
    } else if (timeLeft <= 8) {
      soundEngine.playTick(timeLeft <= 4);
    }
  }, [timeLeft, phase, finishGame, score, correctCount, answeredCount, maxStreak, totalResponseSec]);

  useEffect(() => {
    if (phase === 'PLAYING' && voiceEnabled && currentQ && !feedback) {
      voiceNarrator.speakQuestion(currentQ.text[lang], currentQ.options[lang], lang, idx + 1);
    }
  }, [phase, voiceEnabled, currentQ, feedback, lang, idx]);

  useEffect(() => {
    return () => {
      voiceNarrator.stop();
      if (nextTimerRef.current) clearTimeout(nextTimerRef.current);
    };
  }, []);

  const handleAnswer = (optIdx: number) => {
    if (phase !== 'PLAYING' || feedback || !currentQ) return;
    voiceNarrator.stop();
    const elapsed = Math.min(20, Math.max(0.3, (Date.now() - qStartRef.current) / 1000));
    const isCorrect = optIdx === currentQ.correctIndex;
    onQuestionResult?.(currentQ, isCorrect, optIdx);

    const nextAnswered = answeredCount + 1;
    const nextTotalSec = totalResponseSec + elapsed;
    let nextScore = score;
    let nextCorrect = correctCount;
    let nextStreak = 0;
    let nextMaxStreak = maxStreak;

    if (isCorrect) {
      nextStreak = streak + 1;
      nextMaxStreak = Math.max(maxStreak, nextStreak);
      nextCorrect = correctCount + 1;
      const mult = Math.min(4, 1 + Math.floor(nextStreak / 3));
      const speedBonus = elapsed <= 5 ? 120 : elapsed <= 9 ? 60 : 0;
      nextScore = score + (250 + speedBonus) * mult;
      if (nextStreak >= 3) soundEngine.playCombo(mult);
      else soundEngine.playCorrect();
    } else {
      soundEngine.playWrong();
    }

    setFeedback({ chosen: optIdx, correct: isCorrect });
    setScore(nextScore);
    setCorrectCount(nextCorrect);
    setAnsweredCount(nextAnswered);
    setStreak(nextStreak);
    setMaxStreak(nextMaxStreak);
    setTotalResponseSec(nextTotalSec);

    nextTimerRef.current = setTimeout(() => {
      setFeedback(null);
      if (idx + 1 >= questions.length) {
        finishGame(nextScore, nextCorrect, nextAnswered, nextMaxStreak, nextTotalSec);
      } else {
        setIdx((p) => p + 1);
        qStartRef.current = Date.now();
      }
    }, 850);
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (phase !== 'PLAYING' || feedback) return;
      const k = e.key.toUpperCase();
      if (k === '1' || k === 'A') handleAnswer(0);
      if (k === '2' || k === 'B') handleAnswer(1);
      if (k === '3' || k === 'C') handleAnswer(2);
      if (k === '4' || k === 'D') handleAnswer(3);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  const earnedGoldPreview = Math.max(30, Math.round(score / 22) + correctCount * 12);
  const accuracyPct = answeredCount > 0 ? Math.round((correctCount / answeredCount) * 100) : 0;
  const isNewBest = phase === 'FINISHED' && score > bestScore && score > 0;

  return (
    <div className="mx-auto max-w-4xl px-4 py-5 sm:py-7 space-y-5">
      <ConfettiBurst active={phase === 'FINISHED' && correctCount >= 6} />

      {/* Top HUD */}
      <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-white/10">
        <div className="flex items-center gap-3">
          <button
            onClick={onExit}
            className="min-h-[44px] min-w-[44px] rounded-xl border border-white/10 bg-[#0E1A30] text-slate-300 hover:text-white flex items-center justify-center shrink-0"
            aria-label={t.backToMenu}
          >
            <LogOut className="w-4 h-4" />
          </button>
          <div>
            <h1 className="font-display font-bold text-lg sm:text-xl text-white flex items-center gap-2">
              <Eye className="w-5 h-5 text-sky-400" />
              {c.title}
            </h1>
            <div className="text-xs text-slate-400 font-mono-num">
              {c.best}: <strong className="text-[#F2C964]">{Math.max(bestScore, score).toLocaleString()}</strong>
              {' · '}
              {visualCount} Visual/Audio Qs
            </div>
          </div>
        </div>

        <button
          onClick={onToggleVoice}
          className={`min-h-[42px] px-3 rounded-xl border text-xs font-medium inline-flex items-center gap-1.5 whitespace-nowrap ${
            voiceEnabled
              ? 'border-[#E5B84B]/60 bg-[#E5B84B]/15 text-[#F2C964]'
              : 'border-white/10 bg-[#0E1A30] text-slate-400 hover:text-white'
          }`}
        >
          {voiceEnabled ? <Mic className="w-4 h-4" /> : <MicOff className="w-4 h-4" />}
          <span>{voiceEnabled ? t.voiceOn : t.voiceOff}</span>
        </button>
      </div>

      {/* READY STAGE */}
      {phase === 'READY' && (
        <div className="rounded-2xl bg-[#0E1A30] border border-sky-400/30 p-6 sm:p-9 text-center space-y-6">
          <div className="w-16 h-16 mx-auto rounded-2xl bg-sky-500/15 border border-sky-400/40 flex items-center justify-center">
            <Sparkles className="w-8 h-8 text-sky-300" />
          </div>
          <div className="space-y-2 max-w-xl mx-auto">
            <h2 className="font-display font-bold text-2xl sm:text-3xl text-white">{c.title}</h2>
            <p className="text-sm text-slate-300 leading-relaxed">{c.subtitle}</p>
            <p className="text-xs font-mono-num text-[#F2C964] pt-1">{c.visualKinds}</p>
          </div>
          <div className="grid grid-cols-3 gap-3 max-w-md mx-auto pt-2">
            <div className="rounded-xl bg-[#060D1C] border border-white/10 p-3">
              <div className="text-[11px] text-slate-400">Timer</div>
              <div className="font-mono-num text-lg font-bold text-sky-300">{TOTAL_TIME_SEC}s</div>
            </div>
            <div className="rounded-xl bg-[#060D1C] border border-white/10 p-3">
              <div className="text-[11px] text-slate-400">Questions</div>
              <div className="font-mono-num text-lg font-bold text-white">{Math.min(MAX_QUESTIONS, visualCount)}</div>
            </div>
            <div className="rounded-xl bg-[#060D1C] border border-white/10 p-3">
              <div className="text-[11px] text-slate-400">Max Combo</div>
              <div className="font-mono-num text-lg font-bold text-[#F2C964]">×4</div>
            </div>
          </div>
          <button
            onClick={startRun}
            className="min-h-[52px] px-8 rounded-xl bg-[#E5B84B] text-[#060D1C] font-bold text-sm hover:bg-[#F2C964] transition-colors whitespace-nowrap"
          >
            {c.startBtn}
          </button>
        </div>
      )}

      {/* PLAYING STAGE */}
      {phase === 'PLAYING' && currentQ && (
        <div className="space-y-4">
          {/* Live Telemetry Strip */}
          <div className="grid grid-cols-4 gap-2 sm:gap-3">
            <div className="rounded-xl bg-[#0E1A30] border border-white/10 px-3 py-2.5 text-center">
              <div className="text-[11px] text-slate-400">{c.score}</div>
              <div className="font-mono-num text-base sm:text-lg font-bold text-[#F2C964]">
                {score.toLocaleString()}
              </div>
            </div>
            <div className="rounded-xl bg-[#0E1A30] border border-white/10 px-3 py-2.5 text-center">
              <div className="text-[11px] text-slate-400 flex items-center justify-center gap-1">
                <Clock className="w-3 h-3 text-sky-400" /> Time
              </div>
              <div
                className={`font-mono-num text-base sm:text-lg font-bold ${
                  timeLeft <= 10 ? 'text-rose-400' : 'text-sky-300'
                }`}
              >
                {timeLeft}s
              </div>
            </div>
            <div className="rounded-xl bg-[#0E1A30] border border-white/10 px-3 py-2.5 text-center">
              <div className="text-[11px] text-slate-400 flex items-center justify-center gap-1">
                <Flame className="w-3 h-3 text-amber-400" /> {c.combo}
              </div>
              <div className="font-mono-num text-base sm:text-lg font-bold text-amber-300">
                ×{Math.min(4, 1 + Math.floor(streak / 3))} ({streak})
              </div>
            </div>
            <div className="rounded-xl bg-[#0E1A30] border border-white/10 px-3 py-2.5 text-center">
              <div className="text-[11px] text-slate-400">{c.progress}</div>
              <div className="font-mono-num text-base sm:text-lg font-bold text-white">
                {idx + 1}/{questions.length}
              </div>
            </div>
          </div>

          {/* Timer progress bar */}
          <div className="h-2 rounded-full bg-[#0E1A30] overflow-hidden">
            <div
              className={`h-full transition-transform duration-300 origin-left ${
                timeLeft <= 10 ? 'bg-rose-500' : 'bg-sky-400'
              }`}
              style={{ transform: `scaleX(${timeLeft / TOTAL_TIME_SEC})` }}
            />
          </div>

          {/* Visual + Question Card */}
          <div className="rounded-2xl bg-[#0E1A30] border border-white/12 p-5 sm:p-6 space-y-4">
            <div className="text-xs font-mono-num text-slate-400 flex items-center justify-between">
              <span>{t.categories[currentQ.category]}</span>
              <span className="uppercase text-sky-300">{currentQ.visual?.kind.replace('_', ' ')}</span>
            </div>
            {currentQ.visual && <QuestionVisual visual={currentQ.visual} lang={lang} />}
            <h2 className="question-text-lg font-display font-bold text-lg sm:text-xl text-white leading-snug text-center">
              {currentQ.text[lang]}
            </h2>
          </div>

          {/* 4 Options */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {currentQ.options[lang].map((opt, i) => {
              let cls =
                'bg-[#0E1A30] border-white/12 text-slate-100 hover:border-sky-400/60 hover:bg-[#142544]';
              let icon: React.ReactNode = null;
              if (feedback) {
                if (i === currentQ.correctIndex) {
                  cls = 'bg-emerald-950/85 border-emerald-400 text-emerald-50';
                  icon = <Check className="w-5 h-5 text-emerald-400 shrink-0" />;
                } else if (i === feedback.chosen && !feedback.correct) {
                  cls = 'bg-rose-950/85 border-rose-400 text-rose-50';
                  icon = <X className="w-5 h-5 text-rose-400 shrink-0" />;
                } else {
                  cls = 'bg-[#091224] border-white/5 text-slate-500';
                }
              }
              return (
                <button
                  key={i}
                  disabled={Boolean(feedback)}
                  onClick={() => handleAnswer(i)}
                  className={`min-h-[58px] rounded-xl border px-4 py-3 text-left flex items-center justify-between gap-3 transition-colors ${cls}`}
                >
                  <span className="flex items-center gap-3 min-w-0">
                    <span className="w-7 h-7 rounded-lg bg-white/5 text-[#E5B84B] font-mono-num text-sm font-bold flex items-center justify-center shrink-0">
                      {OPTION_LETTERS[i]}
                    </span>
                    <span className="option-text-lg text-sm sm:text-base font-medium leading-snug">
                      {opt}
                    </span>
                  </span>
                  {icon}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* FINISHED SUMMARY */}
      {phase === 'FINISHED' && (
        <div className="rounded-2xl bg-[#0E1A30] border border-[#E5B84B]/40 p-6 sm:p-8 text-center space-y-6">
          <div className="w-16 h-16 mx-auto rounded-2xl bg-[#E5B84B]/15 border border-[#E5B84B]/50 flex items-center justify-center">
            <Trophy className="w-8 h-8 text-[#F2C964]" />
          </div>
          <div className="space-y-1">
            {isNewBest && (
              <div className="text-xs font-mono-num font-bold text-emerald-300 tracking-wider">
                {c.newRecord}
              </div>
            )}
            <h2 className="font-display font-bold text-2xl text-white">{c.doneTitle}</h2>
            <div className="font-mono-num text-4xl font-extrabold text-[#F2C964] pt-1">
              {score.toLocaleString()} pts
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3 max-w-lg mx-auto border-y border-white/10 py-4">
            <div>
              <div className="text-xs text-slate-400">{c.accuracy}</div>
              <div className="font-mono-num text-lg font-bold text-white">
                {correctCount}/{answeredCount} ({accuracyPct}%)
              </div>
            </div>
            <div>
              <div className="text-xs text-slate-400">{c.maxCombo}</div>
              <div className="font-mono-num text-lg font-bold text-amber-300">×{maxStreak}</div>
            </div>
            <div>
              <div className="text-xs text-slate-400">{c.goldEarned}</div>
              <div className="font-mono-num text-lg font-bold text-emerald-400">+{earnedGoldPreview}G</div>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
            <button
              onClick={() =>
                void downloadOrShareWinnerCard(
                  {
                    lang,
                    playerName,
                    clanTag: playerClanTag,
                    modeTitle: c.title,
                    headline: c.doneTitle,
                    scoreValue: `${score.toLocaleString()} PTS`,
                    accentHex: '#38BDF8',
                    stats: [
                      { label: c.accuracy, value: `${correctCount}/${answeredCount} (${accuracyPct}%)` },
                      { label: c.maxCombo, value: `×${maxStreak}` },
                      { label: c.goldEarned, value: `+${earnedGoldPreview}G` },
                    ],
                  },
                  'trieu-phu-visual-blitz'
                )
              }
              className="w-full sm:w-auto min-h-[46px] px-5 rounded-xl border border-sky-400/50 bg-sky-500/15 text-sky-200 hover:bg-sky-500/25 font-semibold text-xs inline-flex items-center justify-center gap-2 whitespace-nowrap"
            >
              <Download className="w-4 h-4" />
              {c.sharePng}
            </button>
            <button
              onClick={startRun}
              className="w-full sm:w-auto min-h-[46px] px-6 rounded-xl bg-[#E5B84B] text-[#060D1C] font-bold text-sm hover:bg-[#F2C964] inline-flex items-center justify-center gap-2 whitespace-nowrap"
            >
              <RotateCcw className="w-4 h-4" />
              {c.playAgain}
            </button>
            <button
              onClick={onExit}
              className="w-full sm:w-auto min-h-[46px] px-5 rounded-xl border border-white/15 bg-[#060D1C] text-slate-200 text-sm font-medium hover:border-white/30 whitespace-nowrap"
            >
              {t.backToMenu}
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
