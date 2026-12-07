import React, { useEffect, useState } from 'react';
import {
  BookOpenCheck,
  Check,
  Clock,
  Download,
  Edit3,
  FileText,
  Globe,
  Headphones,
  Heart,
  KeyRound,
  Loader2,
  PenTool,
  Play,
  Printer,
  Search,
  Sparkles,
  Trash2,
  Upload,
  WifiOff,
} from 'lucide-react';
import { TRANSLATIONS } from '../data/i18n.ts';
import { QUESTION_PACKS_META } from '../data/catalogMeta.ts';
import { printPackAsExamPdf } from '../lib/examPrintExport.ts';
import { soundEngine } from '../lib/soundEngine.ts';
import type {
  CommunityDeckSummary,
  Language,
  QuestionCategory,
  QuestionPackFull,
  QuestionPackMeta,
} from '../types/game.ts';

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
  onAudioStudyPack?: (packId: string) => void;
  onOpenStudio: (pack?: QuestionPackFull | null) => void;
  onImportSharedCode: (code: string) => Promise<void>;
  onLaunchExam?: () => void;
  initialAiMode?: 'topic' | 'notes';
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
  onAudioStudyPack,
  onOpenStudio,
  onImportSharedCode,
  onLaunchExam,
  initialAiMode = 'topic',
}) => {
  const t = TRANSLATIONS[lang];
  const [serverPacks, setServerPacks] = useState<QuestionPackMeta[]>(QUESTION_PACKS_META);
  const [nextDropIso, setNextDropIso] = useState<string>('');
  const [countdownText, setCountdownText] = useState<string>('');
  const [downloadingId, setDownloadingId] = useState<string | null>(null);
  const [downloadingAll, setDownloadingAll] = useState(false);

  // AI Custom Topic & Notes-to-Quiz Generator state
  const [aiMode, setAiMode] = useState<'topic' | 'notes'>(initialAiMode);
  const [aiTopic, setAiTopic] = useState('');
  const [aiNotesTitle, setAiNotesTitle] = useState('');
  const [aiNotesText, setAiNotesText] = useState('');
  const [aiNotesCount, setAiNotesCount] = useState<5 | 10 | 15>(10);
  const [lastCreatedPack, setLastCreatedPack] = useState<QuestionPackFull | null>(null);
  const [aiGenerating, setAiGenerating] = useState(false);
  const [aiError, setAiError] = useState<string | null>(null);

  useEffect(() => {
    setAiMode(initialAiMode);
  }, [initialAiMode]);

  // Community Share Code Import & Hub state
  const [shareCodeInput, setShareCodeInput] = useState('');
  const [importingCode, setImportingCode] = useState(false);
  const [importError, setImportError] = useState<string | null>(null);
  const [communityDecks, setCommunityDecks] = useState<CommunityDeckSummary[]>([]);
  const [communitySearch, setCommunitySearch] = useState('');
  const [communityCat, setCommunityCat] = useState<QuestionCategory | 'all'>('all');
  const [likedCodes, setLikedCodes] = useState<Record<string, boolean>>({});
  const [importingHubCode, setImportingHubCode] = useState<string | null>(null);

  const hubCopy = {
    vi: {
      modeTopic: 'Theo chủ đề',
      modeNotes: 'Từ ghi chú / tài liệu',
      notesTitlePh: 'Tên bộ câu hỏi (tùy chọn)...',
      notesPh: 'Dán ghi chú ôn thi, đoạn bài giảng hoặc bài viết (tối thiểu 40 ký tự) để AI tự tạo 15 câu trắc nghiệm...',
      notesBtn: 'Tạo 15 câu từ Ghi chú',
      hubTitle: 'Thư Viện Bộ Đề Cộng Đồng',
      hubSubtitle: 'Khám phá, thả tim và tải ngay các bộ đề nổi bật do người chơi tạo bằng Quiz Studio.',
      searchPh: 'Tìm tên bộ đề, tác giả hoặc mã QZ...',
      allCats: 'Tất cả',
      importNow: 'Tải về chơi',
      featured: 'Nổi bật',
    },
    en: {
      modeTopic: 'By Topic',
      modeNotes: 'From Study Notes',
      notesTitlePh: 'Optional deck title...',
      notesPh: 'Paste study notes, lecture summaries, or an article (40+ chars) to generate 15 quiz questions...',
      notesBtn: 'Generate 15Q from Notes',
      hubTitle: 'Community Deck Hub',
      hubSubtitle: 'Browse, like, and import featured trivia decks published by players.',
      searchPh: 'Search decks, authors, or QZ codes...',
      allCats: 'All',
      importNow: 'Import & Save',
      featured: 'Featured',
    },
    ja: {
      modeTopic: 'トピック指定',
      modeNotes: 'ノート・文章から生成',
      notesTitlePh: 'デッキ名（任意）...',
      notesPh: '学習ノートや記事（40文字以上）を貼り付けてAIに15問クイズを自動生成させます...',
      notesBtn: 'ノートから15問作成',
      hubTitle: 'コミュニティ問題集ハブ',
      hubSubtitle: 'ユーザーが作成した人気クイズデッキを検索・いいね・即インポート。',
      searchPh: 'タイトル・作成者・コードで検索...',
      allCats: 'すべて',
      importNow: 'インポート',
      featured: '注目',
    },
    es: {
      modeTopic: 'Por Tema',
      modeNotes: 'Desde Apuntes',
      notesTitlePh: 'Título del mazo (opcional)...',
      notesPh: 'Pega tus apuntes o un texto (40+ caracteres) para que la IA cree 15 preguntas...',
      notesBtn: 'Crear 15 preguntas',
      hubTitle: 'Biblioteca de la Comunidad',
      hubSubtitle: 'Explora, vota e importa mazos creados por jugadores en Quiz Studio.',
      searchPh: 'Buscar mazos, autores o códigos QZ...',
      allCats: 'Todos',
      importNow: 'Importar',
      featured: 'Destacado',
    },
  }[lang];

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
    if (!isOnline) return;
    let active = true;
    const params = new URLSearchParams();
    if (communityCat !== 'all') params.set('category', communityCat);
    if (communitySearch.trim()) params.set('q', communitySearch.trim());
    fetch(`/api/shared-decks?${params.toString()}`)
      .then((res) => (res.ok ? res.json() : null))
      .then((data: { decks?: CommunityDeckSummary[] } | null) => {
        if (active && Array.isArray(data?.decks)) {
          setCommunityDecks(data.decks);
        }
      })
      .catch(() => {
        // Ignore offline error
      });
    return () => {
      active = false;
    };
  }, [isOnline, communityCat, communitySearch]);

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
      setLastCreatedPack(data.pack);
      setAiTopic('');
      soundEngine.playVictory();
    } catch (err) {
      setAiError(err instanceof Error ? err.message : 'Failed to generate AI pack.');
    } finally {
      setAiGenerating(false);
    }
  };

  const handleGenerateFromNotes = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanNotes = aiNotesText.trim();
    if (cleanNotes.length < 40 || aiGenerating || !isOnline) return;
    setAiGenerating(true);
    setAiError(null);
    try {
      const res = await fetch('/api/ai/notes-to-quiz', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          notes: cleanNotes,
          title: aiNotesTitle.trim(),
          lang,
          count: aiNotesCount,
        }),
      });
      const data = (await res.json()) as { pack?: QuestionPackFull; error?: string };
      if (!res.ok || !data.pack) {
        throw new Error(data.error || 'Could not generate quiz from notes.');
      }
      onSaveCustomPack(data.pack);
      setLastCreatedPack(data.pack);
      setAiNotesText('');
      setAiNotesTitle('');
      soundEngine.playVictory();
    } catch (err) {
      setAiError(err instanceof Error ? err.message : 'Failed to generate quiz from notes.');
    } finally {
      setAiGenerating(false);
    }
  };

  const handleLikeCommunityDeck = async (code: string) => {
    if (!isOnline || likedCodes[code]) return;
    setLikedCodes((prev) => ({ ...prev, [code]: true }));
    setCommunityDecks((prev) =>
      prev.map((d) => (d.shareCode === code ? { ...d, likes: d.likes + 1 } : d))
    );
    soundEngine.playClick();
    try {
      await fetch(`/api/shared-decks/${code}/like`, { method: 'POST' });
    } catch {
      // ignore transient error
    }
  };

  const handleImportFromHub = async (code: string, playImmediately = false) => {
    if (!isOnline || importingHubCode) return;
    setImportingHubCode(code);
    try {
      await onImportSharedCode(code);
      soundEngine.playVictory();
      if (playImmediately) {
        onPlayPack(`studio-${code.toLowerCase()}`);
      }
    } catch {
      // handled silently
    } finally {
      setImportingHubCode(null);
    }
  };

  const handleNotesFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const content = typeof reader.result === 'string' ? reader.result : '';
      if (content.trim()) {
        setAiNotesText(content.slice(0, 16000));
        if (!aiNotesTitle.trim()) {
          setAiNotesTitle(file.name.replace(/\.(txt|md|markdown|csv)$/i, '').slice(0, 70));
        }
        soundEngine.playClick();
      }
    };
    reader.readAsText(file);
    e.target.value = '';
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
    <div className="mx-auto max-w-6xl px-3 sm:px-4 py-4 sm:py-8 space-y-5 sm:space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 sm:gap-4 pb-4 sm:pb-6 border-b border-white/10">
        <div className="space-y-1.5 sm:space-y-2">
          <h1 className="text-xl sm:text-3xl font-display font-bold text-white">{t.packsTitle}</h1>
          <p className="text-xs sm:text-sm text-slate-400 max-w-2xl line-clamp-2 sm:line-clamp-none">{t.packsSubtitle}</p>
          <div className="flex flex-wrap items-center gap-2 text-xs text-slate-400 pt-0.5">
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

        <div className="grid grid-cols-2 sm:flex sm:flex-wrap items-center gap-2 sm:gap-2.5 w-full sm:w-auto shrink-0">
          <button
            onClick={() => onOpenStudio(null)}
            className="min-h-[42px] sm:min-h-[48px] px-3 sm:px-4 rounded-xl border border-[#E5B84B]/50 bg-[#E5B84B]/10 text-[#F2C964] font-semibold text-xs sm:text-sm hover:bg-[#E5B84B] hover:text-[#060D1C] transition-colors inline-flex items-center justify-center gap-1.5 sm:gap-2 whitespace-nowrap"
          >
            <PenTool className="w-4 h-4 shrink-0" />
            <span className="truncate">{t.studioCreateBtn}</span>
          </button>

          <button
            onClick={onOpenStudyNotebook}
            className="min-h-[42px] sm:min-h-[48px] px-3 sm:px-4 rounded-xl border border-white/15 bg-[#0E1A30] text-slate-200 font-semibold text-xs sm:text-sm hover:border-[#E5B84B]/50 hover:text-white transition-colors inline-flex items-center justify-center gap-1.5 sm:gap-2 whitespace-nowrap"
          >
            <BookOpenCheck className="w-4 h-4 text-[#E5B84B] shrink-0" />
            <span className="truncate">{t.mistakesTitle} ({wrongAnswersCount})</span>
          </button>

          {!allDownloaded && (
            <button
              disabled={!isOnline || downloadingAll}
              onClick={() => void handleDownloadAll()}
              className="min-h-[42px] sm:min-h-[48px] px-3 sm:px-4 rounded-xl border border-[#E5B84B]/50 bg-[#0E1A30] text-[#F2C964] font-semibold text-xs sm:text-sm hover:bg-[#E5B84B] hover:text-[#060D1C] disabled:opacity-40 transition-colors inline-flex items-center justify-center gap-1.5 sm:gap-2 whitespace-nowrap"
            >
              <Download className="w-4 h-4 shrink-0" />
              <span className="truncate">{downloadingAll ? '...' : t.downloadAllOffline}</span>
            </button>
          )}
          <button
            onClick={() => {
              soundEngine.playClick();
              onPlayPack('all');
            }}
            className="min-h-[42px] sm:min-h-[48px] px-3 sm:px-5 rounded-xl bg-[#E5B84B] text-[#060D1C] font-bold text-xs sm:text-sm hover:bg-[#F2C964] inline-flex items-center justify-center gap-1.5 sm:gap-2 whitespace-nowrap"
          >
            <Play className="w-4 h-4 shrink-0" />
            <span className="truncate">{t.allDownloadedPacks}</span>
          </button>
        </div>
      </div>

      {/* AI Custom Topic & Notes-to-Quiz Generator */}
      <section className="rounded-2xl bg-[#11203B] border border-cyan-400/30 p-4 sm:p-6 space-y-3.5 sm:space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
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

          <div className="inline-flex items-center rounded-xl bg-[#060D1C] border border-white/10 p-1 shrink-0">
            <button
              type="button"
              onClick={() => setAiMode('topic')}
              className={`min-h-[34px] px-3 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5 transition-colors whitespace-nowrap ${
                aiMode === 'topic' ? 'bg-cyan-400 text-[#060D1C]' : 'text-slate-300 hover:text-white'
              }`}
            >
              <Sparkles className="w-3.5 h-3.5" />
              {hubCopy.modeTopic}
            </button>
            <button
              type="button"
              onClick={() => setAiMode('notes')}
              className={`min-h-[34px] px-3 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5 transition-colors whitespace-nowrap ${
                aiMode === 'notes' ? 'bg-cyan-400 text-[#060D1C]' : 'text-slate-300 hover:text-white'
              }`}
            >
              <FileText className="w-3.5 h-3.5" />
              {hubCopy.modeNotes}
            </button>
          </div>
        </div>

        {aiMode === 'topic' ? (
          <>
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

            {/* Quick Topic Starters — Single horizontal row on mobile */}
            <div className="flex flex-nowrap overflow-x-auto no-scrollbar sm:flex-wrap gap-1.5 -mx-1 px-1 pb-0.5">
              {TOPIC_SUGGESTIONS[lang].map((suggestion) => (
                <button
                  key={suggestion}
                  type="button"
                  disabled={!isOnline || aiGenerating}
                  onClick={() => setAiTopic(suggestion)}
                  className="min-h-[34px] px-3 rounded-lg bg-[#060D1C] border border-white/10 text-xs text-slate-300 hover:border-cyan-400/50 hover:text-cyan-200 disabled:opacity-40 transition-colors whitespace-nowrap shrink-0"
                >
                  {suggestion}
                </button>
              ))}
            </div>
          </>
        ) : (
          <form onSubmit={(e) => void handleGenerateFromNotes(e)} className="space-y-3">
            <div className="grid grid-cols-1 sm:grid-cols-[1fr_auto] gap-2.5">
              <input
                type="text"
                value={aiNotesTitle}
                onChange={(e) => setAiNotesTitle(e.target.value.slice(0, 70))}
                placeholder={hubCopy.notesTitlePh}
                disabled={!isOnline || aiGenerating}
                className="w-full min-h-[44px] rounded-xl bg-[#060D1C] border border-white/15 px-4 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-cyan-400 disabled:opacity-50"
              />
              <div className="inline-flex items-center rounded-xl bg-[#060D1C] border border-white/15 p-1 shrink-0">
                {([5, 10, 15] as const).map((cnt) => (
                  <button
                    key={cnt}
                    type="button"
                    onClick={() => setAiNotesCount(cnt)}
                    disabled={aiGenerating}
                    className={`min-h-[34px] px-3 rounded-lg text-xs font-mono-num font-bold transition-colors whitespace-nowrap ${
                      aiNotesCount === cnt
                        ? 'bg-cyan-400 text-[#060D1C]'
                        : 'text-slate-300 hover:text-white'
                    }`}
                  >
                    {cnt}Q
                  </button>
                ))}
              </div>
            </div>
            <textarea
              rows={5}
              value={aiNotesText}
              onChange={(e) => setAiNotesText(e.target.value.slice(0, 16000))}
              placeholder={hubCopy.notesPh}
              disabled={!isOnline || aiGenerating}
              className="w-full rounded-xl bg-[#060D1C] border border-white/15 p-3.5 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-cyan-400 disabled:opacity-50"
            />
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <label className="min-h-[38px] px-3.5 rounded-xl border border-cyan-400/35 bg-[#060D1C] hover:border-cyan-300 text-xs font-semibold text-cyan-200 inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap">
                  <Upload className="w-3.5 h-3.5" />
                  <span>{lang === 'vi' ? 'Tải tệp .txt / .md / .csv' : 'Upload .txt / .md / .csv'}</span>
                  <input
                    type="file"
                    accept=".txt,.md,.markdown,.csv,text/plain,text/markdown,text/csv"
                    onChange={handleNotesFileUpload}
                    disabled={!isOnline || aiGenerating}
                    className="hidden"
                  />
                </label>
                <span className="text-xs font-mono-num text-slate-400">
                  {aiNotesText.trim().length.toLocaleString()}/16,000
                </span>
              </div>
              <button
                type="submit"
                disabled={!isOnline || aiGenerating || aiNotesText.trim().length < 40}
                className="min-h-[44px] px-5 rounded-xl bg-cyan-400 text-[#060D1C] font-bold text-xs sm:text-sm hover:bg-cyan-300 disabled:opacity-40 inline-flex items-center gap-2 whitespace-nowrap shrink-0"
              >
                {aiGenerating ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    {t.aiGenerating}
                  </>
                ) : (
                  <>
                    <FileText className="w-4 h-4" />
                    {lang === 'vi'
                      ? `Tạo ${aiNotesCount} câu từ Tài liệu`
                      : lang === 'ja'
                        ? `資料から${aiNotesCount}問生成`
                        : lang === 'es'
                          ? `Crear ${aiNotesCount} preguntas`
                          : `Generate ${aiNotesCount}Q from Notes`}
                  </>
                )}
              </button>
            </div>
          </form>
        )}

        {lastCreatedPack && (
          <div className="rounded-xl border border-emerald-400/35 bg-emerald-950/35 p-3.5 flex flex-wrap items-center justify-between gap-3">
            <div className="min-w-0">
              <div className="text-xs font-semibold text-emerald-300 inline-flex items-center gap-1.5">
                <Check className="w-4 h-4" />
                {lang === 'vi' ? 'Đã tạo & lưu bộ câu hỏi AI:' : 'Saved custom AI quiz pack:'}
              </div>
              <div className="text-sm font-display font-bold text-white truncate">
                {lastCreatedPack.title[lang] || lastCreatedPack.title.en} ·{' '}
                <span className="font-mono-num text-[#F2C964]">{lastCreatedPack.questionCount}Q</span>
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => onPlayPack(lastCreatedPack.id)}
                className="min-h-[38px] px-3.5 rounded-lg bg-[#E5B84B] text-[#060D1C] text-xs font-bold hover:bg-[#F2C964] inline-flex items-center gap-1.5 whitespace-nowrap"
              >
                <Play className="w-3.5 h-3.5" />
                {lang === 'vi' ? 'Chơi Solo ngay' : 'Play Solo Now'}
              </button>
              {onLaunchExam && (
                <button
                  type="button"
                  onClick={onLaunchExam}
                  className="min-h-[38px] px-3.5 rounded-lg border border-cyan-400/40 bg-[#060D1C] text-cyan-200 hover:bg-cyan-500/15 text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap"
                >
                  <BookOpenCheck className="w-3.5 h-3.5" />
                  {lang === 'vi' ? 'Vào Phòng Thi Thử' : 'Open Mock Exam'}
                </button>
              )}
              <button
                type="button"
                onClick={() => onOpenStudio(lastCreatedPack)}
                className="min-h-[38px] px-3 rounded-lg border border-white/15 bg-[#060D1C] text-slate-200 hover:border-[#E5B84B]/50 text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap"
              >
                <Edit3 className="w-3.5 h-3.5" />
                Studio
              </button>
            </div>
          </div>
        )}

        {aiError && (
          <div className="rounded-xl border border-red-500/35 bg-red-950/40 px-4 py-2.5 text-xs text-red-200">
            {aiError}
          </div>
        )}
      </section>

      {/* Community Deck Hub & Share Code Importer */}
      <section className="rounded-2xl bg-[#0E1A30] border border-[#E5B84B]/25 p-5 sm:p-6 space-y-5">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-4 border-b border-white/10">
          <div className="space-y-1">
            <div className="text-xs font-semibold text-[#F2C964] inline-flex items-center gap-1.5">
              <Globe className="w-3.5 h-3.5" />
              {hubCopy.hubTitle}
            </div>
            <p className="text-xs text-slate-400">{hubCopy.hubSubtitle}</p>
          </div>

          <div className="w-full lg:w-auto space-y-1.5">
            <form onSubmit={(e) => void handleImportCode(e)} className="flex gap-2">
              <div className="relative flex-1 lg:w-52">
                <KeyRound className="w-3.5 h-3.5 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={shareCodeInput}
                  onChange={(e) => setShareCodeInput(e.target.value.toUpperCase().slice(0, 10))}
                  placeholder={t.studioImportPlaceholder}
                  disabled={!isOnline || importingCode}
                  className="w-full min-h-[42px] rounded-xl bg-[#060D1C] border border-white/15 pl-8 pr-3 font-mono-num text-xs uppercase tracking-wider text-white placeholder:text-slate-500 focus:outline-none focus:border-[#E5B84B] disabled:opacity-50"
                />
              </div>
              <button
                type="submit"
                disabled={!isOnline || importingCode || shareCodeInput.trim().length < 4}
                className="min-h-[42px] px-4 rounded-xl bg-[#E5B84B] text-[#060D1C] font-bold text-xs hover:bg-[#F2C964] disabled:opacity-40 transition-colors inline-flex items-center gap-1.5 whitespace-nowrap shrink-0"
              >
                {importingCode ? <Loader2 className="w-4 h-4 animate-spin" /> : <Download className="w-4 h-4" />}
                {t.studioImportBtn}
              </button>
            </form>
            {importError && <p className="text-xs text-red-300">{importError}</p>}
          </div>
        </div>

        {/* Filter & Search Bar */}
        {isOnline && (
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-1.5">
              {(['all', 'geography', 'technology', 'science', 'culture', 'history'] as const).map(
                (cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setCommunityCat(cat)}
                    className={`min-h-[34px] px-3 rounded-lg text-xs font-medium border transition-colors ${
                      communityCat === cat
                        ? 'bg-[#E5B84B]/20 border-[#E5B84B] text-[#F2C964]'
                        : 'bg-[#060D1C] border-white/10 text-slate-300 hover:border-white/25'
                    }`}
                  >
                    {cat === 'all' ? hubCopy.allCats : t.categories[cat]}
                  </button>
                )
              )}
            </div>
            <div className="relative sm:w-64">
              <Search className="w-3.5 h-3.5 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={communitySearch}
                onChange={(e) => setCommunitySearch(e.target.value.slice(0, 40))}
                placeholder={hubCopy.searchPh}
                className="w-full min-h-[36px] rounded-lg bg-[#060D1C] border border-white/10 pl-8 pr-3 text-xs text-white placeholder:text-slate-500 focus:outline-none focus:border-[#E5B84B]"
              />
            </div>
          </div>
        )}

        {/* Community Deck Cards */}
        {isOnline && communityDecks.length > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
            {communityDecks.slice(0, 6).map((deck) => {
              const alreadySaved = Boolean(offlinePacks[`studio-${deck.shareCode.toLowerCase()}`]);
              const isLiked = Boolean(likedCodes[deck.shareCode]);
              return (
                <div
                  key={deck.shareCode}
                  className="rounded-xl bg-[#060D1C] border border-white/10 p-4 flex flex-col justify-between gap-3"
                >
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between gap-2 text-[11px] text-slate-400">
                      <span className="font-mono-num text-[#F2C964] font-semibold">
                        {deck.shareCode} · {t.categories[deck.accentTag]} · {deck.questionCount}Q
                      </span>
                      {deck.isFeatured && (
                        <span className="text-emerald-300 font-semibold">{hubCopy.featured}</span>
                      )}
                    </div>
                    <h3 className="font-display font-bold text-sm text-white">
                      {deck.title[lang] || deck.title.en}
                    </h3>
                    <p className="text-xs text-slate-400 line-clamp-2">
                      {deck.description[lang] || deck.description.en}
                    </p>
                  </div>
                  <div className="flex items-center justify-between gap-2 pt-2 border-t border-white/8">
                    <span className="text-[11px] text-slate-400 truncate">by {deck.authorName}</span>
                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => void handleLikeCommunityDeck(deck.shareCode)}
                        className={`min-h-[34px] px-2.5 rounded-lg border text-xs font-mono-num inline-flex items-center gap-1 transition-colors ${
                          isLiked
                            ? 'border-rose-400/50 bg-rose-500/15 text-rose-300'
                            : 'border-white/10 bg-[#0E1A30] text-slate-300 hover:border-rose-400/40'
                        }`}
                      >
                        <Heart className={`w-3.5 h-3.5 ${isLiked ? 'fill-rose-400' : ''}`} />
                        {deck.likes}
                      </button>
                      {alreadySaved ? (
                        <button
                          type="button"
                          onClick={() => onPlayPack(`studio-${deck.shareCode.toLowerCase()}`)}
                          className="min-h-[34px] px-3 rounded-lg bg-emerald-500/20 border border-emerald-400/40 text-emerald-200 text-xs font-semibold inline-flex items-center gap-1"
                        >
                          <Play className="w-3 h-3" />
                          {t.playWithPack}
                        </button>
                      ) : (
                        <>
                          <button
                            type="button"
                            disabled={importingHubCode === deck.shareCode}
                            onClick={() => void handleImportFromHub(deck.shareCode, false)}
                            className="min-h-[34px] px-2.5 rounded-lg border border-white/15 bg-[#0E1A30] text-slate-200 text-xs font-semibold hover:border-[#E5B84B]/50 disabled:opacity-50 inline-flex items-center gap-1"
                          >
                            {importingHubCode === deck.shareCode ? (
                              <Loader2 className="w-3 h-3 animate-spin" />
                            ) : (
                              <Download className="w-3 h-3" />
                            )}
                            {hubCopy.importNow}
                          </button>
                          <button
                            type="button"
                            disabled={importingHubCode === deck.shareCode}
                            onClick={() => void handleImportFromHub(deck.shareCode, true)}
                            className="min-h-[34px] px-3 rounded-lg bg-[#E5B84B] text-[#060D1C] text-xs font-bold hover:bg-[#F2C964] disabled:opacity-50 inline-flex items-center gap-1"
                          >
                            <Play className="w-3 h-3 fill-current" />
                            {lang === 'vi' ? 'Chơi ngay' : 'Play'}
                          </button>
                        </>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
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
                    {onAudioStudyPack && (
                      <button
                        type="button"
                        onClick={() => {
                          soundEngine.playClick();
                          onAudioStudyPack(pack.id);
                        }}
                        className="min-h-[44px] px-3.5 rounded-xl border border-emerald-400/40 bg-emerald-500/10 text-emerald-200 hover:bg-emerald-500/20 text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap"
                        title={lang === 'vi' ? 'Nghe ôn Flashcard rảnh tay' : 'Hands-Free Audio Flashcards'}
                      >
                        <Headphones className="w-3.5 h-3.5" />
                        {lang === 'vi' ? 'Nghe Ôn' : 'Audio'}
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => {
                        soundEngine.playClick();
                        printPackAsExamPdf(offlinePacks[pack.id], lang, true);
                      }}
                      className="min-h-[44px] px-3 rounded-xl border border-amber-400/35 bg-amber-400/10 text-amber-200 hover:bg-amber-400/20 text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap"
                      title={lang === 'vi' ? 'In đề thi giấy / Lưu PDF kèm đáp án' : 'Print Exam Sheet / Save PDF with Answer Key'}
                    >
                      <Printer className="w-3.5 h-3.5" />
                      <span>{lang === 'vi' ? 'In PDF' : 'PDF'}</span>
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
