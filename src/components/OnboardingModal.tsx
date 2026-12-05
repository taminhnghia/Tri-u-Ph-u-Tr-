import React, { useState } from 'react';
import { BookOpen, Crown, Globe, Sparkles, User, X, Zap } from 'lucide-react';
import type { Language } from '../types/game.ts';

export type OnboardingTrack = 'quick' | 'classic' | 'study';

interface OnboardingModalProps {
  lang: Language;
  initialName: string;
  onChangeLang: (next: Language) => void;
  onComplete: (displayName: string, track: OnboardingTrack) => void;
  onSkip: () => void;
}

const LANG_OPTIONS: { code: Language; label: string }[] = [
  { code: 'vi', label: 'Tiếng Việt' },
  { code: 'en', label: 'English' },
  { code: 'ja', label: '日本語' },
  { code: 'es', label: 'Español' },
];

const COPY: Record<
  Language,
  {
    eyebrow: string;
    title: string;
    subtitle: string;
    langLabel: string;
    nameLabel: string;
    namePlaceholder: string;
    trackLabel: string;
    skip: string;
    startBtn: string;
    tracks: { id: OnboardingTrack; title: string; desc: string }[];
  }
> = {
  vi: {
    eyebrow: 'CHÀO MỪNG ĐẾN SÂN KHẤU TRI THỨC',
    title: 'Thiết lập nhanh trong 10 giây',
    subtitle: 'Chọn ngôn ngữ, tên hiển thị và phong cách đấu trí bạn muốn bắt đầu ngay hôm nay.',
    langLabel: 'Ngôn ngữ hiển thị',
    nameLabel: 'Tên người chơi của bạn',
    namePlaceholder: 'Nhập biệt danh (ví dụ: Minh Triết)',
    trackLabel: 'Chọn lộ trình mở màn',
    skip: 'Bỏ qua, vào sảnh chính',
    startBtn: 'Bắt đầu ngay',
    tracks: [
      {
        id: 'classic',
        title: 'Ghế Nóng 15 Câu Cổ Điển',
        desc: 'Chinh phục 15 mốc tiền thưởng với 4 quyền trợ giúp quen thuộc.',
      },
      {
        id: 'quick',
        title: 'Chơi Nhanh 2 Phút (Thật / Giả)',
        desc: 'Phản xạ tốc độ 6 giây/câu hoặc chia đôi màn hình đấu 2 người.',
      },
      {
        id: 'study',
        title: 'Ôn Thi & Giáo Viên (Phòng Thi Thử)',
        desc: 'Làm đề chấm điểm 10, tạo bộ đề từ ghi chú và xuất báo cáo PDF/CSV.',
      },
    ],
  },
  en: {
    eyebrow: 'WELCOME TO THE KNOWLEDGE ARENA',
    title: 'Quick 10-Second Setup',
    subtitle: 'Pick your language, player nickname, and your first arena mode to jump right in.',
    langLabel: 'Display Language',
    nameLabel: 'Your Player Name',
    namePlaceholder: 'Enter nickname (e.g., Alex)',
    trackLabel: 'Choose Your Starting Track',
    skip: 'Skip to Home Dashboard',
    startBtn: 'Start Playing',
    tracks: [
      {
        id: 'classic',
        title: 'Classic 15-Level Hot Seat',
        desc: 'Climb 15 prize tiers with 4 iconic lifelines and dramatic sound.',
      },
      {
        id: 'quick',
        title: '2-Minute Lightning (True / False)',
        desc: '6-second reflex streaks or 2-player split-screen showdown.',
      },
      {
        id: 'study',
        title: 'Study & Teacher Pro (Mock Exam)',
        desc: 'Graded exams, SRS flashcards, notes-to-quiz, and PDF/CSV reports.',
      },
    ],
  },
  ja: {
    eyebrow: '知識アリーナへようこそ',
    title: '10秒クイック設定',
    subtitle: '言語・ニックネーム・最初に挑むモードを選んで今すぐスタートしましょう。',
    langLabel: '表示言語',
    nameLabel: 'プレイヤー名',
    namePlaceholder: 'ニックネームを入力',
    trackLabel: '最初のモードを選択',
    skip: 'スキップしてホームへ',
    startBtn: '今すぐ開始',
    tracks: [
      {
        id: 'classic',
        title: '定番15問ホットシート',
        desc: '4つのライフラインで15段階の頂点を目指す王道モード。',
      },
      {
        id: 'quick',
        title: '2分スピード○×（1P / 2P）',
        desc: '6秒反射の連続正解チャレンジや2人分割対戦。',
      },
      {
        id: 'study',
        title: '模擬試験・学習モード',
        desc: '採点付き模擬試験、SRS復習、PDF/CSVレポート出力に対応。',
      },
    ],
  },
  es: {
    eyebrow: 'BIENVENIDO A LA ARENA DEL SABER',
    title: 'Configuración rápida en 10 segundos',
    subtitle: 'Elige tu idioma, apodo y el modo con el que quieres comenzar hoy.',
    langLabel: 'Idioma',
    nameLabel: 'Tu nombre de jugador',
    namePlaceholder: 'Escribe tu apodo',
    trackLabel: 'Elige cómo empezar',
    skip: 'Omitir e ir al inicio',
    startBtn: 'Empezar ahora',
    tracks: [
      {
        id: 'classic',
        title: 'Silla Caliente Clásica (15 Niveles)',
        desc: 'Escala 15 premios con 4 comodines clásicos y tensión de estudio.',
      },
      {
        id: 'quick',
        title: 'Partida Rápida (Verdadero / Falso)',
        desc: 'Reflejos de 6 segundos o duelo 2P en pantalla dividida.',
      },
      {
        id: 'study',
        title: 'Estudio y Docentes (Examen Simulado)',
        desc: 'Exámenes calificados, tarjetas SRS y exportación PDF/CSV.',
      },
    ],
  },
};

export const OnboardingModal: React.FC<OnboardingModalProps> = ({
  lang,
  initialName,
  onChangeLang,
  onComplete,
  onSkip,
}) => {
  const t = COPY[lang];
  const [name, setName] = useState(() =>
    initialName && initialName !== 'Người chơi khách' && initialName !== 'Guest Player'
      ? initialName
      : ''
  );
  const [selectedTrack, setSelectedTrack] = useState<OnboardingTrack>('classic');

  const trackIcons: Record<OnboardingTrack, React.ReactNode> = {
    classic: <Crown className="h-5 w-5 text-[#F2C964]" />,
    quick: <Zap className="h-5 w-5 text-cyan-300" />,
    study: <BookOpen className="h-5 w-5 text-emerald-300" />,
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-md"
      role="dialog"
      aria-modal="true"
      aria-label={t.title}
    >
      <div className="w-full max-w-xl overflow-hidden rounded-2xl border border-[#E5B84B]/40 bg-[#0B152A] shadow-2xl">
        {/* Top Banner */}
        <div className="relative border-b border-white/10 bg-gradient-to-r from-[#0F2040] via-[#13294E] to-[#0B152A] px-6 py-5">
          <button
            type="button"
            onClick={onSkip}
            aria-label={t.skip}
            className="absolute top-4 right-4 flex h-9 w-9 items-center justify-center rounded-xl border border-white/10 bg-white/5 text-slate-300 hover:bg-white/10 hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
          <div className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-widest text-[#F2C964]">
            <Sparkles className="h-3.5 w-3.5" />
            <span>{t.eyebrow}</span>
          </div>
          <h2 className="mt-1.5 font-display text-xl font-extrabold text-white sm:text-2xl">
            {t.title}
          </h2>
          <p className="mt-1 text-xs leading-relaxed text-slate-300 sm:text-sm">{t.subtitle}</p>
        </div>

        {/* Form Body */}
        <div className="max-h-[68vh] overflow-y-auto px-6 py-5 space-y-5">
          {/* Language Picker */}
          <div>
            <label className="mb-2 flex items-center gap-1.5 text-xs font-bold text-slate-300">
              <Globe className="h-3.5 w-3.5 text-[#E5B84B]" />
              <span>{t.langLabel}</span>
            </label>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
              {LANG_OPTIONS.map((opt) => {
                const active = lang === opt.code;
                return (
                  <button
                    key={opt.code}
                    type="button"
                    onClick={() => onChangeLang(opt.code)}
                    className={`min-h-[40px] rounded-xl border px-3 text-xs font-bold transition ${
                      active
                        ? 'border-[#E5B84B] bg-[#E5B84B]/20 text-[#F8E2A0]'
                        : 'border-white/10 bg-white/5 text-slate-300 hover:border-white/25 hover:text-white'
                    }`}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Display Name */}
          <div>
            <label
              htmlFor="onboarding-player-name"
              className="mb-2 flex items-center gap-1.5 text-xs font-bold text-slate-300"
            >
              <User className="h-3.5 w-3.5 text-[#E5B84B]" />
              <span>{t.nameLabel}</span>
            </label>
            <input
              id="onboarding-player-name"
              type="text"
              maxLength={32}
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder={t.namePlaceholder}
              className="min-h-[44px] w-full rounded-xl border border-white/15 bg-[#060D1C] px-3.5 text-sm text-white placeholder:text-slate-500 focus:border-[#E5B84B] focus:outline-none"
            />
          </div>

          {/* Track Selection */}
          <div>
            <div className="mb-2 text-xs font-bold text-slate-300">{t.trackLabel}</div>
            <div className="space-y-2.5">
              {t.tracks.map((tr) => {
                const active = selectedTrack === tr.id;
                return (
                  <button
                    key={tr.id}
                    type="button"
                    onClick={() => setSelectedTrack(tr.id)}
                    className={`flex w-full items-start gap-3.5 rounded-xl border p-3.5 text-left transition ${
                      active
                        ? 'border-[#E5B84B] bg-[#142648] shadow-md'
                        : 'border-white/10 bg-[#081124] hover:border-white/25'
                    }`}
                  >
                    <div className="mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white/5">
                      {trackIcons[tr.id]}
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="text-sm font-bold text-white">{tr.title}</div>
                      <p className="mt-0.5 text-xs leading-relaxed text-slate-300">{tr.desc}</p>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Footer Actions */}
        <div className="flex flex-col-reverse items-stretch justify-between gap-2.5 border-t border-white/10 bg-[#070F20] px-6 py-4 sm:flex-row sm:items-center">
          <button
            type="button"
            onClick={onSkip}
            className="min-h-[44px] rounded-xl border border-white/10 px-4 text-xs font-semibold text-slate-300 hover:bg-white/5 hover:text-white"
          >
            {t.skip}
          </button>
          <button
            type="button"
            onClick={() => onComplete(name.trim(), selectedTrack)}
            className="min-h-[44px] rounded-xl bg-[#E5B84B] px-6 text-sm font-extrabold text-[#060D1C] hover:bg-[#F2C964]"
          >
            {t.startBtn}
          </button>
        </div>
      </div>
    </div>
  );
};
