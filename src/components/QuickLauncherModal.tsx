import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  BookOpen,
  Compass,
  Flame,
  Grid2X2,
  ListOrdered,
  Package,
  Pin,
  PinOff,
  Search,
  Settings,
  Sparkles,
  Trophy,
  X,
  Zap,
} from 'lucide-react';
import type { Language, QuestionPackFull } from '../types/game.ts';

export interface QuickLauncherAction {
  id: string;
  group: 'mode' | 'pack' | 'tool';
  title: string;
  subtitle: string;
  keywords: string;
  pinnable?: boolean;
  onRun: () => void;
}

interface QuickLauncherModalProps {
  lang: Language;
  actions: QuickLauncherAction[];
  pinnedModeIds: string[];
  offlinePacks: Record<string, QuestionPackFull>;
  onTogglePin: (modeId: string) => void;
  onPlayPack: (packId: string) => void;
  onAudioStudyPack: (packId: string) => void;
  onClose: () => void;
}

const UI_TEXT: Record<
  Language,
  {
    placeholder: string;
    modesSection: string;
    packsSection: string;
    toolsSection: string;
    empty: string;
    pinHint: string;
    listenBtn: string;
    playBtn: string;
    kbdHint: string;
  }
> = {
  vi: {
    placeholder: 'Tìm chế độ chơi, bộ câu hỏi, hoặc tiện ích... (Ctrl+K)',
    modesSection: 'Chế độ đấu trí',
    packsSection: 'Bộ câu hỏi Offline / AI / Studio',
    toolsSection: 'Tiện ích & Cài đặt',
    empty: 'Không tìm thấy kết quả phù hợp.',
    pinHint: 'Ghim tối đa 4 chế độ yêu thích lên đầu trang chủ',
    listenBtn: 'Nghe Flashcard',
    playBtn: 'Chơi',
    kbdHint: '↑↓ chọn · Enter mở · Esc đóng',
  },
  en: {
    placeholder: 'Search game modes, packs, or tools... (Ctrl+K)',
    modesSection: 'Game Modes',
    packsSection: 'Offline / AI / Studio Packs',
    toolsSection: 'Utilities & Settings',
    empty: 'No matching results found.',
    pinHint: 'Pin up to 4 favorite modes to the top of your home hub',
    listenBtn: 'Audio Cards',
    playBtn: 'Play',
    kbdHint: '↑↓ navigate · Enter launch · Esc close',
  },
  ja: {
    placeholder: 'モード・パック・ツールを検索... (Ctrl+K)',
    modesSection: 'ゲームモード',
    packsSection: 'オフライン / AI パック',
    toolsSection: 'ツールと設定',
    empty: '一致する項目が見つかりません。',
    pinHint: 'お気に入りモードを最大4つホーム上部にピン留め可能',
    listenBtn: '音声カード',
    playBtn: 'プレイ',
    kbdHint: '↑↓ 移動 · Enter 実行 · Esc 閉じる',
  },
  es: {
    placeholder: 'Buscar modos, paquetes o herramientas... (Ctrl+K)',
    modesSection: 'Modos de juego',
    packsSection: 'Paquetes Offline / AI / Studio',
    toolsSection: 'Herramientas y Ajustes',
    empty: 'No se encontraron resultados.',
    pinHint: 'Fija hasta 4 modos favoritos en la parte superior del inicio',
    listenBtn: 'Audio Cards',
    playBtn: 'Jugar',
    kbdHint: '↑↓ mover · Enter abrir · Esc cerrar',
  },
};

export const QuickLauncherModal: React.FC<QuickLauncherModalProps> = ({
  lang,
  actions,
  pinnedModeIds,
  offlinePacks,
  onTogglePin,
  onPlayPack,
  onAudioStudyPack,
  onClose,
}) => {
  const ui = UI_TEXT[lang];
  const [query, setQuery] = useState('');
  const [cursor, setCursor] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  const packList = useMemo(() => Object.values(offlinePacks), [offlinePacks]);

  const filteredModes = useMemo(() => {
    const q = query.trim().toLowerCase();
    return actions.filter((a) => {
      if (a.group !== 'mode') return false;
      if (!q) return true;
      return `${a.title} ${a.subtitle} ${a.keywords}`.toLowerCase().includes(q);
    });
  }, [actions, query]);

  const filteredTools = useMemo(() => {
    const q = query.trim().toLowerCase();
    return actions.filter((a) => {
      if (a.group !== 'tool') return false;
      if (!q) return true;
      return `${a.title} ${a.subtitle} ${a.keywords}`.toLowerCase().includes(q);
    });
  }, [actions, query]);

  const filteredPacks = useMemo(() => {
    const q = query.trim().toLowerCase();
    return packList.filter((p) => {
      if (!q) return true;
      return `${p.title[lang]} ${p.description[lang]} ${p.accentTag}`.toLowerCase().includes(q);
    });
  }, [packList, query, lang]);

  const flatLaunchables = useMemo(() => {
    const list: { key: string; run: () => void }[] = [];
    filteredModes.forEach((m) => list.push({ key: `mode:${m.id}`, run: m.onRun }));
    filteredTools.forEach((t) => list.push({ key: `tool:${t.id}`, run: t.onRun }));
    filteredPacks.forEach((p) => list.push({ key: `pack:${p.id}`, run: () => onPlayPack(p.id) }));
    return list;
  }, [filteredModes, filteredTools, filteredPacks, onPlayPack]);

  useEffect(() => {
    setCursor(0);
  }, [query]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        setCursor((c) => (flatLaunchables.length > 0 ? (c + 1) % flatLaunchables.length : 0));
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setCursor((c) =>
          flatLaunchables.length > 0 ? (c - 1 + flatLaunchables.length) % flatLaunchables.length : 0
        );
      } else if (e.key === 'Enter' && flatLaunchables[cursor]) {
        e.preventDefault();
        flatLaunchables[cursor].run();
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [flatLaunchables, cursor, onClose]);

  const activeKey = flatLaunchables[cursor]?.key;

  const renderIcon = (id: string) => {
    if (id === 'chronology') return <ListOrdered className="h-4 w-4 text-amber-300" />;
    if (id === 'connections') return <Grid2X2 className="h-4 w-4 text-violet-300" />;
    if (id === 'triathlon') return <Flame className="h-4 w-4 text-orange-300" />;
    if (id === 'study' || id === 'audio_flashcards') return <BookOpen className="h-4 w-4 text-emerald-300" />;
    if (id === 'settings_backup') return <Settings className="h-4 w-4 text-cyan-300" />;
    if (id === 'worldtour') return <Compass className="h-4 w-4 text-sky-300" />;
    if (id === 'trophy' || id === 'iq_radar') return <Trophy className="h-4 w-4 text-amber-300" />;
    if (id === 'blitz' || id === 'visualblitz') return <Zap className="h-4 w-4 text-yellow-300" />;
    return <Sparkles className="h-4 w-4 text-amber-300" />;
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center bg-slate-950/80 px-4 pt-12 backdrop-blur-sm sm:pt-20"
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl overflow-hidden rounded-3xl border border-white/15 bg-[#0A1429] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Search Header */}
        <div className="flex items-center gap-3 border-b border-white/10 px-4 py-3.5">
          <Search className="h-5 w-5 shrink-0 text-amber-300" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={ui.placeholder}
            className="w-full bg-transparent text-sm text-white placeholder-slate-400 outline-none sm:text-base"
          />
          <button
            type="button"
            onClick={onClose}
            aria-label="Close quick launcher"
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-white/10 text-slate-300 hover:bg-white/10"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Scrollable Results */}
        <div className="max-h-[62vh] overflow-y-auto p-3">
          {flatLaunchables.length === 0 && (
            <div className="py-10 text-center text-sm text-slate-400">{ui.empty}</div>
          )}

          {filteredModes.length > 0 && (
            <div className="mb-4">
              <div className="mb-1.5 flex items-center justify-between px-2 text-xs font-semibold uppercase tracking-wider text-slate-400">
                <span>{ui.modesSection}</span>
                <span className="hidden text-[11px] font-normal normal-case text-slate-500 sm:inline">
                  {ui.pinHint}
                </span>
              </div>
              <div className="space-y-1">
                {filteredModes.map((action) => {
                  const isActive = activeKey === `mode:${action.id}`;
                  const isPinned = pinnedModeIds.includes(action.id);
                  return (
                    <div
                      key={action.id}
                      className={`flex items-center justify-between gap-2 rounded-2xl px-3 py-2.5 transition ${
                        isActive ? 'bg-amber-400/15 ring-1 ring-amber-400/40' : 'hover:bg-white/5'
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => {
                          action.onRun();
                          onClose();
                        }}
                        className="flex flex-1 items-center gap-3 text-left"
                      >
                        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-slate-900/90">
                          {renderIcon(action.id)}
                        </span>
                        <div className="min-w-0">
                          <div className="truncate text-sm font-bold text-white">{action.title}</div>
                          <div className="truncate text-xs text-slate-400">{action.subtitle}</div>
                        </div>
                      </button>

                      {action.pinnable && (
                        <button
                          type="button"
                          onClick={() => onTogglePin(action.id)}
                          title={isPinned ? 'Unpin' : 'Pin'}
                          className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border transition ${
                            isPinned
                              ? 'border-amber-400/40 bg-amber-400/20 text-amber-300'
                              : 'border-white/10 bg-white/5 text-slate-400 hover:text-white'
                          }`}
                        >
                          {isPinned ? <Pin className="h-4 w-4" /> : <PinOff className="h-4 w-4" />}
                        </button>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {filteredTools.length > 0 && (
            <div className="mb-4">
              <div className="mb-1.5 px-2 text-xs font-semibold uppercase tracking-wider text-slate-400">
                {ui.toolsSection}
              </div>
              <div className="space-y-1">
                {filteredTools.map((action) => {
                  const isActive = activeKey === `tool:${action.id}`;
                  return (
                    <button
                      key={action.id}
                      type="button"
                      onClick={() => {
                        action.onRun();
                        onClose();
                      }}
                      className={`flex w-full items-center gap-3 rounded-2xl px-3 py-2.5 text-left transition ${
                        isActive ? 'bg-cyan-400/15 ring-1 ring-cyan-400/40' : 'hover:bg-white/5'
                      }`}
                    >
                      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-slate-900/90">
                        {renderIcon(action.id)}
                      </span>
                      <div className="min-w-0 flex-1">
                        <div className="truncate text-sm font-bold text-white">{action.title}</div>
                        <div className="truncate text-xs text-slate-400">{action.subtitle}</div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {filteredPacks.length > 0 && (
            <div>
              <div className="mb-1.5 px-2 text-xs font-semibold uppercase tracking-wider text-slate-400">
                {ui.packsSection}
              </div>
              <div className="space-y-1">
                {filteredPacks.map((pack) => {
                  const isActive = activeKey === `pack:${pack.id}`;
                  return (
                    <div
                      key={pack.id}
                      className={`flex items-center justify-between gap-2 rounded-2xl px-3 py-2.5 transition ${
                        isActive ? 'bg-emerald-400/15 ring-1 ring-emerald-400/40' : 'hover:bg-white/5'
                      }`}
                    >
                      <div className="flex min-w-0 flex-1 items-center gap-3">
                        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-slate-900/90">
                          <Package className="h-4 w-4 text-emerald-300" />
                        </span>
                        <div className="min-w-0">
                          <div className="truncate text-sm font-bold text-white">{pack.title[lang]}</div>
                          <div className="truncate text-xs text-slate-400">
                            {pack.questions.length} Q · {pack.accentTag}
                          </div>
                        </div>
                      </div>
                      <div className="flex shrink-0 items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => {
                            onAudioStudyPack(pack.id);
                            onClose();
                          }}
                          className="whitespace-nowrap rounded-lg border border-emerald-400/30 bg-emerald-500/10 px-2.5 py-1.5 text-xs font-semibold text-emerald-200 hover:bg-emerald-500/20"
                        >
                          {ui.listenBtn}
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            onPlayPack(pack.id);
                            onClose();
                          }}
                          className="whitespace-nowrap rounded-lg bg-amber-400 px-3 py-1.5 text-xs font-bold text-slate-950 hover:brightness-110"
                        >
                          {ui.playBtn}
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        {/* Footer Hints */}
        <div className="flex items-center justify-between border-t border-white/10 bg-slate-950/60 px-4 py-2.5 text-xs text-slate-400">
          <span>{ui.kbdHint}</span>
          <span className="font-mono-num text-amber-300/90">Ctrl + K</span>
        </div>
      </div>
    </div>
  );
};
