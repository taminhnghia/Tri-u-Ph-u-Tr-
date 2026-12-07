import React, { useMemo } from 'react';
import { BookOpenCheck, CalendarDays, Flame, Sparkles } from 'lucide-react';
import type { Language, StudyHeatmapMap } from '../types/game.ts';

interface StudyHeatmapCardProps {
  lang: Language;
  heatmap: StudyHeatmapMap;
  dueSrsCount: number;
  pomodoroSessions: number;
  onOpenFlashcards: () => void;
}

const TOTAL_WEEKS = 12;
const TOTAL_DAYS = TOTAL_WEEKS * 7; // 84 days

function formatUtcDateKey(date: Date): string {
  const y = date.getUTCFullYear();
  const m = String(date.getUTCMonth() + 1).padStart(2, '0');
  const d = String(date.getUTCDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

const COPY: Record<
  Language,
  {
    title: string;
    subtitle: string;
    totalLabel: string;
    streakLabel: string;
    todayLabel: string;
    pomoLabel: string;
    dueSrsBtn: string;
    openNotebookBtn: string;
    less: string;
    more: string;
    daysUnit: string;
    itemsUnit: string;
  }
> = {
  vi: {
    title: 'Lịch Nhiệt Học Tập 12 Tuần',
    subtitle: 'Theo dõi nhịp ôn luyện mỗi ngày & thẻ SRS đến hạn',
    totalLabel: '84 ngày qua',
    streakLabel: 'Chuỗi ngày học',
    todayLabel: 'Hôm nay',
    pomoLabel: 'Phiên Pomodoro',
    dueSrsBtn: 'Ôn thẻ SRS đến hạn',
    openNotebookBtn: 'Mở Sổ Ôn Tập',
    less: 'Ít',
    more: 'Nhiều',
    daysUnit: 'ngày',
    itemsUnit: 'câu',
  },
  en: {
    title: '12-Week Study Heatmap',
    subtitle: 'Track daily practice intensity & due spaced-repetition cards',
    totalLabel: 'Last 84 days',
    streakLabel: 'Study streak',
    todayLabel: 'Today',
    pomoLabel: 'Pomodoros',
    dueSrsBtn: 'Review Due SRS',
    openNotebookBtn: 'Open Notebook',
    less: 'Less',
    more: 'More',
    daysUnit: 'd',
    itemsUnit: 'items',
  },
  ja: {
    title: '12週間 学習ヒートマップ',
    subtitle: '毎日の学習ペースと期限到来SRSカードを確認',
    totalLabel: '過去84日',
    streakLabel: '連続学習',
    todayLabel: '今日',
    pomoLabel: 'ポモドーロ',
    dueSrsBtn: 'SRSカードを復習',
    openNotebookBtn: '復習ノートを開く',
    less: '少',
    more: '多',
    daysUnit: '日',
    itemsUnit: '問',
  },
  es: {
    title: 'Mapa de Calor de Estudio (12 Semanas)',
    subtitle: 'Sigue tu constancia diaria y tarjetas SRS pendientes',
    totalLabel: 'Últimos 84 días',
    streakLabel: 'Racha diaria',
    todayLabel: 'Hoy',
    pomoLabel: 'Pomodoros',
    dueSrsBtn: 'Repasar SRS pendientes',
    openNotebookBtn: 'Abrir Cuaderno',
    less: 'Menos',
    more: 'Más',
    daysUnit: 'd',
    itemsUnit: 'ítems',
  },
};

function getIntensityClass(count: number): string {
  if (count <= 0) return 'bg-slate-800/80 border-slate-800';
  if (count <= 4) return 'bg-emerald-900/90 border-emerald-700/60';
  if (count <= 11) return 'bg-emerald-600/80 border-emerald-500/60';
  if (count <= 24) return 'bg-emerald-400/90 border-emerald-300/70';
  return 'bg-amber-400 border-amber-300';
}

export const StudyHeatmapCard: React.FC<StudyHeatmapCardProps> = ({
  lang,
  heatmap,
  dueSrsCount,
  pomodoroSessions,
  onOpenFlashcards,
}) => {
  const t = COPY[lang];

  const { weeks, total84, todayCount, activeStreak } = useMemo(() => {
    const now = new Date();
    const todayUtc = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()));

    const cells: { key: string; count: number }[] = [];
    let sum = 0;

    for (let offset = TOTAL_DAYS - 1; offset >= 0; offset--) {
      const d = new Date(todayUtc.getTime() - offset * 86_400_000);
      const key = formatUtcDateKey(d);
      const count = heatmap[key] ?? 0;
      sum += count;
      cells.push({ key, count });
    }

    const groupedWeeks: { key: string; count: number }[][] = [];
    for (let w = 0; w < TOTAL_WEEKS; w++) {
      groupedWeeks.push(cells.slice(w * 7, w * 7 + 7));
    }

    // Compute consecutive active days ending today (or yesterday if today is 0)
    let streak = 0;
    const todayKey = formatUtcDateKey(todayUtc);
    const todayVal = heatmap[todayKey] ?? 0;
    let cursorOffset = todayVal > 0 ? 0 : 1;
    while (cursorOffset < 100) {
      const d = new Date(todayUtc.getTime() - cursorOffset * 86_400_000);
      const k = formatUtcDateKey(d);
      if ((heatmap[k] ?? 0) > 0) {
        streak += 1;
        cursorOffset += 1;
      } else {
        break;
      }
    }

    return {
      weeks: groupedWeeks,
      total84: sum,
      todayCount: todayVal,
      activeStreak: streak,
    };
  }, [heatmap]);

  return (
    <section className="rounded-2xl border border-slate-800/90 bg-[#0C1832]/85 p-3.5 shadow-lg sm:p-5">
      <div className="mb-3 sm:mb-4 flex flex-wrap items-center justify-between gap-2.5 sm:gap-3">
        <div>
          <div className="flex items-center gap-2 text-sm font-extrabold text-white sm:text-base">
            <CalendarDays className="h-4 w-4 text-emerald-400" />
            <span>{t.title}</span>
          </div>
          <p className="mt-0.5 text-xs text-slate-400">{t.subtitle}</p>
        </div>

        <button
          type="button"
          onClick={onOpenFlashcards}
          className={`inline-flex min-h-[38px] sm:min-h-[40px] items-center gap-1.5 sm:gap-2 whitespace-nowrap rounded-xl border px-3 sm:px-3.5 py-1.5 sm:py-2 text-xs font-extrabold transition ${
            dueSrsCount > 0
              ? 'border-amber-400/60 bg-amber-400/15 text-amber-200 hover:bg-amber-400/25'
              : 'border-slate-700 bg-slate-900/70 text-slate-200 hover:border-emerald-400/50 hover:text-white'
          }`}
        >
          <BookOpenCheck className="h-4 w-4 text-emerald-300" />
          <span>
            {dueSrsCount > 0 ? `${t.dueSrsBtn} (${dueSrsCount})` : t.openNotebookBtn}
          </span>
        </button>
      </div>

      {/* Metrics Strip */}
      <div className="mb-3 sm:mb-4 grid grid-cols-2 gap-2 sm:gap-2.5 sm:grid-cols-4">
        <div className="rounded-xl border border-slate-800/80 bg-[#081126] px-3 py-2">
          <div className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
            {t.totalLabel}
          </div>
          <div className="mt-0.5 font-mono text-sm sm:text-base font-extrabold text-white tabular-nums">
            {total84} <span className="text-[11px] font-normal text-slate-400">{t.itemsUnit}</span>
          </div>
        </div>
        <div className="rounded-xl border border-slate-800/80 bg-[#081126] px-3 py-2">
          <div className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
            {t.streakLabel}
          </div>
          <div className="mt-0.5 inline-flex items-center gap-1 font-mono text-sm sm:text-base font-extrabold text-amber-300 tabular-nums">
            <Flame className="h-3.5 w-3.5" />
            <span>
              {activeStreak} {t.daysUnit}
            </span>
          </div>
        </div>
        <div className="rounded-xl border border-slate-800/80 bg-[#081126] px-3 py-2">
          <div className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
            {t.todayLabel}
          </div>
          <div className="mt-0.5 font-mono text-sm sm:text-base font-extrabold text-emerald-300 tabular-nums">
            +{todayCount}
          </div>
        </div>
        <div className="rounded-xl border border-slate-800/80 bg-[#081126] px-3 py-2">
          <div className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
            {t.pomoLabel}
          </div>
          <div className="mt-0.5 inline-flex items-center gap-1 font-mono text-sm sm:text-base font-extrabold text-cyan-300 tabular-nums">
            <Sparkles className="h-3.5 w-3.5" />
            <span>{pomodoroSessions}</span>
          </div>
        </div>
      </div>

      {/* 12-Week × 7-Day Grid */}
      <div className="overflow-x-auto no-scrollbar pb-1">
        <div className="inline-flex min-w-full items-center justify-between gap-1.5">
          <div className="flex gap-1.5">
            {weeks.map((week, wIdx) => (
              <div key={wIdx} className="flex flex-col gap-1.5">
                {week.map((cell) => (
                  <div
                    key={cell.key}
                    title={`${cell.key}: ${cell.count} ${t.itemsUnit}`}
                    className={`h-3.5 w-3.5 rounded-[4px] border transition sm:h-4 sm:w-4 ${getIntensityClass(
                      cell.count
                    )}`}
                  />
                ))}
              </div>
            ))}
          </div>

          <div className="ml-3 flex shrink-0 items-center gap-1.5 text-[10px] text-slate-400">
            <span>{t.less}</span>
            <span className="h-3 w-3 rounded-[3px] border border-slate-800 bg-slate-800/80" />
            <span className="h-3 w-3 rounded-[3px] border border-emerald-700/60 bg-emerald-900/90" />
            <span className="h-3 w-3 rounded-[3px] border border-emerald-500/60 bg-emerald-600/80" />
            <span className="h-3 w-3 rounded-[3px] border border-emerald-300/70 bg-emerald-400/90" />
            <span className="h-3 w-3 rounded-[3px] border border-amber-300 bg-amber-400" />
            <span>{t.more}</span>
          </div>
        </div>
      </div>
    </section>
  );
};
