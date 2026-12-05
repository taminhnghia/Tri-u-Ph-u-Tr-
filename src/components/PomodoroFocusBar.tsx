import React, { useEffect, useState } from 'react';
import {
  ChevronDown,
  ChevronUp,
  Coffee,
  Coins,
  Grid2x2,
  Pause,
  Play,
  RotateCcw,
  Timer,
  Zap,
} from 'lucide-react';
import { soundEngine } from '../lib/soundEngine.ts';
import type { Language } from '../types/game.ts';

interface PomodoroFocusBarProps {
  lang: Language;
  sessionsCompleted: number;
  hideOnMobile?: boolean;
  onCompleteFocusSession: () => void;
  onQuickLaunchBlitz: () => void;
  onQuickLaunchConnections: () => void;
}

const FOCUS_PRESETS = [15, 25, 45] as const;
const BREAK_MINUTES = 5;

const COPY: Record<
  Language,
  {
    focus: string;
    breakLabel: string;
    pomodoro: string;
    sessions: string;
    rewardHint: string;
    completedBanner: string;
    breakGames: string;
    blitzBtn: string;
    connectionsBtn: string;
    start: string;
    pause: string;
    reset: string;
  }
> = {
  vi: {
    focus: 'Tập Trung',
    breakLabel: 'Giải Lao 5p',
    pomodoro: 'Pomodoro',
    sessions: 'Phiên',
    rewardHint: 'Hoàn tất phiên tập trung nhận +60 Vàng · +35 XP',
    completedBanner: 'Xuất sắc! Đã cộng +60 Vàng & +35 XP. Nghỉ 5 phút nào!',
    breakGames: 'Giải trí nhanh giờ nghỉ:',
    blitzBtn: 'Blitz 60s',
    connectionsBtn: 'Ghép Nhóm 4×4',
    start: 'Bắt đầu',
    pause: 'Tạm dừng',
    reset: 'Đặt lại',
  },
  en: {
    focus: 'Focus',
    breakLabel: '5m Break',
    pomodoro: 'Pomodoro',
    sessions: 'Sessions',
    rewardHint: 'Finish a focus session to earn +60 Gold · +35 XP',
    completedBanner: 'Great focus! +60 Gold & +35 XP awarded. Take a 5m break!',
    breakGames: 'Quick break mini-games:',
    blitzBtn: '60s Blitz',
    connectionsBtn: '4×4 Connections',
    start: 'Start',
    pause: 'Pause',
    reset: 'Reset',
  },
  ja: {
    focus: '集中',
    breakLabel: '5分休憩',
    pomodoro: 'ポモドーロ',
    sessions: '完了数',
    rewardHint: '集中完了で +60ゴールド · +35 XP 獲得',
    completedBanner: '集中完了！+60ゴールド＆+35 XP獲得。5分休憩しましょう！',
    breakGames: '休憩ミニゲーム:',
    blitzBtn: '60秒電撃',
    connectionsBtn: '4×4分類',
    start: '開始',
    pause: '一時停止',
    reset: 'リセット',
  },
  es: {
    focus: 'Enfoque',
    breakLabel: 'Descanso 5m',
    pomodoro: 'Pomodoro',
    sessions: 'Sesiones',
    rewardHint: 'Completa una sesión para ganar +60 Oro · +35 XP',
    completedBanner: '¡Buen enfoque! +60 Oro y +35 XP ganados. ¡Descansa 5m!',
    breakGames: 'Mini-juegos de descanso:',
    blitzBtn: 'Blitz 60s',
    connectionsBtn: 'Conexiones 4×4',
    start: 'Iniciar',
    pause: 'Pausar',
    reset: 'Reiniciar',
  },
};

function formatMmSs(totalSec: number): string {
  const m = Math.floor(totalSec / 60);
  const s = totalSec % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export const PomodoroFocusBar: React.FC<PomodoroFocusBarProps> = ({
  lang,
  sessionsCompleted,
  hideOnMobile = false,
  onCompleteFocusSession,
  onQuickLaunchBlitz,
  onQuickLaunchConnections,
}) => {
  const t = COPY[lang];
  const [expanded, setExpanded] = useState(false);
  const [phase, setPhase] = useState<'focus' | 'break'>('focus');
  const [focusMinutes, setFocusMinutes] = useState<number>(25);
  const [secondsLeft, setSecondsLeft] = useState<number>(25 * 60);
  const [running, setRunning] = useState(false);
  const [justRewarded, setJustRewarded] = useState(false);

  useEffect(() => {
    if (!running) return;
    if (secondsLeft <= 0) {
      setRunning(false);
      if (phase === 'focus') {
        soundEngine.playMilestone();
        onCompleteFocusSession();
        setJustRewarded(true);
        setPhase('break');
        setSecondsLeft(BREAK_MINUTES * 60);
        setExpanded(true);
      } else {
        soundEngine.playCorrect();
        setPhase('focus');
        setSecondsLeft(focusMinutes * 60);
      }
      return;
    }

    const id = window.setTimeout(() => {
      setSecondsLeft((prev) => Math.max(0, prev - 1));
    }, 1000);
    return () => window.clearTimeout(id);
  }, [running, secondsLeft, phase, focusMinutes, onCompleteFocusSession]);

  const handleSelectPreset = (mins: number) => {
    soundEngine.playClick();
    setRunning(false);
    setJustRewarded(false);
    setPhase('focus');
    setFocusMinutes(mins);
    setSecondsLeft(mins * 60);
  };

  const handleSwitchPhase = (nextPhase: 'focus' | 'break') => {
    soundEngine.playClick();
    setRunning(false);
    setJustRewarded(false);
    setPhase(nextPhase);
    setSecondsLeft((nextPhase === 'focus' ? focusMinutes : BREAK_MINUTES) * 60);
  };

  const handleReset = () => {
    soundEngine.playClick();
    setRunning(false);
    setJustRewarded(false);
    setSecondsLeft((phase === 'focus' ? focusMinutes : BREAK_MINUTES) * 60);
  };

  const totalDuration = (phase === 'focus' ? focusMinutes : BREAK_MINUTES) * 60;
  const progressPct = totalDuration > 0 ? ((totalDuration - secondsLeft) / totalDuration) * 100 : 0;

  return (
    <div
      className={`fixed bottom-16 right-3 z-40 sm:bottom-20 sm:right-4 lg:bottom-5 ${
        hideOnMobile && !expanded ? 'hidden lg:block' : ''
      }`}
    >
      {!expanded ? (
        <button
          type="button"
          onClick={() => {
            soundEngine.playClick();
            setExpanded(true);
          }}
          className={`flex min-h-[44px] items-center gap-2.5 rounded-xl border px-3.5 py-2 shadow-xl backdrop-blur-md transition ${
            running
              ? phase === 'focus'
                ? 'border-amber-400/60 bg-[#0C1832]/95 text-amber-200'
                : 'border-emerald-400/60 bg-[#0C1832]/95 text-emerald-200'
              : 'border-slate-700/90 bg-[#0C1832]/90 text-slate-200 hover:border-amber-400/50'
          }`}
        >
          {phase === 'focus' ? (
            <Timer className="h-4 w-4 text-amber-400" />
          ) : (
            <Coffee className="h-4 w-4 text-emerald-400" />
          )}
          <span className="font-mono text-sm font-extrabold tabular-nums">
            {formatMmSs(secondsLeft)}
          </span>
          <span className="hidden text-xs font-semibold text-slate-400 sm:inline">
            {phase === 'focus' ? t.pomodoro : t.breakLabel}
          </span>
          <ChevronUp className="h-3.5 w-3.5 text-slate-400" />
        </button>
      ) : (
        <div className="w-[300px] rounded-2xl border border-amber-400/35 bg-[#0C1832]/95 p-4 shadow-2xl backdrop-blur-lg sm:w-[320px]">
          <div className="mb-3 flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-amber-300">
              {phase === 'focus' ? (
                <Timer className="h-4 w-4" />
              ) : (
                <Coffee className="h-4 w-4 text-emerald-400" />
              )}
              <span>
                {t.pomodoro} · {t.sessions}: {sessionsCompleted}
              </span>
            </div>
            <button
              type="button"
              onClick={() => setExpanded(false)}
              className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-700 bg-slate-900/70 text-slate-300 hover:text-white"
              aria-label="Collapse Pomodoro"
            >
              <ChevronDown className="h-4 w-4" />
            </button>
          </div>

          {/* Phase Toggle */}
          <div className="mb-3 grid grid-cols-2 gap-1.5 rounded-xl bg-[#060D1C] p-1">
            <button
              type="button"
              onClick={() => handleSwitchPhase('focus')}
              className={`min-h-[34px] rounded-lg text-xs font-bold transition ${
                phase === 'focus'
                  ? 'bg-amber-400 text-slate-950'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              {t.focus}
            </button>
            <button
              type="button"
              onClick={() => handleSwitchPhase('break')}
              className={`min-h-[34px] rounded-lg text-xs font-bold transition ${
                phase === 'break'
                  ? 'bg-emerald-400 text-slate-950'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              {t.breakLabel}
            </button>
          </div>

          {/* Clock + Progress */}
          <div className="mb-3 rounded-xl border border-slate-800 bg-[#081126] p-3 text-center">
            <div className="font-mono text-3xl font-extrabold tracking-tight text-white tabular-nums">
              {formatMmSs(secondsLeft)}
            </div>
            <div className="mt-2.5 h-1.5 w-full overflow-hidden rounded-full bg-slate-800">
              <div
                className={`h-full transition-all duration-500 ${
                  phase === 'focus' ? 'bg-amber-400' : 'bg-emerald-400'
                }`}
                style={{ width: `${Math.min(100, Math.max(0, progressPct))}%` }}
              />
            </div>

            {phase === 'focus' && (
              <div className="mt-2.5 flex items-center justify-center gap-1.5">
                {FOCUS_PRESETS.map((m) => (
                  <button
                    key={m}
                    type="button"
                    onClick={() => handleSelectPreset(m)}
                    className={`rounded-lg border px-2.5 py-1 font-mono text-[11px] font-bold transition ${
                      focusMinutes === m
                        ? 'border-amber-400/60 bg-amber-400/15 text-amber-200'
                        : 'border-slate-700 bg-slate-900/70 text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    {m}m
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Controls */}
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                soundEngine.playClick();
                setJustRewarded(false);
                setRunning((r) => !r);
              }}
              className={`flex min-h-[42px] flex-1 items-center justify-center gap-2 whitespace-nowrap rounded-xl text-xs font-extrabold transition ${
                running
                  ? 'border border-amber-400/50 bg-amber-400/15 text-amber-200 hover:bg-amber-400/25'
                  : 'bg-amber-400 text-slate-950 hover:bg-amber-300'
              }`}
            >
              {running ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
              <span>{running ? t.pause : t.start}</span>
            </button>
            <button
              type="button"
              onClick={handleReset}
              className="flex min-h-[42px] min-w-[42px] items-center justify-center rounded-xl border border-slate-700 bg-slate-900/80 text-slate-300 hover:border-slate-500 hover:text-white"
              aria-label={t.reset}
              title={t.reset}
            >
              <RotateCcw className="h-4 w-4" />
            </button>
          </div>

          {justRewarded ? (
            <div className="mt-3 rounded-xl border border-emerald-400/40 bg-emerald-500/15 px-3 py-2 text-[11px] font-semibold text-emerald-200">
              <div className="flex items-center gap-1.5">
                <Coins className="h-3.5 w-3.5 shrink-0 text-amber-300" />
                <span>{t.completedBanner}</span>
              </div>
            </div>
          ) : (
            <p className="mt-2.5 text-center text-[11px] text-slate-400">{t.rewardHint}</p>
          )}

          {phase === 'break' && (
            <div className="mt-3 border-t border-slate-800 pt-2.5">
              <div className="mb-1.5 text-[11px] font-semibold text-emerald-300">{t.breakGames}</div>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playSelect();
                    setExpanded(false);
                    onQuickLaunchBlitz();
                  }}
                  className="inline-flex min-h-[36px] items-center justify-center gap-1.5 whitespace-nowrap rounded-lg border border-cyan-400/40 bg-cyan-500/10 px-2.5 text-[11px] font-bold text-cyan-200 hover:bg-cyan-500/20"
                >
                  <Zap className="h-3.5 w-3.5" />
                  <span>{t.blitzBtn}</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playSelect();
                    setExpanded(false);
                    onQuickLaunchConnections();
                  }}
                  className="inline-flex min-h-[36px] items-center justify-center gap-1.5 whitespace-nowrap rounded-lg border border-violet-400/40 bg-violet-500/10 px-2.5 text-[11px] font-bold text-violet-200 hover:bg-violet-500/20"
                >
                  <Grid2x2 className="h-3.5 w-3.5" />
                  <span>{t.connectionsBtn}</span>
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
