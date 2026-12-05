import React, { useRef, useState } from 'react';
import {
  X,
  Plus,
  Trash2,
  Share2,
  Save,
  Copy,
  Check,
  Loader2,
  Sparkles,
  CheckCircle2,
  Download,
  Upload,
  FileSpreadsheet,
  Printer,
} from 'lucide-react';
import type {
  DifficultyTier,
  Language,
  Question,
  QuestionCategory,
  QuestionPackFull,
} from '../types/game.ts';
import { TRANSLATIONS } from '../data/i18n.ts';
import {
  buildSampleCsvTemplate,
  parseQuestionsFromCsv,
  printPackAsExamPdf,
} from '../lib/examPrintExport.ts';

interface QuizStudioModalProps {
  lang: Language;
  isOnline: boolean;
  authorName: string;
  initialPack?: QuestionPackFull | null;
  onClose: () => void;
  onSavePack: (pack: QuestionPackFull) => void;
  onPublishPack: (
    pack: QuestionPackFull
  ) => Promise<{ shareCode: string; pack: QuestionPackFull }>;
}

interface DraftQuestion {
  id: string;
  category: QuestionCategory;
  difficulty: DifficultyTier;
  text: string;
  options: [string, string, string, string];
  correctIndex: 0 | 1 | 2 | 3;
  hint: string;
  explanation: string;
  original?: Question;
}

const ALL_CATEGORIES: QuestionCategory[] = [
  'science',
  'history',
  'geography',
  'culture',
  'sports',
  'technology',
  'nature',
  'literature',
];

function createBlankDraft(idx: number, category: QuestionCategory): DraftQuestion {
  const difficulty: DifficultyTier = idx < 2 ? 1 : idx < 4 ? 2 : 3;
  return {
    id: `studio-q-${Date.now()}-${idx}-${Math.random().toString(36).slice(2, 6)}`,
    category,
    difficulty,
    text: '',
    options: ['', '', '', ''],
    correctIndex: 0,
    hint: '',
    explanation: '',
  };
}

function toMultiLang(text: string, prev?: Record<Language, string>): Record<Language, string> {
  if (prev) {
    return {
      vi: prev.vi || text,
      en: prev.en || text,
      ja: prev.ja || text,
      es: prev.es || text,
    };
  }
  return { vi: text, en: text, ja: text, es: text };
}

export const QuizStudioModal: React.FC<QuizStudioModalProps> = ({
  lang,
  isOnline,
  authorName,
  initialPack,
  onClose,
  onSavePack,
  onPublishPack,
}) => {
  const t = TRANSLATIONS[lang];
  const [title, setTitle] = useState(
    initialPack ? initialPack.title[lang] || initialPack.title.en : ''
  );
  const [description, setDescription] = useState(
    initialPack ? initialPack.description[lang] || initialPack.description.en : ''
  );
  const [accentTag, setAccentTag] = useState<QuestionCategory>(
    initialPack?.accentTag || 'culture'
  );
  const [drafts, setDrafts] = useState<DraftQuestion[]>(() => {
    if (initialPack && initialPack.questions.length > 0) {
      return initialPack.questions.slice(0, 15).map((q) => ({
        id: q.id,
        category: q.category,
        difficulty: q.difficulty,
        text: q.text[lang] || q.text.en,
        options: [...(q.options[lang] || q.options.en)] as [string, string, string, string],
        correctIndex: q.correctIndex,
        hint: q.hint[lang] || q.hint.en || '',
        explanation: q.explanation[lang] || q.explanation.en || '',
        original: q,
      }));
    }
    return Array.from({ length: 5 }, (_, i) => createBlankDraft(i, 'culture'));
  });

  const [error, setError] = useState<string | null>(null);
  const [infoMsg, setInfoMsg] = useState<string | null>(null);
  const [publishing, setPublishing] = useState(false);
  const [publishedCode, setPublishedCode] = useState<string | null>(
    initialPack?.shareCode || null
  );
  const [copied, setCopied] = useState(false);
  const importInputRef = useRef<HTMLInputElement | null>(null);
  const csvInputRef = useRef<HTMLInputElement | null>(null);

  const handleExportJson = () => {
    setError(null);
    const pack = buildPack();
    if (!pack) return;
    const slug = (title.trim() || 'quiz-deck')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, 32) || 'quiz-deck';
    const blob = new Blob([JSON.stringify(pack, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${slug}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImportJson = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result ?? '')) as Partial<QuestionPackFull> & {
          questions?: Question[];
        };
        if (!Array.isArray(parsed.questions) || parsed.questions.length < 5) {
          setError(
            lang === 'vi'
              ? 'File JSON cần chứa ít nhất 5 câu hỏi hợp lệ.'
              : 'JSON file must contain at least 5 valid questions.'
          );
          return;
        }
        const importedTitle =
          typeof parsed.title === 'string'
            ? parsed.title
            : parsed.title?.[lang] || parsed.title?.en || parsed.title?.vi || 'Imported Deck';
        const importedDesc =
          typeof parsed.description === 'string'
            ? parsed.description
            : parsed.description?.[lang] || parsed.description?.en || parsed.description?.vi || '';
        setTitle(String(importedTitle).slice(0, 80));
        setDescription(String(importedDesc).slice(0, 140));
        if (parsed.accentTag && ALL_CATEGORIES.includes(parsed.accentTag)) {
          setAccentTag(parsed.accentTag);
        }
        const importedDrafts: DraftQuestion[] = parsed.questions.slice(0, 15).map((q, idx) => {
          const rawText =
            typeof q.text === 'string'
              ? q.text
              : q.text?.[lang] || q.text?.en || q.text?.vi || '';
          const rawOpts = Array.isArray(q.options)
            ? q.options
            : q.options?.[lang] || q.options?.en || q.options?.vi || ['', '', '', ''];
          const safeOpts: [string, string, string, string] = [
            String(rawOpts[0] ?? ''),
            String(rawOpts[1] ?? ''),
            String(rawOpts[2] ?? ''),
            String(rawOpts[3] ?? ''),
          ];
          const rawExp =
            typeof q.explanation === 'string'
              ? q.explanation
              : q.explanation?.[lang] || q.explanation?.en || q.explanation?.vi || '';
          const rawHint =
            typeof q.hint === 'string'
              ? q.hint
              : q.hint?.[lang] || q.hint?.en || q.hint?.vi || '';
          return {
            id: q.id || `import-q-${Date.now()}-${idx}`,
            category: ALL_CATEGORIES.includes(q.category) ? q.category : 'culture',
            difficulty: (q.difficulty === 1 || q.difficulty === 2 || q.difficulty === 3 ? q.difficulty : 1) as DifficultyTier,
            text: String(rawText),
            options: safeOpts,
            correctIndex: (Number.isInteger(q.correctIndex) && q.correctIndex >= 0 && q.correctIndex <= 3 ? q.correctIndex : 0) as 0 | 1 | 2 | 3,
            hint: String(rawHint),
            explanation: String(rawExp),
          };
        });
        setDrafts(importedDrafts);
        setError(null);
      } catch {
        setError(
          lang === 'vi'
            ? 'Không thể đọc file JSON. Vui lòng kiểm tra định dạng.'
            : 'Invalid JSON file format.'
        );
      }
    };
    reader.readAsText(file);
  };

  const handleImportCsv = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const raw = String(reader.result ?? '');
      const packId = initialPack?.id?.startsWith('studio-')
        ? initialPack.id
        : `studio-${Date.now().toString(36)}`;
      const { questions, skippedRows } = parseQuestionsFromCsv(raw, packId, accentTag);
      if (questions.length < 1) {
        setError(
          lang === 'vi'
            ? 'Không tìm thấy câu hỏi hợp lệ trong file CSV. Định dạng: Question,A,B,C,D,Correct(A-D),Category,Difficulty,Hint,Explanation'
            : 'No valid questions found in CSV. Format: Question,A,B,C,D,Correct(A-D),Category,Difficulty,Hint,Explanation'
        );
        return;
      }
      const mapped: DraftQuestion[] = questions.slice(0, 30).map((q) => ({
        id: q.id,
        category: q.category,
        difficulty: q.difficulty,
        text: q.text[lang] || q.text.vi,
        options: [...(q.options[lang] || q.options.vi)] as [string, string, string, string],
        correctIndex: q.correctIndex,
        hint: q.hint[lang] || '',
        explanation: q.explanation[lang] || '',
      }));
      // Ensure at least 5 rows in editor
      while (mapped.length < 5) {
        mapped.push(createBlankDraft(mapped.length, accentTag));
      }
      if (!title.trim()) {
        setTitle(file.name.replace(/\.csv$/i, '').slice(0, 75));
      }
      setDrafts(mapped);
      setError(null);
      setInfoMsg(
        lang === 'vi'
          ? `Đã nhập ${questions.length} câu hỏi từ CSV${skippedRows > 0 ? ` (bỏ qua ${skippedRows} dòng thiếu dữ liệu)` : ''}.`
          : `Imported ${questions.length} questions from CSV${skippedRows > 0 ? ` (${skippedRows} incomplete rows skipped)` : ''}.`
      );
    };
    reader.readAsText(file);
  };

  const handleDownloadSampleCsv = () => {
    const csv = buildSampleCsvTemplate(lang);
    const blob = new Blob([`\uFEFF${csv}`], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'quiz-studio-sample.csv';
    a.click();
    URL.revokeObjectURL(url);
  };

  const handlePrintExamPdf = () => {
    setError(null);
    const pack = buildPack();
    if (!pack) return;
    printPackAsExamPdf(pack, lang, true);
  };

  const updateDraft = (index: number, patch: Partial<DraftQuestion>) => {
    setDrafts((prev) => prev.map((d, i) => (i === index ? { ...d, ...patch } : d)));
  };

  const updateOption = (qIndex: number, optIndex: number, val: string) => {
    setDrafts((prev) =>
      prev.map((d, i) => {
        if (i !== qIndex) return d;
        const nextOpts = [...d.options] as [string, string, string, string];
        nextOpts[optIndex] = val;
        return { ...d, options: nextOpts };
      })
    );
  };

  const handleAddQuestion = () => {
    if (drafts.length >= 30) return;
    setDrafts((prev) => [...prev, createBlankDraft(prev.length, accentTag)]);
  };

  const handleRemoveQuestion = (idx: number) => {
    if (drafts.length <= 5) return;
    setDrafts((prev) => prev.filter((_, i) => i !== idx));
  };

  const buildPack = (): QuestionPackFull | null => {
    const cleanTitle = title.trim();
    if (cleanTitle.length < 2) {
      setError(
        lang === 'vi'
          ? 'Vui lòng nhập tên bộ đề (tối thiểu 2 ký tự).'
          : 'Please enter a deck title (at least 2 characters).'
      );
      return null;
    }

    const validDrafts: DraftQuestion[] = [];
    for (let i = 0; i < drafts.length; i++) {
      const d = drafts[i];
      const qText = d.text.trim();
      const opts = d.options.map((o) => o.trim()) as [string, string, string, string];
      if (!qText || opts.some((o) => !o)) {
        setError(
          lang === 'vi'
            ? `Câu hỏi #${i + 1} chưa đủ nội dung và 4 đáp án.`
            : `Question #${i + 1} needs question text and all 4 options.`
        );
        return null;
      }
      validDrafts.push({ ...d, text: qText, options: opts });
    }

    if (validDrafts.length < 5) {
      setError(
        lang === 'vi'
          ? 'Bộ đề cần tối thiểu 5 câu hỏi.'
          : 'A deck requires at least 5 questions.'
      );
      return null;
    }

    const packId = initialPack?.id?.startsWith('studio-')
      ? initialPack.id
      : `studio-${Date.now().toString(36)}`;
    const cleanDesc =
      description.trim() ||
      (lang === 'vi' ? `Biên soạn bởi ${authorName}` : `Created by ${authorName}`);

    const questions: Question[] = validDrafts.map((d, idx) => {
      const orig = d.original;
      const textRecord: Record<Language, string> = orig
        ? { ...orig.text, [lang]: d.text }
        : toMultiLang(d.text);
      const optionsRecord: Record<Language, [string, string, string, string]> = orig
        ? { ...orig.options, [lang]: d.options }
        : { vi: d.options, en: d.options, ja: d.options, es: d.options };
      const hintText = d.hint.trim() || d.options[d.correctIndex].slice(0, 18);
      const expText = d.explanation.trim() || `${d.options[d.correctIndex]}`;
      return {
        id: d.id || `${packId}-q${idx + 1}`,
        packId,
        category: d.category,
        difficulty: d.difficulty,
        text: textRecord,
        options: optionsRecord,
        correctIndex: d.correctIndex,
        hint: orig ? { ...orig.hint, [lang]: hintText } : toMultiLang(hintText),
        explanation: orig ? { ...orig.explanation, [lang]: expText } : toMultiLang(expText),
      };
    });

    const approxKb = Math.max(8, Math.round(JSON.stringify(questions).length / 1024));
    return {
      id: packId,
      weekNumber: 99,
      isCore: false,
      isNew: true,
      isStudio: true,
      isCustomAi: initialPack?.isCustomAi,
      shareCode: publishedCode || initialPack?.shareCode,
      releasedAt: new Date().toISOString().slice(0, 10),
      questionCount: questions.length,
      sizeKb: approxKb,
      title: initialPack ? { ...initialPack.title, [lang]: cleanTitle } : toMultiLang(cleanTitle),
      description: initialPack
        ? { ...initialPack.description, [lang]: cleanDesc }
        : toMultiLang(cleanDesc),
      accentTag,
      questions,
    };
  };

  const handleSaveOffline = () => {
    setError(null);
    const pack = buildPack();
    if (!pack) return;
    onSavePack(pack);
    onClose();
  };

  const handlePublish = async () => {
    setError(null);
    const pack = buildPack();
    if (!pack) return;
    if (!isOnline) {
      onSavePack(pack);
      setError(t.offlineMode);
      return;
    }
    setPublishing(true);
    try {
      const result = await onPublishPack(pack);
      setPublishedCode(result.shareCode);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to publish shared deck');
    } finally {
      setPublishing(false);
    }
  };

  const handleCopyCode = async () => {
    if (!publishedCode) return;
    try {
      await navigator.clipboard.writeText(publishedCode);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Ignore clipboard failures
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-3 sm:p-6">
      <div className="w-full max-w-4xl max-h-[92vh] flex flex-col rounded-2xl border border-[#E5B84B]/30 bg-[#0D1528] shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between gap-4 border-b border-white/10 px-5 py-4 bg-[#101A30]">
          <div>
            <div className="flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-[#F2C964]" />
              <h2 className="font-display text-lg sm:text-xl font-bold text-white">
                {t.studioTitle}
              </h2>
            </div>
            <p className="text-xs text-[#94A3B8] mt-0.5">{t.studioSubtitle}</p>
          </div>
          <div className="flex flex-wrap items-center justify-end gap-2">
            <input
              ref={importInputRef}
              type="file"
              accept="application/json,.json"
              onChange={handleImportJson}
              className="hidden"
            />
            <input
              ref={csvInputRef}
              type="file"
              accept=".csv,text/csv"
              onChange={handleImportCsv}
              className="hidden"
            />
            <button
              type="button"
              onClick={() => csvInputRef.current?.click()}
              className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-400/35 bg-emerald-500/10 hover:bg-emerald-500/20 px-3 py-1.5 text-xs font-semibold text-emerald-200 transition whitespace-nowrap"
            >
              <FileSpreadsheet className="w-3.5 h-3.5 text-emerald-300" />
              <span>{lang === 'vi' ? 'Nhập CSV' : 'Import CSV'}</span>
            </button>
            <button
              type="button"
              onClick={handleDownloadSampleCsv}
              className="inline-flex items-center gap-1 rounded-lg border border-white/10 bg-white/5 hover:bg-white/10 px-2.5 py-1.5 text-[11px] font-medium text-slate-300 transition whitespace-nowrap"
              title={lang === 'vi' ? 'Tải file mẫu CSV để soạn trên Excel / Google Sheets' : 'Download CSV template for Excel / Sheets'}
            >
              <Download className="w-3 h-3 text-slate-300" />
              <span>{lang === 'vi' ? 'Mẫu CSV' : 'CSV Sample'}</span>
            </button>
            <button
              type="button"
              onClick={() => importInputRef.current?.click()}
              className="inline-flex items-center gap-1.5 rounded-lg border border-white/15 bg-white/5 hover:bg-white/10 px-3 py-1.5 text-xs font-semibold text-slate-200 transition whitespace-nowrap"
            >
              <Upload className="w-3.5 h-3.5 text-cyan-300" />
              <span>{lang === 'vi' ? 'Nhập JSON' : 'Import JSON'}</span>
            </button>
            <button
              type="button"
              onClick={handleExportJson}
              className="inline-flex items-center gap-1.5 rounded-lg border border-white/15 bg-white/5 hover:bg-white/10 px-3 py-1.5 text-xs font-semibold text-slate-200 transition whitespace-nowrap"
            >
              <Download className="w-3.5 h-3.5 text-[#F2C964]" />
              <span>{lang === 'vi' ? 'Xuất JSON' : 'Export JSON'}</span>
            </button>
            <button
              type="button"
              onClick={handlePrintExamPdf}
              className="inline-flex items-center gap-1.5 rounded-lg border border-amber-400/35 bg-amber-400/10 hover:bg-amber-400/20 px-3 py-1.5 text-xs font-semibold text-amber-200 transition whitespace-nowrap"
            >
              <Printer className="w-3.5 h-3.5 text-amber-300" />
              <span>{lang === 'vi' ? 'In Đề / PDF' : 'Print PDF'}</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg border border-white/10 bg-white/5 hover:bg-white/10 p-2 text-[#CBD5E1] transition cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Scrollable body */}
        <div className="flex-1 overflow-y-auto p-5 space-y-5">
          {publishedCode && (
            <div className="rounded-xl border border-emerald-400/35 bg-emerald-500/10 p-4 flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-emerald-300">
                  {t.studioShareCodeLabel}
                </p>
                <p className="font-mono text-2xl font-bold tracking-widest text-white mt-0.5">
                  {publishedCode}
                </p>
              </div>
              <button
                type="button"
                onClick={() => void handleCopyCode()}
                className="inline-flex items-center gap-2 rounded-lg bg-emerald-500/20 border border-emerald-400/40 hover:bg-emerald-500/30 px-4 py-2 text-sm font-semibold text-emerald-100 transition cursor-pointer"
              >
                {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                <span>{copied ? t.copied : publishedCode}</span>
              </button>
            </div>
          )}

          {/* Deck Metadata */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="sm:col-span-2">
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                maxLength={80}
                placeholder={t.studioPackTitlePlaceholder}
                className="w-full rounded-xl border border-white/12 bg-[#080C17] px-3.5 py-2.5 text-sm text-white placeholder-[#64748B] focus:border-[#E5B84B] focus:outline-none"
              />
            </div>
            <div>
              <select
                value={accentTag}
                onChange={(e) => setAccentTag(e.target.value as QuestionCategory)}
                className="w-full rounded-xl border border-white/12 bg-[#080C17] px-3.5 py-2.5 text-sm text-white focus:border-[#E5B84B] focus:outline-none"
              >
                {ALL_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {t.categories[cat]}
                  </option>
                ))}
              </select>
            </div>
            <div className="sm:col-span-3">
              <input
                type="text"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                maxLength={140}
                placeholder={t.studioPackDescPlaceholder}
                className="w-full rounded-xl border border-white/12 bg-[#080C17] px-3.5 py-2 text-sm text-white placeholder-[#64748B] focus:border-[#E5B84B] focus:outline-none"
              />
            </div>
          </div>

          {/* Questions List */}
          <div className="space-y-4">
            {drafts.map((q, qIdx) => (
              <div
                key={q.id}
                className="rounded-xl border border-white/10 bg-[#10192E] p-4 space-y-3"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-bold uppercase tracking-wider text-[#F2C964]">
                    {t.questionLabel} #{qIdx + 1}
                  </span>
                  <div className="flex items-center gap-2">
                    <select
                      value={q.difficulty}
                      onChange={(e) =>
                        updateDraft(qIdx, {
                          difficulty: Number(e.target.value) as DifficultyTier,
                        })
                      }
                      className="rounded-lg border border-white/10 bg-[#080C17] px-2.5 py-1 text-xs text-[#CBD5E1]"
                    >
                      <option value={1}>Tier 1</option>
                      <option value={2}>Tier 2</option>
                      <option value={3}>Tier 3</option>
                    </select>
                    {drafts.length > 5 && (
                      <button
                        type="button"
                        onClick={() => handleRemoveQuestion(qIdx)}
                        className="rounded-lg border border-rose-500/25 bg-rose-500/10 hover:bg-rose-500/20 p-1.5 text-rose-300 transition cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </div>

                <input
                  type="text"
                  value={q.text}
                  onChange={(e) => updateDraft(qIdx, { text: e.target.value })}
                  placeholder={`${t.questionLabel} #${qIdx + 1}...`}
                  className="w-full rounded-lg border border-white/12 bg-[#080C17] px-3 py-2 text-sm text-white placeholder-[#64748B] focus:border-[#E5B84B] focus:outline-none"
                />

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {(['A', 'B', 'C', 'D'] as const).map((letter, optIdx) => {
                    const isCorrect = q.correctIndex === optIdx;
                    return (
                      <div
                        key={letter}
                        className={`flex items-center gap-2 rounded-lg border px-2.5 py-1.5 ${
                          isCorrect
                            ? 'border-emerald-400/60 bg-emerald-500/10'
                            : 'border-white/10 bg-[#080C17]'
                        }`}
                      >
                        <button
                          type="button"
                          onClick={() =>
                            updateDraft(qIdx, {
                              correctIndex: optIdx as 0 | 1 | 2 | 3,
                            })
                          }
                          title={t.correctLabel}
                          className={`flex items-center justify-center w-7 h-7 rounded-md text-xs font-bold shrink-0 transition cursor-pointer ${
                            isCorrect
                              ? 'bg-emerald-500 text-[#080C17]'
                              : 'bg-white/8 text-[#94A3B8] hover:text-white'
                          }`}
                        >
                          {isCorrect ? <CheckCircle2 className="w-4 h-4" /> : letter}
                        </button>
                        <input
                          type="text"
                          value={q.options[optIdx]}
                          onChange={(e) => updateOption(qIdx, optIdx, e.target.value)}
                          placeholder={`${letter}...`}
                          className="w-full bg-transparent text-sm text-white placeholder-[#64748B] focus:outline-none"
                        />
                      </div>
                    );
                  })}
                </div>

                <input
                  type="text"
                  value={q.explanation}
                  onChange={(e) => updateDraft(qIdx, { explanation: e.target.value })}
                  placeholder={`${t.explanationLabel} (optional)...`}
                  className="w-full rounded-lg border border-white/10 bg-[#080C17] px-3 py-1.5 text-xs text-[#CBD5E1] placeholder-[#64748B] focus:border-[#E5B84B] focus:outline-none"
                />
              </div>
            ))}

            {drafts.length < 30 && (
              <button
                type="button"
                onClick={handleAddQuestion}
                className="w-full flex items-center justify-center gap-2 rounded-xl border border-dashed border-white/20 hover:border-[#E5B84B]/50 hover:bg-white/[0.03] py-3 text-sm font-semibold text-[#CBD5E1] transition cursor-pointer"
              >
                <Plus className="w-4 h-4 text-[#F2C964]" />
                <span>
                  {t.studioAddQuestion} ({drafts.length}/30)
                </span>
              </button>
            )}
          </div>

          {infoMsg && (
            <div className="rounded-xl border border-emerald-400/35 bg-emerald-500/10 px-4 py-2.5 text-sm text-emerald-200">
              {infoMsg}
            </div>
          )}

          {error && (
            <div className="rounded-xl border border-rose-500/35 bg-rose-500/10 px-4 py-2.5 text-sm text-rose-200">
              {error}
            </div>
          )}
        </div>

        {/* Footer Actions */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/10 bg-[#101A30] px-5 py-3.5">
          <button
            type="button"
            onClick={handleSaveOffline}
            className="inline-flex items-center gap-2 rounded-xl border border-white/15 bg-white/5 hover:bg-white/10 px-4 py-2.5 text-sm font-semibold text-white transition cursor-pointer"
          >
            <Save className="w-4 h-4" />
            <span>{t.studioSaveLocalBtn}</span>
          </button>

          <button
            type="button"
            onClick={() => void handlePublish()}
            disabled={publishing}
            className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#E5B84B] to-[#D4A02E] text-[#080C17] font-bold px-5 py-2.5 text-sm hover:brightness-110 disabled:opacity-60 transition cursor-pointer"
          >
            {publishing ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>{t.studioPublishing}</span>
              </>
            ) : (
              <>
                <Share2 className="w-4 h-4" />
                <span>{t.studioPublishBtn}</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};
