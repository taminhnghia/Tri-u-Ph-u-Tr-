import React from 'react';
import { AlertTriangle } from 'lucide-react';
import type { Language } from '../types/game.ts';

interface ConfirmExitModalProps {
  lang: Language;
  modeName: string;
  onCancel: () => void;
  onConfirm: () => void;
}

const COPY: Record<
  Language,
  {
    title: string;
    bodyPrefix: string;
    bodySuffix: string;
    stay: string;
    leave: string;
  }
> = {
  vi: {
    title: 'Rời khỏi lượt chơi đang diễn ra?',
    bodyPrefix: 'Tiến trình hiện tại trong ',
    bodySuffix: ' sẽ không được lưu nếu bạn thoát ngay lúc này.',
    stay: 'Tiếp tục chơi',
    leave: 'Thoát về sảnh',
  },
  en: {
    title: 'Leave current match?',
    bodyPrefix: 'Your in-progress run in ',
    bodySuffix: ' will be lost if you leave right now.',
    stay: 'Keep Playing',
    leave: 'Leave Match',
  },
  ja: {
    title: 'プレイ中のマッチを終了しますか？',
    bodyPrefix: '現在の「',
    bodySuffix: '」の進行状況は保存されません。',
    stay: '続ける',
    leave: '終了して戻る',
  },
  es: {
    title: '¿Salir de la partida en curso?',
    bodyPrefix: 'El progreso actual en ',
    bodySuffix: ' se perderá si sales ahora.',
    stay: 'Seguir jugando',
    leave: 'Salir',
  },
};

export const ConfirmExitModal: React.FC<ConfirmExitModalProps> = ({
  lang,
  modeName,
  onCancel,
  onConfirm,
}) => {
  const t = COPY[lang];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
      role="alertdialog"
      aria-modal="true"
      aria-label={t.title}
    >
      <div className="w-full max-w-md rounded-2xl border border-amber-400/35 bg-[#0C1832] p-5 shadow-2xl">
        <div className="flex items-start gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-amber-500/15 text-amber-300">
            <AlertTriangle className="h-5 w-5" />
          </div>
          <div>
            <h3 className="font-display text-base font-extrabold text-white">{t.title}</h3>
            <p className="mt-1 text-xs leading-relaxed text-slate-300">
              {t.bodyPrefix}
              <span className="font-semibold text-[#F2C964]">{modeName}</span>
              {t.bodySuffix}
            </p>
          </div>
        </div>

        <div className="mt-5 flex items-center justify-end gap-2.5">
          <button
            type="button"
            onClick={onCancel}
            className="min-h-[42px] rounded-xl border border-white/15 bg-white/5 px-4 text-xs font-bold text-slate-200 hover:bg-white/10"
          >
            {t.stay}
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className="min-h-[42px] rounded-xl bg-rose-500 px-4 text-xs font-extrabold text-white hover:bg-rose-400"
          >
            {t.leave}
          </button>
        </div>
      </div>
    </div>
  );
};
