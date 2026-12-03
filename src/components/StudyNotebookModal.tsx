import React, { useMemo, useState } from 'react';
import { BookOpenCheck, Check, Layers, Play, RotateCcw, Sparkles, X } from 'lucide-react';
import { AiExplainCard } from './AiExplainCard.tsx';
import { TRANSLATIONS } from '../data/i18n.ts';
import { soundEngine } from '../lib/soundEngine.ts';
import type {
  CategoryMasteryStat,
  Language,
  Question,
  QuestionCategory,
  QuestionPackFull,
  WrongAnswerRecord,
} from '../types/game.ts';

interface StudyNotebookModalProps {
  lang: Language;
  isOnline: boolean;
  wrongAnswers: WrongAnswerRecord[];
  offlinePacks: Record<string, QuestionPackFull>;
  categoryStats: Record<QuestionCategory, CategoryMasteryStat>;
  onClose: () => void;
  onPracticeMistakes: () => void;
  onClearMistake: (questionId: string) => void;
  onFlashcardReviewed: () => void;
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
  onClose,
  onPracticeMistakes,
  onClearMistake,
  onFlashcardReviewed,
}) => {
  const t = TRANSLATIONS[lang];
  const fc = FLASH_COPY[lang];
  const [mode, setMode] = useState<'list' | 'flashcard'>('list');
  const [sourceId, setSourceId] = useState<string>(
    wrongAnswers.length > 0 ? 'mistakes' : 'core-classic'
  );
  const [flipped, setFlipped] = useState(false);
  const [queueOrder, setQueueOrder] = useState<string[]>([]);
  const [reviewedSession, setReviewedSession] = useState(0);

  const packList = useMemo(() => Object.values(offlinePacks), [offlinePacks]);

  const activeDeckQuestions: Question[] = useMemo(() => {
    if (sourceId === 'mistakes') {
      return wrongAnswers.map((r) => r.question);
    }
    return offlinePacks[sourceId]?.questions ?? [];
  }, [sourceId, wrongAnswers, offlinePacks]);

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

  const handleAgain = () => {
    if (!currentCard) return;
    soundEngine.playClick();
    setFlipped(false);
    const ids = orderedDeck.map((q) => q.id);
    if (ids.length > 1) {
      setQueueOrder([...ids.slice(1), ids[0]]);
    }
  };

  const handleMastered = () => {
    if (!currentCard) return;
    soundEngine.playCorrect();
    setFlipped(false);
    setReviewedSession((n) => n + 1);
    onFlashcardReviewed();
    if (sourceId === 'mistakes') {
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

                  <span className="font-mono-num text-xs text-slate-400">
                    {fc.reviewedCount}: <strong className="text-[#F2C964]">{reviewedSession}</strong>
                  </span>
                </div>

                {!currentCard ? (
                  <div className="rounded-2xl bg-[#060D1C] border border-white/10 p-8 text-center space-y-4">
                    <Sparkles className="w-8 h-8 text-[#E5B84B] mx-auto" />
                    <p className="text-sm font-semibold text-white">{fc.doneTitle}</p>
                    {activeDeckQuestions.length > 0 && (
                      <button
                        onClick={() => resetQueueForSource(sourceId)}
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

                    <div className="flex items-center justify-between gap-3">
                      <button
                        onClick={handleAgain}
                        className="flex-1 min-h-[44px] rounded-xl bg-[#060D1C] border border-white/15 text-xs font-semibold text-slate-200 hover:border-white/35"
                      >
                        {fc.againBtn}
                      </button>
                      <button
                        onClick={handleMastered}
                        className="flex-1 min-h-[44px] rounded-xl bg-emerald-500 text-[#060D1C] text-xs font-bold hover:bg-emerald-400 transition-colors"
                      >
                        {fc.masteredBtn}
                      </button>
                    </div>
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
