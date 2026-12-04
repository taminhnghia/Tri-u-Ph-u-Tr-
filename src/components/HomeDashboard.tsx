import React, { useState } from 'react';
import {
  Award,
  BookOpenCheck,
  CalendarCheck,
  Check,
  CheckCircle2,
  Cloud,
  Crown,
  Download,
  Flame,
  Gauge,
  Globe,
  History,
  Infinity as InfinityIcon,
  Loader2,
  LogOut,
  Mic,
  MicOff,
  Mountain,
  Music,
  Play,
  RefreshCw,
  Share2,
  Shield,
  Skull,
  Smartphone,
  Sparkles,
  Swords,
  Trophy,
  Type,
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
import {
  KNOWLEDGE_BOSSES,
  PLAYER_TITLES,
  XP_PER_SEASON_LEVEL,
  computeSeasonLevel,
  getDailyQuestsForDate,
} from '../data/progression.ts';
import { ALL_QUESTIONS, ASSETS, QUESTION_PACKS_META } from '../data/questions.ts';
import { usePWAInstall } from '../hooks/usePWAInstall.ts';
import { soundEngine } from '../lib/soundEngine.ts';
import type {
  DailyQuestDefinition,
  DailyQuestState,
  Language,
  QuestionCategory,
  UserProfileData,
} from '../types/game.ts';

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
  voiceRate: number;
  liteMode: boolean;
  largeText: boolean;
  offlineQuestionCount: number;
  wrongAnswersCount: number;
  matchHistoryCount: number;
  dailyQuests: DailyQuestState;
  syncStatus: 'idle' | 'syncing' | 'synced';
  onSelectCategory: (cat: QuestionCategory | 'all') => void;
  onStartSolo: () => void;
  onStartDaily: () => void;
  onStartBlitz: () => void;
  onStartBoss: () => void;
  onStartTournament: () => void;
  onStartEndless: () => void;
  onStartSummit: () => void;
  onStartInstantRoyale: () => void;
  onDailyCheckIn: () => void;
  onClaimDailyQuest: (quest: DailyQuestDefinition) => void;
  onOpenMultiplayer: () => void;
  onOpenPacks: () => void;
  onOpenRewards: () => void;
  onOpenStudyNotebook: () => void;
  onOpenMatchHistory: () => void;
  onOpenVictoryCard: () => void;
  onChangeLang: (lang: Language) => void;
  onToggleSound: () => void;
  onToggleMusic: () => void;
  onToggleHaptics: () => void;
  onToggleVoice: () => void;
  onCycleVoiceRate: () => void;
  onToggleLiteMode: () => void;
  onToggleLargeText: () => void;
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
  voiceRate,
  liteMode,
  largeText,
  offlineQuestionCount,
  wrongAnswersCount,
  matchHistoryCount,
  dailyQuests,
  syncStatus,
  onSelectCategory,
  onStartSolo,
  onStartDaily,
  onStartBlitz,
  onStartBoss,
  onStartTournament,
  onStartEndless,
  onStartSummit,
  onStartInstantRoyale,
  onDailyCheckIn,
  onClaimDailyQuest,
  onOpenMultiplayer,
  onOpenPacks,
  onOpenRewards,
  onOpenStudyNotebook,
  onOpenMatchHistory,
  onOpenVictoryCard,
  onChangeLang,
  onToggleSound,
  onToggleMusic,
  onToggleHaptics,
  onToggleVoice,
  onCycleVoiceRate,
  onToggleLiteMode,
  onToggleLargeText,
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
  const seasonLevel = computeSeasonLevel(profile.seasonXp ?? 0);
  const nextTierXp = Math.min(15, seasonLevel) * XP_PER_SEASON_LEVEL;
  const seasonProgressPct = Math.min(100, Math.round(((profile.seasonXp ?? 0) / (15 * XP_PER_SEASON_LEVEL)) * 100));
  const todaysQuests = getDailyQuestsForDate(dailyQuests.dateKey);
  const activeTitle =
    profile.equippedTitle && profile.equippedTitle !== 'none'
      ? PLAYER_TITLES[profile.equippedTitle].label[lang]
      : '';

  const w3 = {
    vi: {
      questsTitle: 'Nhiệm Vụ Hôm Nay',
      questsSub: 'Hoàn thành 3 nhiệm vụ xoay vòng để nhận Vàng & Season XP',
      claimBtn: 'Nhận quà',
      claimed: 'Đã nhận',
      seasonPassLabel: 'Hành Trình Mùa Giải',
      openPass: 'Mở Season Pass & Chủ đề',
      bossTag: '5 Boss Chuyên Ngành · Đấu 1v1',
      bossTitle: 'Thách Đấu Boss Trí Tuệ',
      bossDesc: 'Đấu trí trực diện với 5 chuyên gia AI theo chủ đề (Khoa học, Lịch sử, Địa lý, Công nghệ, Siêu Trí Tuệ).',
      bossBtn: 'Chọn Boss đấu ngay',
      bossDefeated: 'đã hạ',
      historyTitle: 'Lịch sử & Thống kê',
      historySub: 'trận gần nhất · Tốc độ & Độ chính xác',
      victoryTitle: 'Thẻ Chiến Tích PNG',
      victorySub: 'Xuất ảnh 1200×630 chia sẻ kỷ lục & danh hiệu',
      voiceSpeedTitle: 'Tốc độ đọc MC',
    },
    en: {
      questsTitle: 'Daily Quests',
      questsSub: 'Complete 3 rotating quests for Gold & Season Pass XP',
      claimBtn: 'Claim',
      claimed: 'Claimed',
      seasonPassLabel: 'Season Pass Journey',
      openPass: 'Open Pass & Themes',
      bossTag: '5 Specialist Bosses · 1v1 Duel',
      bossTitle: 'Knowledge Boss Challenge',
      bossDesc: 'Battle 5 domain-expert AI bosses across Science, History, Geography, Tech & Grandmaster Trivia.',
      bossBtn: 'Challenge Bosses',
      bossDefeated: 'defeated',
      historyTitle: 'Match History & Stats',
      historySub: 'recent runs · Speed & Accuracy trend',
      victoryTitle: 'Victory Card PNG',
      victorySub: 'Export 1200×630 high-res career card',
      voiceSpeedTitle: 'MC Voice Speed',
    },
    ja: {
      questsTitle: 'デイリークエスト',
      questsSub: '毎日3つの目標を達成してゴールドとシーズンXPを獲得',
      claimBtn: '受取',
      claimed: '受取済',
      seasonPassLabel: 'シーズンパス進行',
      openPass: 'パス＆テーマを開く',
      bossTag: '5人の専門ボス・1v1対決',
      bossTitle: '知識ボス討伐戦',
      bossDesc: '科学・歴史・地理・テック・総合の5人のAIスペシャリストと直接対決。',
      bossBtn: 'ボスに挑戦',
      bossDefeated: '体撃破',
      historyTitle: '対戦履歴＆分析',
      historySub: '件の記録・回答速度と正答率',
      victoryTitle: '勝利カード PNG',
      victorySub: '1200×630の高画質戦績カードを保存',
      voiceSpeedTitle: 'MC読み上げ速度',
    },
    es: {
      questsTitle: 'Misiones Diarias',
      questsSub: 'Completa 3 misiones rotativas para ganar Oro y XP de Temporada',
      claimBtn: 'Reclamar',
      claimed: 'Reclamado',
      seasonPassLabel: 'Pase de Temporada',
      openPass: 'Abrir Pase y Temas',
      bossTag: '5 Jefes Especialistas · Duelo 1v1',
      bossTitle: 'Desafío de Jefes del Saber',
      bossDesc: 'Enfréntate a 5 jefes expertos de IA en Ciencia, Historia, Geografía, Tecnología y Gran Maestro.',
      bossBtn: 'Elegir Jefe',
      bossDefeated: 'derrotados',
      historyTitle: 'Historial y Estadísticas',
      historySub: 'partidas recientes · Velocidad y Precisión',
      victoryTitle: 'Tarjeta de Victoria PNG',
      victorySub: 'Exporta tu tarjeta 1200×630 en alta calidad',
      voiceSpeedTitle: 'Velocidad de Voz MC',
    },
  }[lang];

  const w4 = {
    vi: {
      cupTag: '8 Tuyển Thủ · 3 Vòng Loại Trực Tiếp',
      cupTitle: 'Cúp Triệu Phú 8P',
      cupDesc: 'Đấu nhánh Tứ Kết → Bán Kết → Chung Kết để nâng Cúp vàng, kiếm +600 Gold và +220 Season XP.',
      cupBtn: 'Vào Giải Đấu',
      cupCount: 'cúp',
      endlessTag: '1 Mạng Vô Tận · Xếp Thứ Tự 15s',
      endlessTitle: 'Vô Tận & Bấm Nhanh Ghế Nóng',
      endlessDesc: 'Chinh phục chuỗi câu hỏi không giới hạn 1 mạng duy nhất hoặc thử phản xạ Xếp Thứ Tự 15 giây nhận vật phẩm.',
      endlessBtn: 'Thử Thách Ngay',
      endlessBest: 'Chuỗi cao nhất',
    },
    en: {
      cupTag: '8 Players · 3-Round Knockout Bracket',
      cupTitle: '8-Player Millionaire Cup',
      cupDesc: 'Climb Quarterfinals → Semifinals → Grand Final to hoist the trophy and earn +600 Gold & +220 XP.',
      cupBtn: 'Enter Cup',
      cupCount: 'cups',
      endlessTag: '1-Life Sudden Death · 15s Fastest Finger',
      endlessTitle: 'Endless & Fastest Finger',
      endlessDesc: 'Push an unlimited sudden-death trivia streak or solve 15-second Fastest Finger puzzles for item drops.',
      endlessBtn: 'Play Arcade',
      endlessBest: 'Best streak',
    },
    ja: {
      cupTag: '8人トーナメント・3回戦ノックアウト',
      cupTitle: '8人ミリオネア杯',
      cupDesc: '準々決勝→準決勝→決勝を勝ち抜き、優勝カップと+600 Gold・+220 XPを獲得しよう。',
      cupBtn: '大会に参加',
      cupCount: '冠',
      endlessTag: '1ライフ無限・15秒早押し並べ替え',
      endlessTitle: 'エンドレス＆早押し並べ替え',
      endlessDesc: '1ミス終了の無限サドンデス、または15秒並べ替えパズルで戦略アイテムを獲得。',
      endlessBtn: '挑戦する',
      endlessBest: '最高連続',
    },
    es: {
      cupTag: '8 Jugadores · Eliminación de 3 Rondas',
      cupTitle: 'Copa Millonario 8P',
      cupDesc: 'Supera Cuartos → Semifinales → Gran Final para ganar la copa, +600 Oro y +220 XP.',
      cupBtn: 'Entrar a la Copa',
      cupCount: 'copas',
      endlessTag: '1 Vida Infinito · Dedo Más Rápido 15s',
      endlessTitle: 'Infinito y Dedo Más Rápido',
      endlessDesc: 'Supera tu racha infinita a 1 vida o resuelve retos de orden en 15s para ganar objetos.',
      endlessBtn: 'Jugar Arcade',
      endlessBest: 'Mejor racha',
    },
  }[lang];

  const w5 = {
    vi: {
      summitTag: '4 Vòng Gameshow · Ngôi Sao ×2',
      summitTitle: 'Đường Lên Đỉnh Tri Thức',
      summitDesc: 'Khởi Động · Vượt Chướng Ngại Vật mở ảnh bí mật · Tăng Tốc 40đ · Về Đích đặt Ngôi Sao Hy Vọng ×2.',
      summitBtn: 'Leo Đỉnh Ngay',
      summitBest: 'Kỷ lục',
      largeTextLabel: 'Chữ lớn',
      largeTextTitle: 'Chế độ Chữ Lớn cho máy chiếu / lớp học',
    },
    en: {
      summitTag: '4-Round TV Show · Hope Star ×2',
      summitTitle: 'Summit Knowledge Arena',
      summitDesc: 'Warm-Up · Secret Obstacle Puzzle · 40-pt Speed Boost · Finish Line with Hope Star ×2 multiplier.',
      summitBtn: 'Enter Summit',
      summitBest: 'Best',
      largeTextLabel: 'Large Text',
      largeTextTitle: 'Large-Text Presentation Mode for big screens',
    },
    ja: {
      summitTag: '4ラウンド番組・希望の星×2',
      summitTitle: '頂上決戦クイズアリーナ',
      summitDesc: 'ウォームアップ・秘密の謎解き・スピード加速・希望の星×2の決勝ラウンドに挑戦。',
      summitBtn: '頂上へ挑む',
      summitBest: '最高',
      largeTextLabel: '大文字',
      largeTextTitle: 'プロジェクター・教室向け大文字モード',
    },
    es: {
      summitTag: 'Show 4 Rondas · Estrella ×2',
      summitTitle: 'Cumbre del Conocimiento',
      summitDesc: 'Calentamiento · Enigma Oculto · Aceleración 40 pts · Recta Final con Estrella de Esperanza ×2.',
      summitBtn: 'Subir Cumbre',
      summitBest: 'Récord',
      largeTextLabel: 'Texto Grande',
      largeTextTitle: 'Modo Presentación de Texto Grande para aulas',
    },
  }[lang];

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

          {voiceEnabled && (
            <button
              onClick={onCycleVoiceRate}
              className="min-h-[42px] px-2.5 rounded-xl bg-[#0E1A30] border border-[#E5B84B]/35 font-mono-num text-xs font-bold text-[#F2C964] hover:border-[#E5B84B] whitespace-nowrap"
              title={w3.voiceSpeedTitle}
            >
              {voiceRate}x
            </button>
          )}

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

          <button
            onClick={onToggleLargeText}
            className={`min-h-[42px] px-3 rounded-xl border text-xs font-medium inline-flex items-center gap-1.5 whitespace-nowrap ${
              largeText
                ? 'bg-[#E5B84B]/20 border-[#E5B84B]/60 text-[#F2C964]'
                : 'bg-[#0E1A30] border-white/10 text-slate-300 hover:border-white/25'
            }`}
            title={w5.largeTextTitle}
          >
            <Type className="w-4 h-4" />
            <span className="hidden xl:inline">{w5.largeTextLabel}</span>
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

      {/* Quick Action Modes: 60s Blitz + Battle Royale + Knowledge Boss Challenge */}
      <section className="grid grid-cols-1 lg:grid-cols-3 gap-5 items-stretch">
        <div className="rounded-2xl bg-[#0E1A30] border border-amber-400/30 p-5 flex flex-col justify-between gap-4">
          <div className="space-y-1.5">
            <div className="flex items-center justify-between gap-2 text-xs">
              <span className="font-semibold text-amber-300 inline-flex items-center gap-1.5">
                <Zap className="w-4 h-4" />
                60s · Combo ×4
              </span>
              <span className="font-mono-num text-slate-300">
                <strong className="text-[#F2C964]">{profile.blitzBestScore.toLocaleString()}</strong>
              </span>
            </div>
            <h2 className="font-display font-bold text-lg text-white">{t.blitzTitle}</h2>
            <p className="text-xs text-slate-300 leading-relaxed">{t.blitzSubtitle}</p>
          </div>
          <div className="flex items-center justify-between gap-3 pt-1">
            <span className="text-xs text-emerald-300 font-medium truncate">{t.blitzBonusTime}</span>
            <button
              onClick={onStartBlitz}
              className="min-h-[42px] px-4 rounded-xl bg-amber-400 text-[#060D1C] font-bold text-xs hover:bg-amber-300 transition-colors inline-flex items-center gap-1.5 whitespace-nowrap shrink-0"
            >
              <Zap className="w-3.5 h-3.5 fill-current" />
              {t.blitzPlayBtn}
            </button>
          </div>
        </div>

        <div className="rounded-2xl bg-[#0E1A30] border border-rose-400/30 p-5 flex flex-col justify-between gap-4">
          <div className="space-y-1.5">
            <div className="flex items-center justify-between gap-2 text-xs">
              <span className="font-semibold text-rose-300 inline-flex items-center gap-1.5">
                <Skull className="w-4 h-4" />
                10P · 500 Gold
              </span>
              <span className="font-mono-num text-slate-300">
                ★ <strong className="text-rose-300">{profile.royaleWins}</strong>
              </span>
            </div>
            <h2 className="font-display font-bold text-lg text-white">{t.royaleTitle}</h2>
            <p className="text-xs text-slate-300 leading-relaxed">{t.royaleSubtitle}</p>
          </div>
          <div className="flex items-center justify-between gap-3 pt-1">
            <span className="text-xs text-slate-400 truncate">{t.royaleFillBotsNote}</span>
            <button
              disabled={!isOnline}
              onClick={onStartInstantRoyale}
              className="min-h-[42px] px-4 rounded-xl bg-rose-500 text-white font-bold text-xs hover:bg-rose-400 disabled:opacity-40 transition-colors inline-flex items-center gap-1.5 whitespace-nowrap shrink-0"
            >
              <Skull className="w-3.5 h-3.5" />
              {t.royaleQuickBtn}
            </button>
          </div>
        </div>

        <div className="rounded-2xl bg-[#0E1A30] border border-violet-400/35 p-5 flex flex-col justify-between gap-4">
          <div className="space-y-1.5">
            <div className="flex items-center justify-between gap-2 text-xs">
              <span className="font-semibold text-violet-300 inline-flex items-center gap-1.5">
                <Swords className="w-4 h-4" />
                {w3.bossTag}
              </span>
              <span className="font-mono-num text-slate-300">
                <strong className="text-violet-300">
                  {(profile.defeatedBosses ?? []).length}/{KNOWLEDGE_BOSSES.length}
                </strong>{' '}
                {w3.bossDefeated}
              </span>
            </div>
            <h2 className="font-display font-bold text-lg text-white">{w3.bossTitle}</h2>
            <p className="text-xs text-slate-300 leading-relaxed">{w3.bossDesc}</p>
          </div>
          <div className="flex items-center justify-between gap-3 pt-1">
            <span className="text-xs text-[#F2C964] font-mono-num font-semibold">+260–550 Gold</span>
            <button
              onClick={onStartBoss}
              className="min-h-[42px] px-4 rounded-xl bg-violet-500 text-white font-bold text-xs hover:bg-violet-400 transition-colors inline-flex items-center gap-1.5 whitespace-nowrap shrink-0"
            >
              <Crown className="w-3.5 h-3.5" />
              {w3.bossBtn}
            </button>
          </div>
        </div>
      </section>

      {/* Championship & Arcade Row: 4-Round Summit + 8-Player Cup + Endless / Fastest Finger */}
      <section className="grid grid-cols-1 lg:grid-cols-3 gap-5 items-stretch">
        <div className="rounded-2xl bg-[#11203B] border border-amber-400/50 p-5 sm:p-6 flex flex-col justify-between gap-4">
          <div className="space-y-1.5">
            <div className="flex items-center justify-between gap-2 text-xs">
              <span className="font-semibold text-amber-300 inline-flex items-center gap-1.5">
                <Mountain className="w-4 h-4" />
                {w5.summitTag}
              </span>
              <span className="font-mono-num text-slate-300">
                {w5.summitBest}:{' '}
                <strong className="text-[#F2C964]">{profile.summitBestScore ?? 0}</strong>
              </span>
            </div>
            <h2 className="font-display font-bold text-lg text-white">{w5.summitTitle}</h2>
            <p className="text-xs text-slate-300 leading-relaxed">{w5.summitDesc}</p>
          </div>
          <div className="flex items-center justify-between gap-3 pt-1">
            <span className="text-xs text-[#F2C964] font-mono-num font-semibold">4 Rounds · Audio & SVG</span>
            <button
              onClick={onStartSummit}
              className="min-h-[42px] px-4 rounded-xl bg-[#E5B84B] text-[#060D1C] font-bold text-xs hover:bg-[#F2C964] transition-colors inline-flex items-center gap-1.5 whitespace-nowrap shrink-0"
            >
              <Mountain className="w-3.5 h-3.5" />
              {w5.summitBtn}
            </button>
          </div>
        </div>

        <div className="rounded-2xl bg-[#0E1A30] border border-[#E5B84B]/35 p-5 sm:p-6 flex flex-col justify-between gap-4">
          <div className="space-y-1.5">
            <div className="flex items-center justify-between gap-2 text-xs">
              <span className="font-semibold text-[#F2C964] inline-flex items-center gap-1.5">
                <Trophy className="w-4 h-4" />
                {w4.cupTag}
              </span>
              <span className="font-mono-num text-slate-300">
                <strong className="text-[#F2C964]">{profile.tournamentCups ?? 0}</strong> {w4.cupCount}
              </span>
            </div>
            <h2 className="font-display font-bold text-lg text-white">{w4.cupTitle}</h2>
            <p className="text-xs text-slate-300 leading-relaxed">{w4.cupDesc}</p>
          </div>
          <div className="flex items-center justify-between gap-3 pt-1">
            <span className="text-xs text-[#F2C964] font-mono-num font-semibold">+600 Gold · +220 XP</span>
            <button
              onClick={onStartTournament}
              className="min-h-[42px] px-4 rounded-xl bg-[#E5B84B] text-[#060D1C] font-bold text-xs hover:bg-[#F2C964] transition-colors inline-flex items-center gap-1.5 whitespace-nowrap shrink-0"
            >
              <Trophy className="w-3.5 h-3.5" />
              {w4.cupBtn}
            </button>
          </div>
        </div>

        <div className="rounded-2xl bg-[#0E1A30] border border-cyan-400/35 p-5 sm:p-6 flex flex-col justify-between gap-4">
          <div className="space-y-1.5">
            <div className="flex items-center justify-between gap-2 text-xs">
              <span className="font-semibold text-cyan-300 inline-flex items-center gap-1.5">
                <InfinityIcon className="w-4 h-4" />
                {w4.endlessTag}
              </span>
              <span className="font-mono-num text-slate-300">
                {w4.endlessBest}:{' '}
                <strong className="text-cyan-300">{profile.endlessBestStreak ?? 0}</strong>
              </span>
            </div>
            <h2 className="font-display font-bold text-lg text-white">{w4.endlessTitle}</h2>
            <p className="text-xs text-slate-300 leading-relaxed">{w4.endlessDesc}</p>
          </div>
          <div className="flex items-center justify-between gap-3 pt-1">
            <span className="text-xs text-emerald-300 font-mono-num font-semibold">Sudden Death · +1 Item Drop</span>
            <button
              onClick={onStartEndless}
              className="min-h-[42px] px-4 rounded-xl bg-cyan-400 text-[#060D1C] font-bold text-xs hover:bg-cyan-300 transition-colors inline-flex items-center gap-1.5 whitespace-nowrap shrink-0"
            >
              <InfinityIcon className="w-3.5 h-3.5" />
              {w4.endlessBtn}
            </button>
          </div>
        </div>
      </section>

      {/* Daily Quests + Season Pass Quick Strip */}
      <section className="rounded-2xl bg-[#0E1A30] border border-white/10 p-5 sm:p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-white/10">
          <div className="space-y-1">
            <h2 className="font-display font-bold text-base sm:text-lg text-white flex items-center gap-2">
              <CheckCircle2 className="w-5 h-5 text-[#E5B84B]" />
              {w3.questsTitle}
            </h2>
            <p className="text-xs text-slate-400">{w3.questsSub}</p>
          </div>

          <button
            onClick={onOpenRewards}
            className="min-h-[40px] px-4 rounded-xl bg-[#060D1C] border border-[#E5B84B]/40 text-xs font-semibold text-[#F2C964] hover:border-[#E5B84B] inline-flex items-center gap-2 whitespace-nowrap"
          >
            <Crown className="w-4 h-4" />
            <span>
              {w3.seasonPassLabel} · Lv.{seasonLevel}/15
            </span>
          </button>
        </div>

        {/* Season Pass Mini Bar */}
        <div className="space-y-1.5">
          <div className="flex items-center justify-between text-xs text-slate-400 font-mono-num">
            <span>
              {activeTitle ? `${activeTitle} · ` : ''}Season Lv.{seasonLevel}
            </span>
            <span>
              {(profile.seasonXp ?? 0).toLocaleString()} / {(15 * XP_PER_SEASON_LEVEL).toLocaleString()} XP (Next: {nextTierXp} XP)
            </span>
          </div>
          <div className="h-2 rounded-full bg-[#060D1C] overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-[#E5B84B] to-sky-400 transition-all duration-300"
              style={{ width: `${seasonProgressPct}%` }}
            />
          </div>
        </div>

        {/* 3 Daily Quests */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
          {todaysQuests.map((quest) => {
            const currentVal = Math.min(quest.target, dailyQuests.progress[quest.id] ?? 0);
            const pct = Math.min(100, Math.round((currentVal / quest.target) * 100));
            const isClaimed = dailyQuests.claimedIds.includes(quest.id);
            const canClaim = currentVal >= quest.target && !isClaimed;

            return (
              <div
                key={quest.id}
                className={`rounded-xl border p-4 flex flex-col justify-between gap-3 ${
                  isClaimed
                    ? 'bg-emerald-950/20 border-emerald-500/30'
                    : canClaim
                      ? 'bg-[#132340] border-[#E5B84B]/60'
                      : 'bg-[#060D1C] border-white/10'
                }`}
              >
                <div className="space-y-2">
                  <div className="text-xs font-semibold text-white leading-snug">
                    {quest.title[lang]}
                  </div>
                  <div className="flex items-center justify-between text-[11px] font-mono-num text-slate-400">
                    <span>
                      {currentVal}/{quest.target}
                    </span>
                    <span className="text-[#F2C964]">
                      +{quest.goldReward}G · +{quest.xpReward} XP
                    </span>
                  </div>
                  <div className="h-1.5 rounded-full bg-white/10 overflow-hidden">
                    <div
                      className={`h-full transition-all ${
                        isClaimed || canClaim ? 'bg-emerald-400' : 'bg-[#E5B84B]'
                      }`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>

                <button
                  disabled={!canClaim}
                  onClick={() => {
                    soundEngine.playMilestone();
                    onClaimDailyQuest(quest);
                  }}
                  className={`w-full min-h-[36px] rounded-lg text-xs font-bold transition-colors ${
                    isClaimed
                      ? 'bg-emerald-950/50 text-emerald-300 border border-emerald-500/30 cursor-default'
                      : canClaim
                        ? 'bg-[#E5B84B] text-[#060D1C] hover:bg-[#F2C964]'
                        : 'bg-white/5 text-slate-500 border border-white/10 cursor-not-allowed'
                  }`}
                >
                  {isClaimed ? w3.claimed : w3.claimBtn}
                </button>
              </div>
            );
          })}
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

      {/* Feature Highlights Row (Study + Flashcards, Match History, Victory Card, Armory & Pass) */}
      <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <button
          onClick={onOpenStudyNotebook}
          className="text-left rounded-2xl bg-[#0E1A30] border border-white/10 hover:border-[#E5B84B]/50 p-5 flex items-start gap-3.5 transition-colors"
        >
          <div className="w-11 h-11 rounded-xl bg-[#060D1C] border border-white/10 flex items-center justify-center shrink-0">
            <BookOpenCheck className="w-5 h-5 text-[#E5B84B]" />
          </div>
          <div className="space-y-1 min-w-0">
            <h2 className="font-display font-bold text-sm text-white truncate">{t.studyTitle}</h2>
            <p className="text-xs text-slate-400 leading-relaxed">
              <strong className="text-[#F2C964] font-mono-num">{wrongAnswersCount}</strong> · Flashcards & Radar
            </p>
          </div>
        </button>

        <button
          onClick={onOpenMatchHistory}
          className="text-left rounded-2xl bg-[#0E1A30] border border-white/10 hover:border-[#E5B84B]/50 p-5 flex items-start gap-3.5 transition-colors"
        >
          <div className="w-11 h-11 rounded-xl bg-[#060D1C] border border-white/10 flex items-center justify-center shrink-0">
            <History className="w-5 h-5 text-sky-300" />
          </div>
          <div className="space-y-1 min-w-0">
            <h2 className="font-display font-bold text-sm text-white truncate">{w3.historyTitle}</h2>
            <p className="text-xs text-slate-400 leading-relaxed">
              <strong className="text-sky-300 font-mono-num">{matchHistoryCount}</strong> {w3.historySub}
            </p>
          </div>
        </button>

        <button
          onClick={onOpenVictoryCard}
          className="text-left rounded-2xl bg-[#0E1A30] border border-white/10 hover:border-[#E5B84B]/50 p-5 flex items-start gap-3.5 transition-colors"
        >
          <div className="w-11 h-11 rounded-xl bg-[#060D1C] border border-white/10 flex items-center justify-center shrink-0">
            <Share2 className="w-5 h-5 text-emerald-400" />
          </div>
          <div className="space-y-1 min-w-0">
            <h2 className="font-display font-bold text-sm text-white truncate">{w3.victoryTitle}</h2>
            <p className="text-xs text-slate-400 leading-relaxed">{w3.victorySub}</p>
          </div>
        </button>

        <button
          onClick={onOpenRewards}
          className="text-left rounded-2xl bg-[#0E1A30] border border-white/10 hover:border-[#E5B84B]/50 p-5 flex items-start gap-3.5 transition-colors"
        >
          <div className="w-11 h-11 rounded-xl bg-[#060D1C] border border-white/10 flex items-center justify-center shrink-0">
            <Award className="w-5 h-5 text-violet-300" />
          </div>
          <div className="space-y-1 min-w-0">
            <h2 className="font-display font-bold text-sm text-white flex items-center gap-1.5 truncate">
              <Sparkles className="w-3.5 h-3.5 text-[#E5B84B] shrink-0" />
              {t.navRewards}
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
