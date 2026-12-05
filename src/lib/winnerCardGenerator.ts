import type { Language } from '../types/game.ts';

export interface WinnerCardPayload {
  lang: Language;
  playerName: string;
  clanTag?: string;
  modeTitle: string;
  headline: string;
  scoreValue: string;
  stats: { label: string; value: string }[];
  accentHex?: string;
  footerNote?: string;
}

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
): void {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

export function renderWinnerCardCanvas(payload: WinnerCardPayload): HTMLCanvasElement {
  const W = 1200;
  const H = 675;
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');
  if (!ctx) return canvas;

  const accent = payload.accentHex || '#E5B84B';

  // Deep Broadcast Midnight Studio Backdrop
  const bg = ctx.createLinearGradient(0, 0, W, H);
  bg.addColorStop(0, '#040915');
  bg.addColorStop(0.5, '#0B1830');
  bg.addColorStop(1, '#060D1C');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);

  // Studio Spotlight Radial Glow
  const spot1 = ctx.createRadialGradient(W * 0.5, H * 0.12, 30, W * 0.5, H * 0.12, 620);
  spot1.addColorStop(0, `${accent}3D`);
  spot1.addColorStop(0.6, `${accent}10`);
  spot1.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = spot1;
  ctx.fillRect(0, 0, W, H);

  // Subtle broadcast stage rings
  ctx.save();
  ctx.strokeStyle = 'rgba(255,255,255,0.04)';
  ctx.lineWidth = 2;
  for (const radius of [220, 340, 460]) {
    ctx.beginPath();
    ctx.arc(W / 2, H * 0.42, radius, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.restore();

  // Metallic Outer Broadcast Frame
  drawRoundedRect(ctx, 28, 28, W - 56, H - 56, 26);
  ctx.strokeStyle = `${accent}95`;
  ctx.lineWidth = 2.5;
  ctx.stroke();

  drawRoundedRect(ctx, 40, 40, W - 80, H - 80, 20);
  ctx.strokeStyle = 'rgba(255,255,255,0.08)';
  ctx.lineWidth = 1;
  ctx.stroke();

  // Top Header Strip
  const brandTitle =
    payload.lang === 'vi'
      ? 'TRIỆU PHÚ ĐẤU TRÍ · STUDIO EDITION'
      : payload.lang === 'ja'
        ? 'ミリオネア・アリーナ · STUDIO'
        : payload.lang === 'es'
          ? 'MILLIONAIRE ARENA · EDICIÓN ESTUDIO'
          : 'MILLIONAIRE ARENA · STUDIO EDITION';

  ctx.fillStyle = accent;
  ctx.font = '700 18px system-ui, -apple-system, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText(brandTitle, 74, 92);

  ctx.fillStyle = '#94A3B8';
  ctx.font = '600 18px monospace';
  ctx.textAlign = 'right';
  ctx.fillText(payload.modeTitle.toUpperCase().slice(0, 32), W - 74, 92);

  // Center Trophy Star Crest
  ctx.save();
  ctx.beginPath();
  ctx.arc(W / 2, 162, 42, 0, Math.PI * 2);
  ctx.fillStyle = '#071226';
  ctx.fill();
  ctx.lineWidth = 3;
  ctx.strokeStyle = accent;
  ctx.stroke();

  // 5-point star inside crest
  ctx.fillStyle = accent;
  ctx.beginPath();
  for (let i = 0; i < 10; i++) {
    const r = i % 2 === 0 ? 22 : 9.5;
    const angle = (Math.PI / 5) * i - Math.PI / 2;
    const sx = W / 2 + Math.cos(angle) * r;
    const sy = 162 + Math.sin(angle) * r;
    if (i === 0) ctx.moveTo(sx, sy);
    else ctx.lineTo(sx, sy);
  }
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  // Headline
  ctx.textAlign = 'center';
  ctx.fillStyle = '#CBD5E1';
  ctx.font = '600 24px system-ui, -apple-system, sans-serif';
  ctx.fillText(payload.headline.slice(0, 52), W / 2, 246);

  // Player Name + Clan Tag
  const displayName = `${payload.clanTag ? `[${payload.clanTag}] ` : ''}${payload.playerName}`;
  ctx.fillStyle = '#FFFFFF';
  ctx.font = '800 50px system-ui, -apple-system, sans-serif';
  ctx.fillText(displayName.slice(0, 28), W / 2, 314);

  // Hero Score Value Banner
  drawRoundedRect(ctx, W / 2 - 280, 344, 560, 84, 18);
  ctx.fillStyle = 'rgba(6, 13, 28, 0.9)';
  ctx.fill();
  ctx.strokeStyle = `${accent}88`;
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.fillStyle = accent;
  ctx.font = '800 42px monospace';
  ctx.fillText(payload.scoreValue.slice(0, 24), W / 2, 400);

  // Bottom Stats Grid (up to 3 metrics)
  const items = payload.stats.slice(0, 3);
  const count = Math.max(1, items.length);
  const gap = 24;
  const totalW = W - 148;
  const cardW = (totalW - gap * (count - 1)) / count;
  const startX = 74;
  const cardY = 462;
  const cardH = 112;

  items.forEach((st, idx) => {
    const x = startX + idx * (cardW + gap);
    drawRoundedRect(ctx, x, cardY, cardW, cardH, 16);
    ctx.fillStyle = 'rgba(14, 26, 48, 0.88)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.12)';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    ctx.textAlign = 'center';
    ctx.fillStyle = '#94A3B8';
    ctx.font = '600 15px system-ui, -apple-system, sans-serif';
    ctx.fillText(st.label.slice(0, 24), x + cardW / 2, cardY + 38);

    ctx.fillStyle = '#F8FAFC';
    ctx.font = '700 30px monospace';
    ctx.fillText(st.value.slice(0, 20), x + cardW / 2, cardY + 84);
  });

  // Footer Signature
  ctx.textAlign = 'left';
  ctx.fillStyle = '#64748B';
  ctx.font = '500 15px monospace';
  ctx.fillText(new Date().toISOString().slice(0, 10), 74, H - 56);

  ctx.textAlign = 'right';
  ctx.fillText(
    (payload.footerNote || 'Triệu Phú Đấu Trí · 500 Questions · 4 Languages').slice(0, 56),
    W - 74,
    H - 56
  );

  return canvas;
}

export async function downloadOrShareWinnerCard(
  payload: WinnerCardPayload,
  filenamePrefix = 'trieu-phu-winner'
): Promise<'shared' | 'downloaded'> {
  const canvas = renderWinnerCardCanvas(payload);
  const fileName = `${filenamePrefix}-${Date.now().toString(36)}.png`;

  try {
    const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, 'image/png'));
    if (
      blob &&
      typeof navigator !== 'undefined' &&
      typeof navigator.share === 'function' &&
      typeof navigator.canShare === 'function'
    ) {
      const file = new File([blob], fileName, { type: 'image/png' });
      if (navigator.canShare({ files: [file] })) {
        await navigator.share({
          title: payload.modeTitle,
          text: `${payload.playerName} — ${payload.scoreValue}`,
          files: [file],
        });
        return 'shared';
      }
    }
  } catch {
    // Fall back to direct PNG download if share is dismissed or unsupported
  }

  const url = canvas.toDataURL('image/png');
  const a = document.createElement('a');
  a.href = url;
  a.download = fileName;
  a.click();
  return 'downloaded';
}
