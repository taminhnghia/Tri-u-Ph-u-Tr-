import React, { useEffect, useRef, useState } from 'react';
import { Check, Copy, Download, Share2, X } from 'lucide-react';
import { computePvpDivision } from '../data/achievements.ts';
import { TRANSLATIONS } from '../data/i18n.ts';
import {
  KNOWLEDGE_BOSSES,
  PLAYER_TITLES,
  STUDIO_THEMES,
  computeSeasonLevel,
} from '../data/progression.ts';
import { computeRankTier } from '../data/catalogMeta.ts';
import type {
  CategoryMasteryStat,
  Language,
  QuestionCategory,
  UserProfileData,
} from '../types/game.ts';

interface VictoryCardModalProps {
  lang: Language;
  profile: UserProfileData;
  categoryStats: Record<QuestionCategory, CategoryMasteryStat>;
  onClose: () => void;
}

const COPY: Record<
  Language,
  {
    title: string;
    subtitle: string;
    downloadPng: string;
    copySummary: string;
    copied: string;
    cardHeader: string;
    peakPrize: string;
    pvpElo: string;
    blitzBest: string;
    royaleWins: string;
    bosses: string;
    accuracy: string;
    seasonLv: string;
  }
> = {
  vi: {
    title: 'Thẻ Chiến Tích Triệu Phú',
    subtitle: 'Xuất ảnh chất lượng cao (1200×630 PNG) để chia sẻ kỷ lục với bạn bè và Hội Quán.',
    downloadPng: 'Tải ảnh PNG',
    copySummary: 'Copy tóm tắt',
    copied: 'Đã sao chép!',
    cardHeader: 'TRIỆU PHÚ ĐẤU TRÍ · THẺ CHIẾN TÍCH',
    peakPrize: 'KỶ LỤC TIỀN THƯỞNG',
    pvpElo: 'HẠNG PVP ELO',
    blitzBest: 'TỐC CHIẾN 60S',
    royaleWins: 'SINH TỒN THẮNG',
    bosses: 'BOSS ĐÃ HẠ',
    accuracy: 'ĐỘ CHÍNH XÁC',
    seasonLv: 'MÙA GIẢI',
  },
  en: {
    title: 'Millionaire Victory Card',
    subtitle: 'Export a crisp 1200×630 PNG showcase of your stats, frame, clan tag, and title.',
    downloadPng: 'Download PNG',
    copySummary: 'Copy Summary',
    copied: 'Copied!',
    cardHeader: 'MILLIONAIRE ARENA · VICTORY CARD',
    peakPrize: 'PEAK PRIZE RECORD',
    pvpElo: 'PVP ELO RATING',
    blitzBest: '60S BLITZ BEST',
    royaleWins: 'ROYALE WINS',
    bosses: 'BOSSES SLAIN',
    accuracy: 'ACCURACY',
    seasonLv: 'SEASON PASS',
  },
  ja: {
    title: 'ミリオネア戦績カード',
    subtitle: '称号・クランタグ・記録をまとめた高画質PNG（1200×630）を保存できます。',
    downloadPng: 'PNGを保存',
    copySummary: '戦績をコピー',
    copied: 'コピー済み',
    cardHeader: 'ミリオネア・アリーナ · 戦績カード',
    peakPrize: '最高賞金記録',
    pvpElo: 'PVPレート',
    blitzBest: '60秒連戦ベスト',
    royaleWins: 'バトロワ勝利',
    bosses: 'ボス撃破',
    accuracy: '正答率',
    seasonLv: 'シーズンLv',
  },
  es: {
    title: 'Tarjeta de Victoria Millonario',
    subtitle: 'Exporta una imagen PNG (1200×630) con tus récords, título y etiqueta de clan.',
    downloadPng: 'Descargar PNG',
    copySummary: 'Copiar resumen',
    copied: '¡Copiado!',
    cardHeader: 'MILLIONAIRE ARENA · TARJETA DE VICTORIA',
    peakPrize: 'RÉCORD DE PREMIO',
    pvpElo: 'ELO PVP',
    blitzBest: 'RÉCORD 60S',
    royaleWins: 'VICTORIAS ROYALE',
    bosses: 'JEFES DERROTADOS',
    accuracy: 'PRECISIÓN',
    seasonLv: 'TEMPORADA',
  },
};

function drawRoundRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

export const VictoryCardModal: React.FC<VictoryCardModalProps> = ({
  lang,
  profile,
  categoryStats,
  onClose,
}) => {
  const t = TRANSLATIONS[lang];
  const c = COPY[lang];
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [copied, setCopied] = useState(false);

  const totalAnswered = Object.values(categoryStats).reduce((s, x) => s + x.total, 0);
  const totalCorrect = Object.values(categoryStats).reduce((s, x) => s + x.correct, 0);
  const accuracyPct = totalAnswered > 0 ? Math.round((totalCorrect / totalAnswered) * 100) : 0;
  const seasonLv = computeSeasonLevel(profile.seasonXp ?? 0);
  const division = computePvpDivision(profile.pvpRating);
  const rankTier = computeRankTier(profile.bestScore, profile.highestLevel);
  const theme = STUDIO_THEMES[profile.equippedTheme ?? 'classic_gold'] ?? STUDIO_THEMES.classic_gold;
  const titleObj = PLAYER_TITLES[profile.equippedTitle ?? 'none'];

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const W = 1200;
    const H = 630;
    canvas.width = W;
    canvas.height = H;

    // Background gradient
    const bg = ctx.createLinearGradient(0, 0, W, H);
    bg.addColorStop(0, '#050B18');
    bg.addColorStop(0.55, '#0C1A33');
    bg.addColorStop(1, '#081224');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);

    // Subtle radial theme glow
    const glow = ctx.createRadialGradient(W * 0.78, H * 0.22, 40, W * 0.78, H * 0.22, 520);
    glow.addColorStop(0, `${theme.accentHex}38`);
    glow.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, W, H);

    // Outer frame border
    drawRoundRect(ctx, 28, 28, W - 56, H - 56, 28);
    ctx.strokeStyle = `${theme.accentHex}70`;
    ctx.lineWidth = 2;
    ctx.stroke();

    // Header kicker
    ctx.fillStyle = theme.accentHex;
    ctx.font = '700 18px system-ui, -apple-system, sans-serif';
    ctx.fillText(c.cardHeader, 68, 86);

    // Season badge text (unboxed clean right-aligned)
    ctx.textAlign = 'right';
    ctx.fillStyle = '#94A3B8';
    ctx.font = '600 18px monospace';
    ctx.fillText(`${c.seasonLv} LV.${seasonLv}/15 · ${t.tiers[rankTier].toUpperCase()}`, W - 68, 86);
    ctx.textAlign = 'left';

    // Avatar monogram circle
    ctx.save();
    ctx.beginPath();
    ctx.arc(132, 194, 58, 0, Math.PI * 2);
    ctx.fillStyle = '#071022';
    ctx.fill();
    ctx.lineWidth = 5;
    ctx.strokeStyle = theme.accentHex;
    ctx.stroke();
    ctx.fillStyle = '#FFFFFF';
    ctx.font = '700 44px system-ui, -apple-system, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText((profile.displayName || 'P').slice(0, 1).toUpperCase(), 132, 196);
    ctx.restore();

    // Player Name + Clan Tag + Equipped Title
    const nameLine = `${profile.clanTag ? `[${profile.clanTag}] ` : ''}${profile.displayName}`;
    ctx.fillStyle = '#FFFFFF';
    ctx.font = '700 44px system-ui, -apple-system, sans-serif';
    ctx.fillText(nameLine.slice(0, 28), 220, 184);

    const subLine =
      profile.equippedTitle && profile.equippedTitle !== 'none'
        ? `${titleObj.label[lang]}  ·  ${t.pvpDivisions[division]}`
        : `${t.tiers[rankTier]}  ·  ${t.pvpDivisions[division]}`;
    ctx.fillStyle = theme.accentHex;
    ctx.font = '600 22px system-ui, -apple-system, sans-serif';
    ctx.fillText(subLine, 220, 226);

    // Divider line
    ctx.strokeStyle = 'rgba(255,255,255,0.12)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(68, 282);
    ctx.lineTo(W - 68, 282);
    ctx.stroke();

    // 6-Metric Stat Grid (3 x 2)
    const stats = [
      { label: c.peakPrize, value: `${profile.bestScore.toLocaleString()}đ`, accent: true },
      { label: c.pvpElo, value: `${profile.pvpRating} (${t.pvpDivisions[division]})`, accent: false },
      { label: c.blitzBest, value: `${profile.blitzBestScore.toLocaleString()} pts`, accent: false },
      { label: c.royaleWins, value: `${profile.royaleWins}`, accent: false },
      {
        label: c.bosses,
        value: `${profile.defeatedBosses?.length ?? 0}/${KNOWLEDGE_BOSSES.length}`,
        accent: false,
      },
      { label: c.accuracy, value: `${accuracyPct}% (${totalCorrect}/${totalAnswered})`, accent: false },
    ];

    const cardW = 336;
    const cardH = 112;
    const gapX = 28;
    const gapY = 22;
    const startX = 68;
    const startY = 312;

    stats.forEach((item, idx) => {
      const col = idx % 3;
      const row = Math.floor(idx / 3);
      const x = startX + col * (cardW + gapX);
      const y = startY + row * (cardH + gapY);

      drawRoundRect(ctx, x, y, cardW, cardH, 16);
      ctx.fillStyle = 'rgba(6, 13, 28, 0.85)';
      ctx.fill();
      ctx.strokeStyle = item.accent ? `${theme.accentHex}75` : 'rgba(255,255,255,0.1)';
      ctx.lineWidth = 1.5;
      ctx.stroke();

      ctx.fillStyle = '#94A3B8';
      ctx.font = '600 14px system-ui, -apple-system, sans-serif';
      ctx.fillText(item.label, x + 22, y + 38);

      ctx.fillStyle = item.accent ? theme.accentHex : '#F8FAFC';
      ctx.font = '700 28px monospace';
      ctx.fillText(item.value, x + 22, y + 82);
    });

    // Subtle Footer
    ctx.fillStyle = '#64748B';
    ctx.font = '500 15px system-ui, -apple-system, sans-serif';
    ctx.fillText(
      `Millionaire Arena · ${new Date().toISOString().slice(0, 10)} · ${profile.highestLevel}/15 Peak Level`,
      68,
      H - 46
    );
  }, [accuracyPct, c, division, lang, profile, rankTier, seasonLv, t, theme, titleObj, totalAnswered, totalCorrect]);

  const handleDownload = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const url = canvas.toDataURL('image/png');
    const a = document.createElement('a');
    a.href = url;
    a.download = `trieu-phu-card-${Date.now().toString(36)}.png`;
    a.click();
  };

  const handleCopyText = async () => {
    const summary = `${profile.clanTag ? `[${profile.clanTag}] ` : ''}${profile.displayName} — Peak: ${profile.bestScore.toLocaleString()}đ | PvP Elo: ${profile.pvpRating} | Blitz: ${profile.blitzBestScore} | Royale Wins: ${profile.royaleWins} | Accuracy: ${accuracyPct}%`;
    try {
      await navigator.clipboard.writeText(summary);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Ignore clipboard failures
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-3 sm:p-6">
      <div className="w-full max-w-4xl max-h-[92vh] overflow-y-auto rounded-2xl bg-[#0E1A30] border border-white/15 p-5 sm:p-7 space-y-5">
        <div className="flex items-start justify-between gap-4 pb-4 border-b border-white/10">
          <div className="space-y-1">
            <h2 className="font-display font-bold text-xl sm:text-2xl text-white flex items-center gap-2">
              <Share2 className="w-5 h-5 text-[#E5B84B]" />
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

        <div className="rounded-xl overflow-hidden border border-white/10 bg-[#050B18]">
          <canvas ref={canvasRef} className="w-full h-auto block" />
        </div>

        <div className="flex flex-wrap items-center justify-end gap-3">
          <button
            onClick={() => void handleCopyText()}
            className="min-h-[44px] px-4 rounded-xl bg-[#060D1C] border border-white/15 text-xs font-semibold text-slate-200 hover:border-white/35 inline-flex items-center gap-2"
          >
            {copied ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
            {copied ? c.copied : c.copySummary}
          </button>
          <button
            onClick={handleDownload}
            className="min-h-[44px] px-5 rounded-xl bg-[#E5B84B] text-[#060D1C] font-bold text-xs hover:bg-[#F2C964] transition-colors inline-flex items-center gap-2"
          >
            <Download className="w-4 h-4" />
            {c.downloadPng}
          </button>
        </div>
      </div>
    </div>
  );
};
