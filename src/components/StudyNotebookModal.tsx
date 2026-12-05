import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  BookOpenCheck,
  Brain,
  Check,
  Headphones,
  Layers,
  Loader2,
  Pause,
  Play,
  RotateCcw,
  SkipForward,
  Sparkles,
  X,
} from 'lucide-react';
import { AiExplainCard } from './AiExplainCard.tsx';
import { TRANSLATIONS } from '../data/i18n.ts';
import { soundEngine } from '../lib/soundEngine.ts';
import { voiceNarrator } from '../lib/voiceNarrator.ts';
import { loadSrsMap, recordSrsReview } from '../lib/offlineStorage.ts';
import type {
  CategoryMasteryStat,
  Language,
  Question,
  QuestionCategory,
  QuestionPackFull,
  SrsCardState,
  StudyCoachResponse,
  WrongAnswerRecord,
} from '../types/game.ts';

interface StudyNotebookModalProps {
  lang: Language;
  isOnline: boolean;
  wrongAnswers: WrongAnswerRecord[];
  offlinePacks: Record<string, QuestionPackFull>;
  categoryStats: Record<QuestionCategory, CategoryMasteryStat>;
  initialMode?: 'list' | 'flashcard' | 'coach';
  initialSourceId?: string;
  onClose: () => void;
  onPracticeMistakes: () => void;
  onClearMistake: (questionId: string) => void;
  onFlashcardReviewed: () => void;
  onPlayCoachPack?: (pack: QuestionPackFull) => void;
}

const AXES: QuestionCategory[] = [
  'science',
  'history',
  'geography',
  'culture',
  'sports',
  'technology',
  'nature',
  'literature',
];

const LETTERS = ['A', 'B', 'C', 'D'] as const;

const FLASH_COPY: Record<
  Language,
  {
    tabList: string;
    tabFlash: string;
    sourceLabel: string;
    sourceMistakes: string;
    tapToFlip: string;
    againBtn: string;
    masteredBtn: string;
    doneTitle: string;
    restartBtn: string;
    reviewedCount: string;
  }
> = {
  vi: {
    tabList: 'Danh sách câu sai',
    tabFlash: 'Lật thẻ Flashcard',
    sourceLabel: 'Nguồn thẻ ôn',
    sourceMistakes: 'Câu trả lời sai',
    tapToFlip: 'Bấm vào thẻ để lật xem đáp án & giải thích',
    againBtn: 'Cần ôn lại',
    masteredBtn: 'Đã thuộc (+XP)',
    doneTitle: 'Bạn đã ôn hết bộ thẻ hiện tại!',
    restartBtn: 'Ôn lại từ đầu',
    reviewedCount: 'Đã ôn phiên này',
  },
  en: {
    tabList: 'Mistake List',
    tabFlash: 'Flashcard Review',
    sourceLabel: 'Deck Source',
    sourceMistakes: 'Missed Questions',
    tapToFlip: 'Tap card to flip & reveal answer',
    againBtn: 'Review Again',
    masteredBtn: 'Mastered (+XP)',
    doneTitle: 'You finished reviewing this deck!',
    restartBtn: 'Restart Deck',
    reviewedCount: 'Reviewed this session',
  },
  ja: {
    tabList: '間違い一覧',
    tabFlash: 'フラッシュカード',
    sourceLabel: '学習デッキ',
    sourceMistakes: '間違えた問題',
    tapToFlip: 'カードをタップして答えを確認',
    againBtn: 'もう一度',
    masteredBtn: '覚えた (+XP)',
    doneTitle: 'このデッキの復習が完了しました！',
    restartBtn: '最初から復習',
    reviewedCount: '今回の復習数',
  },
  es: {
    tabList: 'Lista de fallos',
    tabFlash: 'Tarjetas Flashcard',
    sourceLabel: 'Fuente',
    sourceMistakes: 'Preguntas falladas',
    tapToFlip: 'Toca la tarjeta para ver la respuesta',
    againBtn: 'Repasar luego',
    masteredBtn: 'Dominada (+XP)',
    doneTitle: '¡Terminaste de repasar este mazo!',
    restartBtn: 'Reiniciar mazo',
    reviewedCount: 'Repasadas hoy',
  },
};

export const StudyNotebookModal: React.FC<StudyNotebookModalProps> = ({
  lang,
  isOnline,
  wrongAnswers,
  offlinePacks,
  categoryStats,
  initialMode,
  initialSourceId,
  onClose,
  onPracticeMistakes,
  onClearMistake,
  onFlashcardReviewed,
  onPlayCoachPack,
}) => {
  const t = TRANSLATIONS[lang];
  const fc = FLASH_COPY[lang];
  const [mode, setMode] = useState<'list' | 'flashcard' | 'coach'>(initialMode ?? 'list');
  const [coachLoading, setCoachLoading] = useState(false);
  const [coachError, setCoachError] = useState<string | null>(null);
  const [coachResult, setCoachResult] = useState<StudyCoachResponse | null>(null);
  const [sourceId, setSourceId] = useState<string>(
    initialSourceId ?? (wrongAnswers.length > 0 ? 'mistakes' : 'core-classic')
  );
  const [flipped, setFlipped] = useState(false);
  const [queueOrder, setQueueOrder] = useState<string[]>([]);
  const [reviewedSession, setReviewedSession] = useState(0);
  const [audioAutoPlay, setAudioAutoPlay] = useState(false);
  const [thinkDelaySec, setThinkDelaySec] = useState<3 | 4 | 6>(4);
  const [audioCountdown, setAudioCountdown] = useState<number | null>(null);
  const [audioPhase, setAudioPhase] = useState<'idle' | 'question' | 'answer'>('idle');
  const audioTimersRef = useRef<number[]>([]);

  const coachCopy = {
    vi: {
      tab: 'AI Gia Sư',
      title: 'Phân Tích Điểm Yếu & Luyện Vá Lỗ Hổng',
      desc: 'AI đọc biểu đồ Radar 8 lĩnh vực và sổ tay câu sai để lập kế hoạch ôn tập + tạo riêng bộ 10 câu hỏi luyện tập cho bạn.',
      btn: 'Phân Tích & Tạo Bộ Đề Riêng',
      loading: 'AI Gia Sư đang phân tích dữ liệu học tập...',
      playDrill: 'Luyện Ngay Bộ Đề Vá Lỗ Hổng (10 câu)',
      mnemonic: 'Mẹo ghi nhớ',
      offlineHint: 'Cần kết nối mạng để AI Gia Sư tạo kế hoạch học tập.',
    },
    en: {
      tab: 'AI Coach',
      title: 'Weakness Diagnostics & Targeted Drill',
      desc: 'AI analyzes your 8-axis Radar mastery and mistake history to craft tailored mnemonics and a custom 10-question drill.',
      btn: 'Analyze & Build Personal Drill',
      loading: 'AI Study Coach is crafting your study plan...',
      playDrill: 'Launch Targeted 10-Question Drill',
      mnemonic: 'Memory Hook',
      offlineHint: 'Internet connection is required to run AI Study Coach.',
    },
    ja: {
      tab: 'AIコーチ',
      title: '弱点分析＆パーソナル特訓ドリル',
      desc: '8分野レーダーと間違い履歴からAIが学習アドバイスと専用10問ドリルを作成します。',
      btn: '弱点分析＆専用ドリル作成',
      loading: 'AIコーチが学習データを分析中...',
      playDrill: '弱点補強ドリル(10問)を今すぐ開始',
      mnemonic: '暗記のコツ',
      offlineHint: 'AIコーチの利用にはオンライン接続が必要です。',
    },
    es: {
      tab: 'Coach IA',
      title: 'Diagnóstico de Debilidades y Práctica Dirigida',
      desc: 'La IA analiza tu radar de 8 áreas y tus errores para darte trucos de memoria y un mazo de 10 preguntas a medida.',
      btn: 'Analizar y Crear Práctica Personal',
      loading: 'El Coach IA está preparando tu plan...',
      playDrill: 'Jugar Mazo de Refuerzo (10 preguntas)',
      mnemonic: 'Truco de memoria',
      offlineHint: 'Se requiere conexión a internet para usar el Coach IA.',
    },
  }[lang];

  const handleRunAiCoach = async () => {
    if (!isOnline || coachLoading) return;
    setCoachLoading(true);
    setCoachError(null);
    try {
      const weakCategories = AXES.map((cat) => {
        const s = categoryStats[cat] ?? { correct: 0, total: 0 };
        const accuracy = s.total > 0 ? Math.round((s.correct / s.total) * 100) : 0;
        return { category: cat, accuracy, total: s.total };
      })
        .sort((a, b) => (a.total === 0 ? 1 : 0) - (b.total === 0 ? 1 : 0) || a.accuracy - b.accuracy)
        .slice(0, 4);

      const recentMistakes = wrongAnswers.slice(0, 8).map((r) => ({
        questionText: r.question.text[lang] || r.question.text.en,
        category: r.question.category,
        correctAnswer: r.question.options[lang]?.[r.question.correctIndex] || '',
      }));

      const res = await fetch('/api/ai/study-coach', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ weakCategories, recentMistakes, lang }),
      });
      const data = (await res.json()) as { coach?: StudyCoachResponse; error?: string };
      if (!res.ok || !data.coach) {
        throw new Error(data.error || 'Unable to generate AI Study Coach plan.');
      }
      setCoachResult(data.coach);
      soundEngine.playCorrect();
    } catch (err) {
      setCoachError(err instanceof Error ? err.message : 'AI Coach failed.');
    } finally {
      setCoachLoading(false);
    }
  };

  const [srsMap, setSrsMap] = useState<Record<string, SrsCardState>>(() => loadSrsMap());
  const [dueOnly, setDueOnly] = useState(false);

  const packList = useMemo(() => Object.values(offlinePacks), [offlinePacks]);

  const rawDeckQuestions: Question[] = useMemo(() => {
    if (sourceId === 'mistakes') {
      return wrongAnswers.map((r) => r.question);
    }
    return offlinePacks[sourceId]?.questions ?? [];
  }, [sourceId, wrongAnswers, offlinePacks]);

  const dueCount = useMemo(() => {
    const now = Date.now();
    return rawDeckQuestions.filter((q) => {
      const st = srsMap[q.id];
      return !st || st.nextReviewAt <= now;
    }).length;
  }, [rawDeckQuestions, srsMap]);

  const activeDeckQuestions: Question[] = useMemo(() => {
    if (!dueOnly) return rawDeckQuestions;
    const now = Date.now();
    return rawDeckQuestions.filter((q) => {
      const st = srsMap[q.id];
      return !st || st.nextReviewAt <= now;
    });
  }, [rawDeckQuestions, dueOnly, srsMap]);

  const orderedDeck: Question[] = useMemo(() => {
    if (queueOrder.length === 0) return activeDeckQuestions;
    const byId = new Map(activeDeckQuestions.map((q) => [q.id, q]));
    const mapped = queueOrder.map((id) => byId.get(id)).filter((q): q is Question => Boolean(q));
    return mapped;
  }, [activeDeckQuestions, queueOrder]);

  const currentCard = orderedDeck[0] ?? null;

  const resetQueueForSource = (nextSource: string) => {
    setSourceId(nextSource);
    setFlipped(false);
    const qs =
      nextSource === 'mistakes'
        ? wrongAnswers.map((r) => r.question)
        : offlinePacks[nextSource]?.questions ?? [];
    setQueueOrder(qs.map((q) => q.id));
  };

  const clearAudioTimers = () => {
    audioTimersRef.current.forEach((id) => window.clearTimeout(id));
    audioTimersRef.current = [];
  };

  const stopAudioStudy = () => {
    clearAudioTimers();
    voiceNarrator.stop();
    setAudioAutoPlay(false);
    setAudioCountdown(null);
    setAudioPhase('idle');
  };

  useEffect(() => {
    return () => {
      audioTimersRef.current.forEach((id) => window.clearTimeout(id));
      audioTimersRef.current = [];
      voiceNarrator.stop();
    };
  }, []);

  useEffect(() => {
    if (mode !== 'flashcard' && audioAutoPlay) {
      stopAudioStudy();
    }
  }, [mode, audioAutoPlay]);

  const currentCardId = currentCard?.id ?? '';

  useEffect(() => {
    if (!audioAutoPlay || mode !== 'flashcard' || !currentCard) {
      clearAudioTimers();
      setAudioCountdown(null);
      setAudioPhase('idle');
      return;
    }

    clearAudioTimers();
    setFlipped(false);
    setAudioPhase('question');
    setAudioCountdown(thinkDelaySec);

    const qText = currentCard.text[lang];
    const correctAns = currentCard.options[lang][currentCard.correctIndex];
    const explainText = currentCard.explanation[lang];

    voiceNarrator.speak(qText, lang, true);

    // Estimate speech duration (~1.8s base + ~45ms/char, capped) plus think delay
    const qReadMs = Math.min(5500, Math.max(1800, qText.length * 48));
    const countdownStartMs = qReadMs;

    for (let s = 0; s < thinkDelaySec; s++) {
      const tid = window.setTimeout(() => {
        setAudioCountdown(thinkDelaySec - s);
      }, countdownStartMs + s * 1000);
      audioTimersRef.current.push(tid);
    }

    const revealMs = countdownStartMs + thinkDelaySec * 1000;
    const revealTid = window.setTimeout(() => {
      setAudioCountdown(null);
      setAudioPhase('answer');
      setFlipped(true);
      soundEngine.playClick();
      const answerPrefix =
        lang === 'vi'
          ? 'Đáp án đúng là: '
          : lang === 'ja'
            ? '正解は、'
            : lang === 'es'
              ? 'La respuesta correcta es: '
              : 'The correct answer is: ';
      voiceNarrator.speak(`${answerPrefix}${correctAns}. ${explainText}`, lang, true);
    }, revealMs);
    audioTimersRef.current.push(revealTid);

    const ansReadMs = Math.min(7200, Math.max(3200, (correctAns.length + explainText.length) * 46));
    const advanceTid = window.setTimeout(() => {
      const nextMap = recordSrsReview(currentCard.id, 'good');
      setSrsMap(nextMap);
      setFlipped(false);
      setReviewedSession((n) => n + 1);
      onFlashcardReviewed();
      const ids = orderedDeck.map((q) => q.id).filter((id) => id !== currentCard.id);
      if (ids.length === 0) {
        stopAudioStudy();
      }
      setQueueOrder(ids);
    }, revealMs + ansReadMs);
    audioTimersRef.current.push(advanceTid);

    return () => {
      clearAudioTimers();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [audioAutoPlay, mode, currentCardId, thinkDelaySec, lang]);

  const handleSrsRate = (rating: 'hard' | 'good' | 'easy') => {
    if (!currentCard) return;
    if (audioAutoPlay) {
      clearAudioTimers();
      voiceNarrator.stop();
    }
    const nextMap = recordSrsReview(currentCard.id, rating);
    setSrsMap(nextMap);
    setFlipped(false);
    setReviewedSession((n) => n + 1);
    onFlashcardReviewed();

    if (rating === 'hard') {
      soundEngine.playClick();
      const ids = orderedDeck.map((q) => q.id);
      if (ids.length > 1) {
        setQueueOrder([...ids.slice(1), ids[0]]);
      } else {
        setQueueOrder([]);
      }
      return;
    }

    soundEngine.playCorrect();
    if (rating === 'easy' && sourceId === 'mistakes') {
      onClearMistake(currentCard.id);
    }
    const ids = orderedDeck.map((q) => q.id).filter((id) => id !== currentCard.id);
    setQueueOrder(ids);
  };

  const cx = 150;
  const cy = 150;
  const maxR = 96;

  const getPoint = (index: number, ratio: number) => {
    const angle = (Math.PI * 2 * index) / AXES.length - Math.PI / 2;
    return {
      x: cx + Math.cos(angle) * maxR * ratio,
      y: cy + Math.sin(angle) * maxR * ratio,
    };
  };

  const ratios = AXES.map((cat) => {
    const stat = categoryStats[cat];
    if (!stat || stat.total === 0) return 0.12;
    return Math.max(0.15, stat.correct / stat.total);
  });

  const dataPolygon = ratios
    .map((r, i) => {
      const p = getPoint(i, r);
      return `${p.x.toFixed(1)},${p.y.toFixed(1)}`;
    })
    .join(' ');

  const totalAnswered = AXES.reduce((sum, c) => sum + (categoryStats[c]?.total ?? 0), 0);
  const totalCorrect = AXES.reduce((sum, c) => sum + (categoryStats[c]?.correct ?? 0), 0);
  const overallAcc = totalAnswered > 0 ? Math.round((totalCorrect / totalAnswered) * 100) : 0;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-3 sm:p-6">
      <div className="w-full max-w-4xl max-h-[90vh] overflow-y-auto rounded-2xl bg-[#0E1A30] border border-white/15 p-5 sm:p-7 space-y-6">
        {/* Header */}
        <div className="flex flex-wrap items-start justify-between gap-4 pb-4 border-b border-white/10">
          <div className="space-y-1">
            <h2 className="text-xl sm:text-2xl font-display font-bold text-white flex items-center gap-2.5">
              <BookOpenCheck className="w-6 h-6 text-[#E5B84B]" />
              {t.studyTitle}
            </h2>
            <p className="text-xs sm:text-sm text-slate-400">{t.studySubtitle}</p>
          </div>
          <div className="flex items-center gap-2">
            <div className="inline-flex p-1 rounded-xl bg-[#060D1C] border border-white/10">
              <button
                onClick={() => setMode('list')}
                className={`min-h-[36px] px-3 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${
                  mode === 'list' ? 'bg-[#E5B84B] text-[#060D1C]' : 'text-slate-300 hover:text-white'
                }`}
              >
                {fc.tabList}
              </button>
              <button
                onClick={() => {
                  setMode('flashcard');
                  if (queueOrder.length === 0) {
                    resetQueueForSource(sourceId);
                  }
                }}
                className={`min-h-[36px] px-3 rounded-lg text-xs font-semibold transition-colors inline-flex items-center gap-1 whitespace-nowrap ${
                  mode === 'flashcard'
                    ? 'bg-[#E5B84B] text-[#060D1C]'
                    : 'text-slate-300 hover:text-white'
                }`}
              >
                <Layers className="w-3.5 h-3.5" />
                {fc.tabFlash}
              </button>
              <button
                onClick={() => setMode('coach')}
                className={`min-h-[36px] px-3 rounded-lg text-xs font-semibold transition-colors inline-flex items-center gap-1 whitespace-nowrap ${
                  mode === 'coach'
                    ? 'bg-cyan-400 text-[#060D1C]'
                    : 'text-cyan-300 hover:text-white'
                }`}
              >
                <Brain className="w-3.5 h-3.5" />
                {coachCopy.tab}
              </button>
            </div>
            <button
              onClick={onClose}
              className="min-h-[42px] min-w-[42px] rounded-xl bg-[#060D1C] border border-white/10 text-slate-400 hover:text-white flex items-center justify-center shrink-0"
              aria-label={t.close}
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left: 8-Axis Radar Mastery Chart */}
          <div className="lg:col-span-5 rounded-2xl bg-[#060D1C] border border-white/10 p-5 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-display font-bold text-sm text-white">{t.radarTitle}</h3>
              <span className="font-mono-num text-xs text-[#F2C964] font-semibold">
                {t.accuracyLabel}: {overallAcc}%
              </span>
            </div>

            <div className="w-full max-w-[300px] mx-auto">
              <svg viewBox="0 0 300 300" className="w-full h-auto" role="img" aria-label={t.radarTitle}>
                {[0.25, 0.5, 0.75, 1].map((ring) => (
                  <polygon
                    key={ring}
                    points={AXES.map((_, i) => {
                      const p = getPoint(i, ring);
                      return `${p.x.toFixed(1)},${p.y.toFixed(1)}`;
                    }).join(' ')}
                    fill="none"
                    stroke="rgba(255,255,255,0.1)"
                    strokeWidth="1"
                  />
                ))}
                {AXES.map((_, i) => {
                  const p = getPoint(i, 1);
                  return (
                    <line
                      key={i}
                      x1={cx}
                      y1={cy}
                      x2={p.x}
                      y2={p.y}
                      stroke="rgba(255,255,255,0.08)"
                      strokeWidth="1"
                    />
                  );
                })}
                <polygon
                  points={dataPolygon}
                  fill="rgba(229,184,75,0.24)"
                  stroke="#E5B84B"
                  strokeWidth="2"
                />
                {ratios.map((r, i) => {
                  const p = getPoint(i, r);
                  const lbl = getPoint(i, 1.24);
                  return (
                    <g key={AXES[i]}>
                      <circle cx={p.x} cy={p.y} r="3.5" fill="#F2C964" />
                      <text
                        x={lbl.x}
                        y={lbl.y}
                        textAnchor="middle"
                        dominantBaseline="middle"
                        fill="#CBD5E1"
                        fontSize="10"
                        fontWeight="600"
                      >
                        {t.categories[AXES[i]].slice(0, 10)}
                      </text>
                    </g>
                  );
                })}
              </svg>
            </div>

            <div className="grid grid-cols-2 gap-2 pt-2 border-t border-white/8 text-xs">
              {AXES.map((cat) => {
                const s = categoryStats[cat] ?? { correct: 0, total: 0 };
                const pct = s.total > 0 ? Math.round((s.correct / s.total) * 100) : 0;
                return (
                  <div key={cat} className="flex items-center justify-between gap-2 text-slate-300">
                    <span className="truncate">{t.categories[cat]}</span>
                    <span className="font-mono-num text-[#F2C964] shrink-0">
                      {s.total > 0 ? `${pct}%` : '—'}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Right: List View OR Flashcard SRS Mode */}
          <div className="lg:col-span-7 space-y-4">
            {mode === 'list' ? (
              <>
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="text-sm font-display font-bold text-white">
                    {t.mistakesTitle} ({wrongAnswers.length})
                  </div>
                  {wrongAnswers.length > 0 && (
                    <button
                      onClick={onPracticeMistakes}
                      className="min-h-[42px] px-4 rounded-xl bg-[#E5B84B] text-[#060D1C] font-bold text-xs hover:bg-[#F2C964] inline-flex items-center gap-1.5 whitespace-nowrap"
                    >
                      <Play className="w-3.5 h-3.5 fill-current" />
                      {t.practiceMistakes}
                    </button>
                  )}
                </div>

                {wrongAnswers.length === 0 ? (
                  <div className="rounded-2xl bg-[#060D1C] border border-white/10 p-8 text-center space-y-2">
                    <RotateCcw className="w-8 h-8 text-emerald-400 mx-auto" />
                    <p className="text-sm text-slate-300">{t.noMistakesYet}</p>
                  </div>
                ) : (
                  <div className="space-y-3 max-h-[420px] overflow-y-auto pr-1">
                    {wrongAnswers.map((record) => {
                      const q = record.question;
                      const correctText = q.options[lang][q.correctIndex];
                      return (
                        <div
                          key={q.id}
                          className="rounded-xl bg-[#060D1C] border border-white/10 p-4 space-y-2.5"
                        >
                          <div className="flex items-start justify-between gap-3">
                            <div className="space-y-1">
                              <div className="text-[11px] text-slate-400">
                                {t.categories[q.category]}
                              </div>
                              <div className="text-sm font-semibold text-white leading-snug">
                                {q.text[lang]}
                              </div>
                            </div>
                            <button
                              onClick={() => onClearMistake(q.id)}
                              className="min-h-[34px] px-2.5 rounded-lg border border-emerald-500/35 text-[11px] font-medium text-emerald-300 hover:bg-emerald-500/15 inline-flex items-center gap-1 whitespace-nowrap shrink-0"
                            >
                              <Check className="w-3.5 h-3.5" />
                              {t.clearMistake}
                            </button>
                          </div>
                          <div className="text-xs text-emerald-300 font-medium">
                            {t.correctLabel}: {LETTERS[q.correctIndex]}. {correctText}
                          </div>
                          <p className="text-xs text-slate-400 leading-relaxed">
                            {q.explanation[lang]}
                          </p>
                          <AiExplainCard question={q} lang={lang} isOnline={isOnline} compact />
                        </div>
                      );
                    })}
                  </div>
                )}
              </>
            ) : (
              <div className="space-y-4">
                {/* Deck Selector */}
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <label className="flex items-center gap-2 text-xs text-slate-300">
                    <span className="shrink-0">{fc.sourceLabel}:</span>
                    <select
                      value={sourceId}
                      onChange={(e) => resetQueueForSource(e.target.value)}
                      className="min-h-[38px] rounded-lg bg-[#060D1C] border border-white/15 px-3 text-xs text-white focus:outline-none focus:border-[#E5B84B]"
                    >
                      <option value="mistakes">
                        {fc.sourceMistakes} ({wrongAnswers.length})
                      </option>
                      {packList.map((pack) => (
                        <option key={pack.id} value={pack.id}>
                          {pack.title[lang]} ({pack.questions.length})
                        </option>
                      ))}
                    </select>
                  </label>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setDueOnly((d) => !d);
                        setQueueOrder([]);
                      }}
                      className={`min-h-[34px] px-3 rounded-lg border text-xs font-semibold transition-colors whitespace-nowrap ${
                        dueOnly
                          ? 'border-emerald-400 bg-emerald-500/15 text-emerald-200'
                          : 'border-white/15 bg-[#060D1C] text-slate-300 hover:border-white/30'
                      }`}
                    >
                      {lang === 'vi' ? `Đến hạn SRS (${dueCount})` : `Due SRS (${dueCount})`}
                    </button>
                    <span className="font-mono-num text-xs text-slate-400">
                      {fc.reviewedCount}: <strong className="text-[#F2C964]">{reviewedSession}</strong>
                    </span>
                  </div>
                </div>

                {/* Hands-Free Audio Flashcard Study Bar */}
                {currentCard && (
                  <div className="flex flex-wrap items-center justify-between gap-2.5 rounded-xl border border-emerald-400/25 bg-emerald-500/10 px-3.5 py-2.5">
                    <div className="flex items-center gap-2.5">
                      <button
                        type="button"
                        onClick={() => {
                          if (audioAutoPlay) {
                            stopAudioStudy();
                          } else {
                            voiceNarrator.unlockSpeaker();
                            setAudioAutoPlay(true);
                          }
                        }}
                        className={`inline-flex min-h-[36px] items-center gap-1.5 whitespace-nowrap rounded-lg px-3 py-1.5 text-xs font-bold transition ${
                          audioAutoPlay
                            ? 'bg-emerald-400 text-[#060D1C]'
                            : 'bg-[#060D1C] text-emerald-300 border border-emerald-400/40 hover:bg-emerald-500/20'
                        }`}
                      >
                        {audioAutoPlay ? (
                          <>
                            <Pause className="h-3.5 w-3.5" />
                            {lang === 'vi' ? 'Tạm dừng Nghe' : 'Pause Audio'}
                          </>
                        ) : (
                          <>
                            <Headphones className="h-3.5 w-3.5" />
                            {lang === 'vi' ? 'Nghe Ôn Rảnh Tay' : 'Hands-Free Audio'}
                          </>
                        )}
                      </button>

                      {audioAutoPlay && (
                        <button
                          type="button"
                          onClick={() => handleSrsRate('good')}
                          className="inline-flex min-h-[34px] items-center gap-1 rounded-lg border border-white/15 bg-[#060D1C] px-2.5 py-1 text-xs font-semibold text-slate-200 hover:bg-white/10"
                          title="Skip"
                        >
                          <SkipForward className="h-3.5 w-3.5" />
                        </button>
                      )}

                      <span className="text-xs text-emerald-200">
                        {audioAutoPlay
                          ? audioPhase === 'answer'
                            ? lang === 'vi'
                              ? 'Đang đọc đáp án & giải thích...'
                              : 'Reading answer & explanation...'
                            : audioCountdown !== null
                              ? lang === 'vi'
                                ? `Suy nghĩ (${audioCountdown}s)...`
                                : `Think (${audioCountdown}s)...`
                              : lang === 'vi'
                                ? 'Đang đọc câu hỏi...'
                                : 'Reading question...'
                          : lang === 'vi'
                            ? 'Tự đọc câu hỏi → đếm ngược → lật đáp án'
                            : 'Auto-read question → pause → flip answer'}
                      </span>
                    </div>

                    <div className="flex items-center gap-1 text-[11px]">
                      {([3, 4, 6] as const).map((sec) => (
                        <button
                          key={sec}
                          type="button"
                          onClick={() => setThinkDelaySec(sec)}
                          className={`font-mono-num rounded-md px-2 py-1 font-bold transition ${
                            thinkDelaySec === sec
                              ? 'bg-emerald-400 text-[#060D1C]'
                              : 'bg-[#060D1C] text-slate-400 hover:text-white'
                          }`}
                        >
                          {sec}s
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {/* Hands-Free Audio Flashcard Study Bar */}
                {currentCard && (
                  <div className="flex flex-wrap items-center justify-between gap-2.5 rounded-xl border border-emerald-400/25 bg-emerald-500/10 px-3.5 py-2.5">
                    <div className="flex items-center gap-2.5">
                      <button
                        type="button"
                        onClick={() => {
                          if (audioAutoPlay) {
                            stopAudioStudy();
                          } else {
                            voiceNarrator.unlockSpeaker();
                            setAudioAutoPlay(true);
                          }
                        }}
                        className={`inline-flex min-h-[36px] items-center gap-1.5 whitespace-nowrap rounded-lg px-3 py-1.5 text-xs font-bold transition ${
                          audioAutoPlay
                            ? 'bg-emerald-400 text-[#060D1C]'
                            : 'bg-[#060D1C] text-emerald-300 border border-emerald-400/40 hover:bg-emerald-500/20'
                        }`}
                      >
                        {audioAutoPlay ? (
                          <>
                            <Pause className="h-3.5 w-3.5" />
                            {lang === 'vi' ? 'Tạm dừng Nghe' : 'Pause Audio'}
                          </>
                        ) : (
                          <>
                            <Headphones className="h-3.5 w-3.5" />
                            {lang === 'vi' ? 'Nghe Ôn Rảnh Tay' : 'Hands-Free Audio'}
                          </>
                        )}
                      </button>

                      {audioAutoPlay && (
                        <button
                          type="button"
                          onClick={() => handleSrsRate('good')}
                          className="inline-flex min-h-[34px] items-center gap-1 rounded-lg border border-white/15 bg-[#060D1C] px-2.5 py-1 text-xs font-semibold text-slate-200 hover:bg-white/10"
                          title="Skip"
                        >
                          <SkipForward className="h-3.5 w-3.5" />
                        </button>
                      )}

                      <span className="text-xs text-emerald-200">
                        {audioAutoPlay
                          ? audioPhase === 'answer'
                            ? lang === 'vi'
                              ? 'Đang đọc đáp án & giải thích...'
                              : 'Reading answer & explanation...'
                            : audioCountdown !== null
                              ? lang === 'vi'
                                ? `Suy nghĩ (${audioCountdown}s)...`
                                : `Think (${audioCountdown}s)...`
                              : lang === 'vi'
                                ? 'Đang đọc câu hỏi...'
                                : 'Reading question...'
                          : lang === 'vi'
                            ? 'Tự đọc câu hỏi → đếm ngược → lật đáp án'
                            : 'Auto-read question → pause → flip answer'}
                      </span>
                    </div>

                    <div className="flex items-center gap-1 text-[11px]">
                      {([3, 4, 6] as const).map((sec) => (
                        <button
                          key={sec}
                          type="button"
                          onClick={() => setThinkDelaySec(sec)}
                          className={`font-mono-num rounded-md px-2 py-1 font-bold transition ${
                            thinkDelaySec === sec
                              ? 'bg-emerald-400 text-[#060D1C]'
                              : 'bg-[#060D1C] text-slate-400 hover:text-white'
                          }`}
                        >
                          {sec}s
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {!currentCard ? (
                  <div className="rounded-2xl bg-[#060D1C] border border-white/10 p-8 text-center space-y-4">
                    <Sparkles className="w-8 h-8 text-[#E5B84B] mx-auto" />
                    <p className="text-sm font-semibold text-white">{fc.doneTitle}</p>
                    {rawDeckQuestions.length > 0 && (
                      <button
                        onClick={() => {
                          setDueOnly(false);
                          resetQueueForSource(sourceId);
                        }}
                        className="min-h-[40px] px-4 rounded-xl bg-[#E5B84B] text-[#060D1C] font-bold text-xs hover:bg-[#F2C964]"
                      >
                        {fc.restartBtn}
                      </button>
                    )}
                  </div>
                ) : (
                  <div className="space-y-4">
                    <div
                      onClick={() => {
                        soundEngine.playClick();
                        setFlipped((f) => !f);
                      }}
                      role="button"
                      tabIndex={0}
                      onKeyDown={(e) => {
                        if (e.key === ' ' || e.key === 'Enter') {
                          e.preventDefault();
                          setFlipped((f) => !f);
                        }
                      }}
                      className="rounded-2xl bg-[#060D1C] border border-[#E5B84B]/35 hover:border-[#E5B84B]/70 p-6 min-h-[270px] flex flex-col justify-between gap-4 cursor-pointer transition-colors"
                    >
                      <div className="flex items-center justify-between text-xs text-slate-400">
                        <span>{t.categories[currentCard.category]}</span>
                        <span className="font-mono-num">
                          {srsMap[currentCard.id]
                            ? `SRS ${srsMap[currentCard.id].intervalDays}d · `
                            : ''}
                          {orderedDeck.length} left
                        </span>
                      </div>

                      {!flipped ? (
                        <div className="space-y-4">
                          <h3 className="font-display font-bold text-lg text-white leading-snug">
                            {currentCard.text[lang]}
                          </h3>
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs text-slate-300">
                            {currentCard.options[lang].map((opt, idx) => (
                              <div
                                key={idx}
                                className="rounded-lg bg-[#0E1A30] border border-white/10 px-3 py-2"
                              >
                                <span className="font-mono-num text-[#F2C964] font-bold mr-1.5">
                                  {LETTERS[idx]}.
                                </span>
                                {opt}
                              </div>
                            ))}
                          </div>
                        </div>
                      ) : (
                        <div className="space-y-3">
                          <div className="text-xs font-semibold text-emerald-400">
                            {t.correctLabel}: {LETTERS[currentCard.correctIndex]}.{' '}
                            {currentCard.options[lang][currentCard.correctIndex]}
                          </div>
                          <p className="text-sm text-slate-200 leading-relaxed">
                            {currentCard.explanation[lang]}
                          </p>
                          <div onClick={(e) => e.stopPropagation()}>
                            <AiExplainCard
                              question={currentCard}
                              lang={lang}
                              isOnline={isOnline}
                              compact
                            />
                          </div>
                        </div>
                      )}

                      <div className="text-[11px] text-slate-400 text-center pt-2 border-t border-white/8">
                        {fc.tapToFlip}
                      </div>
                    </div>

                    <div className="grid grid-cols-3 gap-2.5">
                      <button
                        type="button"
                        onClick={() => handleSrsRate('hard')}
                        className="min-h-[44px] rounded-xl bg-rose-500/12 border border-rose-400/40 text-xs font-bold text-rose-200 hover:bg-rose-500/20"
                      >
                        {lang === 'vi' ? 'Khó · 1 ngày' : 'Hard · 1d'}
                      </button>
                      <button
                        type="button"
                        onClick={() => handleSrsRate('good')}
                        className="min-h-[44px] rounded-xl bg-sky-500/15 border border-sky-400/40 text-xs font-bold text-sky-200 hover:bg-sky-500/25"
                      >
                        {lang === 'vi'
                          ? `Tốt · ${(srsMap[currentCard.id]?.intervalDays ?? 0) >= 3 ? '7' : '3'} ngày`
                          : `Good · ${(srsMap[currentCard.id]?.intervalDays ?? 0) >= 3 ? '7' : '3'}d`}
                      </button>
                      <button
                        type="button"
                        onClick={() => handleSrsRate('easy')}
                        className="min-h-[44px] rounded-xl bg-emerald-500 text-[#060D1C] text-xs font-bold hover:bg-emerald-400 transition-colors"
                      >
                        {lang === 'vi'
                          ? `Dễ · ${(srsMap[currentCard.id]?.intervalDays ?? 0) >= 7 ? '14' : '7'} ngày`
                          : `Easy · ${(srsMap[currentCard.id]?.intervalDays ?? 0) >= 7 ? '14' : '7'}d`}
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )}

            {mode === 'coach' && (
              <div className="space-y-4">
                <div className="rounded-2xl bg-[#060D1C] border border-cyan-400/30 p-5 space-y-3">
                  <div className="flex items-center gap-2 text-cyan-300 text-sm font-display font-bold">
                    <Brain className="w-5 h-5" />
                    <span>{coachCopy.title}</span>
                  </div>
                  <p className="text-xs text-slate-300 leading-relaxed">{coachCopy.desc}</p>
                  {!isOnline ? (
                    <p className="text-xs text-amber-300">{coachCopy.offlineHint}</p>
                  ) : (
                    <button
                      type="button"
                      disabled={coachLoading}
                      onClick={() => void handleRunAiCoach()}
                      className="min-h-[44px] px-4 rounded-xl bg-gradient-to-r from-cyan-400 to-[#E5B84B] text-[#060D1C] font-bold text-xs inline-flex items-center gap-2 hover:brightness-110 disabled:opacity-60"
                    >
                      {coachLoading ? (
                        <>
                          <Loader2 className="w-4 h-4 animate-spin" />
                          <span>{coachCopy.loading}</span>
                        </>
                      ) : (
                        <>
                          <Sparkles className="w-4 h-4" />
                          <span>{coachCopy.btn}</span>
                        </>
                      )}
                    </button>
                  )}
                  {coachError && (
                    <p className="text-xs text-rose-300">{coachError}</p>
                  )}
                </div>

                {coachResult && (
                  <div className="space-y-3">
                    <div className="rounded-2xl bg-[#060D1C] border border-white/12 p-4 space-y-2">
                      <p className="text-sm text-slate-100 leading-relaxed">{coachResult.summary}</p>
                    </div>

                    <div className="grid gap-2.5">
                      {coachResult.weaknessTips.map((tip, idx) => (
                        <div
                          key={`${tip.category}-${idx}`}
                          className="rounded-xl bg-[#060D1C] border border-white/10 p-3.5 space-y-1.5"
                        >
                          <div className="text-xs font-bold text-[#F2C964]">
                            {t.categories[tip.category]}
                          </div>
                          <p className="text-xs text-slate-200 leading-relaxed">{tip.advice}</p>
                          <p className="text-[11px] text-cyan-300">
                            <strong>{coachCopy.mnemonic}:</strong> {tip.mnemonic}
                          </p>
                        </div>
                      ))}
                    </div>

                    {onPlayCoachPack && coachResult.practicePack && (
                      <button
                        type="button"
                        onClick={() => {
                          onPlayCoachPack(coachResult.practicePack);
                          onClose();
                        }}
                        className="w-full min-h-[48px] rounded-xl bg-[#E5B84B] text-[#060D1C] font-bold text-sm hover:bg-[#F2C964] inline-flex items-center justify-center gap-2"
                      >
                        <Play className="w-4 h-4 fill-current" />
                        <span>
                          {coachCopy.playDrill} · {coachResult.practicePack.title[lang]}
                        </span>
                      </button>
                    )}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
