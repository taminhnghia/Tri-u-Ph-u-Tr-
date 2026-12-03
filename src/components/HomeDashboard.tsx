import React, { useState } from 'react';
import {
  Award,
  BookOpenCheck,
  CalendarCheck,
  Check,
  Cloud,
  Download,
  Flame,
  Gauge,
  Globe,
  Loader2,
  LogOut,
  Mic,
  MicOff,
  Music,
  Play,
  RefreshCw,
  Shield,
  Skull,
  Smartphone,
  Sparkles,
  Swords,
  Users,
  Volume2,
  VolumeX,
  WifiOff,
  X,
  Zap,
} from 'lucide-react';
import {
  ACHIEVEMENTS,
  AVATAR_FRAMES,
  DAILY_CHECKIN_REWARDS,
  computePvpDivision,
  getTodayUtcDateKey,
} from '../data/achievements.ts';
import { LANGUAGE_OPTIONS, TRANSLATIONS } from '../data/i18n.ts';
import { ALL_QUESTIONS, ASSETS, QUESTION_PACKS_META } from '../data/questions.ts';
import { usePWAInstall } from '../hooks/usePWAInstall.ts';
import { soundEngine } from '../lib/soundEngine.ts';
import type { Language, QuestionCategory, UserProfileData } from '../types/game.ts';

interface HomeDashboardProps {
  lang: Language;
  profile: UserProfileData;
  selectedCategory: QuestionCategory | 'all';
  isAuthenticated: boolean;
  isSigningIn?: boolean;
  isOnline: boolean;
  soundEnabled: boolean;
  musicEnabled: boolean;
  hapticsEnabled: boolean;
  voiceEnabled: boolean;
  liteMode: boolean;
  offlineQuestionCount: number;
  wrongAnswersCount: number;
  syncStatus: 'idle' | 'syncing' | 'synced';
  onSelectCategory: (cat: QuestionCategory | 'all') => void;
  onStartSolo: () => void;
  onStartDaily: () => void;
  onStartBlitz: () => void;
  onStartInstantRoyale: () => void;
  onDailyCheckIn: () => void;
  onOpenMultiplayer: () => void;
  onOpenPacks: () => void;
  onOpenRewards: () => void;
  onOpenStudyNotebook: () => void;
  onChangeLang: (lang: Language) => void;
  onToggleSound: () => void;
  onToggleMusic: () => void;
  onToggleHaptics: () => void;
  onToggleVoice: () => void;
  onToggleLiteMode: () => void;
  onSignIn: () => void;
  onSignOut: () => void;
  onManualSync: () => void;
}

function formatBestScore(score: number, lang: Language): string {
  if (lang === 'vi') return `${score.toLocaleString('vi-VN')} đ`;
  if (lang === 'ja') return `¥${Math.round(score / 10).toLocaleString('ja-JP')}`;
  return `$${Math.round(score / 150).toLocaleString('en-US')}`;
}

export const HomeDashboard: React.FC<HomeDashboardProps> = ({
  lang,
  profile,
  selectedCategory,
  isAuthenticated,
  isSigningIn = false,
  isOnline,
  soundEnabled,
  musicEnabled,
  hapticsEnabled,
  voiceEnabled,
  liteMode,
  offlineQuestionCount,
  wrongAnswersCount,
  syncStatus,
  onSelectCategory,
  onStartSolo,
  onStartDaily,
  onStartBlitz,
  onStartInstantRoyale,
  onDailyCheckIn,
  onOpenMultiplayer,
  onOpenPacks,
  onOpenRewards,
  onOpenStudyNotebook,
  onChangeLang,
  onToggleSound,
  onToggleMusic,
  onToggleHaptics,
  onToggleVoice,
  onToggleLiteMode,
  onSignIn,
  onSignOut,
  onManualSync,
}) => {
  const t = TRANSLATIONS[lang];
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showIOSGuide, setShowIOSGuide] = useState(false);

  const featuredPack = QUESTION_PACKS_META[QUESTION_PACKS_META.length - 1];
  const todayKey = getTodayUtcDateKey();
  const checkedInToday = profile.lastCheckInDate === todayKey;
  const dailyDoneToday = profile.lastDailyDate === todayKey;
  const pvpDivision = computePvpDivision(profile.pvpRating);
  const frameStyle = AVATAR_FRAMES[profile.equippedFrame ?? 'default'];

  const topicOptions: (QuestionCategory | 'all')[] = [
    'all',
    'science',
    'history',
    'geography',
    'culture',
    'technology',
    'sports',
    'nature',
    'literature',
  ];

  const activeCycleDay = checkedInToday
    ? ((Math.max(1, profile.loginStreak) - 1) % 7) + 1
    : (profile.loginStreak % 7) + 1;

  return (
    <div className="mx-auto max-w-6xl px-4 py-6 sm:py-10 space-y-8">
      {/* Studio Utility Strip (Language, Sound, Voice MC, Lite Mode, Cloud Sync, PWA Install) */}
      <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-white/10">
        {/* Language Segmented Selector */}
        <div className="flex items-center gap-1 p-1 rounded-xl bg-[#0E1A30] border border-white/10">
          <Globe className="w-4 h-4 text-slate-400 mx-2 shrink-0" />
          {LANGUAGE_OPTIONS.map((opt) => (
            <button
              key={opt.code}
              onClick={() => onChangeLang(opt.code)}
              className={`min-h-[36px] px-2.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                lang === opt.code
                  ? 'bg-[#E5B84B] text-[#060D1C]'
                  : 'text-slate-300 hover:text-white'
              }`}
              title={opt.native}
            >
              {opt.label}
            </button>
          ))}
        </div>

        {/* Device & Account Controls */}
        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={onToggleSound}
            className="min-h-[42px] px-3 rounded-xl bg-[#0E1A30] border border-white/10 text-xs font-medium text-slate-200 hover:border-white/25 inline-flex items-center gap-1.5 whitespace-nowrap"
          >
            {soundEnabled ? (
              <Volume2 className="w-4 h-4 text-[#E5B84B]" />
            ) : (
              <VolumeX className="w-4 h-4 text-slate-500" />
            )}
            <span className="hidden xl:inline">{soundEnabled ? t.soundOn : t.soundOff}</span>
          </button>

          <button
            onClick={onToggleMusic}
            className={`min-h-[42px] px-3 rounded-xl border text-xs font-medium inline-flex items-center gap-1.5 whitespace-nowrap ${
              musicEnabled
                ? 'bg-[#E5B84B]/15 border-[#E5B84B]/50 text-[#F2C964]'
                : 'bg-[#0E1A30] border-white/10 text-slate-300 hover:border-white/25'
            }`}
            title={musicEnabled ? t.musicOn : t.musicOff}
          >
            <Music className="w-4 h-4" />
            <span className="hidden xl:inline">{musicEnabled ? t.musicOn : t.musicOff}</span>
          </button>

          <button
            onClick={onToggleHaptics}
            className={`min-h-[42px] px-3 rounded-xl border text-xs font-medium inline-flex items-center gap-1.5 whitespace-nowrap ${
              hapticsEnabled
                ? 'bg-emerald-950/40 border-emerald-500/40 text-emerald-300'
                : 'bg-[#0E1A30] border-white/10 text-slate-400 hover:border-white/25'
            }`}
            title={hapticsEnabled ? t.hapticsOn : t.hapticsOff}
          >
            <Smartphone className="w-4 h-4" />
            <span className="hidden xl:inline">{hapticsEnabled ? t.hapticsOn : t.hapticsOff}</span>
          </button>

          <button
            onClick={onToggleVoice}
            className={`min-h-[42px] px-3 rounded-xl border text-xs font-medium inline-flex items-center gap-1.5 whitespace-nowrap ${
              voiceEnabled
                ? 'bg-[#E5B84B]/15 border-[#E5B84B]/50 text-[#F2C964]'
                : 'bg-[#0E1A30] border-white/10 text-slate-300 hover:border-white/25'
            }`}
          >
            {voiceEnabled ? <Mic className="w-4 h-4" /> : <MicOff className="w-4 h-4 text-slate-500" />}
            <span className="hidden xl:inline">{voiceEnabled ? t.voiceOn : t.voiceOff}</span>
          </button>

          <button
            onClick={onToggleLiteMode}
            className={`min-h-[42px] px-3 rounded-xl border text-xs font-medium inline-flex items-center gap-1.5 whitespace-nowrap ${
              liteMode
                ? 'bg-emerald-950/50 border-emerald-500/40 text-emerald-300'
                : 'bg-[#0E1A30] border-white/10 text-slate-300 hover:border-white/25'
            }`}
            title={t.liteModeDesc}
          >
            <Gauge className="w-4 h-4" />
            <span className="hidden xl:inline">{t.liteModeLabel}</span>
          </button>

          {!isInstalled && (isInstallable || isIOS) && (
            <button
              onClick={() => {
                if (isInstallable) void install();
                else setShowIOSGuide(true);
              }}
              className="min-h-[42px] px-3 rounded-xl border border-[#E5B84B]/40 bg-[#0E1A30] text-xs font-medium text-[#F2C964] hover:bg-[#E5B84B] hover:text-[#060D1C] transition-colors inline-flex items-center gap-1.5 whitespace-nowrap"
            >
              <Download className="w-4 h-4" />
              {t.installApp}
            </button>
          )}

          {isAuthenticated ? (
            <div className="flex items-center gap-1.5">
              <button
                onClick={onManualSync}
                disabled={!isOnline || syncStatus === 'syncing'}
                className="min-h-[42px] px-3 rounded-xl bg-[#0E1A30] border border-white/10 text-xs font-medium text-emerald-300 hover:border-emerald-400/40 inline-flex items-center gap-1.5 whitespace-nowrap"
              >
                {syncStatus === 'syncing' ? (
                  <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <Cloud className="w-3.5 h-3.5" />
                )}
                <span className={`max-w-[150px] truncate ${frameStyle.nameColorClass}`}>
                  {profile.clanTag ? `[${profile.clanTag}] ` : ''}
                  {profile.displayName}
                </span>
              </button>
              <button
                onClick={onSignOut}
                className="min-h-[42px] min-w-[42px] rounded-xl bg-[#0E1A30] border border-white/10 text-slate-400 hover:text-white flex items-center justify-center"
                aria-label={t.signOut}
                title={t.signOut}
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <button
              onClick={onSignIn}
              disabled={!isOnline || isSigningIn}
              className="min-h-[42px] px-3.5 rounded-xl bg-[#0E1A30] border border-[#E5B84B]/40 text-xs font-semibold text-[#F2C964] hover:bg-[#E5B84B] hover:text-[#060D1C] disabled:opacity-40 transition-colors inline-flex items-center gap-1.5 whitespace-nowrap"
            >
              {isSigningIn ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Cloud className="w-4 h-4" />
              )}
              {t.signIn}
            </button>
          )}
        </div>
      </div>

      {/* 2-Column Broadcast Hero Split (items-stretch for balanced height) */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        <div className="lg:col-span-7 rounded-2xl bg-[#0E1A30] border border-white/10 p-6 sm:p-9 flex flex-col justify-between gap-8">
          <div className="space-y-4">
            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-400">
              <span className="text-[#F2C964] font-semibold">{featuredPack.title[lang]}</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono-num">
                {offlineQuestionCount}/{ALL_QUESTIONS.length}+ {t.questionsReady}
              </span>
              <span aria-hidden="true">·</span>
              <span>{isOnline ? t.onlineReady : t.offlinePlayBtn}</span>
            </div>

            <h1 className="text-3xl sm:text-4xl lg:text-[2.65rem] font-display font-extrabold text-white leading-[1.12] tracking-tight">
              {t.heroTitle}
            </h1>

            <p className="text-sm sm:text-base text-slate-300 leading-relaxed max-w-xl">
              {t.heroSubtitle}
            </p>

            {/* Interactive Topic Filter Bar */}
            <div className="pt-1 space-y-2">
              <div className="text-xs text-slate-400">{t.categoryFilterTitle}</div>
              <div className="flex flex-wrap gap-1.5">
                {topicOptions.map((cat) => {
                  const active = selectedCategory === cat;
                  return (
                    <button
                      key={cat}
                      onClick={() => onSelectCategory(cat)}
                      className={`min-h-[36px] px-3 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                        active
                          ? 'bg-[#E5B84B] text-[#060D1C] font-semibold'
                          : 'bg-[#060D1C] text-slate-300 border border-white/10 hover:border-white/25 hover:text-white'
                      }`}
                    >
                      {cat === 'all' ? t.allCategories : t.categories[cat]}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              onClick={onStartSolo}
              className="min-h-[52px] px-7 rounded-xl bg-[#E5B84B] text-[#060D1C] font-bold text-sm sm:text-base hover:bg-[#F2C964] active:scale-[0.98] transition-all inline-flex items-center justify-center gap-2 whitespace-nowrap"
            >
              <Play className="w-4 h-4 fill-current" />
              {t.startSolo}
            </button>

            <button
              onClick={onOpenMultiplayer}
              className="min-h-[52px] px-5 rounded-xl border border-white/15 bg-[#060D1C] text-white font-semibold text-sm hover:border-[#E5B84B]/60 transition-colors inline-flex items-center justify-center gap-2 whitespace-nowrap"
            >
              <Users className="w-4 h-4 text-[#E5B84B]" />
              {t.challengeFriends}
            </button>

            <button
              onClick={onOpenPacks}
              className="min-h-[52px] px-5 rounded-xl border border-white/12 bg-transparent text-slate-300 font-medium text-sm hover:text-white hover:border-white/25 transition-colors inline-flex items-center justify-center gap-2 whitespace-nowrap"
            >
              {isOnline ? <Download className="w-4 h-4" /> : <WifiOff className="w-4 h-4" />}
              {t.offlinePlayBtn}
            </button>
          </div>
        </div>

        {/* Hero Visual Anchor */}
        <div className="lg:col-span-5 relative rounded-2xl overflow-hidden border border-white/10 bg-[#0E1A30] min-h-[260px] lg:h-full">
          <img
            src={ASSETS.studioStage}
            alt={t.brandName}
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#060D1C] via-[#060D1C]/40 to-transparent" />
          <div className="absolute bottom-0 inset-x-0 p-5 sm:p-6 space-y-2">
            <div className="text-xs text-[#F2C964] font-medium">
              {t.weeklyDropLabel} · {featuredPack.releasedAt}
            </div>
            <div className="font-display font-bold text-lg text-white">
              {featuredPack.title[lang]}
            </div>
            <p className="text-xs text-slate-300 line-clamp-2">
              {featuredPack.description[lang]}
            </p>
          </div>
        </div>
      </section>

      {/* Daily Hub: Daily 15-Question Challenge + 7-Day Login Streak */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        {/* Daily Challenge Card */}
        <div className="lg:col-span-6 rounded-2xl bg-[#11203B] border border-[#E5B84B]/35 p-5 sm:p-6 flex flex-col justify-between gap-4">
          <div className="space-y-1.5">
            <div className="flex items-center justify-between gap-2 text-xs">
              <span className="font-semibold text-[#F2C964] inline-flex items-center gap-1.5">
                <Flame className="w-4 h-4" />
                {t.dailyModeTag} · {todayKey}
              </span>
              {dailyDoneToday && (
                <span className="text-emerald-400 font-semibold inline-flex items-center gap-1">
                  <Check className="w-3.5 h-3.5" />
                  {t.dailyCompleted}
                </span>
              )}
            </div>
            <h2 className="font-display font-bold text-lg text-white">{t.dailyChallengeTitle}</h2>
            <p className="text-xs sm:text-sm text-slate-300">{t.dailyChallengeDesc}</p>
          </div>

          <div className="flex items-center justify-between gap-3 pt-2">
            <span className="font-mono-num text-xs text-emerald-300 font-semibold">+300 Gold</span>
            <button
              onClick={onStartDaily}
              className="min-h-[44px] px-5 rounded-xl bg-[#E5B84B] text-[#060D1C] font-bold text-xs sm:text-sm hover:bg-[#F2C964] transition-colors inline-flex items-center gap-1.5 whitespace-nowrap"
            >
              <Play className="w-3.5 h-3.5 fill-current" />
              {t.dailyChallengePlay}
            </button>
          </div>
        </div>

        {/* 7-Day Check-In Streak Card */}
        <div className="lg:col-span-6 rounded-2xl bg-[#0E1A30] border border-white/10 p-5 sm:p-6 flex flex-col justify-between gap-4">
          <div className="flex items-center justify-between gap-3">
            <div className="space-y-0.5">
              <h2 className="font-display font-bold text-base sm:text-lg text-white flex items-center gap-2">
                <CalendarCheck className="w-4 h-4 text-emerald-400" />
                {t.dailyCheckInTitle}
              </h2>
              <p className="text-xs text-slate-400 font-mono-num">
                {profile.loginStreak} {t.dayStreak}
              </p>
            </div>
            <button
              disabled={checkedInToday}
              onClick={() => {
                soundEngine.playMilestone();
                onDailyCheckIn();
              }}
              className={`min-h-[42px] px-4 rounded-xl text-xs font-bold transition-colors whitespace-nowrap shrink-0 ${
                checkedInToday
                  ? 'border border-emerald-500/35 bg-emerald-950/35 text-emerald-300 cursor-default'
                  : 'bg-emerald-400 text-[#060D1C] hover:bg-emerald-300'
              }`}
            >
              {checkedInToday ? t.checkedInToday : t.checkInClaim}
            </button>
          </div>

          <div className="grid grid-cols-7 gap-1.5">
            {DAILY_CHECKIN_REWARDS.map((slot) => {
              const isPast = checkedInToday
                ? slot.day <= activeCycleDay
                : slot.day < activeCycleDay;
              const isTodayTarget = !checkedInToday && slot.day === activeCycleDay;
              return (
                <div
                  key={slot.day}
                  className={`rounded-xl border py-2 px-1 text-center transition-colors ${
                    isPast
                      ? 'bg-emerald-950/40 border-emerald-500/40 text-emerald-300'
                      : isTodayTarget
                        ? 'bg-[#E5B84B]/15 border-[#E5B84B] text-[#F2C964]'
                        : 'bg-[#060D1C] border-white/8 text-slate-400'
                  }`}
                >
                  <div className="text-[10px] font-mono-num">D{slot.day}</div>
                  <div className="mt-0.5 text-[11px] font-mono-num font-bold">
                    {isPast ? '✓' : `+${slot.gold}`}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Quick Action Modes: 60s Blitz Combo + Battle Royale Knockout */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        <div className="lg:col-span-6 rounded-2xl bg-[#0E1A30] border border-amber-400/30 p-5 sm:p-6 flex flex-col justify-between gap-4">
          <div className="space-y-1.5">
            <div className="flex items-center justify-between gap-2 text-xs">
              <span className="font-semibold text-amber-300 inline-flex items-center gap-1.5">
                <Zap className="w-4 h-4" />
                60s · Combo ×4
              </span>
              <span className="font-mono-num text-slate-300">
                {t.blitzBestLabel}: <strong className="text-[#F2C964]">{profile.blitzBestScore.toLocaleString()}</strong>
              </span>
            </div>
            <h2 className="font-display font-bold text-lg text-white">{t.blitzTitle}</h2>
            <p className="text-xs sm:text-sm text-slate-300">{t.blitzSubtitle}</p>
          </div>
          <div className="flex items-center justify-between gap-3 pt-1">
            <span className="text-xs text-emerald-300 font-medium">{t.blitzBonusTime}</span>
            <button
              onClick={onStartBlitz}
              className="min-h-[44px] px-5 rounded-xl bg-amber-400 text-[#060D1C] font-bold text-xs sm:text-sm hover:bg-amber-300 transition-colors inline-flex items-center gap-1.5 whitespace-nowrap"
            >
              <Zap className="w-3.5 h-3.5 fill-current" />
              {t.blitzPlayBtn}
            </button>
          </div>
        </div>

        <div className="lg:col-span-6 rounded-2xl bg-[#0E1A30] border border-rose-400/30 p-5 sm:p-6 flex flex-col justify-between gap-4">
          <div className="space-y-1.5">
            <div className="flex items-center justify-between gap-2 text-xs">
              <span className="font-semibold text-rose-300 inline-flex items-center gap-1.5">
                <Skull className="w-4 h-4" />
                10 Players · {t.royalePotLabel}: 500 Gold
              </span>
              <span className="font-mono-num text-slate-300">
                ★ <strong className="text-rose-300">{profile.royaleWins}</strong>
              </span>
            </div>
            <h2 className="font-display font-bold text-lg text-white">{t.royaleTitle}</h2>
            <p className="text-xs sm:text-sm text-slate-300">{t.royaleSubtitle}</p>
          </div>
          <div className="flex items-center justify-between gap-3 pt-1">
            <span className="text-xs text-slate-400 truncate">{t.royaleFillBotsNote}</span>
            <button
              disabled={!isOnline}
              onClick={onStartInstantRoyale}
              className="min-h-[44px] px-5 rounded-xl bg-rose-500 text-white font-bold text-xs sm:text-sm hover:bg-rose-400 disabled:opacity-40 transition-colors inline-flex items-center gap-1.5 whitespace-nowrap shrink-0"
            >
              <Skull className="w-3.5 h-3.5" />
              {t.royaleQuickBtn}
            </button>
          </div>
        </div>
      </section>

      {/* Full-width 4-Column Player Summary Strip */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="rounded-2xl bg-[#0E1A30] border border-white/10 p-5">
          <div className="text-xs text-slate-400">{t.scoreCol}</div>
          <div className="mt-2 font-mono-num text-xl sm:text-2xl font-bold text-[#F2C964]">
            {formatBestScore(profile.bestScore, lang)}
          </div>
        </div>
        <div className="rounded-2xl bg-[#0E1A30] border border-white/10 p-5">
          <div className="text-xs text-slate-400">{t.highestReached}</div>
          <div className="mt-2 font-mono-num text-xl sm:text-2xl font-bold text-white">
            {profile.highestLevel} / 15
          </div>
        </div>
        <div className="rounded-2xl bg-[#0E1A30] border border-white/10 p-5">
          <div className="text-xs text-slate-400 flex items-center gap-1.5">
            <Swords className="w-3.5 h-3.5 text-[#E5B84B]" />
            {t.rankedMatchTag}
          </div>
          <div className="mt-2 font-mono-num text-lg sm:text-xl font-bold text-sky-300 truncate">
            {t.pvpDivisions[pvpDivision]} · {profile.pvpRating}
          </div>
        </div>
        <div className="rounded-2xl bg-[#0E1A30] border border-white/10 p-5">
          <div className="text-xs text-slate-400">{t.goldEarned}</div>
          <div className="mt-2 font-mono-num text-xl sm:text-2xl font-bold text-emerald-400">
            {profile.goldCoins.toLocaleString()}
          </div>
        </div>
      </section>

      {/* Feature Highlights Row (Study Notebook + Tactical Items + Achievements) */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-5">
        <button
          onClick={onOpenStudyNotebook}
          className="text-left rounded-2xl bg-[#0E1A30] border border-white/10 hover:border-[#E5B84B]/50 p-5 flex items-start gap-4 transition-colors"
        >
          <div className="w-12 h-12 rounded-xl bg-[#060D1C] border border-white/10 flex items-center justify-center shrink-0">
            <BookOpenCheck className="w-6 h-6 text-[#E5B84B]" />
          </div>
          <div className="space-y-1">
            <h2 className="font-display font-bold text-base text-white">{t.studyTitle}</h2>
            <p className="text-xs text-slate-400 leading-relaxed">
              {t.mistakesTitle}: <strong className="text-[#F2C964] font-mono-num">{wrongAnswersCount}</strong> · {t.radarTitle}
            </p>
          </div>
        </button>

        <div className="rounded-2xl bg-[#0E1A30] border border-white/10 p-5 flex items-start gap-4">
          <div className="w-12 h-12 rounded-xl overflow-hidden border border-white/10 bg-[#060D1C] shrink-0">
            <img
              src={ASSETS.legendShield}
              alt={t.itemsTitle}
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
          </div>
          <div className="space-y-1">
            <h2 className="font-display font-bold text-base text-white flex items-center gap-1.5">
              <Shield className="w-4 h-4 text-emerald-400" />
              {t.itemsTitle}
            </h2>
            <p className="text-xs text-slate-400 leading-relaxed font-mono-num">
              ×{profile.itemSafetyShield} · ×{profile.itemTimeFreeze} · ×{profile.itemDoublePrize} · ×{profile.itemExpertHint}
            </p>
          </div>
        </div>

        <button
          onClick={onOpenRewards}
          className="text-left rounded-2xl bg-[#0E1A30] border border-white/10 hover:border-[#E5B84B]/50 p-5 flex items-start gap-4 transition-colors"
        >
          <div className="w-12 h-12 rounded-xl bg-[#060D1C] border border-white/10 flex items-center justify-center shrink-0">
            <Award className="w-6 h-6 text-violet-300" />
          </div>
          <div className="space-y-1">
            <h2 className="font-display font-bold text-base text-white flex items-center gap-1.5">
              <Sparkles className="w-4 h-4 text-[#E5B84B]" />
              {t.achievementsTitle}
            </h2>
            <p className="text-xs text-slate-400 leading-relaxed">
              <strong className="text-emerald-300 font-mono-num">
                {profile.achievements.length}/{ACHIEVEMENTS.length}
              </strong>{' '}
              · {frameStyle.label[lang]}
            </p>
          </div>
        </button>
      </section>

      {/* iOS PWA Install Guide Modal */}
      {showIOSGuide && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4">
          <div className="w-full max-w-sm rounded-2xl bg-[#0E1A30] border border-white/15 p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-display font-bold text-base text-white">{t.iosInstallTitle}</h3>
              <button
                onClick={() => setShowIOSGuide(false)}
                className="min-h-[40px] min-w-[40px] flex items-center justify-center text-slate-400"
                aria-label={t.close}
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="space-y-2 text-sm text-slate-300">
              <p>{t.iosInstallStep1}</p>
              <p>{t.iosInstallStep2}</p>
            </div>
            <button
              onClick={() => setShowIOSGuide(false)}
              className="w-full min-h-[44px] rounded-xl bg-[#E5B84B] text-[#060D1C] font-bold text-sm"
            >
              {t.close}
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
