import React, { useEffect, useRef } from 'react';

interface ConfettiBurstProps {
  active: boolean;
  liteMode?: boolean;
  durationMs?: number;
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  color: string;
  rotation: number;
  vr: number;
  alpha: number;
}

const PALETTE = ['#E5B84B', '#F2C964', '#38BDF8', '#34D399', '#F472B6', '#A78BFA', '#FFFFFF'];

export const ConfettiBurst: React.FC<ConfettiBurstProps> = ({
  active,
  liteMode = false,
  durationMs = 3400,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    if (!active || liteMode) return;
    if (typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) {
      return;
    }

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const resize = () => {
      canvas.width = Math.floor(window.innerWidth * dpr);
      canvas.height = Math.floor(window.innerHeight * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();

    const width = window.innerWidth;
    const height = window.innerHeight;
    const particles: Particle[] = [];
    const count = width < 640 ? 64 : 110;

    for (let i = 0; i < count; i++) {
      const fromLeft = i % 2 === 0;
      const originX = fromLeft ? width * 0.22 : width * 0.78;
      const originY = height * 0.26;
      const angle = (fromLeft ? -0.45 : -Math.PI + 0.45) + (Math.random() - 0.5) * 1.1;
      const speed = 5 + Math.random() * 8.5;
      particles.push({
        x: originX + (Math.random() - 0.5) * 80,
        y: originY + (Math.random() - 0.5) * 40,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 2.5,
        size: 5 + Math.random() * 6,
        color: PALETTE[i % PALETTE.length],
        rotation: Math.random() * Math.PI * 2,
        vr: (Math.random() - 0.5) * 0.22,
        alpha: 1,
      });
    }

    let rafId = 0;
    const startAt = performance.now();

    const render = (now: number) => {
      const elapsed = now - startAt;
      ctx.clearRect(0, 0, width, height);

      const fadeRatio = elapsed > durationMs * 0.65
        ? Math.max(0, 1 - (elapsed - durationMs * 0.65) / (durationMs * 0.35))
        : 1;

      for (const p of particles) {
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.18; // gravity
        p.vx *= 0.992;
        p.rotation += p.vr;
        p.alpha = fadeRatio;

        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rotation);
        ctx.globalAlpha = p.alpha;
        ctx.fillStyle = p.color;
        ctx.fillRect(-p.size / 2, -p.size * 0.35, p.size, p.size * 0.7);
        ctx.restore();
      }

      if (elapsed < durationMs) {
        rafId = requestAnimationFrame(render);
      } else {
        ctx.clearRect(0, 0, width, height);
      }
    };

    rafId = requestAnimationFrame(render);
    window.addEventListener('resize', resize);
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
    };
  }, [active, liteMode, durationMs]);

  if (!active || liteMode) return null;

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="fixed inset-0 z-[70] pointer-events-none w-full h-full"
    />
  );
};
