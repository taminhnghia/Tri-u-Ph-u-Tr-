import React, { useEffect, useState } from 'react';
import { RefreshCw, X } from 'lucide-react';
import type { Language } from '../types/game.ts';

interface PwaUpdateBannerProps {
  lang: Language;
}

const COPY: Record<Language, { title: string; btn: string; dismiss: string }> = {
  vi: {
    title: 'Đã có bản cập nhật mới của Triệu Phú Đấu Trí',
    btn: 'Tải lại ngay',
    dismiss: 'Để sau',
  },
  en: {
    title: 'A new version of Millionaire Arena is ready',
    btn: 'Reload now',
    dismiss: 'Later',
  },
  ja: {
    title: '新しいバージョンが利用可能です',
    btn: '今すぐ更新',
    dismiss: '後で',
  },
  es: {
    title: 'Hay una nueva versión disponible',
    btn: 'Actualizar',
    dismiss: 'Después',
  },
};

export const PwaUpdateBanner: React.FC<PwaUpdateBannerProps> = ({ lang }) => {
  const [waitingWorker, setWaitingWorker] = useState<ServiceWorker | null>(null);
  const [updateReady, setUpdateReady] = useState(false);
  const [dismissed, setDismissed] = useState(false);

  useEffect(() => {
    if (typeof window === 'undefined' || !('serviceWorker' in navigator)) return;

    let isRefreshing = false;
    const onControllerChange = () => {
      if (isRefreshing) return;
      isRefreshing = true;
      window.location.reload();
    };

    navigator.serviceWorker.addEventListener('controllerchange', onControllerChange);

    let activeRegistration: ServiceWorkerRegistration | null = null;
    const handleUpdateFound = () => {
      const installing = activeRegistration?.installing;
      if (!installing) return;
      installing.addEventListener('statechange', () => {
        if (installing.state === 'installed' && navigator.serviceWorker.controller) {
          setWaitingWorker(installing);
          setUpdateReady(true);
        }
      });
    };

    navigator.serviceWorker
      .getRegistration()
      .then((reg) => {
        if (!reg) return;
        activeRegistration = reg;
        if (reg.waiting && navigator.serviceWorker.controller) {
          setWaitingWorker(reg.waiting);
          setUpdateReady(true);
        }
        reg.addEventListener('updatefound', handleUpdateFound);
      })
      .catch(() => {});

    return () => {
      navigator.serviceWorker.removeEventListener('controllerchange', onControllerChange);
      activeRegistration?.removeEventListener('updatefound', handleUpdateFound);
    };
  }, []);

  if (!updateReady || dismissed) return null;

  const t = COPY[lang];

  const handleReload = () => {
    if (waitingWorker) {
      waitingWorker.postMessage({ type: 'SKIP_WAITING' });
      window.setTimeout(() => window.location.reload(), 600);
    } else {
      window.location.reload();
    }
  };

  return (
    <div className="fixed bottom-16 left-4 z-50 flex max-w-sm items-center gap-3 rounded-xl border border-emerald-400/45 bg-[#0C1D36]/95 px-4 py-3 text-xs text-slate-100 shadow-2xl backdrop-blur-md lg:bottom-5">
      <RefreshCw className="h-4 w-4 shrink-0 text-emerald-300" />
      <span className="flex-1 font-semibold leading-snug">{t.title}</span>
      <button
        type="button"
        onClick={handleReload}
        className="min-h-[34px] shrink-0 rounded-lg bg-emerald-400 px-3 text-[11px] font-extrabold text-slate-950 hover:bg-emerald-300"
      >
        {t.btn}
      </button>
      <button
        type="button"
        onClick={() => setDismissed(true)}
        aria-label={t.dismiss}
        className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-slate-400 hover:bg-white/10 hover:text-white"
      >
        <X className="h-3.5 w-3.5" />
      </button>
    </div>
  );
};
