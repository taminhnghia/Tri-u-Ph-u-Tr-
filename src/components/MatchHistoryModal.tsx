import React, { useMemo, useState } from 'react';
import { BarChart3, Clock, History, Share2, Target, Trophy, X } from 'lucide-react';
import { TRANSLATIONS } from '../data/i18n.ts';
import type {
  CategoryMasteryStat,
  Language,
  MatchHistoryMode,
  MatchHistoryRecord,
  QuestionCategory,
} from '../types/game.ts';

interface MatchHistoryModalProps {
  lang: Language;
  history: MatchHistoryRecord[];
  categoryStats: Record<QuestionCategory, CategoryMasteryStat>;
  onClose: () => void;
  onOpenVictoryCard: () => void;
}

const COPY: Record<
  Language,
  {
    title: string;
    subtitle: string;
    all: string;
    totalMatches: string;
    winRate: string;
    avgSpeed: string;
    bestTopic: string;
    trendTitle: string;
    empty: string;
    exportCard: string;
    modes: Record<MatchHistoryMode, string>;
  }
> = {
  vi: {
    title: 'Lịch Sử Trận Đấu & Thống Kê',
    subtitle: 'Theo dõi 25 trận gần nhất, tốc độ phản xạ trung bình và phong độ độ chính xác.',
    all: 'Tất cả',
    totalMatches: 'Trận đã lưu',
    winRate: 'Tỷ lệ thắng',
    avgSpeed: 'Tốc độ TB',
    bestTopic: 'Môn sở trường',
    trendTitle: 'Biểu đồ độ chính xác 12 trận gần nhất',
    empty: 'Chưa có trận đấu nào được ghi nhận. Hãy hoàn thành 1 ván để xem thống kê chi tiết!',
    exportCard: 'Xuất Thẻ Chiến Tích',
    modes: {
      solo: 'Chơi đơn',
      daily: 'Thử thách ngày',
      blitz: 'Tốc Chiến 60s',
      boss: 'Đấu Boss',
      pvp: 'PvP Đấu trí',
      royale: 'Sinh Tồn',
      tournament: 'Cúp 8P',
      endless: 'Vô Tận',
      team: 'Đội 2v2',
      summit: 'Lên Đỉnh 4V',
      host: 'MC Lớp Học',
      jeopardy: 'Jeopardy 5×5',
      worldtour: 'Du Hành 10 Chặng',
      visualblitz: 'Nhìn Hình & Âm Thanh',
      buzzer: 'Bấm Chuông Nhóm',
      crownwheel: 'Vòng Xoay 6 Vương Miện',
      exam: 'Phòng Thi Thử',
      mystery: 'Lật 5 Dữ Kiện',
      wager: 'Sàn Cược 7 Vòng',
      chronology: 'Thang Thứ Hạng',
      connections: 'Kết Nối 4×4',
      triathlon: 'Triathlon Ngày',
      spire: 'Tháp Tri Thức 10 Tầng',
      truefalse: 'Thật Hay Giả',
      wordle: 'Giải Mã Từ Khóa',
    },
  },
  en: {
    title: 'Match History & Career Analytics',
    subtitle: 'Review your last 25 matches, average answer speed, and recent accuracy trend.',
    all: 'All',
    totalMatches: 'Recorded Runs',
    winRate: 'Win Rate',
    avgSpeed: 'Avg Speed',
    bestTopic: 'Strongest Topic',
    trendTitle: 'Accuracy trend across your last 12 matches',
    empty: 'No matches recorded yet. Complete any match to build your career analytics!',
    exportCard: 'Export Victory Card',
    modes: {
      solo: 'Solo Run',
      daily: 'Daily 15',
      blitz: '60s Blitz',
      boss: 'Boss Duel',
      pvp: 'PvP Match',
      royale: 'Battle Royale',
      tournament: '8P Cup',
      endless: 'Endless',
      team: '2v2 Team',
      summit: 'Summit 4R',
      host: 'Live Host',
      jeopardy: 'Jeopardy 5×5',
      worldtour: 'World Tour',
      visualblitz: 'Visual & Audio Blitz',
      buzzer: 'Party Buzzer',
      crownwheel: '6-Crown Wheel',
      exam: 'Mock Exam',
      mystery: '5-Clue Mystery',
      wager: 'Wager Gauntlet',
      chronology: 'Chronology Ladder',
      connections: 'Connections 4×4',
      triathlon: 'Daily Triathlon',
      spire: 'Knowledge Spire',
      truefalse: 'True/False Blitz',
      wordle: 'Trivia Wordle',
    },
  },
  ja: {
    title: '対戦履歴＆詳細分析',
    subtitle: '直近25試合の記録、平均解答速度、正答率の推移を確認できます。',
    all: 'すべて',
    totalMatches: '記録試合数',
    winRate: '勝率',
    avgSpeed: '平均速度',
    bestTopic: '得意分野',
    trendTitle: '直近12試合の正答率グラフ',
    empty: 'まだ試合記録がありません。1試合プレイすると分析が表示されます！',
    exportCard: '戦績カードを出力',
    modes: {
      solo: 'ソロ',
      daily: 'デイリー',
      blitz: '60秒連戦',
      boss: 'ボス戦',
      pvp: 'PvP対戦',
      royale: 'バトロワ',
      tournament: '8人杯',
      endless: 'エンドレス',
      team: '2v2チーム',
      summit: '頂上4R',
      host: 'MCホスト',
      jeopardy: 'Jeopardy 5×5',
      worldtour: 'ワールドツアー',
      visualblitz: '映像・音楽ブリッツ',
      buzzer: '早押しパーティ',
      crownwheel: '6つの王冠ルーレット',
      exam: '模擬試験',
      mystery: '5つの手がかり',
      wager: '7R賭けアリーナ',
      chronology: '年代並べ替え',
      connections: 'コネクション4×4',
      triathlon: 'デイリー3連戦',
      spire: '知識の尖塔10層',
      truefalse: '超速○×クイズ',
      wordle: 'キーワード解読',
    },
  },
  es: {
    title: 'Historial de Partidas y Estadísticas',
    subtitle: 'Revisa tus últimas 25 partidas, velocidad media de respuesta y evolución de precisión.',
    all: 'Todas',
    totalMatches: 'Partidas',
    winRate: 'Tasa de victoria',
    avgSpeed: 'Velocidad media',
    bestTopic: 'Mejor tema',
    trendTitle: 'Precisión en las últimas 12 partidas',
    empty: 'Aún no hay partidas registradas. ¡Completa una partida para ver tu historial!',
    exportCard: 'Exportar Tarjeta',
    modes: {
      solo: 'Solo',
      daily: 'Reto Diario',
      blitz: 'Relámpago 60s',
      boss: 'Duelo Jefe',
      pvp: 'PvP',
      royale: 'Battle Royale',
      tournament: 'Copa 8P',
      endless: 'Infinito',
      team: 'Equipo 2v2',
      summit: 'Cumbre 4R',
      host: 'Anfitrión MC',
      jeopardy: 'Jeopardy 5×5',
      worldtour: 'Gira Mundial',
      visualblitz: 'Blitz Visual y Audio',
      buzzer: 'Timbre Fiesta',
      crownwheel: 'Ruleta 6 Coronas',
      exam: 'Examen Simulado',
      mystery: 'Misterio 5 Pistas',
      wager: 'Apuestas 7R',
      chronology: 'Cronología',
      connections: 'Conexiones 4×4',
      triathlon: 'Triatlón Diario',
      spire: 'Torre del Saber',
      truefalse: 'Verdad o Falso',
      wordle: 'Palabra Clave',
    },
  },
};

export const MatchHistoryModal: React.FC<MatchHistoryModalProps> = ({
  lang,
  history,
  categoryStats,
  onClose,
  onOpenVictoryCard,
}) => {
  const t = TRANSLATIONS[lang];
  const c = COPY[lang];
  const [filter, setFilter] = useState<'all' | MatchHistoryMode>('all');

  const filtered = useMemo(
    () => (filter === 'all' ? history : history.filter((m) => m.mode === filter)),
    [filter, history]
  );

  const summary = useMemo(() => {
    const wins = history.filter((m) => m.result === 'win').length;
    const winRate = history.length > 0 ? Math.round((wins / history.length) * 100) : 0;
    const timed = history.filter((m) => m.avgResponseSec > 0);
    const avgSec =
      timed.length > 0
        ? (timed.reduce((s, m) => s + m.avgResponseSec, 0) / timed.length).toFixed(1)
        : '—';

    let bestCat: QuestionCategory | null = null;
    let bestPct = -1;
    (Object.keys(categoryStats) as QuestionCategory[]).forEach((cat) => {
      const st = categoryStats[cat];
      if (st && st.total >= 2) {
        const pct = st.correct / st.total;
        if (pct > bestPct) {
          bestPct = pct;
          bestCat = cat;
        }
      }
    });

    return { winRate, avgSec, bestCat };
  }, [history, categoryStats]);

  const recentBars = useMemo(() => [...history].slice(0, 12).reverse(), [history]);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-3 sm:p-6">
      <div className="w-full max-w-4xl max-h-[90vh] overflow-y-auto rounded-2xl bg-[#0E1A30] border border-white/15 p-5 sm:p-7 space-y-6">
        {/* Header */}
        <div className="flex flex-wrap items-start justify-between gap-4 pb-4 border-b border-white/10">
          <div className="space-y-1">
            <h2 className="font-display font-bold text-xl sm:text-2xl text-white flex items-center gap-2">
              <History className="w-6 h-6 text-[#E5B84B]" />
              {c.title}
            </h2>
            <p className="text-xs sm:text-sm text-slate-400">{c.subtitle}</p>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={onOpenVictoryCard}
              className="min-h-[40px] px-3.5 rounded-xl bg-[#E5B84B] text-[#060D1C] font-bold text-xs hover:bg-[#F2C964] inline-flex items-center gap-1.5 whitespace-nowrap"
            >
              <Share2 className="w-3.5 h-3.5" />
              {c.exportCard}
            </button>
            <button
              onClick={onClose}
              className="min-h-[42px] min-w-[42px] rounded-xl bg-[#060D1C] border border-white/10 text-slate-400 hover:text-white flex items-center justify-center shrink-0"
              aria-label={t.close}
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Career KPIs */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <div className="rounded-xl bg-[#060D1C] border border-white/10 p-4 space-y-1">
            <div className="text-xs text-slate-400 flex items-center gap-1.5">
              <BarChart3 className="w-3.5 h-3.5 text-[#E5B84B]" />
              {c.totalMatches}
            </div>
            <div className="font-mono-num text-xl font-bold text-white">{history.length}</div>
          </div>
          <div className="rounded-xl bg-[#060D1C] border border-white/10 p-4 space-y-1">
            <div className="text-xs text-slate-400 flex items-center gap-1.5">
              <Trophy className="w-3.5 h-3.5 text-emerald-400" />
              {c.winRate}
            </div>
            <div className="font-mono-num text-xl font-bold text-emerald-300">
              {summary.winRate}%
            </div>
          </div>
          <div className="rounded-xl bg-[#060D1C] border border-white/10 p-4 space-y-1">
            <div className="text-xs text-slate-400 flex items-center gap-1.5">
              <Clock className="w-3.5 h-3.5 text-sky-400" />
              {c.avgSpeed}
            </div>
            <div className="font-mono-num text-xl font-bold text-sky-300">
              {summary.avgSec === '—' ? '—' : `${summary.avgSec}s`}
            </div>
          </div>
          <div className="rounded-xl bg-[#060D1C] border border-white/10 p-4 space-y-1">
            <div className="text-xs text-slate-400 flex items-center gap-1.5">
              <Target className="w-3.5 h-3.5 text-amber-400" />
              {c.bestTopic}
            </div>
            <div className="text-sm font-bold text-[#F2C964] truncate pt-1">
              {summary.bestCat ? t.categories[summary.bestCat] : '—'}
            </div>
          </div>
        </div>

        {/* 12-Match Accuracy Trend Chart */}
        {recentBars.length > 0 && (
          <div className="rounded-2xl bg-[#060D1C] border border-white/10 p-4 sm:p-5 space-y-3">
            <div className="text-xs font-semibold text-slate-300">{c.trendTitle}</div>
            <div className="h-28 flex items-end gap-2">
              {recentBars.map((m) => {
                const pct =
                  m.totalQuestions > 0
                    ? Math.round((m.correctCount / m.totalQuestions) * 100)
                    : 50;
                const barColor =
                  m.result === 'win'
                    ? 'bg-emerald-400'
                    : pct >= 60
                      ? 'bg-[#E5B84B]'
                      : 'bg-rose-400/80';
                return (
                  <div
                    key={m.id}
                    className="flex-1 flex flex-col items-center justify-end gap-1 h-full"
                    title={`${c.modes[m.mode]} · ${pct}%`}
                  >
                    <span className="font-mono-num text-[10px] text-slate-400">{pct}%</span>
                    <div
                      className={`w-full max-w-[34px] rounded-t-md ${barColor}`}
                      style={{ height: `${Math.max(10, Math.round(pct * 0.78))}%` }}
                    />
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Filter Bar */}
        <div className="flex flex-wrap items-center gap-1.5">
          {(
            [
              'all',
              'solo',
              'daily',
              'crownwheel',
              'exam',
              'mystery',
              'wager',
              'visualblitz',
              'buzzer',
              'jeopardy',
              'worldtour',
              'summit',
              'blitz',
              'boss',
              'tournament',
              'endless',
              'pvp',
              'team',
              'royale',
            ] as const
          ).map((m) => (
            <button
              key={m}
              onClick={() => setFilter(m)}
              className={`min-h-[34px] px-3 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${
                filter === m
                  ? 'bg-[#E5B84B] text-[#060D1C]'
                  : 'bg-[#060D1C] border border-white/10 text-slate-300 hover:text-white'
              }`}
            >
              {m === 'all' ? c.all : c.modes[m]}
            </button>
          ))}
        </div>

        {/* Match Log */}
        {filtered.length === 0 ? (
          <div className="rounded-2xl bg-[#060D1C] border border-white/10 p-8 text-center text-sm text-slate-400">
            {c.empty}
          </div>
        ) : (
          <div className="space-y-2.5 max-h-[340px] overflow-y-auto pr-1">
            {filtered.map((m) => {
              const acc =
                m.totalQuestions > 0 ? Math.round((m.correctCount / m.totalQuestions) * 100) : 0;
              return (
                <div
                  key={m.id}
                  className="rounded-xl bg-[#060D1C] border border-white/10 px-4 py-3 flex flex-wrap items-center justify-between gap-3"
                >
                  <div className="space-y-0.5 min-w-0">
                    <div className="flex items-center gap-2 text-xs">
                      <span className="font-semibold text-white">{c.modes[m.mode]}</span>
                      <span aria-hidden="true" className="text-slate-600">
                        ·
                      </span>
                      <span
                        className={`font-semibold ${
                          m.result === 'win'
                            ? 'text-emerald-400'
                            : m.result === 'loss'
                              ? 'text-rose-400'
                              : 'text-[#F2C964]'
                        }`}
                      >
                        {m.detail}
                      </span>
                    </div>
                    <div className="text-[11px] text-slate-400 font-mono-num">
                      {m.playedAt.slice(0, 16).replace('T', ' ')} · {m.correctCount}/
                      {m.totalQuestions} ({acc}%)
                      {m.avgResponseSec > 0 ? ` · ${m.avgResponseSec}s/q` : ''}
                    </div>
                  </div>
                  <div className="text-right font-mono-num shrink-0">
                    <div className="text-sm font-bold text-[#F2C964]">
                      {m.score.toLocaleString()}
                    </div>
                    <div className="text-[11px] text-emerald-300">+{m.goldEarned} Gold</div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
