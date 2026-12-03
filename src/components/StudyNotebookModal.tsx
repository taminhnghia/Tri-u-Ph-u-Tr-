import React from 'react';
import { BookOpenCheck, Check, Play, RotateCcw, X } from 'lucide-react';
import { AiExplainCard } from './AiExplainCard.tsx';
import { TRANSLATIONS } from '../data/i18n.ts';
import type {
  CategoryMasteryStat,
  Language,
  QuestionCategory,
  WrongAnswerRecord,
} from '../types/game.ts';

interface StudyNotebookModalProps {
  lang: Language;
  isOnline: boolean;
  wrongAnswers: WrongAnswerRecord[];
  categoryStats: Record<QuestionCategory, CategoryMasteryStat>;
  onClose: () => void;
  onPracticeMistakes: () => void;
  onClearMistake: (questionId: string) => void;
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

export const StudyNotebookModal: React.FC<StudyNotebookModalProps> = ({
  lang,
  isOnline,
  wrongAnswers,
  categoryStats,
  onClose,
  onPracticeMistakes,
  onClearMistake,
}) => {
  const t = TRANSLATIONS[lang];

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
        <div className="flex items-start justify-between gap-4 pb-4 border-b border-white/10">
          <div className="space-y-1">
            <h2 className="text-xl sm:text-2xl font-display font-bold text-white flex items-center gap-2.5">
              <BookOpenCheck className="w-6 h-6 text-[#E5B84B]" />
              {t.studyTitle}
            </h2>
            <p className="text-xs sm:text-sm text-slate-400">{t.studySubtitle}</p>
          </div>
          <button
            onClick={onClose}
            className="min-h-[42px] min-w-[42px] rounded-xl bg-[#060D1C] border border-white/10 text-slate-400 hover:text-white flex items-center justify-center shrink-0"
            aria-label={t.close}
          >
            <X className="w-5 h-5" />
          </button>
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

          {/* Right: Missed Questions Vault */}
          <div className="lg:col-span-7 space-y-4">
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
          </div>
        </div>
      </div>
    </div>
  );
};
