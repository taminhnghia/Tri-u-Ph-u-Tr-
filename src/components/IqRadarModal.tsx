import React, { useMemo } from 'react';
import { Brain, Clock, Play, Target, TrendingUp, X } from 'lucide-react';
import { TRANSLATIONS } from '../data/i18n.ts';
import type {
  CategoryMasteryStat,
  Language,
  MatchHistoryRecord,
  QuestionCategory,
} from '../types/game.ts';

interface IqRadarModalProps {
  lang: Language;
  categoryStats: Record<QuestionCategory, CategoryMasteryStat>;
  matchHistory: MatchHistoryRecord[];
  onTrainCategory: (category: QuestionCategory) => void;
  onClose: () => void;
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

const COPY: Record<
  Language,
  {
    title: string;
    subtitle: string;
    arenaIq: string;
    accuracy: string;
    avgSpeed: string;
    strongest: string;
    weakest: string;
    trainWeakest: string;
    breakdown: string;
    noData: string;
    trainBtn: string;
  }
> = {
  vi: {
    title: 'Biểu Đồ Radar IQ Đấu Trường (8 Lĩnh Vực)',
    subtitle: 'Phân tích năng lực trí tuệ 8 chiều dựa trên toàn bộ lịch sử trả lời và tốc độ phản xạ của bạn.',
    arenaIq: 'Chỉ số IQ Đấu Trường',
    accuracy: 'Độ chính xác chung',
    avgSpeed: 'Phản xạ TB',
    strongest: 'Sở trường mạnh nhất',
    weakest: 'Điểm cần bứt phá',
    trainWeakest: 'Luyện ngay lĩnh vực yếu nhất (10 câu)',
    breakdown: 'Chi tiết 8 trục kiến thức',
    noData: 'Chưa có dữ liệu',
    trainBtn: 'Luyện tập',
  },
  en: {
    title: '8-Axis Arena IQ Radar Analytics',
    subtitle: 'Visualizes your trivia mastery across all 8 knowledge domains alongside response speed and Arena IQ index.',
    arenaIq: 'Arena IQ Index',
    accuracy: 'Overall Accuracy',
    avgSpeed: 'Avg Speed',
    strongest: 'Strongest Domain',
    weakest: 'Growth Opportunity',
    trainWeakest: 'Train Weakest Category (10 Qs)',
    breakdown: '8-Domain Breakdown',
    noData: 'No data yet',
    trainBtn: 'Drill',
  },
  ja: {
    title: '8軸アリーナIQレーダー分析',
    subtitle: '全8分野の正答率と平均解答スピードからあなたの知能プロフィールを可視化します。',
    arenaIq: 'アリーナIQ指数',
    accuracy: '総合正答率',
    avgSpeed: '平均速度',
    strongest: '最強ジャンル',
    weakest: '強化ポイント',
    trainWeakest: '苦手分野を集中特訓（10問）',
    breakdown: '8分野の詳細スコア',
    noData: 'データなし',
    trainBtn: '特訓',
  },
  es: {
    title: 'Radar de IQ de 8 Ejes',
    subtitle: 'Analiza tu dominio en las 8 áreas de conocimiento junto con tu velocidad de reacción e índice IQ.',
    arenaIq: 'Índice IQ Arena',
    accuracy: 'Precisión global',
    avgSpeed: 'Velocidad media',
    strongest: 'Área más fuerte',
    weakest: 'Área a mejorar',
    trainWeakest: 'Entrenar categoría más débil (10 P)',
    breakdown: 'Detalle de las 8 áreas',
    noData: 'Sin datos',
    trainBtn: 'Practicar',
  },
};

export const IqRadarModal: React.FC<IqRadarModalProps> = ({
  lang,
  categoryStats,
  matchHistory,
  onTrainCategory,
  onClose,
}) => {
  const t = TRANSLATIONS[lang];
  const c = COPY[lang];

  const metrics = useMemo(() => {
    let totalQ = 0;
    let totalC = 0;
    const perCat = AXES.map((cat) => {
      const st = categoryStats[cat] ?? { correct: 0, total: 0 };
      totalQ += st.total;
      totalC += st.correct;
      const pct = st.total > 0 ? Math.round((st.correct / st.total) * 100) : 0;
      return { category: cat, correct: st.correct, total: st.total, pct };
    });

    const overallAcc = totalQ > 0 ? Math.round((totalC / totalQ) * 100) : 0;
    const timed = matchHistory.filter((m) => m.avgResponseSec > 0);
    const avgSec =
      timed.length > 0
        ? Number((timed.reduce((s, m) => s + m.avgResponseSec, 0) / timed.length).toFixed(1))
        : 0;

    // Arena IQ scale: 85..160 combining accuracy, breadth across 8 categories, and reaction speed
    const activeCats = perCat.filter((x) => x.total > 0).length;
    const speedFactor = avgSec > 0 ? Math.max(0, Math.min(12, Math.round((10 - avgSec) * 1.6))) : 4;
    const breadthFactor = activeCats * 2;
    const arenaIq =
      totalQ > 0
        ? Math.max(85, Math.min(160, Math.round(88 + overallAcc * 0.54 + breadthFactor + speedFactor)))
        : 100;

    const withData = perCat.filter((x) => x.total > 0);
    const strongest =
      withData.length > 0
        ? [...withData].sort((a, b) => b.pct - a.pct || b.total - a.total)[0]
        : null;
    const weakest =
      withData.length > 0
        ? [...withData].sort((a, b) => a.pct - b.pct || b.total - a.total)[0]
        : perCat[0];

    return { perCat, totalQ, overallAcc, avgSec, arenaIq, strongest, weakest };
  }, [categoryStats, matchHistory]);

  // Radar SVG Geometry
  const cx = 180;
  const cy = 165;
  const maxR = 108;

  const getPoint = (axisIdx: number, ratio: number) => {
    const angle = (Math.PI * 2 * axisIdx) / AXES.length - Math.PI / 2;
    return {
      x: cx + Math.cos(angle) * maxR * ratio,
      y: cy + Math.sin(angle) * maxR * ratio,
    };
  };

  const dataPolygon = metrics.perCat
    .map((item, idx) => {
      const ratio = item.total > 0 ? Math.max(0.14, item.pct / 100) : 0.1;
      const pt = getPoint(idx, ratio);
      return `${pt.x.toFixed(1)},${pt.y.toFixed(1)}`;
    })
    .join(' ');

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-3 sm:p-6">
      <div className="w-full max-w-4xl max-h-[92vh] overflow-y-auto rounded-2xl bg-[#0E1A30] border border-white/15 p-5 sm:p-7 space-y-6">
        {/* Header */}
        <div className="flex items-start justify-between gap-4 pb-4 border-b border-white/10">
          <div className="space-y-1">
            <h2 className="font-display font-bold text-xl sm:text-2xl text-white flex items-center gap-2">
              <Brain className="w-6 h-6 text-[#E5B84B]" />
              {c.title}
            </h2>
            <p className="text-xs sm:text-sm text-slate-400">{c.subtitle}</p>
          </div>
          <button
            onClick={onClose}
            className="min-h-[42px] min-w-[42px] rounded-xl bg-[#060D1C] border border-white/10 text-slate-400 hover:text-white flex items-center justify-center shrink-0"
            aria-label={t.close}
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Top KPI Row */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <div className="rounded-xl bg-[#060D1C] border border-[#E5B84B]/40 p-4 space-y-1">
            <div className="text-xs text-slate-400 flex items-center gap-1.5">
              <Brain className="w-3.5 h-3.5 text-[#E5B84B]" />
              {c.arenaIq}
            </div>
            <div className="font-mono-num text-2xl font-extrabold text-[#F2C964]">
              {metrics.arenaIq}
            </div>
          </div>
          <div className="rounded-xl bg-[#060D1C] border border-white/10 p-4 space-y-1">
            <div className="text-xs text-slate-400 flex items-center gap-1.5">
              <Target className="w-3.5 h-3.5 text-emerald-400" />
              {c.accuracy}
            </div>
            <div className="font-mono-num text-2xl font-bold text-emerald-300">
              {metrics.overallAcc}%
            </div>
          </div>
          <div className="rounded-xl bg-[#060D1C] border border-white/10 p-4 space-y-1">
            <div className="text-xs text-slate-400 flex items-center gap-1.5">
              <Clock className="w-3.5 h-3.5 text-sky-400" />
              {c.avgSpeed}
            </div>
            <div className="font-mono-num text-2xl font-bold text-sky-300">
              {metrics.avgSec > 0 ? `${metrics.avgSec}s` : '—'}
            </div>
          </div>
          <div className="rounded-xl bg-[#060D1C] border border-white/10 p-4 space-y-1">
            <div className="text-xs text-slate-400 flex items-center gap-1.5">
              <TrendingUp className="w-3.5 h-3.5 text-amber-400" />
              {c.strongest}
            </div>
            <div className="text-sm font-bold text-white truncate pt-1">
              {metrics.strongest ? `${t.categories[metrics.strongest.category]} (${metrics.strongest.pct}%)` : c.noData}
            </div>
          </div>
        </div>

        {/* Radar + Breakdown Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-[360px_1fr] gap-6 items-center">
          {/* Interactive 8-Axis SVG Radar Chart */}
          <div className="rounded-2xl bg-[#060D1C] border border-white/10 p-4 flex flex-col items-center">
            <svg viewBox="0 0 360 330" className="w-full max-w-[340px] h-auto" role="img" aria-label="8-axis IQ radar chart">
              {/* Concentric octagonal webs */}
              {[0.25, 0.5, 0.75, 1].map((r) => {
                const pts = AXES.map((_, i) => {
                  const p = getPoint(i, r);
                  return `${p.x.toFixed(1)},${p.y.toFixed(1)}`;
                }).join(' ');
                return (
                  <polygon
                    key={r}
                    points={pts}
                    fill="none"
                    stroke="rgba(148,163,184,0.16)"
                    strokeWidth="1"
                  />
                );
              })}
              {/* Axis spokes & labels */}
              {AXES.map((cat, idx) => {
                const outer = getPoint(idx, 1);
                const lbl = getPoint(idx, 1.24);
                const anchor =
                  Math.abs(lbl.x - cx) < 10 ? 'middle' : lbl.x > cx ? 'start' : 'end';
                return (
                  <g key={cat}>
                    <line
                      x1={cx}
                      y1={cy}
                      x2={outer.x}
                      y2={outer.y}
                      stroke="rgba(148,163,184,0.18)"
                      strokeWidth="1"
                    />
                    <text
                      x={lbl.x}
                      y={lbl.y + 3}
                      textAnchor={anchor}
                      fill="#CBD5E1"
                      fontSize="10.5"
                      fontWeight="600"
                    >
                      {t.categories[cat].slice(0, 12)}
                    </text>
                  </g>
                );
              })}
              {/* Player Mastery Polygon */}
              <polygon
                points={dataPolygon}
                fill="rgba(229,184,75,0.24)"
                stroke="#E5B84B"
                strokeWidth="2.5"
              />
              {metrics.perCat.map((item, idx) => {
                const ratio = item.total > 0 ? Math.max(0.14, item.pct / 100) : 0.1;
                const pt = getPoint(idx, ratio);
                return (
                  <circle
                    key={`dot-${item.category}`}
                    cx={pt.x}
                    cy={pt.y}
                    r="4"
                    fill="#F2C964"
                    stroke="#060D1C"
                    strokeWidth="1.5"
                  />
                );
              })}
            </svg>
          </div>

          {/* 8-Domain Progress Bars & Weakest Training CTA */}
          <div className="space-y-4">
            <div className="text-xs font-semibold text-slate-400">{c.breakdown}</div>
            <div className="space-y-2.5">
              {metrics.perCat.map((item) => (
                <div key={item.category} className="space-y-1">
                  <div className="flex items-center justify-between text-xs gap-2">
                    <span className="font-medium text-slate-200">
                      {t.categories[item.category]}
                    </span>
                    <div className="flex items-center gap-3">
                      <span className="font-mono-num text-slate-400">
                        {item.total > 0 ? `${item.correct}/${item.total} (${item.pct}%)` : c.noData}
                      </span>
                      <button
                        onClick={() => onTrainCategory(item.category)}
                        className="text-[11px] font-semibold text-[#F2C964] hover:underline whitespace-nowrap"
                      >
                        {c.trainBtn}
                      </button>
                    </div>
                  </div>
                  <div className="h-2 rounded-full bg-[#060D1C] overflow-hidden">
                    <div
                      className={`h-full rounded-full ${
                        item.pct >= 75
                          ? 'bg-emerald-400'
                          : item.pct >= 45
                            ? 'bg-[#E5B84B]'
                            : 'bg-rose-400'
                      }`}
                      style={{ width: `${Math.max(4, item.pct)}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>

            {metrics.weakest && (
              <div className="pt-2">
                <button
                  onClick={() => onTrainCategory(metrics.weakest.category)}
                  className="w-full min-h-[48px] px-5 rounded-xl bg-[#E5B84B] text-[#060D1C] font-bold text-sm hover:bg-[#F2C964] transition-colors inline-flex items-center justify-center gap-2"
                >
                  <Play className="w-4 h-4 fill-current" />
                  <span>
                    {c.trainWeakest}: {t.categories[metrics.weakest.category]}
                  </span>
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
