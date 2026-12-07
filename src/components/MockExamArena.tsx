import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  Check,
  ChevronLeft,
  ChevronRight,
  Clock,
  Download,
  FileSpreadsheet,
  Flag,
  GraduationCap,
  RotateCcw,
  Send,
  X,
} from 'lucide-react';
import { ConfettiBurst } from './ConfettiBurst.tsx';
import { QuestionVisual } from './QuestionVisual.tsx';
import { TRANSLATIONS } from '../data/i18n.ts';
import {
  clearRunCheckpoint,
  saveRunCheckpoint,
  type ExamRunCheckpoint,
} from '../lib/offlineStorage.ts';
import { soundEngine } from '../lib/soundEngine.ts';
import { downloadOrShareWinnerCard } from '../lib/winnerCardGenerator.ts';
import type { Language, Question, QuestionCategory } from '../types/game.ts';

interface MockExamArenaProps {
  lang: Language;
  questionPool: Question[];
  playerName: string;
  resumeCheckpoint?: ExamRunCheckpoint | null;
  liteMode?: boolean;
  onQuestionResult?: (question: Question, isCorrect: boolean, chosenIndex: number) => void;
  onComplete: (result: {
    score10: number;
    correctCount: number;
    totalQuestions: number;
    elapsedSec: number;
    goldEarned: number;
    xpEarned: number;
    categoryLabel: string;
  }) => void;
  onExit: () => void;
}

const OPTION_LETTERS = ['A', 'B', 'C', 'D'] as const;
const COUNT_OPTIONS = [10, 20, 30, 50] as const;
const TIME_OPTIONS = [0, 5, 10, 20, 30] as const; // 0 = untimed, else minutes
const ALL_CATEGORIES: (QuestionCategory | 'all')[] = [
  'all',
  'science',
  'history',
  'geography',
  'culture',
  'technology',
  'sports',
  'nature',
  'literature',
];

function formatClock(sec: number): string {
  const m = Math.floor(Math.max(0, sec) / 60);
  const s = Math.max(0, sec) % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

function getLetterGrade(score10: number): string {
  if (score10 >= 9.0) return 'A+';
  if (score10 >= 8.0) return 'A';
  if (score10 >= 6.5) return 'B';
  if (score10 >= 5.0) return 'C';
  return 'D';
}

export const MockExamArena: React.FC<MockExamArenaProps> = ({
  lang,
  questionPool,
  playerName,
  resumeCheckpoint = null,
  liteMode = false,
  onQuestionResult,
  onComplete,
  onExit,
}) => {
  const t = TRANSLATIONS[lang];
  const [phase, setPhase] = useState<'setup' | 'exam' | 'report'>(() =>
    resumeCheckpoint && resumeCheckpoint.examQuestions.length > 0 ? 'exam' : 'setup'
  );
  const [questionCount, setQuestionCount] = useState<(typeof COUNT_OPTIONS)[number]>(20);
  const [timeMinutes, setTimeMinutes] = useState<(typeof TIME_OPTIONS)[number]>(
    () => resumeCheckpoint?.timeMinutes ?? 10
  );
  const [selectedCat, setSelectedCat] = useState<QuestionCategory | 'all'>(
    () => resumeCheckpoint?.selectedCat ?? 'all'
  );

  const [examQuestions, setExamQuestions] = useState<Question[]>(
    () => resumeCheckpoint?.examQuestions ?? []
  );
  const [currentIdx, setCurrentIdx] = useState(() =>
    resumeCheckpoint
      ? Math.min(resumeCheckpoint.currentIdx, Math.max(0, resumeCheckpoint.examQuestions.length - 1))
      : 0
  );
  const [answers, setAnswers] = useState<Record<number, number>>(
    () => resumeCheckpoint?.answers ?? {}
  );
  const [flagged, setFlagged] = useState<Record<number, boolean>>(
    () => resumeCheckpoint?.flagged ?? {}
  );
  const [remainingSec, setRemainingSec] = useState(() => resumeCheckpoint?.remainingSec ?? 600);
  const [elapsedSec, setElapsedSec] = useState(() => resumeCheckpoint?.elapsedSec ?? 0);
  const [confirmSubmit, setConfirmSubmit] = useState(false);
  const [reviewFilter, setReviewFilter] = useState<'all' | 'wrong' | 'flagged'>('all');
  const startMsRef = useRef<number>(Date.now() - (resumeCheckpoint?.elapsedSec ?? 0) * 1000);
  const submittedRef = useRef(false);

  // Auto-save exam checkpoint during active exam (clears on submit)
  useEffect(() => {
    if (phase === 'report') {
      clearRunCheckpoint('exam');
      return;
    }
    if (phase === 'exam' && examQuestions.length > 0) {
      saveRunCheckpoint({
        type: 'exam',
        savedAt: Date.now(),
        examQuestions,
        currentIdx,
        answers,
        flagged,
        remainingSec,
        elapsedSec: Math.max(0, Math.round((Date.now() - startMsRef.current) / 1000)),
        timeMinutes,
        selectedCat,
      });
    }
  }, [phase, examQuestions, currentIdx, answers, flagged, remainingSec, timeMinutes, selectedCat]);

  const startExam = () => {
    soundEngine.playClick();
    const filtered =
      selectedCat === 'all'
        ? questionPool
        : questionPool.filter((q) => q.category === selectedCat);
    const base = filtered.length >= questionCount ? filtered : questionPool;
    const shuffled = [...base].sort(() => Math.random() - 0.5).slice(0, Math.min(questionCount, base.length));

    setExamQuestions(shuffled);
    setCurrentIdx(0);
    setAnswers({});
    setFlagged({});
    setConfirmSubmit(false);
    setReviewFilter('all');
    setRemainingSec(timeMinutes * 60);
    setElapsedSec(0);
    startMsRef.current = Date.now();
    submittedRef.current = false;
    setPhase('exam');
  };

  const handleSubmitExam = useCallback(() => {
    if (submittedRef.current || examQuestions.length === 0) return;
    submittedRef.current = true;
    clearRunCheckpoint('exam');
    const spent = Math.max(1, Math.round((Date.now() - startMsRef.current) / 1000));
    setElapsedSec(spent);
    setConfirmSubmit(false);
    setPhase('report');

    let correctCount = 0;
    examQuestions.forEach((q, idx) => {
      const picked = answers[idx];
      const ok = picked === q.correctIndex;
      if (ok) correctCount += 1;
      if (picked !== undefined) {
        onQuestionResult?.(q, ok, picked);
      }
    });

    const score10 = Number(((correctCount / examQuestions.length) * 10).toFixed(2));
    const goldEarned = Math.max(80, correctCount * 18 + (score10 >= 8 ? 160 : 40));
    const xpEarned = Math.max(70, correctCount * 14 + (score10 >= 8 ? 120 : 30));
    if (score10 >= 8) soundEngine.playVictory();
    else soundEngine.playMilestone();

    onComplete({
      score10,
      correctCount,
      totalQuestions: examQuestions.length,
      elapsedSec: spent,
      goldEarned,
      xpEarned,
      categoryLabel: selectedCat === 'all' ? t.allCategories : t.categories[selectedCat],
    });
  }, [answers, examQuestions, onComplete, onQuestionResult, selectedCat, t.allCategories, t.categories]);

  // Countdown or elapsed timer during exam
  useEffect(() => {
    if (phase !== 'exam') return;
    const id = setInterval(() => {
      if (timeMinutes > 0) {
        setRemainingSec((prev) => {
          if (prev <= 1) {
            handleSubmitExam();
            return 0;
          }
          return prev - 1;
        });
      } else {
        setElapsedSec((prev) => prev + 1);
      }
    }, 1000);
    return () => clearInterval(id);
  }, [phase, timeMinutes, handleSubmitExam]);

  // Keyboard shortcuts during exam
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (phase !== 'exam') return;
      const k = e.key.toLowerCase();
      const map: Record<string, number> = { '1': 0, a: 0, '2': 1, b: 1, '3': 2, c: 2, '4': 3, d: 3 };
      if (k in map) {
        e.preventDefault();
        soundEngine.playClick();
        setAnswers((prev) => ({ ...prev, [currentIdx]: map[k] }));
      } else if (e.key === 'ArrowRight' && currentIdx < examQuestions.length - 1) {
        e.preventDefault();
        setCurrentIdx((i) => i + 1);
      } else if (e.key === 'ArrowLeft' && currentIdx > 0) {
        e.preventDefault();
        setCurrentIdx((i) => i - 1);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [phase, currentIdx, examQuestions.length]);

  const currentQuestion = examQuestions[currentIdx] ?? null;
  const answeredCount = Object.keys(answers).length;

  const reportStats = useMemo(() => {
    let correct = 0;
    const byCategory: Partial<Record<QuestionCategory, { correct: number; total: number }>> = {};
    examQuestions.forEach((q, idx) => {
      const ok = answers[idx] === q.correctIndex;
      if (ok) correct += 1;
      const slot = byCategory[q.category] ?? { correct: 0, total: 0 };
      slot.total += 1;
      if (ok) slot.correct += 1;
      byCategory[q.category] = slot;
    });
    const total = Math.max(1, examQuestions.length);
    const score10 = Number(((correct / total) * 10).toFixed(2));
    const accuracyPct = Math.round((correct / total) * 100);
    return { correct, total, score10, accuracyPct, grade: getLetterGrade(score10), byCategory };
  }, [examQuestions, answers]);

  const exportExamCsv = () => {
    const esc = (v: string) => `"${v.replace(/"/g, '""')}"`;
    const metaHeader = [
      `Candidate,${esc(playerName)}`,
      `Date,${new Date().toISOString().slice(0, 16).replace('T', ' ')}`,
      `Score (10-pt),${reportStats.score10}/10 (${reportStats.grade})`,
      `Correct,${reportStats.correct}/${reportStats.total} (${reportStats.accuracyPct}%)`,
      `Time,${formatClock(elapsedSec)}`,
      '',
    ];
    const tableHeader = 'No,Category,Question,Your Answer,Correct Answer,Result,Explanation';
    const rows = examQuestions.map((q, idx) => {
      const picked = answers[idx];
      const userAns = picked !== undefined ? `${OPTION_LETTERS[picked]}: ${q.options[lang][picked]}` : 'Unanswered';
      const rightAns = `${OPTION_LETTERS[q.correctIndex]}: ${q.options[lang][q.correctIndex]}`;
      const ok = picked === q.correctIndex ? 'CORRECT' : 'WRONG';
      return [
        String(idx + 1),
        esc(t.categories[q.category]),
        esc(q.text[lang]),
        esc(userAns),
        esc(rightAns),
        ok,
        esc(q.explanation[lang]),
      ].join(',');
    });
    const csv = '\uFEFF' + [...metaHeader, tableHeader, ...rows].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `trieuphu-mock-exam-${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const reviewItems = useMemo(() => {
    return examQuestions
      .map((q, idx) => ({ q, idx, picked: answers[idx], isFlagged: Boolean(flagged[idx]) }))
      .filter((item) => {
        if (reviewFilter === 'wrong') return item.picked !== item.q.correctIndex;
        if (reviewFilter === 'flagged') return item.isFlagged;
        return true;
      });
  }, [examQuestions, answers, flagged, reviewFilter]);

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-6">
      <ConfettiBurst active={phase === 'report' && reportStats.score10 >= 8} liteMode={liteMode} />

      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-white/10">
        <button
          type="button"
          onClick={onExit}
          className="min-h-[42px] px-4 rounded-xl border border-white/15 bg-[#0E1A30] hover:bg-white/10 text-sm font-semibold text-slate-200 inline-flex items-center gap-2 whitespace-nowrap shrink-0"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>{lang === 'vi' ? 'Về sảnh chính' : 'Back to Hub'}</span>
        </button>

        <div className="flex items-center gap-2.5">
          <GraduationCap className="w-5 h-5 text-[#E5B84B]" />
          <h1 className="font-display text-lg sm:text-2xl font-extrabold text-white">
            {lang === 'vi'
              ? 'Phòng Thi Thử & Chấm Điểm Thang 10'
              : lang === 'ja'
                ? '模擬試験＆スコア分析室'
                : lang === 'es'
                  ? 'Sala de Examen Simulado'
                  : 'Mock Exam Hall & Score Report'}
          </h1>
        </div>

        {phase === 'exam' && (
          <div className="flex items-center gap-2">
            <span
              className={`font-mono-num text-sm font-bold px-3.5 py-2 rounded-xl border inline-flex items-center gap-1.5 ${
                timeMinutes > 0 && remainingSec <= 60
                  ? 'border-rose-500/60 bg-rose-500/15 text-rose-300'
                  : 'border-white/15 bg-[#0E1A30] text-[#F2C964]'
              }`}
            >
              <Clock className="w-4 h-4" />
              {timeMinutes > 0 ? formatClock(remainingSec) : formatClock(elapsedSec)}
            </span>
            <button
              type="button"
              onClick={() => {
                if (answeredCount < examQuestions.length) setConfirmSubmit(true);
                else handleSubmitExam();
              }}
              className="min-h-[42px] px-4 rounded-xl bg-[#E5B84B] hover:bg-[#F2C964] text-[#060D1C] font-bold text-xs sm:text-sm inline-flex items-center gap-1.5 whitespace-nowrap shrink-0"
            >
              <Send className="w-4 h-4" />
              <span>{lang === 'vi' ? 'Nộp bài' : 'Submit Exam'}</span>
            </button>
          </div>
        )}
      </div>

      {/* SETUP PHASE */}
      {phase === 'setup' && (
        <div className="rounded-3xl border border-white/15 bg-[#0E1A30] p-6 sm:p-8 space-y-6">
          <div className="space-y-2 max-w-2xl">
            <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-white">
              {lang === 'vi'
                ? 'Thiết lập đề thi thử tổng hợp & xuất bảng điểm CSV / PNG'
                : 'Configure Your Timed Mock Exam & Export CSV / Certificate'}
            </h2>
            <p className="text-sm text-slate-300 leading-relaxed">
              {lang === 'vi'
                ? 'Làm bài liền mạch như phòng thi thật: gắn cờ câu phân vân, chuyển câu tự do, chấm điểm thang 10 ngay khi nộp bài và tải về file CSV đầy đủ lời giải.'
                : 'Practice under real exam conditions with a full question navigator, review flags, instant 10-point grading, and downloadable CSV + PNG score reports.'}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Number of questions */}
            <div className="space-y-2.5">
              <label className="text-xs font-semibold text-slate-300 block">
                {lang === 'vi' ? 'Số lượng câu hỏi' : 'Exam Length'}
              </label>
              <div className="grid grid-cols-4 gap-2">
                {COUNT_OPTIONS.map((cnt) => (
                  <button
                    key={cnt}
                    type="button"
                    onClick={() => setQuestionCount(cnt)}
                    className={`min-h-[44px] rounded-xl font-mono-num text-sm font-bold border transition-colors ${
                      questionCount === cnt
                        ? 'bg-[#E5B84B] text-[#060D1C] border-[#E5B84B]'
                        : 'bg-[#060D1C] text-slate-300 border-white/10 hover:border-white/25'
                    }`}
                  >
                    {cnt}
                  </button>
                ))}
              </div>
            </div>

            {/* Time limit */}
            <div className="space-y-2.5">
              <label className="text-xs font-semibold text-slate-300 block">
                {lang === 'vi' ? 'Thời gian làm bài' : 'Time Limit'}
              </label>
              <div className="grid grid-cols-5 gap-2">
                {TIME_OPTIONS.map((min) => (
                  <button
                    key={min}
                    type="button"
                    onClick={() => setTimeMinutes(min)}
                    className={`min-h-[44px] rounded-xl font-mono-num text-xs sm:text-sm font-bold border transition-colors whitespace-nowrap ${
                      timeMinutes === min
                        ? 'bg-[#E5B84B] text-[#060D1C] border-[#E5B84B]'
                        : 'bg-[#060D1C] text-slate-300 border-white/10 hover:border-white/25'
                    }`}
                  >
                    {min === 0 ? '∞' : `${min}m`}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Topic selection */}
          <div className="space-y-2.5">
            <label className="text-xs font-semibold text-slate-300 block">
              {lang === 'vi' ? 'Phạm vi kiến thức' : 'Subject Scope'}
            </label>
            <div className="flex flex-wrap gap-2">
              {ALL_CATEGORIES.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setSelectedCat(cat)}
                  className={`min-h-[38px] px-3.5 rounded-xl text-xs font-semibold border transition-colors whitespace-nowrap ${
                    selectedCat === cat
                      ? 'bg-[#E5B84B] text-[#060D1C] border-[#E5B84B]'
                      : 'bg-[#060D1C] text-slate-300 border-white/10 hover:border-white/25'
                  }`}
                >
                  {cat === 'all' ? t.allCategories : t.categories[cat]}
                </button>
              ))}
            </div>
          </div>

          <button
            type="button"
            onClick={startExam}
            className="min-h-[50px] px-7 rounded-2xl bg-[#E5B84B] hover:bg-[#F2C964] text-[#060D1C] font-display font-extrabold text-base inline-flex items-center gap-2.5 transition-colors whitespace-nowrap"
          >
            <GraduationCap className="w-5 h-5" />
            <span>
              {lang === 'vi'
                ? `Bắt đầu làm bài (${questionCount} câu)`
                : `Start ${questionCount}-Question Exam`}
            </span>
          </button>
        </div>
      )}

      {/* EXAM HALL PHASE */}
      {phase === 'exam' && currentQuestion && (
        <div className="space-y-4">
          {confirmSubmit && (
            <div className="rounded-2xl border border-amber-400/50 bg-amber-950/35 p-4 flex flex-wrap items-center justify-between gap-3">
              <p className="text-xs sm:text-sm text-amber-100">
                {lang === 'vi'
                  ? `Bạn mới trả lời ${answeredCount}/${examQuestions.length} câu. Xác nhận nộp bài và chấm điểm ngay?`
                  : `You have answered ${answeredCount}/${examQuestions.length} questions. Submit and grade now?`}
              </p>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setConfirmSubmit(false)}
                  className="min-h-[38px] px-4 rounded-xl border border-white/15 bg-[#060D1C] text-xs font-semibold text-slate-200 whitespace-nowrap"
                >
                  {lang === 'vi' ? 'Làm tiếp' : 'Keep Working'}
                </button>
                <button
                  type="button"
                  onClick={handleSubmitExam}
                  className="min-h-[38px] px-4 rounded-xl bg-[#E5B84B] text-[#060D1C] text-xs font-bold whitespace-nowrap"
                >
                  {lang === 'vi' ? 'Xác nhận nộp' : 'Confirm Submit'}
                </button>
              </div>
            </div>
          )}

          <div className="grid grid-cols-1 lg:grid-cols-[1fr_280px] gap-6 items-start">
            {/* Active Question Card */}
            <div className="rounded-3xl border border-white/15 bg-[#0E1A30] p-5 sm:p-7 space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="text-xs sm:text-sm font-semibold text-slate-300 flex items-center gap-2">
                  <span className="font-mono-num text-[#F2C964] font-bold">
                    {lang === 'vi' ? `Câu ${currentIdx + 1}/${examQuestions.length}` : `Q${currentIdx + 1}/${examQuestions.length}`}
                  </span>
                  <span className="text-slate-600">·</span>
                  <span>{t.categories[currentQuestion.category]}</span>
                </div>

                <button
                  type="button"
                  onClick={() =>
                    setFlagged((prev) => ({ ...prev, [currentIdx]: !prev[currentIdx] }))
                  }
                  className={`min-h-[38px] px-3 rounded-xl border text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap ${
                    flagged[currentIdx]
                      ? 'border-amber-400 bg-amber-500/20 text-amber-200'
                      : 'border-white/15 bg-[#060D1C] text-slate-300 hover:text-white'
                  }`}
                >
                  <Flag className="w-3.5 h-3.5" />
                  <span>{flagged[currentIdx] ? (lang === 'vi' ? 'Đã gắn cờ' : 'Flagged') : (lang === 'vi' ? 'Gắn cờ xem lại' : 'Flag')}</span>
                </button>
              </div>

              {currentQuestion.visual && <QuestionVisual visual={currentQuestion.visual} lang={lang} />}

              <h2 className="font-display text-lg sm:text-2xl font-bold text-white leading-snug">
                {currentQuestion.text[lang]}
              </h2>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {currentQuestion.options[lang].map((opt, idx) => {
                  const isPicked = answers[currentIdx] === idx;
                  return (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => {
                        soundEngine.playClick();
                        setAnswers((prev) => ({ ...prev, [currentIdx]: idx }));
                      }}
                      className={`min-h-[54px] px-4 py-3 rounded-2xl border text-left transition-all flex items-center gap-3 ${
                        isPicked
                          ? 'border-[#E5B84B] bg-[#E5B84B]/18 text-white'
                          : 'border-white/12 bg-[#060D1C]/80 text-slate-200 hover:border-white/30'
                      }`}
                    >
                      <span
                        className={`w-8 h-8 rounded-lg font-mono-num font-bold text-xs flex items-center justify-center shrink-0 ${
                          isPicked ? 'bg-[#E5B84B] text-[#060D1C]' : 'bg-white/10 text-[#F2C964]'
                        }`}
                      >
                        {OPTION_LETTERS[idx]}
                      </span>
                      <span className="text-sm sm:text-base font-medium">{opt}</span>
                    </button>
                  );
                })}
              </div>

              <div className="flex items-center justify-between pt-2 border-t border-white/10">
                <button
                  type="button"
                  disabled={currentIdx === 0}
                  onClick={() => setCurrentIdx((i) => Math.max(0, i - 1))}
                  className="min-h-[42px] px-4 rounded-xl border border-white/15 bg-[#060D1C] text-xs sm:text-sm font-semibold text-slate-200 disabled:opacity-35 inline-flex items-center gap-1.5 whitespace-nowrap"
                >
                  <ChevronLeft className="w-4 h-4" />
                  <span>{lang === 'vi' ? 'Câu trước' : 'Previous'}</span>
                </button>
                <button
                  type="button"
                  disabled={currentIdx === examQuestions.length - 1}
                  onClick={() => setCurrentIdx((i) => Math.min(examQuestions.length - 1, i + 1))}
                  className="min-h-[42px] px-4 rounded-xl bg-[#E5B84B] text-[#060D1C] text-xs sm:text-sm font-bold disabled:opacity-35 inline-flex items-center gap-1.5 whitespace-nowrap"
                >
                  <span>{lang === 'vi' ? 'Câu tiếp' : 'Next'}</span>
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Question Navigator Grid */}
            <aside className="rounded-3xl border border-white/15 bg-[#0E1A30] p-4 space-y-4">
              <div className="flex items-center justify-between text-xs text-slate-300">
                <span className="font-semibold">{lang === 'vi' ? 'Phiếu Trả Lời' : 'Answer Sheet'}</span>
                <span className="font-mono-num text-[#F2C964] font-bold">
                  {answeredCount}/{examQuestions.length}
                </span>
              </div>

              <div className="grid grid-cols-5 gap-1.5 max-h-[340px] overflow-y-auto pr-1">
                {examQuestions.map((q, idx) => {
                  const isCur = idx === currentIdx;
                  const isAns = answers[idx] !== undefined;
                  const isFlg = Boolean(flagged[idx]);
                  return (
                    <button
                      key={q.id}
                      type="button"
                      onClick={() => setCurrentIdx(idx)}
                      className={`h-9 rounded-lg font-mono-num text-xs font-bold border transition-colors ${
                        isCur
                          ? 'bg-[#E5B84B] text-[#060D1C] border-[#F7DA82]'
                          : isFlg
                            ? 'bg-amber-500/20 text-amber-200 border-amber-400/60'
                            : isAns
                              ? 'bg-emerald-950/55 text-emerald-300 border-emerald-500/45'
                              : 'bg-[#060D1C] text-slate-400 border-white/10 hover:border-white/25'
                      }`}
                    >
                      {idx + 1}
                      {isFlg ? '*' : ''}
                    </button>
                  );
                })}
              </div>

              <div className="text-[11px] text-slate-400 space-y-1 pt-2 border-t border-white/10">
                <div>{lang === 'vi' ? 'Xanh: Đã chọn · Vàng*: Gắn cờ' : 'Green: Answered · Amber*: Flagged'}</div>
              </div>
            </aside>
          </div>
        </div>
      )}

      {/* GRADING REPORT PHASE */}
      {phase === 'report' && (
        <div className="space-y-6">
          {/* Scoreboard Banner */}
          <div className="rounded-3xl border border-[#E5B84B]/40 bg-[#0E1A30] p-6 sm:p-8 space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="space-y-1">
                <div className="text-xs font-semibold text-[#F2C964]">
                  {lang === 'vi' ? 'PHIẾU ĐIỂM THI THỬ' : 'OFFICIAL MOCK EXAM REPORT'} · {playerName}
                </div>
                <h2 className="font-display text-3xl sm:text-4xl font-extrabold text-white font-mono-num">
                  {reportStats.score10.toFixed(2)} / 10{' '}
                  <span className="text-[#F2C964] ml-2">({reportStats.grade})</span>
                </h2>
                <p className="text-xs sm:text-sm text-slate-300 font-mono-num">
                  {reportStats.correct}/{reportStats.total} ({reportStats.accuracyPct}%) ·{' '}
                  {formatClock(elapsedSec)}
                </p>
              </div>

              <div className="flex flex-wrap gap-2.5">
                <button
                  type="button"
                  onClick={exportExamCsv}
                  className="min-h-[44px] px-4 rounded-xl border border-emerald-400/45 bg-emerald-500/15 hover:bg-emerald-500/25 text-emerald-200 font-bold text-xs sm:text-sm inline-flex items-center gap-2 whitespace-nowrap"
                >
                  <FileSpreadsheet className="w-4 h-4" />
                  <span>{lang === 'vi' ? 'Xuất Bảng Điểm CSV' : 'Export CSV Sheet'}</span>
                </button>
                <button
                  type="button"
                  onClick={() =>
                    void downloadOrShareWinnerCard(
                      {
                        lang,
                        playerName,
                        modeTitle: lang === 'vi' ? 'PHIẾU ĐIỂM THI THỬ' : 'MOCK EXAM CERTIFICATE',
                        headline: `${lang === 'vi' ? 'XẾP LOẠI' : 'GRADE'} ${reportStats.grade} · ${reportStats.accuracyPct}%`,
                        scoreValue: `${reportStats.score10.toFixed(2)} / 10`,
                        stats: [
                          {
                            label: lang === 'vi' ? 'Câu đúng' : 'Correct',
                            value: `${reportStats.correct}/${reportStats.total}`,
                          },
                          {
                            label: lang === 'vi' ? 'Thời gian' : 'Duration',
                            value: formatClock(elapsedSec),
                          },
                          {
                            label: lang === 'vi' ? 'Xếp loại' : 'Grade',
                            value: reportStats.grade,
                          },
                        ],
                        accentHex: '#34D399',
                      },
                      'trieu-phu-exam'
                    )
                  }
                  className="min-h-[44px] px-4 rounded-xl border border-[#E5B84B]/45 bg-[#E5B84B]/12 hover:bg-[#E5B84B]/22 text-[#F2C964] font-bold text-xs sm:text-sm inline-flex items-center gap-2 whitespace-nowrap"
                >
                  <Download className="w-4 h-4" />
                  <span>{lang === 'vi' ? 'Tải Phiếu Điểm PNG' : 'Certificate PNG'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => setPhase('setup')}
                  className="min-h-[44px] px-4 rounded-xl bg-[#E5B84B] hover:bg-[#F2C964] text-[#060D1C] font-bold text-xs sm:text-sm inline-flex items-center gap-2 whitespace-nowrap"
                >
                  <RotateCcw className="w-4 h-4" />
                  <span>{lang === 'vi' ? 'Thi đề mới' : 'New Exam'}</span>
                </button>
              </div>
            </div>

            {/* Domain Breakdown */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-4 border-t border-white/10">
              {(Object.entries(reportStats.byCategory) as [QuestionCategory, { correct: number; total: number }][]).map(
                ([cat, st]) => {
                  const pct = Math.round((st.correct / Math.max(1, st.total)) * 100);
                  return (
                    <div
                      key={cat}
                      className="rounded-xl bg-[#060D1C] border border-white/10 p-3 space-y-1.5"
                    >
                      <div className="flex items-center justify-between text-xs">
                        <span className="text-slate-300 truncate">{t.categories[cat]}</span>
                        <span className="font-mono-num font-bold text-[#F2C964]">
                          {st.correct}/{st.total}
                        </span>
                      </div>
                      <div className="h-1.5 rounded-full bg-white/10 overflow-hidden">
                        <div
                          className={`h-full ${pct >= 70 ? 'bg-emerald-400' : pct >= 50 ? 'bg-[#E5B84B]' : 'bg-rose-400'}`}
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>
                  );
                }
              )}
            </div>
          </div>

          {/* Filterable Answer Review */}
          <div className="rounded-3xl border border-white/15 bg-[#0E1A30] p-5 sm:p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h3 className="font-display font-bold text-lg text-white">
                {lang === 'vi' ? 'Xem Lại Chi Tiết Lời Giải' : 'Detailed Solution Review'}
              </h3>
              <div className="flex items-center gap-1.5 p-1 rounded-xl bg-[#060D1C] border border-white/10">
                {(
                  [
                    { id: 'all', label: lang === 'vi' ? 'Tất cả' : 'All' },
                    { id: 'wrong', label: lang === 'vi' ? 'Câu sai' : 'Incorrect' },
                    { id: 'flagged', label: lang === 'vi' ? 'Đã gắn cờ' : 'Flagged' },
                  ] as const
                ).map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setReviewFilter(tab.id)}
                    className={`min-h-[34px] px-3 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${
                      reviewFilter === tab.id
                        ? 'bg-[#E5B84B] text-[#060D1C]'
                        : 'text-slate-300 hover:text-white'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-3 max-h-[520px] overflow-y-auto pr-1">
              {reviewItems.length === 0 ? (
                <div className="rounded-2xl bg-[#060D1C] border border-white/10 p-6 text-center text-sm text-slate-400">
                  {lang === 'vi' ? 'Không có câu hỏi nào trong bộ lọc này.' : 'No questions match this filter.'}
                </div>
              ) : (
                reviewItems.map(({ q, idx, picked }) => {
                  const ok = picked === q.correctIndex;
                  return (
                    <div
                      key={q.id}
                      className={`rounded-2xl border p-4 space-y-2 ${
                        ok
                          ? 'border-emerald-500/30 bg-emerald-950/15'
                          : 'border-rose-500/35 bg-rose-950/20'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="text-sm font-bold text-white leading-snug">
                          <span className="font-mono-num text-[#F2C964] mr-2">#{idx + 1}</span>
                          {q.text[lang]}
                        </div>
                        {ok ? (
                          <Check className="w-5 h-5 text-emerald-400 shrink-0" />
                        ) : (
                          <X className="w-5 h-5 text-rose-400 shrink-0" />
                        )}
                      </div>
                      <div className="text-xs space-y-1">
                        <div className="text-slate-300">
                          {lang === 'vi' ? 'Bạn chọn: ' : 'Your answer: '}
                          <strong className={ok ? 'text-emerald-300' : 'text-rose-300'}>
                            {picked !== undefined
                              ? `${OPTION_LETTERS[picked]}. ${q.options[lang][picked]}`
                              : lang === 'vi'
                                ? 'Chưa trả lời'
                                : 'Unanswered'}
                          </strong>
                        </div>
                        {!ok && (
                          <div className="text-emerald-300">
                            {lang === 'vi' ? 'Đáp án đúng: ' : 'Correct: '}
                            <strong>
                              {OPTION_LETTERS[q.correctIndex]}. {q.options[lang][q.correctIndex]}
                            </strong>
                          </div>
                        )}
                        <p className="text-slate-400 leading-relaxed pt-1">{q.explanation[lang]}</p>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
