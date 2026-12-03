import React, { useEffect, useState } from 'react';
import {
  BookOpenCheck,
  Check,
  Clock,
  Download,
  Edit3,
  KeyRound,
  Loader2,
  PenTool,
  Play,
  Sparkles,
  Trash2,
  WifiOff,
} from 'lucide-react';
import { TRANSLATIONS } from '../data/i18n.ts';
import { QUESTION_PACKS_META } from '../data/questions.ts';
import { soundEngine } from '../lib/soundEngine.ts';
import type { Language, QuestionPackFull, QuestionPackMeta } from '../types/game.ts';

interface PacksOfflineViewProps {
  lang: Language;
  isOnline: boolean;
  offlinePacks: Record<string, QuestionPackFull>;
  wrongAnswersCount: number;
  onDownloadPack: (packId: string) => Promise<void>;
  onDownloadAllPacks: () => Promise<void>;
  onSaveCustomPack: (pack: QuestionPackFull) => void;
  onRemovePack: (packId: string) => void;
  onPlayPack: (packId: string | 'all') => void;
  onOpenStudyNotebook: () => void;
  onOpenStudio: (pack?: QuestionPackFull | null) => void;
  onImportSharedCode: (code: string) => Promise<void>;
}

const TOPIC_SUGGESTIONS: Record<Language, string[]> = {
  vi: ['Lịch sử Việt Nam', 'Bóng đá World Cup', 'Khoa học vũ trụ', 'Anime & Manga', 'Lập trình & AI', 'Ẩm thực thế giới'],
  en: ['World Cup Football', 'Space Exploration', 'Classic Cinema', 'Programming & AI', 'Ancient Mythology', 'World Cuisine'],
  ja: ['日本の歴史', 'サッカーW杯', '宇宙科学', 'アニメ＆マンガ', 'プログラミング', '世界の料理'],
  es: ['Mundial de Fútbol', 'Exploración Espacial', 'Historia Latina', 'Programación e IA', 'Cine Clásico', 'Gastronomía Mundial'],
};

function formatCountdown(targetIso: string): string {
  const diff = Math.max(0, new Date(targetIso).getTime() - Date.now());
  const d = Math.floor(diff / 86400000);
  const h = Math.floor((diff % 86400000) / 3600000);
  const m = Math.floor((diff % 3600000) / 60000);
  return `${d}d ${String(h).padStart(2, '0')}h ${String(m).padStart(2, '0')}m`;
}

export const PacksOfflineView: React.FC<PacksOfflineViewProps> = ({
  lang,
  isOnline,
  offlinePacks,
  wrongAnswersCount,
  onDownloadPack,
  onDownloadAllPacks,
  onSaveCustomPack,
  onRemovePack,
  onPlayPack,
  onOpenStudyNotebook,
  onOpenStudio,
  onImportSharedCode,
}) => {
  const t = TRANSLATIONS[lang];
  const [serverPacks, setServerPacks] = useState<QuestionPackMeta[]>(QUESTION_PACKS_META);
  const [nextDropIso, setNextDropIso] = useState<string>('');
  const [countdownText, setCountdownText] = useState<string>('');
  const [downloadingId, setDownloadingId] = useState<string | null>(null);
  const [downloadingAll, setDownloadingAll] = useState(false);

  // AI Custom Topic Pack Generator state
  const [aiTopic, setAiTopic] = useState('');
  const [aiGenerating, setAiGenerating] = useState(false);
  const [aiError, setAiError] = useState<string | null>(null);

  // Community Share Code Import state
  const [shareCodeInput, setShareCodeInput] = useState('');
  const [importingCode, setImportingCode] = useState(false);
  const [importError, setImportError] = useState<string | null>(null);

  useEffect(() => {
    if (!isOnline) return;
    let active = true;
    fetch('/api/packs')
      .then((res) => (res.ok ? res.json() : null))
      .then((data: { packs?: QuestionPackMeta[]; nextDropIso?: string } | null) => {
        if (!active || !data) return;
        if (Array.isArray(data.packs) && data.packs.length > 0) {
          setServerPacks(data.packs);
        }
        if (data.nextDropIso) {
          setNextDropIso(data.nextDropIso);
        }
      })
      .catch(() => {
        // Fallback silently to bundled metadata when offline
      });
    return () => {
      active = false;
    };
  }, [isOnline]);

  useEffect(() => {
    if (!nextDropIso) return;
    const tick = () => setCountdownText(formatCountdown(nextDropIso));
    tick();
    const id = setInterval(tick, 30000);
    return () => clearInterval(id);
  }, [nextDropIso]);

  const customUserPacks: QuestionPackFull[] = Object.values(offlinePacks).filter(
    (p) => p.isCustomAi || p.isStudio || p.id.startsWith('ai-') || p.id.startsWith('studio-')
  );
  const allDisplayedPacks: QuestionPackMeta[] = [...customUserPacks, ...serverPacks];

  const totalOfflineQuestions = Object.values(offlinePacks).reduce(
    (sum, pack) => sum + pack.questions.length,
    0
  );
  const totalAvailableQuestions =
    serverPacks.reduce((sum, p) => sum + p.questionCount, 0) +
    customUserPacks.reduce((sum, p) => sum + p.questions.length, 0);
  const allDownloaded = serverPacks.every((p) => Boolean(offlinePacks[p.id]));

  const handleDownload = async (packId: string) => {
    setDownloadingId(packId);
    try {
      await onDownloadPack(packId);
      soundEngine.playCorrect();
    } finally {
      setDownloadingId(null);
    }
  };

  const handleDownloadAll = async () => {
    setDownloadingAll(true);
    try {
      await onDownloadAllPacks();
      soundEngine.playMilestone();
    } finally {
      setDownloadingAll(false);
    }
  };

  const handleGenerateAiPack = async (topicOverride?: string) => {
    const cleanTopic = (topicOverride ?? aiTopic).trim();
    if (!cleanTopic || aiGenerating || !isOnline) return;
    setAiGenerating(true);
    setAiError(null);
    try {
      const res = await fetch('/api/ai/generate-pack', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ topic: cleanTopic, lang }),
      });
      const data = (await res.json()) as { pack?: QuestionPackFull; error?: string };
      if (!res.ok || !data.pack) {
        throw new Error(data.error || 'Could not generate custom pack.');
      }
      onSaveCustomPack(data.pack);
      setAiTopic('');
      soundEngine.playVictory();
    } catch (err) {
      setAiError(err instanceof Error ? err.message : 'Failed to generate AI pack.');
    } finally {
      setAiGenerating(false);
    }
  };

  const handleImportCode = async (e: React.FormEvent) => {
    e.preventDefault();
    const clean = shareCodeInput.trim().toUpperCase().replace(/[^A-Z0-9]/g, '');
    if (clean.length < 4 || importingCode) return;
    setImportingCode(true);
    setImportError(null);
    try {
      await onImportSharedCode(clean);
      setShareCodeInput('');
      soundEngine.playVictory();
    } catch (err) {
      setImportError(err instanceof Error ? err.message : 'Unable to find shared deck.');
    } finally {
      setImportingCode(false);
    }
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-6 sm:py-8 space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-white/10">
        <div className="space-y-2">
          <h1 className="text-2xl sm:text-3xl font-display font-bold text-white">{t.packsTitle}</h1>
          <p className="text-sm text-slate-400 max-w-2xl">{t.packsSubtitle}</p>
          <div className="flex flex-wrap items-center gap-2 text-xs text-slate-400 pt-1">
            <span className="font-mono-num text-[#F2C964] font-semibold">
              {totalOfflineQuestions}/{totalAvailableQuestions} {t.questionsReady}
            </span>
            {countdownText && (
              <>
                <span aria-hidden="true">·</span>
                <span className="inline-flex items-center gap-1">
                  <Clock className="w-3.5 h-3.5 text-slate-400" />
                  {t.nextUpdateIn}: <span className="font-mono-num text-slate-200">{countdownText}</span>
                </span>
              </>
            )}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <button
            onClick={() => onOpenStudio(null)}
            className="min-h-[48px] px-4 rounded-xl border border-[#E5B84B]/50 bg-[#E5B84B]/10 text-[#F2C964] font-semibold text-sm hover:bg-[#E5B84B] hover:text-[#060D1C] transition-colors inline-flex items-center justify-center gap-2 whitespace-nowrap"
          >
            <PenTool className="w-4 h-4" />
            {t.studioCreateBtn}
          </button>

          <button
            onClick={onOpenStudyNotebook}
            className="min-h-[48px] px-4 rounded-xl border border-white/15 bg-[#0E1A30] text-slate-200 font-semibold text-sm hover:border-[#E5B84B]/50 hover:text-white transition-colors inline-flex items-center justify-center gap-2 whitespace-nowrap"
          >
            <BookOpenCheck className="w-4 h-4 text-[#E5B84B]" />
            {t.mistakesTitle} ({wrongAnswersCount})
          </button>

          {!allDownloaded && (
            <button
              disabled={!isOnline || downloadingAll}
              onClick={() => void handleDownloadAll()}
              className="min-h-[48px] px-4 rounded-xl border border-[#E5B84B]/50 bg-[#0E1A30] text-[#F2C964] font-semibold text-sm hover:bg-[#E5B84B] hover:text-[#060D1C] disabled:opacity-40 transition-colors inline-flex items-center justify-center gap-2 whitespace-nowrap"
            >
              <Download className="w-4 h-4" />
              {downloadingAll ? '...' : t.downloadAllOffline}
            </button>
          )}
          <button
            onClick={() => {
              soundEngine.playClick();
              onPlayPack('all');
            }}
            className="min-h-[48px] px-5 rounded-xl bg-[#E5B84B] text-[#060D1C] font-bold text-sm hover:bg-[#F2C964] inline-flex items-center justify-center gap-2 whitespace-nowrap"
          >
            <Play className="w-4 h-4" />
            {t.allDownloadedPacks}
          </button>
        </div>
      </div>

      {/* AI Custom Topic Deck Generator */}
      <section className="rounded-2xl bg-[#11203B] border border-cyan-400/30 p-5 sm:p-6 space-y-4">
        <div className="space-y-1">
          <div className="text-xs font-semibold text-cyan-300 inline-flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5" />
            {t.aiCustomTag}
          </div>
          <h2 className="text-lg sm:text-xl font-display font-bold text-white">
            {t.aiPackTitle}
          </h2>
          <p className="text-xs sm:text-sm text-slate-300 max-w-3xl">{t.aiPackSubtitle}</p>
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            void handleGenerateAiPack();
          }}
          className="flex flex-col sm:flex-row gap-2.5"
        >
          <input
            type="text"
            value={aiTopic}
            onChange={(e) => setAiTopic(e.target.value.slice(0, 80))}
            placeholder={t.aiTopicPlaceholder}
            disabled={!isOnline || aiGenerating}
            className="flex-1 min-h-[48px] rounded-xl bg-[#060D1C] border border-white/15 px-4 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-cyan-400 disabled:opacity-50"
          />
          <button
            type="submit"
            disabled={!isOnline || aiGenerating || aiTopic.trim().length < 2}
            className="min-h-[48px] px-6 rounded-xl bg-cyan-400 text-[#060D1C] font-bold text-sm hover:bg-cyan-300 disabled:opacity-40 transition-colors inline-flex items-center justify-center gap-2 whitespace-nowrap shrink-0"
          >
            {aiGenerating ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                {t.aiGenerating}
              </>
            ) : (
              <>
                <Sparkles className="w-4 h-4" />
                {t.aiGenerateBtn}
              </>
            )}
          </button>
        </form>

        {/* Quick Topic Starters */}
        <div className="flex flex-wrap gap-1.5">
          {TOPIC_SUGGESTIONS[lang].map((suggestion) => (
            <button
              key={suggestion}
              type="button"
              disabled={!isOnline || aiGenerating}
              onClick={() => setAiTopic(suggestion)}
              className="min-h-[34px] px-3 rounded-lg bg-[#060D1C] border border-white/10 text-xs text-slate-300 hover:border-cyan-400/50 hover:text-cyan-200 disabled:opacity-40 transition-colors"
            >
              {suggestion}
            </button>
          ))}
        </div>

        {aiError && (
          <div className="rounded-xl border border-red-500/35 bg-red-950/40 px-4 py-2.5 text-xs text-red-200">
            {aiError}
          </div>
        )}
      </section>

      {/* Quiz Studio Community Share Code Importer */}
      <section className="rounded-2xl bg-[#0E1A30] border border-[#E5B84B]/25 p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="text-xs font-semibold text-[#F2C964] inline-flex items-center gap-1.5">
            <KeyRound className="w-3.5 h-3.5" />
            {t.studioImportTitle}
          </div>
          <p className="text-xs text-slate-400">{t.studioSubtitle}</p>
        </div>

        <div className="w-full lg:w-auto space-y-2">
          <form onSubmit={(e) => void handleImportCode(e)} className="flex gap-2">
            <input
              type="text"
              value={shareCodeInput}
              onChange={(e) => setShareCodeInput(e.target.value.toUpperCase().slice(0, 10))}
              placeholder={t.studioImportPlaceholder}
              disabled={!isOnline || importingCode}
              className="flex-1 lg:w-56 min-h-[44px] rounded-xl bg-[#060D1C] border border-white/15 px-3.5 font-mono-num text-sm uppercase tracking-wider text-white placeholder:text-slate-500 focus:outline-none focus:border-[#E5B84B] disabled:opacity-50"
            />
            <button
              type="submit"
              disabled={!isOnline || importingCode || shareCodeInput.trim().length < 4}
              className="min-h-[44px] px-4 rounded-xl bg-[#E5B84B] text-[#060D1C] font-bold text-xs sm:text-sm hover:bg-[#F2C964] disabled:opacity-40 transition-colors inline-flex items-center gap-1.5 whitespace-nowrap shrink-0"
            >
              {importingCode ? <Loader2 className="w-4 h-4 animate-spin" /> : <Download className="w-4 h-4" />}
              {t.studioImportBtn}
            </button>
          </form>
          {importError && <p className="text-xs text-red-300">{importError}</p>}
        </div>
      </section>

      {!isOnline && (
        <div className="rounded-xl border border-amber-500/30 bg-amber-950/30 px-4 py-3 text-xs text-amber-200 flex items-center gap-2">
          <WifiOff className="w-4 h-4 shrink-0" />
          <span>{t.offlineMode}</span>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {allDisplayedPacks.map((pack) => {
          const isSaved = Boolean(offlinePacks[pack.id]);
          const isLoading = downloadingId === pack.id;
          const isAi = Boolean(pack.isCustomAi || pack.id.startsWith('ai-'));
          const isStudio = Boolean(pack.isStudio || pack.id.startsWith('studio-'));

          return (
            <div
              key={pack.id}
              className={`rounded-2xl bg-[#0E1A30] border p-5 sm:p-6 flex flex-col justify-between gap-5 ${
                isStudio ? 'border-[#E5B84B]/40' : isAi ? 'border-cyan-400/35' : 'border-white/10'
              }`}
            >
              <div className="space-y-2.5">
                <div className="flex flex-wrap items-center gap-2 text-xs text-slate-400">
                  <span>{t.categories[pack.accentTag]}</span>
                  <span aria-hidden="true">·</span>
                  <span className="font-mono-num">{pack.questionCount} Q</span>
                  <span aria-hidden="true">·</span>
                  <span className="font-mono-num">{pack.sizeKb} KB</span>
                  {isStudio ? (
                    <>
                      <span aria-hidden="true">·</span>
                      <span className="text-[#F2C964] font-semibold">Quiz Studio</span>
                    </>
                  ) : isAi ? (
                    <>
                      <span aria-hidden="true">·</span>
                      <span className="text-cyan-300 font-semibold">{t.aiCustomTag}</span>
                    </>
                  ) : pack.isNew ? (
                    <>
                      <span aria-hidden="true">·</span>
                      <span className="text-[#F2C964] font-semibold">{t.newThisWeek}</span>
                    </>
                  ) : null}
                  {pack.shareCode && (
                    <>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono-num text-emerald-300 font-semibold">
                        Code: {pack.shareCode}
                      </span>
                    </>
                  )}
                  {pack.isCore && (
                    <>
                      <span aria-hidden="true">·</span>
                      <span className="text-emerald-400 font-medium">{t.coreIncluded}</span>
                    </>
                  )}
                </div>

                <h2 className="font-display font-bold text-lg text-white">
                  {pack.title[lang] || pack.title.en}
                </h2>
                <p className="text-sm text-slate-400 leading-relaxed">
                  {pack.description[lang] || pack.description.en}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2.5 pt-3 border-t border-white/8">
                {isSaved ? (
                  <>
                    <button
                      onClick={() => {
                        soundEngine.playClick();
                        onPlayPack(pack.id);
                      }}
                      className="flex-1 min-h-[44px] px-4 rounded-xl bg-[#E5B84B] text-[#060D1C] font-bold text-xs sm:text-sm hover:bg-[#F2C964] inline-flex items-center justify-center gap-1.5 whitespace-nowrap"
                    >
                      <Play className="w-4 h-4" />
                      {t.playWithPack}
                    </button>
                    {(isAi || isStudio) && (
                      <button
                        onClick={() => onOpenStudio(offlinePacks[pack.id])}
                        className="min-h-[44px] px-3.5 rounded-xl border border-[#E5B84B]/40 bg-[#060D1C] text-[#F2C964] hover:bg-[#E5B84B]/15 text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                        {t.studioEditBtn}
                      </button>
                    )}
                    <span className="inline-flex items-center gap-1 text-xs text-emerald-400 px-2">
                      <Check className="w-4 h-4" />
                      {t.downloaded}
                    </span>
                    {!pack.isCore && (
                      <button
                        onClick={() => onRemovePack(pack.id)}
                        className="min-h-[44px] min-w-[44px] rounded-xl border border-white/10 bg-[#060D1C] text-slate-400 hover:text-red-400 hover:border-red-500/40 flex items-center justify-center"
                        aria-label={t.removePack}
                        title={t.removePack}
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </>
                ) : (
                  <button
                    disabled={!isOnline || isLoading}
                    onClick={() => void handleDownload(pack.id)}
                    className="w-full min-h-[44px] px-4 rounded-xl border border-[#E5B84B]/50 bg-[#060D1C] text-[#F2C964] font-semibold text-sm hover:bg-[#E5B84B] hover:text-[#060D1C] disabled:opacity-40 transition-colors inline-flex items-center justify-center gap-2"
                  >
                    <Download className="w-4 h-4" />
                    {isLoading ? '...' : t.downloadOffline}
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
