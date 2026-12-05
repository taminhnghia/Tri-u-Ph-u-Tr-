import React, { useMemo, useState } from 'react';
import {
  ArrowDown,
  ArrowLeft,
  ArrowUp,
  CheckCircle2,
  Coins,
  Flame,
  ListOrdered,
  RotateCcw,
  Sparkles,
  Trophy,
  XCircle,
} from 'lucide-react';
import { CHRONOLOGY_ROUNDS } from '../data/wave10Modes.ts';
import { soundEngine } from '../lib/soundEngine.ts';
import type { ChronologyItem, ChronologyRound, Language } from '../types/game.ts';

interface ChronologyArenaProps {
  lang: Language;
  bestScore: number;
  onExit: () => void;
  onComplete: (summary: {
    score: number;
    perfectRounds: number;
    totalRounds: number;
    goldEarned: number;
    xpEarned: number;
  }) => void;
}

const TOTAL_ROUNDS = 5;

function shuffleArray<T>(arr: readonly T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function buildRoundDeck(): ChronologyRound[] {
  return shuffleArray(CHRONOLOGY_ROUNDS).slice(0, TOTAL_ROUNDS);
}

function shuffleRoundItems(round: ChronologyRound): ChronologyItem[] {
  let candidate = shuffleArray(round.items);
  // Ensure it does not start already sorted
  if (candidate.every((item, idx) => item.rank === idx + 1)) {
    candidate = [candidate[1], candidate[0], candidate[3], candidate[2]];
  }
  return candidate;
}

const UI_TEXT: Record<
  Language,
  {
    title: string;
    subtitle: string;
    roundLabel: string;
    score: string;
    best: string;
    combo: string;
    tapPrompt: string;
    selectedOrder: string;
    poolTitle: string;
    clearOrder: string;
    submit: string;
    nextRound: string;
    finish: string;
    perfectBanner: string;
    partialBanner: string;
    trueOrder: string;
    doneTitle: string;
    perfectRounds: string;
    goldEarned: string;
    xpEarned: string;
    playAgain: string;
    backHome: string;
    slotEmpty: string;
  }
> = {
  vi: {
    title: 'Thang Thời Gian & Thứ Hạng',
    subtitle: 'Chạm lần lượt 4 thẻ để xếp đúng thứ tự từ 1 đến 4',
    roundLabel: 'Vòng',
    score: 'Điểm',
    best: 'Kỷ lục',
    combo: 'Chuỗi chuẩn',
    tapPrompt: 'Chạm từng thẻ bên dưới theo đúng thứ tự yêu cầu',
    selectedOrder: 'Thứ tự bạn xếp',
    poolTitle: 'Chọn thẻ tiếp theo',
    clearOrder: 'Xếp lại',
    submit: 'Chốt thứ tự',
    nextRound: 'Vòng tiếp theo',
    finish: 'Xem tổng kết',
    perfectBanner: 'Chuẩn xác 4/4! Thưởng combo',
    partialBanner: 'Đúng vị trí',
    trueOrder: 'Thứ tự chuẩn xác',
    doneTitle: 'Hoàn thành Thang Thứ Hạng',
    perfectRounds: 'Vòng chuẩn 4/4',
    goldEarned: 'Vàng nhận được',
    xpEarned: 'Kinh nghiệm Mùa',
    playAgain: 'Chơi bộ mới',
    backHome: 'Về sảnh',
    slotEmpty: 'Chờ chọn...',
  },
  en: {
    title: 'Chronology & Ranking Ladder',
    subtitle: 'Tap 4 cards in exact order from 1 to 4',
    roundLabel: 'Round',
    score: 'Score',
    best: 'Best',
    combo: 'Perfect Streak',
    tapPrompt: 'Tap cards below in the requested order',
    selectedOrder: 'Your Order',
    poolTitle: 'Pick Next Card',
    clearOrder: 'Reset Order',
    submit: 'Lock Order',
    nextRound: 'Next Round',
    finish: 'View Summary',
    perfectBanner: 'Perfect 4/4! Combo Bonus',
    partialBanner: 'Correct positions',
    trueOrder: 'True Order',
    doneTitle: 'Ladder Complete',
    perfectRounds: 'Perfect Rounds',
    goldEarned: 'Gold Earned',
    xpEarned: 'Season XP',
    playAgain: 'Play New Set',
    backHome: 'Back to Hub',
    slotEmpty: 'Waiting...',
  },
  ja: {
    title: '年代＆ランキング並べ替え',
    subtitle: '4枚のカードを1から4の正しい順番にタップしよう',
    roundLabel: 'ラウンド',
    score: 'スコア',
    best: 'ベスト',
    combo: 'パーフェクト連続',
    tapPrompt: '下のカードを指定された順番でタップしてください',
    selectedOrder: 'あなたの順番',
    poolTitle: 'カードを選ぶ',
    clearOrder: 'やり直す',
    submit: '順番を確定',
    nextRound: '次のラウンド',
    finish: '結果を見る',
    perfectBanner: '完全正解 4/4！コンボボーナス',
    partialBanner: '正解ポジション',
    trueOrder: '正しい順番',
    doneTitle: 'チャレンジ完了',
    perfectRounds: '完全正解ラウンド',
    goldEarned: '獲得ゴールド',
    xpEarned: 'シーズンXP',
    playAgain: '新しいセットで遊ぶ',
    backHome: 'ホームへ',
    slotEmpty: '選択待ち...',
  },
  es: {
    title: 'Escalera de Cronología y Ranking',
    subtitle: 'Toca las 4 tarjetas en orden exacto del 1 al 4',
    roundLabel: 'Ronda',
    score: 'Puntos',
    best: 'Récord',
    combo: 'Racha perfecta',
    tapPrompt: 'Toca las tarjetas de abajo en el orden pedido',
    selectedOrder: 'Tu orden',
    poolTitle: 'Elige la siguiente tarjeta',
    clearOrder: 'Reiniciar',
    submit: 'Confirmar orden',
    nextRound: 'Siguiente ronda',
    finish: 'Ver resumen',
    perfectBanner: '¡Perfecto 4/4! Bono combo',
    partialBanner: 'Posiciones correctas',
    trueOrder: 'Orden correcto',
    doneTitle: 'Escalera completada',
    perfectRounds: 'Rondas perfectas',
    goldEarned: 'Oro ganado',
    xpEarned: 'XP Temporada',
    playAgain: 'Jugar nuevo set',
    backHome: 'Volver',
    slotEmpty: 'Esperando...',
  },
};

export const ChronologyArena: React.FC<ChronologyArenaProps> = ({
  lang,
  bestScore,
  onExit,
  onComplete,
}) => {
  const ui = UI_TEXT[lang];
  const [deck, setDeck] = useState<ChronologyRound[]>(() => buildRoundDeck());
  const [roundIdx, setRoundIdx] = useState(0);
  const [poolItems, setPoolItems] = useState<ChronologyItem[]>(() => shuffleRoundItems(deck[0]));
  const [orderedIds, setOrderedIds] = useState<string[]>([]);
  const [revealed, setRevealed] = useState(false);
  const [score, setScore] = useState(0);
  const [combo, setCombo] = useState(0);
  const [perfectRounds, setPerfectRounds] = useState(0);
  const [lastRoundDelta, setLastRoundDelta] = useState(0);
  const [lastMatches, setLastMatches] = useState(0);
  const [finished, setFinished] = useState(false);

  const currentRound = deck[roundIdx];

  const itemsById = useMemo(() => {
    const map = new Map<string, ChronologyItem>();
    for (const item of currentRound.items) {
      map.set(item.id, item);
    }
    return map;
  }, [currentRound]);

  const orderedItems = useMemo(
    () => orderedIds.map((id) => itemsById.get(id)).filter((x): x is ChronologyItem => Boolean(x)),
    [orderedIds, itemsById]
  );

  const remainingPool = useMemo(
    () => poolItems.filter((item) => !orderedIds.includes(item.id)),
    [poolItems, orderedIds]
  );

  const sortedTrueItems = useMemo(
    () => [...currentRound.items].sort((a, b) => a.rank - b.rank),
    [currentRound]
  );

  const handlePickFromPool = (id: string) => {
    if (revealed || orderedIds.includes(id)) return;
    soundEngine.playSelect();
    setOrderedIds((prev) => [...prev, id]);
  };

  const handleRemoveFromSlot = (id: string) => {
    if (revealed) return;
    soundEngine.playClick();
    setOrderedIds((prev) => prev.filter((x) => x !== id));
  };

  const handleMoveSlot = (index: number, dir: -1 | 1) => {
    if (revealed) return;
    const target = index + dir;
    if (target < 0 || target >= orderedIds.length) return;
    soundEngine.playClick();
    setOrderedIds((prev) => {
      const next = [...prev];
      [next[index], next[target]] = [next[target], next[index]];
      return next;
    });
  };

  const handleSubmit = () => {
    if (revealed || orderedIds.length !== 4) return;
    let matches = 0;
    orderedIds.forEach((id, idx) => {
      const item = itemsById.get(id);
      if (item && item.rank === idx + 1) {
        matches += 1;
      }
    });
    const isPerfect = matches === 4;
    const nextCombo = isPerfect ? combo + 1 : 0;
    const roundPoints = isPerfect ? 250 + nextCombo * 50 : matches * 45;
    setLastMatches(matches);
    setLastRoundDelta(roundPoints);
    setScore((prev) => prev + roundPoints);
    setCombo(nextCombo);
    if (isPerfect) {
      setPerfectRounds((prev) => prev + 1);
      soundEngine.playMilestone();
    } else if (matches >= 2) {
      soundEngine.playCorrect();
    } else {
      soundEngine.playWrong();
    }
    setRevealed(true);
  };

  const handleNext = () => {
    if (roundIdx + 1 >= deck.length) {
      const goldEarned = Math.max(40, Math.round(score / 8) + perfectRounds * 35);
      const xpEarned = Math.max(30, perfectRounds * 25 + 45);
      setFinished(true);
      soundEngine.playVictory();
      onComplete({
        score,
        perfectRounds,
        totalRounds: deck.length,
        goldEarned,
        xpEarned,
      });
      return;
    }
    const nextIdx = roundIdx + 1;
    setRoundIdx(nextIdx);
    setPoolItems(shuffleRoundItems(deck[nextIdx]));
    setOrderedIds([]);
    setRevealed(false);
    setLastRoundDelta(0);
    setLastMatches(0);
  };

  const handleRestart = () => {
    const freshDeck = buildRoundDeck();
    setDeck(freshDeck);
    setRoundIdx(0);
    setPoolItems(shuffleRoundItems(freshDeck[0]));
    setOrderedIds([]);
    setRevealed(false);
    setScore(0);
    setCombo(0);
    setPerfectRounds(0);
    setLastRoundDelta(0);
    setLastMatches(0);
    setFinished(false);
  };

  if (finished) {
    const goldEarned = Math.max(40, Math.round(score / 8) + perfectRounds * 35);
    const xpEarned = Math.max(30, perfectRounds * 25 + 45);
    return (
      <div className="mx-auto max-w-2xl px-4 py-6">
        <div className="rounded-3xl border border-amber-400/25 bg-[#0C1832] p-6 text-center shadow-2xl sm:p-8">
          <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-amber-400/15 text-amber-300">
            <Trophy className="h-8 w-8" />
          </div>
          <h2 className="font-display text-2xl font-bold text-white sm:text-3xl">{ui.doneTitle}</h2>
          <p className="mt-1 text-sm text-slate-400">{ui.title}</p>

          <div className="mt-6 grid grid-cols-3 gap-3">
            <div className="rounded-2xl border border-white/10 bg-slate-900/70 p-3">
              <div className="text-xs text-slate-400">{ui.score}</div>
              <div className="font-mono-num mt-1 text-2xl font-bold text-amber-300">{score.toLocaleString()}</div>
            </div>
            <div className="rounded-2xl border border-white/10 bg-slate-900/70 p-3">
              <div className="text-xs text-slate-400">{ui.perfectRounds}</div>
              <div className="font-mono-num mt-1 text-2xl font-bold text-emerald-300">
                {perfectRounds}/{deck.length}
              </div>
            </div>
            <div className="rounded-2xl border border-white/10 bg-slate-900/70 p-3">
              <div className="text-xs text-slate-400">{ui.goldEarned}</div>
              <div className="font-mono-num mt-1 flex items-center justify-center gap-1 text-2xl font-bold text-amber-300">
                <Coins className="h-5 w-5" />+{goldEarned}
              </div>
            </div>
          </div>

          <p className="mt-3 text-xs text-indigo-300">
            {ui.xpEarned}: +{xpEarned} XP
          </p>

          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <button
              type="button"
              onClick={handleRestart}
              className="inline-flex min-h-[44px] items-center gap-2 whitespace-nowrap rounded-xl bg-gradient-to-r from-amber-400 to-orange-500 px-5 py-2.5 text-sm font-bold text-slate-950 transition hover:brightness-110"
            >
              <RotateCcw className="h-4 w-4" />
              {ui.playAgain}
            </button>
            <button
              type="button"
              onClick={onExit}
              className="inline-flex min-h-[44px] items-center gap-2 whitespace-nowrap rounded-xl border border-white/15 bg-white/5 px-5 py-2.5 text-sm font-semibold text-slate-200 transition hover:bg-white/10"
            >
              <ArrowLeft className="h-4 w-4" />
              {ui.backHome}
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl px-4 py-4 sm:py-6">
      {/* Top HUD */}
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={onExit}
          className="inline-flex min-h-[40px] items-center gap-1.5 whitespace-nowrap rounded-xl border border-white/10 bg-white/5 px-3.5 py-2 text-sm font-medium text-slate-200 transition hover:bg-white/10"
        >
          <ArrowLeft className="h-4 w-4" />
          {ui.backHome}
        </button>

        <div className="flex items-center gap-4 text-xs sm:text-sm">
          <span className="font-mono-num text-slate-300">
            {ui.roundLabel} <strong className="text-white">{roundIdx + 1}/{deck.length}</strong>
          </span>
          <span className="text-slate-600">·</span>
          <span className="font-mono-num text-amber-300">
            {ui.score}: <strong>{score}</strong>
          </span>
          {bestScore > 0 && (
            <>
              <span className="hidden text-slate-600 sm:inline">·</span>
              <span className="font-mono-num hidden text-slate-400 sm:inline">
                {ui.best}: {Math.max(bestScore, score)}
              </span>
            </>
          )}
          {combo > 0 && (
            <>
              <span className="text-slate-600">·</span>
              <span className="inline-flex items-center gap-1 font-semibold text-orange-300">
                <Flame className="h-4 w-4" />
                x{combo}
              </span>
            </>
          )}
        </div>
      </div>

      {/* Main Stage Card */}
      <div className="rounded-3xl border border-white/10 bg-[#0C1832] p-5 shadow-2xl sm:p-6">
        <div className="flex flex-wrap items-start justify-between gap-2 border-b border-white/10 pb-4">
          <div>
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-amber-300">
              <ListOrdered className="h-4 w-4" />
              {currentRound.directionLabel[lang]}
            </div>
            <h1 className="font-display mt-1 text-xl font-bold text-white sm:text-2xl">
              {currentRound.title[lang]}
            </h1>
          </div>
          {!revealed && orderedIds.length > 0 && (
            <button
              type="button"
              onClick={() => setOrderedIds([])}
              className="inline-flex min-h-[36px] items-center gap-1.5 whitespace-nowrap rounded-lg border border-white/10 bg-white/5 px-3 py-1.5 text-xs font-medium text-slate-300 hover:bg-white/10"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              {ui.clearOrder}
            </button>
          )}
        </div>

        {/* Ordered Slots 1..4 */}
        <div className="mt-4">
          <div className="mb-2 flex items-center justify-between text-xs font-semibold uppercase tracking-wider text-slate-400">
            <span>{revealed ? ui.trueOrder : ui.selectedOrder}</span>
            <span>{orderedIds.length}/4</span>
          </div>

          <div className="space-y-2.5">
            {[0, 1, 2, 3].map((slotIdx) => {
              const chosen = orderedItems[slotIdx];
              const trueItem = sortedTrueItems[slotIdx];

              if (revealed) {
                const userMatched = chosen && chosen.rank === slotIdx + 1;
                return (
                  <div
                    key={trueItem.id}
                    className={`flex items-center justify-between gap-3 rounded-2xl border px-4 py-3 ${
                      userMatched
                        ? 'border-emerald-400/40 bg-emerald-500/15 text-emerald-100'
                        : 'border-rose-400/35 bg-rose-500/10 text-slate-100'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <span className="font-mono-num flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-slate-950/60 text-sm font-bold text-amber-300">
                        {slotIdx + 1}
                      </span>
                      <div>
                        <div className="text-sm font-bold sm:text-base">{trueItem.label[lang]}</div>
                        {!userMatched && chosen && (
                          <div className="text-xs text-rose-300">
                            #{slotIdx + 1}: {chosen.label[lang]}
                          </div>
                        )}
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="font-mono-num text-xs font-bold text-amber-300 sm:text-sm">
                        {trueItem.valueLabel[lang]}
                      </span>
                      {userMatched ? (
                        <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-400" />
                      ) : (
                        <XCircle className="h-5 w-5 shrink-0 text-rose-400" />
                      )}
                    </div>
                  </div>
                );
              }

              return (
                <div
                  key={slotIdx}
                  className={`flex min-h-[56px] items-center justify-between gap-2 rounded-2xl border px-3.5 py-2.5 transition ${
                    chosen
                      ? 'border-amber-400/40 bg-amber-400/10 text-white'
                      : 'border-dashed border-white/15 bg-slate-900/40 text-slate-500'
                  }`}
                >
                  <button
                    type="button"
                    disabled={!chosen}
                    onClick={() => chosen && handleRemoveFromSlot(chosen.id)}
                    className="flex flex-1 items-center gap-3 text-left disabled:cursor-default"
                  >
                    <span className="font-mono-num flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-slate-950/70 text-sm font-bold text-amber-300">
                      {slotIdx + 1}
                    </span>
                    <span className="text-sm font-semibold sm:text-base">
                      {chosen ? chosen.label[lang] : ui.slotEmpty}
                    </span>
                  </button>

                  {chosen && (
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        disabled={slotIdx === 0}
                        onClick={() => handleMoveSlot(slotIdx, -1)}
                        aria-label="Move up"
                        className="flex h-8 w-8 items-center justify-center rounded-lg border border-white/10 bg-slate-900/70 text-slate-300 hover:bg-white/10 disabled:opacity-30"
                      >
                        <ArrowUp className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        disabled={slotIdx === orderedItems.length - 1}
                        onClick={() => handleMoveSlot(slotIdx, 1)}
                        aria-label="Move down"
                        className="flex h-8 w-8 items-center justify-center rounded-lg border border-white/10 bg-slate-900/70 text-slate-300 hover:bg-white/10 disabled:opacity-30"
                      >
                        <ArrowDown className="h-4 w-4" />
                      </button>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Remaining Pool */}
        {!revealed && remainingPool.length > 0 && (
          <div className="mt-5">
            <div className="mb-2 text-xs font-semibold uppercase tracking-wider text-slate-400">
              {ui.poolTitle}
            </div>
            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              {remainingPool.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handlePickFromPool(item.id)}
                  className="flex min-h-[52px] items-center justify-between gap-2 rounded-2xl border border-white/15 bg-slate-900/80 px-4 py-3 text-left text-sm font-semibold text-white transition hover:border-amber-400/50 hover:bg-slate-800 sm:text-base"
                >
                  <span>{item.label[lang]}</span>
                  <span className="font-mono-num text-xs font-bold text-amber-300">
                    +{orderedIds.length + 1}
                  </span>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Reveal Explanation */}
        {revealed && (
          <div className="mt-5 rounded-2xl border border-white/10 bg-slate-950/60 p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-sm font-bold">
                <Sparkles className="h-4 w-4 text-amber-300" />
                <span className={lastMatches === 4 ? 'text-emerald-300' : 'text-amber-200'}>
                  {lastMatches === 4
                    ? ui.perfectBanner
                    : `${ui.partialBanner}: ${lastMatches}/4`}
                </span>
              </div>
              <span className="font-mono-num text-sm font-bold text-amber-300">
                +{lastRoundDelta} pts
              </span>
            </div>
            <p className="mt-2 text-sm leading-relaxed text-slate-300">
              {currentRound.explanation[lang]}
            </p>
          </div>
        )}

        {/* Primary Action */}
        <div className="mt-6 flex justify-end">
          {!revealed ? (
            <button
              type="button"
              disabled={orderedIds.length !== 4}
              onClick={handleSubmit}
              className="inline-flex min-h-[46px] items-center gap-2 whitespace-nowrap rounded-xl bg-gradient-to-r from-amber-400 to-orange-500 px-6 py-2.5 text-sm font-bold text-slate-950 transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-40"
            >
              <CheckCircle2 className="h-4 w-4" />
              {ui.submit}
            </button>
          ) : (
            <button
              type="button"
              onClick={handleNext}
              className="inline-flex min-h-[46px] items-center gap-2 whitespace-nowrap rounded-xl bg-gradient-to-r from-emerald-400 to-teal-500 px-6 py-2.5 text-sm font-bold text-slate-950 transition hover:brightness-110"
            >
              {roundIdx + 1 >= deck.length ? ui.finish : ui.nextRound}
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
