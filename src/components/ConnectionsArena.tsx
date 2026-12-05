import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  CheckCircle2,
  Coins,
  Grid2X2,
  Lightbulb,
  RotateCcw,
  Shuffle,
  Trophy,
  X,
} from 'lucide-react';
import { CONNECTIONS_BOARDS } from '../data/wave10Modes.ts';
import { soundEngine } from '../lib/soundEngine.ts';
import type { ConnectionsBoard, ConnectionsGroup, ConnectionsTier, Language } from '../types/game.ts';

interface ConnectionsArenaProps {
  lang: Language;
  winsCount: number;
  onExit: () => void;
  onComplete: (summary: {
    won: boolean;
    boardTitle: string;
    mistakesUsed: number;
    solvedGroups: number;
    goldEarned: number;
    xpEarned: number;
  }) => void;
}

interface TileItem {
  key: string;
  groupId: string;
  label: Record<Language, string>;
}

const MAX_MISTAKES = 4;

const TIER_STYLES: Record<ConnectionsTier, { bg: string; border: string; badge: string; shape: string }> = {
  easy: {
    bg: 'bg-emerald-500/20',
    border: 'border-emerald-400/45',
    badge: 'text-emerald-200',
    shape: '●',
  },
  medium: {
    bg: 'bg-amber-500/20',
    border: 'border-amber-400/45',
    badge: 'text-amber-200',
    shape: '▲',
  },
  hard: {
    bg: 'bg-violet-500/20',
    border: 'border-violet-400/45',
    badge: 'text-violet-200',
    shape: '■',
  },
  expert: {
    bg: 'bg-rose-500/20',
    border: 'border-rose-400/45',
    badge: 'text-rose-200',
    shape: '◆',
  },
};

function shuffleTiles(board: ConnectionsBoard): TileItem[] {
  const all: TileItem[] = [];
  board.groups.forEach((group) => {
    group.items.forEach((label, idx) => {
      all.push({ key: `${group.id}-${idx}`, groupId: group.id, label });
    });
  });
  for (let i = all.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [all[i], all[j]] = [all[j], all[i]];
  }
  return all;
}

const UI_TEXT: Record<
  Language,
  {
    title: string;
    subtitle: string;
    mistakesLeft: string;
    winsLabel: string;
    shuffle: string;
    deselect: string;
    hint: string;
    submit: string;
    oneAway: string;
    wrongGroup: string;
    alreadyTried: string;
    hintMsg: string;
    winTitle: string;
    loseTitle: string;
    goldEarned: string;
    nextBoard: string;
    replay: string;
    backHome: string;
    boardSelect: string;
  }
> = {
  vi: {
    title: 'Mạng Lưới Kết Nối 4×4',
    subtitle: 'Tìm 4 nhóm kiến thức ẩn — mỗi nhóm gồm 4 ô chung chủ đề',
    mistakesLeft: 'Lượt sai còn lại',
    winsLabel: 'Bảng đã giải',
    shuffle: 'Xáo trộn',
    deselect: 'Bỏ chọn',
    hint: 'Gợi ý',
    submit: 'Kiểm tra (4)',
    oneAway: 'Rất sát! Đúng 3/4 ô — chỉ lệch 1 ô nữa thôi!',
    wrongGroup: 'Chưa cùng nhóm — thử kết nối khác nhé!',
    alreadyTried: 'Bạn vừa thử tổ hợp này rồi.',
    hintMsg: 'Đã đánh dấu 2 ô thuộc cùng một nhóm!',
    winTitle: 'Giải mã hoàn hảo 4 nhóm!',
    loseTitle: 'Hết lượt thử — Xem đáp án đầy đủ',
    goldEarned: 'Vàng nhận được',
    nextBoard: 'Bảng tiếp theo',
    replay: 'Chơi lại bảng này',
    backHome: 'Về sảnh',
    boardSelect: 'Chủ đề bảng',
  },
  en: {
    title: 'Connections 4×4 Grid',
    subtitle: 'Find 4 hidden groups of 4 related knowledge tiles',
    mistakesLeft: 'Mistakes Left',
    winsLabel: 'Boards Solved',
    shuffle: 'Shuffle',
    deselect: 'Deselect',
    hint: 'Hint',
    submit: 'Submit (4)',
    oneAway: 'One away! 3 of 4 tiles belong together.',
    wrongGroup: 'Not a matching group — try another combination.',
    alreadyTried: 'You already tried this combination.',
    hintMsg: 'Highlighted 2 tiles from the same group!',
    winTitle: 'All 4 Groups Decoded!',
    loseTitle: 'Out of Tries — Full Solution',
    goldEarned: 'Gold Earned',
    nextBoard: 'Next Board',
    replay: 'Replay Board',
    backHome: 'Back to Hub',
    boardSelect: 'Select Board',
  },
  ja: {
    title: 'コネクション 4×4 グリッド',
    subtitle: '共通テーマを持つ4枚×4グループを見つけ出そう',
    mistakesLeft: '残りミス可能数',
    winsLabel: 'クリア数',
    shuffle: 'シャッフル',
    deselect: '選択解除',
    hint: 'ヒント',
    submit: '判定 (4)',
    oneAway: '惜しい！3/4が同じグループです！',
    wrongGroup: 'グループが一致しません。別の組み合わせを試そう。',
    alreadyTried: 'その組み合わせはすでに試しました。',
    hintMsg: '同じグループの2枚をハイライトしました！',
    winTitle: '全4グループ完全解読！',
    loseTitle: '回数終了 — 正解一覧',
    goldEarned: '獲得ゴールド',
    nextBoard: '次のボード',
    replay: 'もう一度挑戦',
    backHome: 'ホームへ',
    boardSelect: 'ボード選択',
  },
  es: {
    title: 'Conexiones 4×4',
    subtitle: 'Descubre 4 grupos ocultos de 4 conceptos relacionados',
    mistakesLeft: 'Errores restantes',
    winsLabel: 'Tableros resueltos',
    shuffle: 'Mezclar',
    deselect: 'Limpiar',
    hint: 'Pista',
    submit: 'Comprobar (4)',
    oneAway: '¡Casi! 3 de 4 pertenecen al mismo grupo.',
    wrongGroup: 'No coinciden — prueba otra combinación.',
    alreadyTried: 'Ya probaste esta combinación.',
    hintMsg: '¡Resaltamos 2 fichas del mismo grupo!',
    winTitle: '¡Los 4 grupos descifrados!',
    loseTitle: 'Sin intentos — Solución completa',
    goldEarned: 'Oro ganado',
    nextBoard: 'Siguiente tablero',
    replay: 'Repetir tablero',
    backHome: 'Volver',
    boardSelect: 'Elegir tablero',
  },
};

export const ConnectionsArena: React.FC<ConnectionsArenaProps> = ({
  lang,
  winsCount,
  onExit,
  onComplete,
}) => {
  const ui = UI_TEXT[lang];
  const [boardIndex, setBoardIndex] = useState(0);
  const board = CONNECTIONS_BOARDS[boardIndex];

  const [tiles, setTiles] = useState<TileItem[]>(() => shuffleTiles(board));
  const [selectedKeys, setSelectedKeys] = useState<string[]>([]);
  const [solvedGroupIds, setSolvedGroupIds] = useState<string[]>([]);
  const [mistakes, setMistakes] = useState(0);
  const [triedSignatures, setTriedSignatures] = useState<string[]>([]);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [hintKeys, setHintKeys] = useState<string[]>([]);
  const [hintUsed, setHintUsed] = useState(false);
  const [outcome, setOutcome] = useState<'playing' | 'won' | 'lost'>('playing');

  const solvedGroups: ConnectionsGroup[] = useMemo(
    () =>
      solvedGroupIds
        .map((id) => board.groups.find((g) => g.id === id))
        .filter((g): g is ConnectionsGroup => Boolean(g)),
    [solvedGroupIds, board]
  );

  const remainingTiles = useMemo(
    () => tiles.filter((t) => !solvedGroupIds.includes(t.groupId)),
    [tiles, solvedGroupIds]
  );

  const loadBoard = (idx: number) => {
    const nextBoard = CONNECTIONS_BOARDS[idx % CONNECTIONS_BOARDS.length];
    setBoardIndex(idx % CONNECTIONS_BOARDS.length);
    setTiles(shuffleTiles(nextBoard));
    setSelectedKeys([]);
    setSolvedGroupIds([]);
    setMistakes(0);
    setTriedSignatures([]);
    setFeedback(null);
    setHintKeys([]);
    setHintUsed(false);
    setOutcome('playing');
  };

  const toggleTile = (key: string) => {
    if (outcome !== 'playing') return;
    setFeedback(null);
    setSelectedKeys((prev) => {
      if (prev.includes(key)) {
        soundEngine.playClick();
        return prev.filter((k) => k !== key);
      }
      if (prev.length >= 4) return prev;
      soundEngine.playSelect();
      return [...prev, key];
    });
  };

  const handleShuffle = () => {
    if (outcome !== 'playing') return;
    soundEngine.playClick();
    setTiles((prev) => {
      const copy = [...prev];
      for (let i = copy.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [copy[i], copy[j]] = [copy[j], copy[i]];
      }
      return copy;
    });
  };

  const handleHint = () => {
    if (outcome !== 'playing' || hintUsed) return;
    const unsolvedGroup = board.groups.find((g) => !solvedGroupIds.includes(g.id));
    if (!unsolvedGroup) return;
    const groupTileKeys = remainingTiles
      .filter((t) => t.groupId === unsolvedGroup.id)
      .slice(0, 2)
      .map((t) => t.key);
    soundEngine.playLifeline();
    setHintKeys(groupTileKeys);
    setHintUsed(true);
    setFeedback(ui.hintMsg);
  };

  const handleSubmit = () => {
    if (outcome !== 'playing' || selectedKeys.length !== 4) return;
    const signature = [...selectedKeys].sort().join('|');
    if (triedSignatures.includes(signature)) {
      setFeedback(ui.alreadyTried);
      return;
    }

    const pickedTiles = selectedKeys
      .map((key) => tiles.find((t) => t.key === key))
      .filter((t): t is TileItem => Boolean(t));

    const counts: Record<string, number> = {};
    pickedTiles.forEach((t) => {
      counts[t.groupId] = (counts[t.groupId] ?? 0) + 1;
    });
    const entries = Object.entries(counts).sort((a, b) => b[1] - a[1]);
    const [topGroupId, topCount] = entries[0];

    if (topCount === 4) {
      const nextSolved = [...solvedGroupIds, topGroupId];
      setSolvedGroupIds(nextSolved);
      setSelectedKeys([]);
      setHintKeys([]);
      setFeedback(null);
      if (nextSolved.length === 4) {
        const goldEarned = Math.max(80, 220 - mistakes * 30 - (hintUsed ? 25 : 0));
        const xpEarned = 110;
        setOutcome('won');
        soundEngine.playVictory();
        onComplete({
          won: true,
          boardTitle: board.title[lang],
          mistakesUsed: mistakes,
          solvedGroups: 4,
          goldEarned,
          xpEarned,
        });
      } else {
        soundEngine.playMilestone();
      }
      return;
    }

    const nextMistakes = mistakes + 1;
    setTriedSignatures((prev) => [...prev, signature]);
    setMistakes(nextMistakes);
    soundEngine.playWrong();

    if (nextMistakes >= MAX_MISTAKES) {
      const goldEarned = solvedGroupIds.length * 25;
      const xpEarned = 35 + solvedGroupIds.length * 15;
      setOutcome('lost');
      setSelectedKeys([]);
      setSolvedGroupIds(board.groups.map((g) => g.id));
      setFeedback(null);
      onComplete({
        won: false,
        boardTitle: board.title[lang],
        mistakesUsed: nextMistakes,
        solvedGroups: solvedGroupIds.length,
        goldEarned,
        xpEarned,
      });
    } else {
      setFeedback(topCount === 3 ? ui.oneAway : ui.wrongGroup);
    }
  };

  const mistakesRemaining = Math.max(0, MAX_MISTAKES - mistakes);

  return (
    <div className="mx-auto max-w-3xl px-4 py-4 sm:py-6">
      {/* Top Bar */}
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={onExit}
          className="inline-flex min-h-[40px] items-center gap-1.5 whitespace-nowrap rounded-xl border border-white/10 bg-white/5 px-3.5 py-2 text-sm font-medium text-slate-200 hover:bg-white/10"
        >
          <ArrowLeft className="h-4 w-4" />
          {ui.backHome}
        </button>

        <div className="flex flex-wrap items-center gap-3 text-xs sm:text-sm">
          <span className="font-mono-num text-emerald-300">
            {ui.winsLabel}: <strong>{winsCount}</strong>
          </span>
          <span className="text-slate-600">·</span>
          <label className="flex items-center gap-2 text-slate-300">
            <span className="hidden sm:inline">{ui.boardSelect}:</span>
            <select
              value={boardIndex}
              onChange={(e) => loadBoard(Number(e.target.value))}
              className="rounded-lg border border-white/15 bg-[#0C1832] px-2.5 py-1.5 text-xs font-semibold text-white outline-none focus:border-amber-400"
            >
              {CONNECTIONS_BOARDS.map((b, idx) => (
                <option key={b.id} value={idx}>
                  #{idx + 1} · {b.title[lang]}
                </option>
              ))}
            </select>
          </label>
        </div>
      </div>

      {/* Main Arena Card */}
      <div className="rounded-3xl border border-white/10 bg-[#0C1832] p-4 shadow-2xl sm:p-6">
        <div className="flex flex-wrap items-start justify-between gap-3 border-b border-white/10 pb-4">
          <div>
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-violet-300">
              <Grid2X2 className="h-4 w-4" />
              {board.title[lang]}
            </div>
            <h1 className="font-display mt-1 text-xl font-bold text-white sm:text-2xl">{ui.title}</h1>
            <p className="mt-0.5 text-xs text-slate-400 sm:text-sm">{ui.subtitle}</p>
          </div>

          <div className="flex items-center gap-2 rounded-xl border border-white/10 bg-slate-900/80 px-3 py-2">
            <span className="text-xs text-slate-400">{ui.mistakesLeft}:</span>
            <div className="flex items-center gap-1.5">
              {[0, 1, 2, 3].map((dot) => (
                <span
                  key={dot}
                  className={`h-2.5 w-2.5 rounded-full transition ${
                    dot < mistakesRemaining ? 'bg-amber-400' : 'bg-slate-700'
                  }`}
                />
              ))}
            </div>
          </div>
        </div>

        {/* Solved Group Banners */}
        {solvedGroups.length > 0 && (
          <div className="mt-4 space-y-2.5">
            {solvedGroups.map((group) => {
              const style = TIER_STYLES[group.tier];
              return (
                <div
                  key={group.id}
                  className={`rounded-2xl border px-4 py-3 text-center ${style.bg} ${style.border}`}
                >
                  <div className={`text-sm font-extrabold uppercase tracking-wide ${style.badge}`}>
                    <span className="mr-1.5">{style.shape}</span>
                    {group.title[lang]}
                  </div>
                  <div className="mt-1 text-xs font-semibold text-white sm:text-sm">
                    {group.items.map((item) => item[lang]).join(' · ')}
                  </div>
                  <div className="mt-1 text-xs text-slate-300/90">{group.explanation[lang]}</div>
                </div>
              );
            })}
          </div>
        )}

        {/* Active 4x4 Remaining Grid */}
        {outcome === 'playing' && remainingTiles.length > 0 && (
          <div className="mt-4 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
            {remainingTiles.map((tile) => {
              const isSelected = selectedKeys.includes(tile.key);
              const isHinted = hintKeys.includes(tile.key);
              return (
                <button
                  key={tile.key}
                  type="button"
                  onClick={() => toggleTile(tile.key)}
                  className={`flex min-h-[68px] items-center justify-center rounded-2xl border px-2.5 py-3 text-center text-xs font-bold leading-snug transition sm:min-h-[76px] sm:text-sm ${
                    isSelected
                      ? 'scale-[0.98] border-amber-300 bg-amber-400 text-slate-950 shadow-lg'
                      : isHinted
                        ? 'border-cyan-400/70 bg-cyan-500/20 text-cyan-100'
                        : 'border-white/15 bg-slate-900/85 text-slate-100 hover:border-white/30 hover:bg-slate-800'
                  }`}
                >
                  {tile.label[lang]}
                </button>
              );
            })}
          </div>
        )}

        {/* Feedback Banner */}
        {feedback && outcome === 'playing' && (
          <div className="mt-4 rounded-xl border border-amber-400/30 bg-amber-500/10 px-4 py-2.5 text-center text-sm font-semibold text-amber-200">
            {feedback}
          </div>
        )}

        {/* Controls or End Summary */}
        {outcome === 'playing' ? (
          <div className="mt-5 flex flex-wrap items-center justify-between gap-2.5">
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={handleShuffle}
                className="inline-flex min-h-[42px] items-center gap-1.5 whitespace-nowrap rounded-xl border border-white/15 bg-white/5 px-3.5 py-2 text-xs font-semibold text-slate-200 hover:bg-white/10 sm:text-sm"
              >
                <Shuffle className="h-4 w-4" />
                {ui.shuffle}
              </button>
              <button
                type="button"
                disabled={selectedKeys.length === 0}
                onClick={() => setSelectedKeys([])}
                className="inline-flex min-h-[42px] items-center gap-1.5 whitespace-nowrap rounded-xl border border-white/15 bg-white/5 px-3.5 py-2 text-xs font-semibold text-slate-200 hover:bg-white/10 disabled:opacity-40 sm:text-sm"
              >
                <X className="h-4 w-4" />
                {ui.deselect}
              </button>
              <button
                type="button"
                disabled={hintUsed}
                onClick={handleHint}
                className="inline-flex min-h-[42px] items-center gap-1.5 whitespace-nowrap rounded-xl border border-cyan-400/30 bg-cyan-500/10 px-3.5 py-2 text-xs font-semibold text-cyan-200 hover:bg-cyan-500/20 disabled:opacity-40 sm:text-sm"
              >
                <Lightbulb className="h-4 w-4" />
                {ui.hint}
              </button>
            </div>

            <button
              type="button"
              disabled={selectedKeys.length !== 4}
              onClick={handleSubmit}
              className="inline-flex min-h-[44px] items-center gap-2 whitespace-nowrap rounded-xl bg-gradient-to-r from-amber-400 to-orange-500 px-5 py-2.5 text-sm font-bold text-slate-950 transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-40"
            >
              <CheckCircle2 className="h-4 w-4" />
              {ui.submit}
            </button>
          </div>
        ) : (
          <div className="mt-6 rounded-2xl border border-white/15 bg-slate-950/70 p-5 text-center">
            <div className="flex items-center justify-center gap-2 text-lg font-bold text-white">
              <Trophy className={`h-5 w-5 ${outcome === 'won' ? 'text-amber-300' : 'text-slate-400'}`} />
              {outcome === 'won' ? ui.winTitle : ui.loseTitle}
            </div>
            {outcome === 'won' && (
              <div className="font-mono-num mt-2 inline-flex items-center gap-1.5 text-sm font-bold text-amber-300">
                <Coins className="h-4 w-4" />
                {ui.goldEarned}: +{Math.max(80, 220 - mistakes * 30 - (hintUsed ? 25 : 0))}
              </div>
            )}
            <div className="mt-4 flex flex-wrap justify-center gap-3">
              <button
                type="button"
                onClick={() => loadBoard(boardIndex + 1)}
                className="inline-flex min-h-[44px] items-center gap-2 whitespace-nowrap rounded-xl bg-gradient-to-r from-emerald-400 to-teal-500 px-5 py-2.5 text-sm font-bold text-slate-950 hover:brightness-110"
              >
                {ui.nextBoard}
              </button>
              <button
                type="button"
                onClick={() => loadBoard(boardIndex)}
                className="inline-flex min-h-[44px] items-center gap-2 whitespace-nowrap rounded-xl border border-white/15 bg-white/5 px-4 py-2.5 text-sm font-semibold text-slate-200 hover:bg-white/10"
              >
                <RotateCcw className="h-4 w-4" />
                {ui.replay}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
