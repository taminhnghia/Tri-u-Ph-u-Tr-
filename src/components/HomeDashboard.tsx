import React, { useState } from 'react';
import {
  Award,
  Bell,
  BookOpenCheck,
  Brain,
  CalendarCheck,
  Castle,
  Check,
  CheckCircle2,
  Cloud,
  Coins,
  Compass,
  Crown,
  Download,
  Eye,
  FileText,
  Flame,
  Gauge,
  Gift,
  Globe,
  GraduationCap,
  Grid2X2,
  Grid3X3,
  Headphones,
  History,
  Infinity as InfinityIcon,
  KeyRound,
  ListOrdered,
  Loader2,
  LogOut,
  Mic,
  MicOff,
  Mountain,
  Music,
  Pin,
  Play,
  RefreshCw,
  Search,
  Share2,
  ShieldCheck,
  Shuffle,
  Skull,
  Sliders,
  Smartphone,
  Sparkles,
  Star,
  Swords,
  Trash2,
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
import {
  ASSETS,
  QUESTION_PACKS_META,
  TOTAL_BUILTIN_QUESTIONS_COUNT,
} from '../data/catalogMeta.ts';
import { LANGUAGE_OPTIONS, TRANSLATIONS } from '../data/i18n.ts';
import {
  KNOWLEDGE_BOSSES,
  PLAYER_TITLES,
  XP_PER_SEASON_LEVEL,
  computeSeasonLevel,
  getDailyQuestsForDate,
} from '../data/progression.ts';
import { usePWAInstall } from '../hooks/usePWAInstall.ts';
import type { ActiveRunCheckpoint } from '../lib/offlineStorage.ts';
import { soundEngine } from '../lib/soundEngine.ts';
import { voiceNarrator } from '../lib/voiceNarrator.ts';
import { StudyHeatmapCard } from './StudyHeatmapCard.tsx';
import type {
  DailyQuestDefinition,
  DailyQuestState,
  DailyTriathlonRecord,
  Language,
  McPersona,
  QuestionCategory,
  StudyHeatmapMap,
  UserProfileData,
  WeeklyGoalState,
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
  voiceReadOptions: boolean;
  voiceReadExplanation: boolean;
  mcPersona: McPersona;
  liteMode: boolean;
  largeText: boolean;
  offlineQuestionCount: number;
  wrongAnswersCount: number;
  matchHistoryCount: number;
  hasFreeWheelSpin: boolean;
  visualBlitzBestScore: number;
  streakFreezes: number;
  weeklyGoal: WeeklyGoalState;
  wagerBestChips: number;
  mysteryBestScore: number;
  chronologyBestScore: number;
  connectionsWins: number;
  triathlonRecord: DailyTriathlonRecord;
  spireBestFloor: number;
  trueFalseBestScore: number;
  wordleWins: number;
  studyHeatmap: StudyHeatmapMap;
  dueSrsCount: number;
  pomodoroSessions: number;
  pinnedModeIds: string[];
  recentModeIds?: string[];
  savedCheckpoint?: ActiveRunCheckpoint | null;
  dailyQuests: DailyQuestState;
  syncStatus: 'idle' | 'syncing' | 'synced';
  onResumeCheckpoint?: () => void;
  onDiscardCheckpoint?: () => void;
  onSelectCategory: (cat: QuestionCategory | 'all') => void;
  onStartSolo: () => void;
  onStartDaily: () => void;
  onStartBlitz: () => void;
  onStartVisualBlitz: () => void;
  onStartBuzzerParty: () => void;
  onStartBoss: () => void;
  onStartTournament: () => void;
  onStartEndless: () => void;
  onStartSummit: () => void;
  onStartJeopardy: () => void;
  onStartWorldTour: () => void;
  onStartCrownWheel: () => void;
  onStartMockExam: () => void;
  onStartMystery: () => void;
  onStartWager: () => void;
  onStartChronology: () => void;
  onStartConnections: () => void;
  onStartTriathlon: () => void;
  onStartSpire: () => void;
  onStartTrueFalse: () => void;
  onStartWordle: () => void;
  onOpenAudioFlashcards: () => void;
  onOpenQuickLauncher: () => void;
  onOpenSettingsBackup: () => void;
  onTogglePinMode: (modeId: string) => void;
  onOpenNotesToQuiz: () => void;
  onStartInstantRoyale: () => void;
  onDailyCheckIn: () => void;
  onBuyStreakFreeze: () => void;
  onClaimWeeklyGoalTier: (tierTarget: 30 | 60 | 100) => void;
  onClaimDailyQuest: (quest: DailyQuestDefinition) => void;
  onOpenMultiplayer: () => void;
  onOpenPacks: () => void;
  onOpenRewards: () => void;
  onOpenStudyNotebook: () => void;
  onOpenMatchHistory: () => void;
  onOpenVictoryCard: () => void;
  onOpenTrophyCase: () => void;
  onOpenWheel: () => void;
  onOpenIqRadar: () => void;
  onChangeLang: (lang: Language) => void;
  onToggleSound: () => void;
  onToggleMusic: () => void;
  onToggleHaptics: () => void;
  onToggleVoice: () => void;
  onCycleVoiceRate: () => void;
  onToggleVoiceReadOptions: () => void;
  onToggleVoiceReadExplanation: () => void;
  onSelectMcPersona: (persona: McPersona) => void;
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
  voiceReadOptions,
  voiceReadExplanation,
  mcPersona,
  liteMode,
  largeText,
  offlineQuestionCount,
  wrongAnswersCount,
  matchHistoryCount,
  hasFreeWheelSpin,
  visualBlitzBestScore,
  streakFreezes,
  weeklyGoal,
  wagerBestChips,
  mysteryBestScore,
  chronologyBestScore,
  connectionsWins,
  triathlonRecord,
  spireBestFloor,
  trueFalseBestScore,
  wordleWins,
  studyHeatmap,
  dueSrsCount,
  pomodoroSessions,
  pinnedModeIds,
  recentModeIds = [],
  savedCheckpoint = null,
  dailyQuests,
  syncStatus,
  onResumeCheckpoint,
  onDiscardCheckpoint,
  onSelectCategory,
  onStartSolo,
  onStartDaily,
  onStartBlitz,
  onStartVisualBlitz,
  onStartBuzzerParty,
  onStartBoss,
  onStartTournament,
  onStartEndless,
  onStartSummit,
  onStartJeopardy,
  onStartWorldTour,
  onStartCrownWheel,
  onStartMockExam,
  onStartMystery,
  onStartWager,
  onStartChronology,
  onStartConnections,
  onStartTriathlon,
  onStartSpire,
  onStartTrueFalse,
  onStartWordle,
  onOpenAudioFlashcards,
  onOpenQuickLauncher,
  onOpenSettingsBackup,
  onTogglePinMode,
  onOpenNotesToQuiz,
  onStartInstantRoyale,
  onDailyCheckIn,
  onBuyStreakFreeze,
  onClaimWeeklyGoalTier,
  onClaimDailyQuest,
  onOpenMultiplayer,
  onOpenPacks,
  onOpenRewards,
  onOpenStudyNotebook,
  onOpenMatchHistory,
  onOpenVictoryCard,
  onOpenTrophyCase,
  onOpenWheel,
  onOpenIqRadar,
  onChangeLang,
  onToggleSound,
  onToggleMusic,
  onToggleHaptics,
  onToggleVoice,
  onCycleVoiceRate,
  onToggleVoiceReadOptions,
  onToggleVoiceReadExplanation,
  onSelectMcPersona,
  onToggleLiteMode,
  onToggleLargeText,
  onSignIn,
  onSignOut,
  onManualSync,
}) => {
  const t = TRANSLATIONS[lang];
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showIOSGuide, setShowIOSGuide] = useState(false);
  const [showMobileControls, setShowMobileControls] = useState(false);
  const [hubTab, setHubTab] = useState<'solo' | 'party' | 'campaign' | 'study'>('solo');
  const [goalFilter, setGoalFilter] = useState<'all' | 'quick' | 'deep' | 'study' | 'party'>('all');
  const [modeQuery, setModeQuery] = useState('');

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
    <div className="mx-auto max-w-6xl px-3 sm:px-4 py-3.5 sm:py-10 space-y-4 sm:space-y-8">
      {/* Mobile Compact 1-Row Quick Utility Bar + Expandable Studio Drawer (< md) */}
      <div className="md:hidden space-y-2.5 pb-3 border-b border-white/10">
        <div className="flex items-center justify-between gap-2">
          {/* Account / Sign-in Compact Trigger */}
          {isAuthenticated ? (
            <button
              onClick={onManualSync}
              disabled={!isOnline || syncStatus === 'syncing'}
              className="min-h-[40px] min-w-0 flex-1 pl-1.5 pr-2.5 rounded-xl bg-[#0E1A30] border border-white/10 text-xs font-medium text-emerald-300 inline-flex items-center gap-2"
            >
              <img
                src={profile.photoUrl || ASSETS.defaultAvatar}
                alt={profile.displayName}
                referrerPolicy="no-referrer"
                className={`w-6 h-6 rounded-full object-cover shrink-0 ${frameStyle.ringClass}`}
              />
              <span className={`truncate ${frameStyle.nameColorClass}`}>
                {profile.clanTag ? `[${profile.clanTag}] ` : ''}
                {profile.displayName}
              </span>
              {syncStatus === 'syncing' ? (
                <RefreshCw className="w-3.5 h-3.5 animate-spin shrink-0 ml-auto" />
              ) : (
                <Cloud className="w-3.5 h-3.5 shrink-0 ml-auto opacity-80" />
              )}
            </button>
          ) : (
            <button
              onClick={onSignIn}
              disabled={!isOnline || isSigningIn}
              className="min-h-[40px] min-w-0 flex-1 pl-1.5 pr-3 rounded-xl bg-[#0E1A30] border border-[#E5B84B]/40 text-xs font-semibold text-[#F2C964] disabled:opacity-40 inline-flex items-center gap-2"
            >
              <img
                src={ASSETS.defaultAvatar}
                alt={profile.displayName}
                referrerPolicy="no-referrer"
                className="w-6 h-6 rounded-full object-cover ring-1 ring-[#E5B84B]/50 shrink-0"
              />
              {isSigningIn ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin shrink-0" />
              ) : (
                <Cloud className="w-3.5 h-3.5 shrink-0" />
              )}
              <span className="truncate">{t.signIn}</span>
            </button>
          )}

          {/* Compact Essential Controls: Sound, Voice MC, Lang, More Drawer */}
          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={onToggleSound}
              aria-label={soundEnabled ? t.soundOn : t.soundOff}
              className={`min-h-[40px] min-w-[40px] rounded-xl border flex items-center justify-center ${
                soundEnabled
                  ? 'bg-[#0E1A30] border-white/12 text-[#E5B84B]'
                  : 'bg-[#0E1A30] border-white/10 text-slate-500'
              }`}
            >
              {soundEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
            </button>

            <button
              type="button"
              onClick={onToggleVoice}
              aria-label={voiceEnabled ? t.voiceOn : t.voiceOff}
              className={`min-h-[40px] min-w-[40px] rounded-xl border flex items-center justify-center ${
                voiceEnabled
                  ? 'bg-[#E5B84B]/15 border-[#E5B84B]/50 text-[#F2C964]'
                  : 'bg-[#0E1A30] border-white/10 text-slate-400'
              }`}
            >
              {voiceEnabled ? <Mic className="w-4 h-4" /> : <MicOff className="w-4 h-4" />}
            </button>

            <button
              type="button"
              onClick={() => {
                soundEngine.playClick();
                setShowMobileControls((prev) => !prev);
              }}
              aria-expanded={showMobileControls}
              className={`min-h-[40px] px-2.5 rounded-xl border text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap ${
                showMobileControls
                  ? 'bg-[#E5B84B] border-[#E5B84B] text-[#060D1C]'
                  : 'bg-[#0E1A30] border-white/12 text-slate-200'
              }`}
            >
              <Sliders className="w-3.5 h-3.5" />
              <span className="font-mono-num uppercase text-[11px]">{lang}</span>
            </button>
          </div>
        </div>

        {/* Expandable Mobile Studio Settings Panel */}
        {showMobileControls && (
          <div className="rounded-2xl bg-[#0C1832] border border-white/12 p-3 space-y-3">
            {/* Language Switcher */}
            <div className="flex items-center justify-between gap-2">
              <span className="text-[11px] font-semibold text-slate-400 inline-flex items-center gap-1.5">
                <Globe className="w-3.5 h-3.5" />
                {lang === 'vi' ? 'Ngôn ngữ' : 'Language'}
              </span>
              <div className="flex items-center gap-1 p-0.5 rounded-lg bg-[#060D1C] border border-white/10">
                {LANGUAGE_OPTIONS.map((opt) => (
                  <button
                    key={opt.code}
                    type="button"
                    onClick={() => onChangeLang(opt.code)}
                    className={`min-h-[32px] px-2.5 rounded-md text-xs font-semibold transition-colors ${
                      lang === opt.code
                        ? 'bg-[#E5B84B] text-[#060D1C]'
                        : 'text-slate-300 hover:text-white'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Audio, Haptics & Accessibility Toggles */}
            <div className="grid grid-cols-2 gap-1.5">
              <button
                type="button"
                onClick={onToggleMusic}
                className={`min-h-[38px] px-2.5 rounded-xl border text-xs font-medium inline-flex items-center justify-center gap-1.5 ${
                  musicEnabled
                    ? 'bg-[#E5B84B]/15 border-[#E5B84B]/50 text-[#F2C964]'
                    : 'bg-[#060D1C] border-white/10 text-slate-300'
                }`}
              >
                <Music className="w-3.5 h-3.5" />
                <span className="truncate">{musicEnabled ? t.musicOn : t.musicOff}</span>
              </button>

              <button
                type="button"
                onClick={onToggleHaptics}
                className={`min-h-[38px] px-2.5 rounded-xl border text-xs font-medium inline-flex items-center justify-center gap-1.5 ${
                  hapticsEnabled
                    ? 'bg-emerald-950/40 border-emerald-500/40 text-emerald-300'
                    : 'bg-[#060D1C] border-white/10 text-slate-400'
                }`}
              >
                <Smartphone className="w-3.5 h-3.5" />
                <span className="truncate">{hapticsEnabled ? t.hapticsOn : t.hapticsOff}</span>
              </button>

              <button
                type="button"
                onClick={onToggleLiteMode}
                className={`min-h-[38px] px-2.5 rounded-xl border text-xs font-medium inline-flex items-center justify-center gap-1.5 ${
                  liteMode
                    ? 'bg-emerald-950/50 border-emerald-500/40 text-emerald-300'
                    : 'bg-[#060D1C] border-white/10 text-slate-300'
                }`}
              >
                <Gauge className="w-3.5 h-3.5" />
                <span className="truncate">{t.liteModeLabel}</span>
              </button>

              <button
                type="button"
                onClick={onToggleLargeText}
                className={`min-h-[38px] px-2.5 rounded-xl border text-xs font-medium inline-flex items-center justify-center gap-1.5 ${
                  largeText
                    ? 'bg-[#E5B84B]/20 border-[#E5B84B]/60 text-[#F2C964]'
                    : 'bg-[#060D1C] border-white/10 text-slate-300'
                }`}
              >
                <Type className="w-3.5 h-3.5" />
                <span className="truncate">{w5.largeTextLabel}</span>
              </button>
            </div>

            {/* Voice MC Quick Controls when enabled */}
            {voiceEnabled && (
              <div className="space-y-2 pt-2 border-t border-white/10">
                <div className="grid grid-cols-3 gap-1 p-0.5 rounded-xl bg-[#060D1C] border border-[#E5B84B]/30">
                  {(
                    [
                      { id: 'formal', labels: { vi: 'Trang trọng', en: 'Formal', ja: '正統派', es: 'Formal' } },
                      { id: 'playful', labels: { vi: 'Vui nhộn', en: 'Playful', ja: '陽気', es: 'Alegre' } },
                      { id: 'dramatic', labels: { vi: 'Kịch tính', en: 'Dramatic', ja: '重厚', es: 'Épico' } },
                    ] as const
                  ).map((p) => (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => onSelectMcPersona(p.id)}
                      className={`min-h-[34px] px-2 rounded-lg text-[11px] font-semibold transition-colors ${
                        mcPersona === p.id
                          ? 'bg-[#E5B84B] text-[#060D1C]'
                          : 'text-slate-300'
                      }`}
                    >
                      {p.labels[lang]}
                    </button>
                  ))}
                </div>
                <div className="flex flex-wrap items-center gap-1.5">
                  <button
                    type="button"
                    onClick={onCycleVoiceRate}
                    className="min-h-[36px] px-2.5 rounded-lg bg-[#060D1C] border border-[#E5B84B]/35 font-mono-num text-xs font-bold text-[#F2C964]"
                  >
                    {voiceRate}x
                  </button>
                  <button
                    type="button"
                    onClick={onToggleVoiceReadOptions}
                    className={`min-h-[36px] px-2.5 rounded-lg border text-xs font-semibold ${
                      voiceReadOptions
                        ? 'bg-[#060D1C] border-[#E5B84B]/40 text-[#F2C964]'
                        : 'bg-[#060D1C] border-white/15 text-slate-300'
                    }`}
                  >
                    {voiceReadOptions
                      ? lang === 'vi'
                        ? 'Câu + A-D'
                        : 'Q + A-D'
                      : lang === 'vi'
                        ? 'Chỉ câu hỏi'
                        : 'Q only'}
                  </button>
                  <button
                    type="button"
                    onClick={onToggleVoiceReadExplanation}
                    className={`min-h-[36px] px-2.5 rounded-lg border text-xs font-semibold ${
                      voiceReadExplanation
                        ? 'bg-emerald-950/40 border-emerald-500/40 text-emerald-300'
                        : 'bg-[#060D1C] border-white/15 text-slate-400'
                    }`}
                  >
                    {lang === 'vi'
                      ? `Giải thích: ${voiceReadExplanation ? 'Bật' : 'Tắt'}`
                      : `Explain: ${voiceReadExplanation ? 'On' : 'Off'}`}
                  </button>
                  <button
                    type="button"
                    onClick={() => voiceNarrator.testSpeaker(lang)}
                    className="min-h-[36px] px-2.5 rounded-lg bg-[#060D1C] border border-sky-400/40 text-xs font-semibold text-sky-300 inline-flex items-center gap-1"
                  >
                    <Volume2 className="w-3.5 h-3.5" />
                    <span>{lang === 'vi' ? 'Thử loa' : 'Test'}</span>
                  </button>
                </div>
              </div>
            )}

            {/* Footer actions: Mixer/Backup, Install PWA, Sign Out */}
            <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-white/10">
              <button
                type="button"
                onClick={() => {
                  setShowMobileControls(false);
                  onOpenSettingsBackup();
                }}
                className="min-h-[36px] px-3 rounded-lg border border-cyan-400/35 bg-cyan-500/10 text-cyan-200 text-xs font-semibold inline-flex items-center gap-1.5"
              >
                <Sliders className="w-3.5 h-3.5" />
                <span>{lang === 'vi' ? 'Âm lượng & Sao lưu' : 'Mixer & Backup'}</span>
              </button>

              <div className="flex items-center gap-1.5">
                {!isInstalled && (isInstallable || isIOS) && (
                  <button
                    type="button"
                    onClick={() => {
                      if (isInstallable) void install();
                      else setShowIOSGuide(true);
                    }}
                    className="min-h-[36px] px-2.5 rounded-lg border border-[#E5B84B]/40 bg-[#060D1C] text-xs font-semibold text-[#F2C964] inline-flex items-center gap-1"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>{t.installApp}</span>
                  </button>
                )}
                {isAuthenticated && (
                  <button
                    type="button"
                    onClick={onSignOut}
                    className="min-h-[36px] px-2.5 rounded-lg border border-rose-400/30 bg-rose-950/30 text-xs font-semibold text-rose-200 inline-flex items-center gap-1"
                  >
                    <LogOut className="w-3.5 h-3.5" />
                    <span>{t.signOut}</span>
                  </button>
                )}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Desktop Studio Utility Strip (Language, Sound, Voice MC, Lite Mode, Cloud Sync, PWA Install) */}
      <div className="hidden md:flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-white/10">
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
            <>
              <div
                className="flex items-center gap-0.5 p-1 rounded-xl bg-[#0E1A30] border border-[#E5B84B]/30"
                role="group"
                aria-label="MC Persona"
              >
                {(
                  [
                    {
                      id: 'formal',
                      labels: { vi: 'Trang trọng', en: 'Formal', ja: '正統派', es: 'Formal' },
                    },
                    {
                      id: 'playful',
                      labels: { vi: 'Vui nhộn', en: 'Playful', ja: '陽気', es: 'Alegre' },
                    },
                    {
                      id: 'dramatic',
                      labels: { vi: 'Kịch tính', en: 'Dramatic', ja: '重厚', es: 'Épico' },
                    },
                  ] as const
                ).map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => onSelectMcPersona(p.id)}
                    className={`min-h-[34px] px-2.5 rounded-lg text-[11px] font-semibold transition-colors whitespace-nowrap shrink-0 ${
                      mcPersona === p.id
                        ? 'bg-[#E5B84B] text-[#060D1C]'
                        : 'text-slate-300 hover:text-white'
                    }`}
                  >
                    {p.labels[lang]}
                  </button>
                ))}
              </div>
              <button
                onClick={onCycleVoiceRate}
                className="min-h-[42px] px-2.5 rounded-xl bg-[#0E1A30] border border-[#E5B84B]/35 font-mono-num text-xs font-bold text-[#F2C964] hover:border-[#E5B84B] whitespace-nowrap"
                title={w3.voiceSpeedTitle}
              >
                {voiceRate}x
              </button>
              <button
                type="button"
                onClick={onToggleVoiceReadOptions}
                className={`min-h-[42px] px-2.5 rounded-xl border text-xs font-semibold whitespace-nowrap ${
                  voiceReadOptions
                    ? 'bg-[#0E1A30] border-[#E5B84B]/40 text-[#F2C964]'
                    : 'bg-[#0E1A30] border-white/15 text-slate-300 hover:border-white/30'
                }`}
                title={
                  lang === 'vi'
                    ? 'Chuyển giữa Đọc cả 4 đáp án hoặc Chỉ đọc câu hỏi'
                    : 'Switch between reading all 4 options or question only'
                }
              >
                {voiceReadOptions
                  ? lang === 'vi'
                    ? 'Câu + A-D'
                    : lang === 'ja'
                      ? '問題+A-D'
                      : 'Q + A-D'
                  : lang === 'vi'
                    ? 'Chỉ câu hỏi'
                    : lang === 'ja'
                      ? '問題のみ'
                      : 'Q only'}
              </button>
              <button
                type="button"
                onClick={onToggleVoiceReadExplanation}
                className={`min-h-[42px] px-2.5 rounded-xl border text-xs font-semibold whitespace-nowrap ${
                  voiceReadExplanation
                    ? 'bg-emerald-950/40 border-emerald-500/40 text-emerald-300'
                    : 'bg-[#0E1A30] border-white/15 text-slate-400 hover:border-white/30'
                }`}
                title={
                  lang === 'vi'
                    ? 'Tự đọc phần giải thích sau khi chốt đáp án'
                    : 'Automatically read the explanation after revealing the answer'
                }
              >
                {lang === 'vi'
                  ? `Giải thích: ${voiceReadExplanation ? 'Bật' : 'Tắt'}`
                  : lang === 'ja'
                    ? `解説: ${voiceReadExplanation ? 'ON' : 'OFF'}`
                    : `Explain: ${voiceReadExplanation ? 'On' : 'Off'}`}
              </button>
              <button
                type="button"
                onClick={() => voiceNarrator.testSpeaker(lang)}
                className="min-h-[42px] px-3 rounded-xl bg-[#0E1A30] border border-sky-400/40 text-xs font-semibold text-sky-300 hover:border-sky-300 inline-flex items-center gap-1.5 whitespace-nowrap"
                title={lang === 'vi' ? 'Thử phát giọng MC ra loa ngoài' : 'Test MC Studio Loudspeaker'}
              >
                <Volume2 className="w-3.5 h-3.5" />
                <span>{lang === 'vi' ? 'Loa ngoài' : 'Speaker'}</span>
              </button>
            </>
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
                className="min-h-[42px] pl-2 pr-3 rounded-xl bg-[#0E1A30] border border-white/10 text-xs font-medium text-emerald-300 hover:border-emerald-400/40 inline-flex items-center gap-2 whitespace-nowrap"
              >
                <img
                  src={profile.photoUrl || ASSETS.defaultAvatar}
                  alt={profile.displayName}
                  referrerPolicy="no-referrer"
                  className={`w-6 h-6 rounded-full object-cover shrink-0 ${frameStyle.ringClass}`}
                />
                {syncStatus === 'syncing' ? (
                  <RefreshCw className="w-3.5 h-3.5 animate-spin shrink-0" />
                ) : (
                  <Cloud className="w-3.5 h-3.5 shrink-0" />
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
              className="min-h-[42px] pl-2 pr-3.5 rounded-xl bg-[#0E1A30] border border-[#E5B84B]/40 text-xs font-semibold text-[#F2C964] hover:bg-[#E5B84B] hover:text-[#060D1C] disabled:opacity-40 transition-colors inline-flex items-center gap-2 whitespace-nowrap"
            >
              <img
                src={ASSETS.defaultAvatar}
                alt={profile.displayName}
                referrerPolicy="no-referrer"
                className="w-6 h-6 rounded-full object-cover ring-1 ring-[#E5B84B]/50 shrink-0"
              />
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

      {/* Mid-Run Auto-Resume Banner (Solo 15, Mock Exam, Knowledge Spire) */}
      {savedCheckpoint && onResumeCheckpoint && (
        <div className="rounded-2xl border border-[#E5B84B]/50 bg-gradient-to-r from-[#142547] via-[#101F3B] to-[#0C1832] px-3.5 sm:px-5 py-3 sm:py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-xl">
          <div className="flex items-center gap-3 min-w-0">
            <div className="flex h-9 w-9 sm:h-10 sm:w-10 shrink-0 items-center justify-center rounded-xl bg-[#E5B84B]/20 text-[#F2C964]">
              <Play className="h-4 w-4 sm:h-5 sm:w-5" />
            </div>
            <div className="min-w-0">
              <div className="text-[10px] sm:text-[11px] font-extrabold uppercase tracking-wider text-[#F2C964]">
                {lang === 'vi'
                  ? 'Lượt chơi đang dở đã tự động lưu'
                  : lang === 'ja'
                    ? '途中のプレイを自動保存しました'
                    : lang === 'es'
                      ? 'Partida en curso guardada automáticamente'
                      : 'In-Progress Run Auto-Saved'}
              </div>
              <div className="mt-0.5 text-xs sm:text-sm font-bold text-white truncate">
                {savedCheckpoint.type === 'solo'
                  ? lang === 'vi'
                    ? `Ghế Nóng 15 Câu · Đang ở câu ${savedCheckpoint.currentIndex + 1}/${savedCheckpoint.questions.length}`
                    : `15-Level Hot Seat · Question ${savedCheckpoint.currentIndex + 1}/${savedCheckpoint.questions.length}`
                  : savedCheckpoint.type === 'exam'
                    ? lang === 'vi'
                      ? `Phòng Thi Thử · Đã làm ${Object.keys(savedCheckpoint.answers).length}/${savedCheckpoint.examQuestions.length} câu`
                      : `Mock Exam Hall · ${Object.keys(savedCheckpoint.answers).length}/${savedCheckpoint.examQuestions.length} answered`
                    : lang === 'vi'
                      ? `Tháp Tri Thức 10 Tầng · Đang ở tầng ${savedCheckpoint.floorIdx + 1}/${savedCheckpoint.floors.length}`
                      : `Knowledge Spire · Floor ${savedCheckpoint.floorIdx + 1}/${savedCheckpoint.floors.length}`}
              </div>
            </div>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => {
                soundEngine.playSelect();
                onResumeCheckpoint();
              }}
              className="flex-1 sm:flex-none min-h-[40px] sm:min-h-[42px] px-4 rounded-xl bg-[#E5B84B] text-[#060D1C] font-extrabold text-xs hover:bg-[#F2C964] inline-flex items-center justify-center gap-1.5 whitespace-nowrap"
            >
              <Play className="h-3.5 w-3.5" />
              <span>
                {lang === 'vi'
                  ? 'Tiếp tục ngay'
                  : lang === 'ja'
                    ? '続きから再開'
                    : lang === 'es'
                      ? 'Reanudar'
                      : 'Resume Run'}
              </span>
            </button>
            {onDiscardCheckpoint && (
              <button
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  onDiscardCheckpoint();
                }}
                aria-label="Discard saved run"
                title={lang === 'vi' ? 'Hủy lượt lưu' : 'Discard saved run'}
                className="flex min-h-[40px] min-w-[40px] sm:min-h-[42px] sm:min-w-[42px] items-center justify-center rounded-xl border border-white/15 bg-white/5 text-slate-300 hover:border-rose-400/50 hover:text-rose-300"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            )}
          </div>
        </div>
      )}

      {/* 2-Column Broadcast Hero Split (items-stretch for balanced height) */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-6 items-stretch">
        <div className="lg:col-span-7 rounded-2xl bg-[#0E1A30] border border-white/10 p-4 sm:p-9 flex flex-col justify-between gap-4 sm:gap-8">
          <div className="space-y-3 sm:space-y-4">
            <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11px] sm:text-xs text-slate-400">
              <span className="text-[#F2C964] font-semibold truncate max-w-[190px] sm:max-w-none">{featuredPack.title[lang]}</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono-num">
                {offlineQuestionCount}/{TOTAL_BUILTIN_QUESTIONS_COUNT}+ {t.questionsReady}
              </span>
              <span className="hidden sm:inline" aria-hidden="true">·</span>
              <span className="hidden sm:inline">{isOnline ? t.onlineReady : t.offlinePlayBtn}</span>
            </div>

            <h1 className="text-2xl sm:text-4xl lg:text-[2.65rem] font-display font-extrabold text-white leading-[1.15] sm:leading-[1.12] tracking-tight">
              {t.heroTitle}
            </h1>

            <p className="text-xs sm:text-base text-slate-300 leading-relaxed max-w-xl line-clamp-2 sm:line-clamp-none">
              {t.heroSubtitle}
            </p>

            {/* Interactive Topic Filter Bar — Single horizontal row on mobile */}
            <div className="pt-0.5 sm:pt-1 space-y-1.5 sm:space-y-2">
              <div className="text-[11px] sm:text-xs text-slate-400">{t.categoryFilterTitle}</div>
              <div className="flex flex-nowrap overflow-x-auto no-scrollbar sm:flex-wrap gap-1.5 -mx-1 px-1 pb-0.5">
                {topicOptions.map((cat) => {
                  const active = selectedCategory === cat;
                  return (
                    <button
                      key={cat}
                      onClick={() => onSelectCategory(cat)}
                      className={`min-h-[34px] sm:min-h-[36px] px-2.5 sm:px-3 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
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

          <div className="flex flex-col sm:flex-row sm:flex-wrap sm:items-center gap-2 sm:gap-3">
            <button
              onClick={onStartSolo}
              className="w-full sm:w-auto min-h-[46px] sm:min-h-[52px] px-6 sm:px-7 rounded-xl bg-[#E5B84B] text-[#060D1C] font-bold text-sm sm:text-base hover:bg-[#F2C964] active:scale-[0.98] transition-all inline-flex items-center justify-center gap-2 whitespace-nowrap"
            >
              <Play className="w-4 h-4 fill-current" />
              {t.startSolo}
            </button>

            <div className="grid grid-cols-2 sm:contents gap-2">
              <button
                onClick={onOpenMultiplayer}
                className="min-h-[44px] sm:min-h-[52px] px-3 sm:px-5 rounded-xl border border-white/15 bg-[#060D1C] text-white font-semibold text-xs sm:text-sm hover:border-[#E5B84B]/60 transition-colors inline-flex items-center justify-center gap-1.5 sm:gap-2 whitespace-nowrap"
              >
                <Users className="w-4 h-4 text-[#E5B84B] shrink-0" />
                <span className="truncate">{t.challengeFriends}</span>
              </button>

              <button
                onClick={onOpenPacks}
                className="min-h-[44px] sm:min-h-[52px] px-3 sm:px-5 rounded-xl border border-white/12 bg-transparent text-slate-300 font-medium text-xs sm:text-sm hover:text-white hover:border-white/25 transition-colors inline-flex items-center justify-center gap-1.5 sm:gap-2 whitespace-nowrap"
              >
                {isOnline ? <Download className="w-4 h-4 shrink-0" /> : <WifiOff className="w-4 h-4 shrink-0" />}
                <span className="truncate">{t.offlinePlayBtn}</span>
              </button>
            </div>
          </div>
        </div>

        {/* Hero Visual Anchor — Sleek compact banner on mobile */}
        <div className="lg:col-span-5 relative rounded-2xl overflow-hidden border border-white/10 bg-[#0E1A30] h-36 sm:h-56 lg:h-full lg:min-h-[260px]">
          <img
            src={ASSETS.studioStage}
            alt={t.brandName}
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#060D1C] via-[#060D1C]/45 to-transparent" />
          <div className="absolute bottom-0 inset-x-0 p-3.5 sm:p-6 space-y-1 sm:space-y-2">
            <div className="text-[11px] sm:text-xs text-[#F2C964] font-medium">
              {t.weeklyDropLabel} · {featuredPack.releasedAt}
            </div>
            <div className="font-display font-bold text-base sm:text-lg text-white leading-snug">
              {featuredPack.title[lang]}
            </div>
            <p className="hidden sm:block text-xs text-slate-300 line-clamp-2">
              {featuredPack.description[lang]}
            </p>
          </div>
        </div>
      </section>

      {/* Daily Hub: Daily 15-Question Challenge + 7-Day Login Streak */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-3.5 sm:gap-5 items-stretch">
        {/* Daily Challenge Card */}
        <div className="lg:col-span-6 rounded-2xl bg-[#11203B] border border-[#E5B84B]/35 p-4 sm:p-6 flex flex-col justify-between gap-3 sm:gap-4">
          <div className="space-y-1 sm:space-y-1.5">
            <div className="flex items-center justify-between gap-2 text-xs">
              <span className="font-semibold text-[#F2C964] inline-flex items-center gap-1.5">
                <Flame className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                {t.dailyModeTag} · {todayKey}
              </span>
              {dailyDoneToday && (
                <span className="text-emerald-400 font-semibold inline-flex items-center gap-1">
                  <Check className="w-3.5 h-3.5" />
                  {t.dailyCompleted}
                </span>
              )}
            </div>
            <h2 className="font-display font-bold text-base sm:text-lg text-white">{t.dailyChallengeTitle}</h2>
            <p className="text-xs sm:text-sm text-slate-300 line-clamp-2 sm:line-clamp-none">{t.dailyChallengeDesc}</p>
          </div>

          <div className="flex items-center justify-between gap-3 pt-1 sm:pt-2">
            <span className="font-mono-num text-xs text-emerald-300 font-semibold">+300 Gold</span>
            <button
              onClick={onStartDaily}
              className="min-h-[40px] sm:min-h-[44px] px-4 sm:px-5 rounded-xl bg-[#E5B84B] text-[#060D1C] font-bold text-xs sm:text-sm hover:bg-[#F2C964] transition-colors inline-flex items-center gap-1.5 whitespace-nowrap"
            >
              <Play className="w-3.5 h-3.5 fill-current" />
              {t.dailyChallengePlay}
            </button>
          </div>
        </div>

        {/* 7-Day Check-In Streak Card */}
        <div className="lg:col-span-6 rounded-2xl bg-[#0E1A30] border border-white/10 p-4 sm:p-6 flex flex-col justify-between gap-3 sm:gap-4">
          <div className="flex items-center justify-between gap-2.5">
            <div className="space-y-0.5 min-w-0">
              <h2 className="font-display font-bold text-sm sm:text-lg text-white flex items-center gap-1.5 sm:gap-2 truncate">
                <CalendarCheck className="w-4 h-4 text-emerald-400 shrink-0" />
                <span className="truncate">{t.dailyCheckInTitle}</span>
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
              className={`min-h-[38px] sm:min-h-[42px] px-3 sm:px-4 rounded-xl text-xs font-bold transition-colors whitespace-nowrap shrink-0 ${
                checkedInToday
                  ? 'border border-emerald-500/35 bg-emerald-950/35 text-emerald-300 cursor-default'
                  : 'bg-emerald-400 text-[#060D1C] hover:bg-emerald-300'
              }`}
            >
              {checkedInToday ? t.checkedInToday : t.checkInClaim}
            </button>
          </div>

          <div className="grid grid-cols-7 gap-1 sm:gap-1.5">
            {DAILY_CHECKIN_REWARDS.map((slot) => {
              const isPast = checkedInToday
                ? slot.day <= activeCycleDay
                : slot.day < activeCycleDay;
              const isTodayTarget = !checkedInToday && slot.day === activeCycleDay;
              return (
                <div
                  key={slot.day}
                  className={`rounded-lg sm:rounded-xl border py-1.5 sm:py-2 px-0.5 sm:px-1 text-center transition-colors ${
                    isPast
                      ? 'bg-emerald-950/40 border-emerald-500/40 text-emerald-300'
                      : isTodayTarget
                        ? 'bg-[#E5B84B]/15 border-[#E5B84B] text-[#F2C964]'
                        : 'bg-[#060D1C] border-white/8 text-slate-400'
                  }`}
                >
                  <div className="text-[9px] sm:text-[10px] font-mono-num">D{slot.day}</div>
                  <div className="mt-0.5 text-[10px] sm:text-[11px] font-mono-num font-bold">
                    {isPast ? '✓' : `+${slot.gold}`}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Streak Freeze Shield Row */}
          <div className="flex items-center justify-between gap-2 pt-2 border-t border-white/8">
            <div className="inline-flex items-center gap-1.5 text-xs text-cyan-200 min-w-0 truncate">
              <ShieldCheck className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-cyan-300 shrink-0" />
              <span className="truncate">
                {lang === 'vi'
                  ? `Khiên giữ chuỗi: ${streakFreezes}/5`
                  : lang === 'ja'
                    ? `連続保護シールド: ${streakFreezes}/5`
                    : lang === 'es'
                      ? `Escudo de racha: ${streakFreezes}/5`
                      : `Streak Freeze: ${streakFreezes}/5`}
              </span>
            </div>
            <button
              type="button"
              disabled={streakFreezes >= 5 || profile.goldCoins < 200}
              onClick={onBuyStreakFreeze}
              className="min-h-[34px] px-2.5 sm:px-3 rounded-lg border border-cyan-400/40 bg-cyan-500/10 text-cyan-200 hover:bg-cyan-500/20 disabled:opacity-40 text-[11px] font-semibold inline-flex items-center gap-1 whitespace-nowrap shrink-0"
            >
              <ShieldCheck className="w-3.5 h-3.5" />
              {streakFreezes >= 5
                ? lang === 'vi'
                  ? 'Đầy 5/5'
                  : 'Max 5/5'
                : lang === 'vi'
                  ? 'Mua (200G)'
                  : 'Buy (200G)'}
            </button>
          </div>
        </div>
      </section>

      {/* 4-Tab Arena Hub + Quick Mode Search + Today's Spotlight */}
      {(() => {
        type HubTabId = 'solo' | 'party' | 'campaign' | 'study';
        interface ModeCardItem {
          id: string;
          tab: HubTabId;
          accentBorder: string;
          bgClass: string;
          tagColor: string;
          btnClass: string;
          icon: React.ReactNode;
          tag: string;
          stat: React.ReactNode;
          title: string;
          desc: string;
          footerNote: string;
          ctaLabel: string;
          ctaIcon: React.ReactNode;
          disabled?: boolean;
          onLaunch: () => void;
          keywords: string;
        }

        const tabDefs: { id: HubTabId; label: string; count: number }[] = [
          {
            id: 'solo',
            label:
              lang === 'vi'
                ? 'Đấu Trường Solo'
                : lang === 'ja'
                  ? 'ソロアリーナ'
                  : lang === 'es'
                    ? 'Arena Solo'
                    : 'Solo Arena',
            count: 11,
          },
          {
            id: 'party',
            label:
              lang === 'vi'
                ? 'Nhóm & Online'
                : lang === 'ja'
                  ? 'パーティ＆対戦'
                  : lang === 'es'
                    ? 'Grupo y Online'
                    : 'Party & Online',
            count: 7,
          },
          {
            id: 'campaign',
            label:
              lang === 'vi'
                ? 'Chiến Dịch & Show'
                : lang === 'ja'
                  ? 'キャンペーン'
                  : lang === 'es'
                    ? 'Campaña y Show'
                    : 'Campaign & Show',
            count: 3,
          },
          {
            id: 'study',
            label:
              lang === 'vi'
                ? 'Học Tập & Thi Thử'
                : lang === 'ja'
                  ? '学習＆模試'
                  : lang === 'es'
                    ? 'Estudio y Examen'
                    : 'Study & Exam',
            count: 8,
          },
        ];

        const allModes: ModeCardItem[] = [
          // TAB 1: SOLO
          {
            id: 'solo-classic',
            tab: 'solo',
            accentBorder: 'border-[#E5B84B]/45',
            bgClass: 'bg-[#11203B]',
            tagColor: 'text-[#F2C964]',
            btnClass: 'bg-[#E5B84B] text-[#060D1C] hover:bg-[#F2C964]',
            icon: <Mic className="w-4 h-4" />,
            tag:
              lang === 'vi'
                ? '15 Câu · Hỗ Trợ Giọng Nói Rảnh Tay'
                : lang === 'ja'
                  ? '15問・ハンズフリー音声回答対応'
                  : lang === 'es'
                    ? '15 Preguntas · Respuesta por Voz'
                    : '15 Levels · Hands-Free Voice Mic',
            stat: (
              <span className="font-mono-num text-slate-300">
                <strong className="text-[#F2C964]">{profile.highestLevel}/15</strong>
              </span>
            ),
            title:
              lang === 'vi'
                ? 'Ghế Nóng 15 Câu & Rảnh Tay Mic'
                : lang === 'ja'
                  ? '15問ホットシート（音声回答）'
                  : lang === 'es'
                    ? 'Asiento Caliente 15 Niveles + Voz'
                    : '15-Level Hot Seat & Voice Mic',
            desc:
              lang === 'vi'
                ? 'Chinh phục 15 mốc tiền thưởng, 4 quyền trợ giúp và bật Mic Rảnh Tay đọc "Chọn A / Chốt B / 50:50" không cần chạm màn hình.'
                : 'Climb 15 prize tiers with 4 lifelines and optional Hands-Free Voice Mode — say "Final answer A" or "50:50" out loud.',
            footerNote: lang === 'vi' ? 'AI Chuyên Gia · Loa Ngoài MC' : 'Live AI Expert · Voice Control',
            ctaLabel: t.startSolo,
            ctaIcon: <Play className="w-3.5 h-3.5 fill-current" />,
            onLaunch: onStartSolo,
            keywords: 'solo classic millionaire 15 ghe nong mic voice ranh tay',
          },
          {
            id: 'blitz-60',
            tab: 'solo',
            accentBorder: 'border-amber-400/35',
            bgClass: 'bg-[#0E1A30]',
            tagColor: 'text-amber-300',
            btnClass: 'bg-amber-400 text-[#060D1C] hover:bg-amber-300',
            icon: <Zap className="w-4 h-4" />,
            tag: '60s · Combo ×4',
            stat: (
              <span className="font-mono-num text-slate-300">
                <strong className="text-[#F2C964]">{profile.blitzBestScore.toLocaleString()}</strong>
              </span>
            ),
            title: t.blitzTitle,
            desc: t.blitzSubtitle,
            footerNote: t.blitzBonusTime,
            ctaLabel: t.blitzPlayBtn,
            ctaIcon: <Zap className="w-3.5 h-3.5 fill-current" />,
            onLaunch: onStartBlitz,
            keywords: 'blitz 60s speed combo nhanh',
          },
          {
            id: 'visual-blitz',
            tab: 'solo',
            accentBorder: 'border-emerald-400/40',
            bgClass: 'bg-[#11203B]',
            tagColor: 'text-emerald-300',
            btnClass: 'bg-emerald-400 text-[#060D1C] hover:bg-emerald-300',
            icon: <Eye className="w-4 h-4" />,
            tag:
              lang === 'vi'
                ? '75 Giây · Bản Đồ, Sóng Âm & Quốc Kỳ'
                : '75s · Maps, Spectrums & Melodies',
            stat: (
              <span className="font-mono-num text-slate-300">
                Best: <strong className="text-[#F2C964]">{visualBlitzBestScore.toLocaleString()}</strong>
              </span>
            ),
            title:
              lang === 'vi'
                ? 'Nhìn Hình & Nghe Nhạc (Visual Blitz)'
                : lang === 'ja'
                  ? '映像＆サウンド・ブリッツ (75秒)'
                  : lang === 'es'
                    ? 'Blitz Visual y de Audio (75s)'
                    : 'Visual & Audio Blitz (75s)',
            desc:
              lang === 'vi'
                ? 'Giải mã bản đồ tọa độ, phổ sóng âm thanh, giai điệu Piano/Synth, quốc kỳ & hình học trong 75 giây nhân chuỗi ×4.'
                : 'Decode world map pins, acoustic spectrums, synth melodies, flags & geometry in a 75-second ×4 combo sprint.',
            footerNote: '14 Visual/Audio Rounds · Combo ×4',
            ctaLabel: lang === 'vi' ? 'Chơi Visual Blitz' : 'Play Visual Blitz',
            ctaIcon: <Eye className="w-3.5 h-3.5" />,
            onLaunch: onStartVisualBlitz,
            keywords: 'visual audio blitz map flag melody music nhin hinh nghe nhac',
          },
          {
            id: 'boss-battle',
            tab: 'solo',
            accentBorder: 'border-violet-400/35',
            bgClass: 'bg-[#0E1A30]',
            tagColor: 'text-violet-300',
            btnClass: 'bg-violet-500 text-white hover:bg-violet-400',
            icon: <Swords className="w-4 h-4" />,
            tag: w3.bossTag,
            stat: (
              <span className="font-mono-num text-slate-300">
                <strong className="text-violet-300">
                  {(profile.defeatedBosses ?? []).length}/{KNOWLEDGE_BOSSES.length}
                </strong>{' '}
                {w3.bossDefeated}
              </span>
            ),
            title: w3.bossTitle,
            desc: w3.bossDesc,
            footerNote: '+260–550 Gold',
            ctaLabel: w3.bossBtn,
            ctaIcon: <Crown className="w-3.5 h-3.5" />,
            onLaunch: onStartBoss,
            keywords: 'boss ai duel 1v1 thach dau trum',
          },
          {
            id: 'endless-arcade',
            tab: 'solo',
            accentBorder: 'border-cyan-400/35',
            bgClass: 'bg-[#0E1A30]',
            tagColor: 'text-cyan-300',
            btnClass: 'bg-cyan-400 text-[#060D1C] hover:bg-cyan-300',
            icon: <InfinityIcon className="w-4 h-4" />,
            tag: w4.endlessTag,
            stat: (
              <span className="font-mono-num text-slate-300">
                {w4.endlessBest}:{' '}
                <strong className="text-cyan-300">{profile.endlessBestStreak ?? 0}</strong>
              </span>
            ),
            title: w4.endlessTitle,
            desc: w4.endlessDesc,
            footerNote: 'Sudden Death · +1 Item Drop',
            ctaLabel: w4.endlessBtn,
            ctaIcon: <InfinityIcon className="w-3.5 h-3.5" />,
            onLaunch: onStartEndless,
            keywords: 'endless fastest finger vo tan bam nhanh sap xep',
          },
          {
            id: 'wager-gauntlet',
            tab: 'solo',
            accentBorder: 'border-amber-400/50',
            bgClass: 'bg-[#11203B]',
            tagColor: 'text-amber-300',
            btnClass: 'bg-[#E5B84B] text-[#060D1C] hover:bg-[#F2C964]',
            icon: <Coins className="w-4 h-4" />,
            tag:
              lang === 'vi'
                ? '7 Vòng · All-In 100% · Rút Tiền Vòng 5+'
                : lang === 'ja'
                  ? '7ラウンド・オールイン・R5+撤退可'
                  : lang === 'es'
                    ? '7 Rondas · All-In · Retiro R5+'
                    : '7 Rounds · All-In · R5+ Cash-Out',
            stat: (
              <span className="font-mono-num text-slate-300">
                Best: <strong className="text-[#F2C964]">{wagerBestChips.toLocaleString()}</strong>
              </span>
            ),
            title:
              lang === 'vi'
                ? 'Sàn Cược Trí Tuệ 7 Vòng (All-In)'
                : lang === 'ja'
                  ? '7ラウンド・オールイン賭けアリーナ'
                  : lang === 'es'
                    ? 'Desafío de Apuestas 7 Rondas'
                    : '7-Round All-In Wager Gauntlet',
            desc:
              lang === 'vi'
                ? 'Bắt đầu với 1.000 Chip — chỉ xem Chủ đề & Độ khó để kéo thanh cược 10%–100% trước khi mở câu hỏi!'
                : 'Start with 1,000 Chips — wager 10% to ALL-IN 100% seeing only Category & Difficulty before the question reveals!',
            footerNote: '1,000 Chips · Safe Cash-Out R5+',
            ctaLabel: lang === 'vi' ? 'Vào Sàn Cược' : 'Enter Gauntlet',
            ctaIcon: <Flame className="w-3.5 h-3.5" />,
            onLaunch: onStartWager,
            keywords: 'wager bet all-in chips gauntlet san cuoc 7 vong rut tien',
          },
          {
            id: 'triathlon',
            tab: 'solo',
            accentBorder: 'border-orange-400/50',
            bgClass: 'bg-[#11203B]',
            tagColor: 'text-orange-300',
            btnClass: 'bg-gradient-to-r from-amber-400 to-orange-500 text-[#060D1C] hover:brightness-110',
            icon: <Flame className="w-4 h-4" />,
            tag:
              lang === 'vi'
                ? 'Đề Chung Toàn Cầu · 3 Chặng Liên Hoàn'
                : 'Global Daily Seed · 3-Stage Gauntlet',
            stat: (
              <span className="font-mono-num text-slate-300">
                {triathlonRecord.medal !== 'none' ? (
                  <strong className="text-amber-300 uppercase">{triathlonRecord.medal}</strong>
                ) : (
                  <strong className="text-orange-300">NEW</strong>
                )}
              </span>
            ),
            title:
              lang === 'vi'
                ? 'Ba Môn Phối Hợp Hàng Ngày (Triathlon)'
                : lang === 'ja'
                  ? 'デイリー・トライアスロン (3連戦)'
                  : lang === 'es'
                    ? 'Triatlón Diario (3 Etapas)'
                    : 'Daily Medley Triathlon',
            desc:
              lang === 'vi'
                ? 'Chinh phục 3 chặng liền mạch mỗi ngày: 5 câu Tốc Độ → Xếp Thứ Tự → Đặt Cược Chung Kết để săn Huy chương Kim Cương.'
                : 'Conquer 3 seamless daily stages: 5 Speed Blitz → Chronology Order → Final Wager for a Diamond Medal.',
            footerNote: 'Bronze · Silver · Gold · Diamond',
            ctaLabel: lang === 'vi' ? 'Thi Triathlon' : 'Play Triathlon',
            ctaIcon: <Flame className="w-3.5 h-3.5" />,
            onLaunch: onStartTriathlon,
            keywords: 'triathlon daily medley ba mon phoi hop huy chuong hang ngay',
          },
          {
            id: 'chronology',
            tab: 'solo',
            accentBorder: 'border-amber-400/45',
            bgClass: 'bg-[#0E1A30]',
            tagColor: 'text-amber-300',
            btnClass: 'bg-amber-400 text-[#060D1C] hover:bg-amber-300',
            icon: <ListOrdered className="w-4 h-4" />,
            tag:
              lang === 'vi'
                ? '5 Vòng · Sắp Xếp Thời Gian & Kỷ Lục'
                : '5 Rounds · Timeline & Ranking Order',
            stat: (
              <span className="font-mono-num text-slate-300">
                Best: <strong className="text-amber-300">{chronologyBestScore.toLocaleString()}</strong>
              </span>
            ),
            title:
              lang === 'vi'
                ? 'Thang Thời Gian & Thứ Hạng'
                : lang === 'ja'
                  ? '年代＆ランキング並べ替え'
                  : lang === 'es'
                    ? 'Escalera de Cronología y Ranking'
                    : 'Chronology & Ranking Ladder',
            desc:
              lang === 'vi'
                ? 'Chạm xếp 4 sự kiện lịch sử, phát minh, hành tinh, dòng sông hay đỉnh núi từ sớm nhất đến muộn nhất. 100% Offline.'
                : 'Order 4 historical events, inventions, planets, rivers, or peaks from earliest to latest. 100% Offline.',
            footerNote: '12 Curated Sets · Combo Bonus',
            ctaLabel: lang === 'vi' ? 'Xếp Thứ Hạng' : 'Play Ladder',
            ctaIcon: <ListOrdered className="w-3.5 h-3.5" />,
            onLaunch: onStartChronology,
            keywords: 'chronology timeline ranking order sap xep thang thoi gian thu hang',
          },
          {
            id: 'connections',
            tab: 'solo',
            accentBorder: 'border-violet-400/45',
            bgClass: 'bg-[#0E1A30]',
            tagColor: 'text-violet-300',
            btnClass: 'bg-violet-500 text-white hover:bg-violet-400',
            icon: <Grid2X2 className="w-4 h-4" />,
            tag:
              lang === 'vi'
                ? '16 Ô Chữ · 4 Nhóm Ẩn · Tối Đa 4 Lỗi'
                : '16 Tiles · 4 Hidden Groups · 4 Tries',
            stat: (
              <span className="font-mono-num text-slate-300">
                <strong className="text-violet-300">{connectionsWins}</strong>{' '}
                {lang === 'vi' ? 'bảng' : 'wins'}
              </span>
            ),
            title:
              lang === 'vi'
                ? 'Mạng Lưới Kết Nối 4×4 (Connections)'
                : lang === 'ja'
                  ? 'コネクション 4×4 グリッド'
                  : lang === 'es'
                    ? 'Conexiones 4×4'
                    : 'Connections 4×4 Grid',
            desc:
              lang === 'vi'
                ? 'Tìm 4 nhóm kiến thức chung chủ đề ẩn trong lưới 16 ô với cảnh báo "Lệch 1 ô!", xáo trộn & gợi ý. 100% Offline.'
                : 'Discover 4 hidden themed groups inside a 16-tile grid with One-Away feedback, Shuffle & Hints. 100% Offline.',
            footerNote: '7 Curated Boards · 4 Difficulty Tiers',
            ctaLabel: lang === 'vi' ? 'Giải Mã 4×4' : 'Play 4×4 Grid',
            ctaIcon: <Grid2X2 className="w-3.5 h-3.5" />,
            onLaunch: onStartConnections,
            keywords: 'connections 4x4 grid mang luoi ket noi 16 o chu nhom kien thuc',
          },
          {
            id: 'spire',
            tab: 'solo',
            accentBorder: 'border-amber-400/50',
            bgClass: 'bg-[#11203B]',
            tagColor: 'text-amber-300',
            btnClass: 'bg-gradient-to-r from-amber-400 to-yellow-300 text-[#060D1C] hover:brightness-110',
            icon: <Castle className="w-4 h-4" />,
            tag:
              lang === 'vi'
                ? 'Roguelike 10 Tầng · Chọn Cổ Vật Chiến Thuật'
                : '10-Floor Roguelike · Draft Tactical Relics',
            stat: (
              <span className="font-mono-num text-slate-300">
                <strong className="text-amber-300">{spireBestFloor}/10</strong>
              </span>
            ),
            title:
              lang === 'vi'
                ? 'Tháp Tri Thức 10 Tầng (Roguelike)'
                : lang === 'ja'
                  ? '知識の尖塔 10層（ローグライク）'
                  : lang === 'es'
                    ? 'Torre del Saber · 10 Pisos'
                    : 'Knowledge Spire · 10 Floors',
            desc:
              lang === 'vi'
                ? 'Leo 10 tầng câu hỏi tăng độ khó với 2 tim sinh tồn. Sau mỗi 2 tầng chọn 1 trong 3 Cổ Vật (+6s, Khiên miễn tử, Loại 1 đáp án, ×2 điểm).'
                : 'Climb 10 escalating floors with 2 hearts. After every 2 floors, draft 1 of 3 tactical Relics (+6s, Aegis Shield, Auto-Trim, ×2 multiplier).',
            footerNote: '8 Relics · 2 Hearts · Escalating Tiers',
            ctaLabel: lang === 'vi' ? 'Leo Tháp Ngay' : 'Climb Spire',
            ctaIcon: <Castle className="w-3.5 h-3.5" />,
            onLaunch: onStartSpire,
            keywords: 'spire roguelike tower relic perks thap tri thuc 10 tang co vat',
          },
          {
            id: 'wordle',
            tab: 'solo',
            accentBorder: 'border-emerald-400/45',
            bgClass: 'bg-[#0E1A30]',
            tagColor: 'text-emerald-300',
            btnClass: 'bg-emerald-400 text-[#060D1C] hover:bg-emerald-300',
            icon: <KeyRound className="w-4 h-4" />,
            tag:
              lang === 'vi'
                ? '6 Lượt Đoán · 3 Gợi Ý Kiến Thức · 100% Offline'
                : '6 Tries · 3 Progressive Clues · 100% Offline',
            stat: (
              <span className="font-mono-num text-slate-300">
                <strong className="text-emerald-300">{wordleWins}</strong>{' '}
                {lang === 'vi' ? 'từ' : 'solved'}
              </span>
            ),
            title:
              lang === 'vi'
                ? 'Giải Mã Từ Khóa Kiến Thức (Wordle)'
                : lang === 'ja'
                  ? '知識キーワード解読 (Wordle)'
                  : lang === 'es'
                    ? 'Decodificador de Palabras Clave'
                    : 'Trivia Wordle · Keyword Decoder',
            desc:
              lang === 'vi'
                ? 'Đoán từ khóa khoa học, lịch sử, địa lý trong 6 lượt với bảng màu xanh/vàng/xám trực quan, bàn phím ảo & từ khóa hàng ngày.'
                : 'Crack science, history & geography keywords in 6 tries with classic green/amber letter feedback, clues & daily puzzle.',
            footerNote: '14 Curated Keywords · Daily Seed',
            ctaLabel: lang === 'vi' ? 'Giải Mã Từ' : 'Decode Word',
            ctaIcon: <KeyRound className="w-3.5 h-3.5" />,
            onLaunch: onStartWordle,
            keywords: 'wordle keyword decoder giai ma tu khoa kien thuc chu cai',
          },

          // TAB 2: PARTY & ONLINE
          {
            id: 'truefalse',
            tab: 'party',
            accentBorder: 'border-cyan-400/50',
            bgClass: 'bg-[#11203B]',
            tagColor: 'text-cyan-300',
            btnClass: 'bg-cyan-400 text-[#060D1C] hover:bg-cyan-300',
            icon: <Zap className="w-4 h-4" />,
            tag:
              lang === 'vi'
                ? '1P Siêu Tốc 6s · 2P Chia Đôi Màn Hình Xoay 180°'
                : '1P 6s Blitz · 2P Rotated 180° Split-Screen',
            stat: (
              <span className="font-mono-num text-slate-300">
                Best: <strong className="text-cyan-300">{trueFalseBestScore.toLocaleString()}</strong>
              </span>
            ),
            title:
              lang === 'vi'
                ? 'Thật Hay Giả Siêu Tốc (1P & 2P)'
                : lang === 'ja'
                  ? '超速○×クイズ（1P＆2P画面分割）'
                  : lang === 'es'
                    ? 'Verdadero o Falso (1P y 2P)'
                    : 'True or False Lightning (1P & 2P)',
            desc:
              lang === 'vi'
                ? 'Phá tan 24 lầm tưởng khoa học & lịch sử với 2 nút ĐÚNG/SAI siêu nhạy. Hỗ trợ thi đơn 6 giây hoặc chia đôi màn hình đấu đối kháng 2 người!'
                : 'Bust 24 science & history myths with rapid 2-button TRUE/FALSE reflexes. Play 1P 6-second Blitz or face-to-face 2P Split-Screen!',
            footerNote: '24 Myth-vs-Fact · First to 7 Duel',
            ctaLabel: lang === 'vi' ? 'Đấu Đúng/Sai' : 'Play True/False',
            ctaIcon: <Zap className="w-3.5 h-3.5" />,
            onLaunch: onStartTrueFalse,
            keywords: 'true false myth fact split screen 2p that hay gia dung sai chia doi man hinh',
          },
          {
            id: 'five-clue-mystery',
            tab: 'party',
            accentBorder: 'border-violet-400/50',
            bgClass: 'bg-[#11203B]',
            tagColor: 'text-violet-300',
            btnClass: 'bg-violet-500 text-white hover:bg-violet-400',
            icon: <Search className="w-4 h-4" />,
            tag:
              lang === 'vi'
                ? '500 → 100 Điểm · 1P Solo & 2P Pass & Play'
                : lang === 'ja'
                  ? '500→100点・1人＆2人交互対戦'
                  : lang === 'es'
                    ? '500→100 pts · 1P y 2P Turnos'
                    : '500 → 100 Pts · 1P Solo & 2P Duel',
            stat: (
              <span className="font-mono-num text-slate-300">
                Best: <strong className="text-violet-300">{mysteryBestScore.toLocaleString()}</strong>
              </span>
            ),
            title:
              lang === 'vi'
                ? 'Lật 5 Dữ Kiện (5-Clue Mystery)'
                : lang === 'ja'
                  ? '5つの手がかりミステリー'
                  : lang === 'es'
                    ? 'Misterio de 5 Pistas'
                    : '5-Clue Mystery Arena',
            desc:
              lang === 'vi'
                ? 'Giải mã 16 nhân vật & kỳ quan thế giới qua 5 manh mối từ khó đến dễ. Đoán sớm ăn trọn 500đ, hỗ trợ 2P đổi lượt!'
                : 'Identify famous figures & wonders across 5 progressive clues (500 → 100 pts). Supports 1P Solo & 2P Pass & Play!',
            footerNote: '16 Mysteries · Voice MC · 1P & 2P',
            ctaLabel: lang === 'vi' ? 'Phá Án Ngay' : 'Play Mystery',
            ctaIcon: <Search className="w-3.5 h-3.5" />,
            onLaunch: onStartMystery,
            keywords: 'mystery 5 clues detective lat 5 du kien manh moi 2p',
          },
          {
            id: 'crown-wheel',
            tab: 'party',
            accentBorder: 'border-[#E5B84B]/50',
            bgClass: 'bg-[#11203B]',
            tagColor: 'text-[#F2C964]',
            btnClass: 'bg-[#E5B84B] text-[#060D1C] hover:bg-[#F2C964]',
            icon: <Crown className="w-4 h-4" />,
            tag:
              lang === 'vi'
                ? 'Vòng Quay 6 Vương Miện · 1P & 2P Đổi Lượt'
                : lang === 'ja'
                  ? '6王冠ホイール・1人＆2人対戦'
                  : lang === 'es'
                    ? 'Ruleta 6 Coronas · 1P y 2P Local'
                    : '6-Crown Wheel · 1P Solo & 2P Duel',
            stat: <span className="font-mono-num text-[#F2C964] font-semibold">6 Crowns</span>,
            title:
              lang === 'vi'
                ? 'Vòng Quay 6 Vương Miện (Trivia Wheel)'
                : lang === 'ja'
                  ? '6クラウン・トリビアホイール'
                  : lang === 'es'
                    ? 'Ruleta de las 6 Coronas'
                    : '6-Crown Trivia Wheel Arena',
            desc:
              lang === 'vi'
                ? 'Quay bánh xe 6 lĩnh vực + Ô Vương Miện Vàng, tích chuỗi 3 câu đúng để tranh Vương Miện và thu thập đủ 6 biểu tượng.'
                : 'Spin the 6-domain broadcast wheel, build a 3-answer charge to unlock Crown Battles, and collect all 6 domain crowns.',
            footerNote: lang === 'vi' ? '3 Tim Solo · 2P Pass & Play' : 'Solo 3 Hearts · 2P Pass & Play',
            ctaLabel: lang === 'vi' ? 'Quay Vương Miện' : 'Spin the Wheel',
            ctaIcon: <Crown className="w-3.5 h-3.5" />,
            onLaunch: onStartCrownWheel,
            keywords: 'crown wheel trivia crack 6 vuong mien quay banh xe 2p',
          },
          {
            id: 'online-mc',
            tab: 'party',
            accentBorder: 'border-sky-400/40',
            bgClass: 'bg-[#11203B]',
            tagColor: 'text-sky-300',
            btnClass: 'bg-sky-400 text-[#060D1C] hover:bg-sky-300',
            icon: <Users className="w-4 h-4" />,
            tag:
              lang === 'vi'
                ? 'Phòng Online · QR Phóng To & Xuất CSV'
                : 'Live Rooms · Projector QR & CSV',
            stat: (
              <span className="font-mono-num text-sky-300">
                {t.pvpDivisions[pvpDivision]} · {profile.pvpRating}
              </span>
            ),
            title:
              lang === 'vi'
                ? 'Đấu Trường Online & MC Lớp Học (QR)'
                : lang === 'ja'
                  ? 'オンライン対戦＆教室MC（QR対応）'
                  : lang === 'es'
                    ? 'Arena Online y Aula MC (QR)'
                    : 'Online Arena & Classroom MC (QR)',
            desc:
              lang === 'vi'
                ? 'Tạo phòng PvP 1v1, 2v2 Đội, MC Lớp Học có mã QR phóng to cho máy chiếu và tải bảng điểm CSV trực tiếp.'
                : 'Host 1v1 Ranked, 2v2 Team, or Classroom MC rooms with full-screen Projector QR join codes and live CSV scoreboards.',
            footerNote: 'WebSocket Live · Projector QR · CSV',
            ctaLabel: t.challengeFriends,
            ctaIcon: <Users className="w-3.5 h-3.5" />,
            onLaunch: onOpenMultiplayer,
            keywords: 'multiplayer online pvp 1v1 2v2 classroom mc qr csv phong ban be',
          },
          {
            id: 'buzzer-party',
            tab: 'party',
            accentBorder: 'border-rose-400/40',
            bgClass: 'bg-[#0E1A30]',
            tagColor: 'text-rose-300',
            btnClass: 'bg-rose-500 text-white hover:bg-rose-400',
            icon: <Bell className="w-4 h-4" />,
            tag:
              lang === 'vi'
                ? '2–4 Người · 1 Máy · Cảm Ứng & Q/P/Z/M'
                : '2–4P · 1 Device · Touch & Q/P/Z/M',
            stat: <span className="font-mono-num text-[#F2C964] font-semibold">Final ×2</span>,
            title:
              lang === 'vi'
                ? 'Đấu Bấm Chuông 2–4P (Couch Party)'
                : lang === 'ja'
                  ? '2〜4人 早押しパーティアリーナ'
                  : lang === 'es'
                    ? 'Fiesta de Timbres 2–4P'
                    : '2–4P Couch Party Buzzer',
            desc:
              lang === 'vi'
                ? 'Tụ tập bạn bè & gia đình bấm chuông giành quyền trả lời trong 8 giây, cướp điểm khi đối thủ sai và lật kèo Vòng Cuối.'
                : 'Gather friends on one screen — buzz first, answer in 8s, steal points on misses, and double up in the Final Round.',
            footerNote: 'Steal Mechanic · Winner Card PNG',
            ctaLabel: lang === 'vi' ? 'Mở Sàn Bấm Chuông' : 'Launch Buzzer',
            ctaIcon: <Bell className="w-3.5 h-3.5" />,
            onLaunch: onStartBuzzerParty,
            keywords: 'buzzer party couch 2p 3p 4p bam chuong gia dinh nhom',
          },
          {
            id: 'jeopardy-5x5',
            tab: 'party',
            accentBorder: 'border-violet-400/40',
            bgClass: 'bg-[#0E1A30]',
            tagColor: 'text-violet-300',
            btnClass: 'bg-violet-500 text-white hover:bg-violet-400',
            icon: <Grid3X3 className="w-4 h-4" />,
            tag:
              lang === 'vi'
                ? '5 Chủ đề × 5 Mức · AI & Pass & Play'
                : '5×5 Wager · Solo AI & Pass & Play',
            stat: (
              <span className="font-mono-num text-slate-300">
                Best: <strong className="text-[#F2C964]">{(profile.jeopardyBestScore ?? 0).toLocaleString()}</strong>
              </span>
            ),
            title:
              lang === 'vi'
                ? 'Đấu Trường Jeopardy 5×5 Cược Điểm'
                : '5×5 Jeopardy Wager Showdown',
            desc:
              lang === 'vi'
                ? 'Chọn ô 100–500 điểm, săn 2 Ô Daily Double cược tất tay và quyết đấu Vòng Cược Cuối với AI hoặc 2–4 người.'
                : 'Pick 100–500 pt tiles, uncover Daily Doubles, and wager big in the Final Showdown solo or 2–4P Pass & Play.',
            footerNote: '2 Daily Doubles · Final Wager',
            ctaLabel: lang === 'vi' ? 'Mở bảng 5×5' : 'Play Jeopardy',
            ctaIcon: <Grid3X3 className="w-3.5 h-3.5" />,
            onLaunch: onStartJeopardy,
            keywords: 'jeopardy 5x5 wager cuoc diem daily double pass play',
          },
          {
            id: 'battle-royale',
            tab: 'party',
            accentBorder: 'border-rose-400/35',
            bgClass: 'bg-[#0E1A30]',
            tagColor: 'text-rose-300',
            btnClass: 'bg-rose-500 text-white hover:bg-rose-400',
            icon: <Skull className="w-4 h-4" />,
            tag: '10P · 500 Gold',
            stat: (
              <span className="font-mono-num text-slate-300">
                ★ <strong className="text-rose-300">{profile.royaleWins}</strong>
              </span>
            ),
            title: t.royaleTitle,
            desc: t.royaleSubtitle,
            footerNote: t.royaleFillBotsNote,
            ctaLabel: t.royaleQuickBtn,
            ctaIcon: <Skull className="w-3.5 h-3.5" />,
            disabled: !isOnline,
            onLaunch: onStartInstantRoyale,
            keywords: 'battle royale 10p sinh ton loai truc tiep',
          },

          // TAB 3: CAMPAIGN & SHOWS
          {
            id: 'world-tour',
            tab: 'campaign',
            accentBorder: 'border-sky-400/45',
            bgClass: 'bg-[#11203B]',
            tagColor: 'text-sky-300',
            btnClass: 'bg-sky-400 text-[#060D1C] hover:bg-sky-300',
            icon: <Compass className="w-4 h-4" />,
            tag:
              lang === 'vi'
                ? 'Bản Đồ 10 Thành Phố · Phiêu Lưu'
                : 'Interactive World Map · 10 Stages',
            stat: (
              <span className="font-mono-num text-slate-300 inline-flex items-center gap-1">
                <Star className="w-3.5 h-3.5 fill-[#F2C964] text-[#F2C964]" />
                <strong className="text-[#F2C964]">{profile.worldTourStars ?? 0}/30</strong>
              </span>
            ),
            title:
              lang === 'vi'
                ? 'Du Hành Tri Thức Thế Giới (10 Chặng)'
                : '10-Stage World Tour Campaign',
            desc:
              lang === 'vi'
                ? 'Chu du từ Hà Nội, Tokyo, Cairo, Paris, New York tới Quỹ Đạo Vũ Trụ với luật chơi riêng từng chặng & săn 30 sao vàng.'
                : 'Journey from Hanoi, Tokyo, Cairo, Paris, and New York to Deep Space Orbit with unique stage rules & 30★ mastery.',
            footerNote: 'SVG Globe · Boss Orbit Stage',
            ctaLabel: lang === 'vi' ? 'Mở bản đồ' : 'Start Tour',
            ctaIcon: <Compass className="w-3.5 h-3.5" />,
            onLaunch: onStartWorldTour,
            keywords: 'world tour map 10 stages du hanh the gioi ban do chien dich',
          },
          {
            id: 'summit-arena',
            tab: 'campaign',
            accentBorder: 'border-amber-400/50',
            bgClass: 'bg-[#11203B]',
            tagColor: 'text-amber-300',
            btnClass: 'bg-[#E5B84B] text-[#060D1C] hover:bg-[#F2C964]',
            icon: <Mountain className="w-4 h-4" />,
            tag: w5.summitTag,
            stat: (
              <span className="font-mono-num text-slate-300">
                {w5.summitBest}: <strong className="text-[#F2C964]">{profile.summitBestScore ?? 0}</strong>
              </span>
            ),
            title: w5.summitTitle,
            desc: w5.summitDesc,
            footerNote: '4 Rounds · Hope Star ×2',
            ctaLabel: w5.summitBtn,
            ctaIcon: <Mountain className="w-3.5 h-3.5" />,
            onLaunch: onStartSummit,
            keywords: 'summit olympia 4 rounds duong len dinh ngoi sao hy vong',
          },
          {
            id: 'millionaire-cup',
            tab: 'campaign',
            accentBorder: 'border-[#E5B84B]/35',
            bgClass: 'bg-[#0E1A30]',
            tagColor: 'text-[#F2C964]',
            btnClass: 'bg-[#E5B84B] text-[#060D1C] hover:bg-[#F2C964]',
            icon: <Trophy className="w-4 h-4" />,
            tag: w4.cupTag,
            stat: (
              <span className="font-mono-num text-slate-300">
                <strong className="text-[#F2C964]">{profile.tournamentCups ?? 0}</strong> {w4.cupCount}
              </span>
            ),
            title: w4.cupTitle,
            desc: w4.cupDesc,
            footerNote: '+600 Gold · +220 XP',
            ctaLabel: w4.cupBtn,
            ctaIcon: <Trophy className="w-3.5 h-3.5" />,
            onLaunch: onStartTournament,
            keywords: 'cup tournament 8p bracket giai dau tu ket ban ket chung ket',
          },

          // TAB 4: STUDY & MOCK EXAM
          {
            id: 'mock-exam',
            tab: 'study',
            accentBorder: 'border-emerald-400/50',
            bgClass: 'bg-[#11203B]',
            tagColor: 'text-emerald-300',
            btnClass: 'bg-emerald-400 text-[#060D1C] hover:bg-emerald-300',
            icon: <GraduationCap className="w-4 h-4" />,
            tag:
              lang === 'vi'
                ? '10–50 Câu · Thang Điểm 10 · CSV & Chứng Nhận'
                : lang === 'ja'
                  ? '10〜50問・10点評価・CSV＆証明書'
                  : lang === 'es'
                    ? '10–50 Preguntas · Nota /10 · CSV y PNG'
                    : '10–50Q · 10-Pt Grade · CSV & PNG',
            stat: <span className="font-mono-num text-emerald-300 font-semibold">A+ / 10.0</span>,
            title:
              lang === 'vi'
                ? 'Phòng Thi Thử & Báo Cáo Điểm'
                : lang === 'ja'
                  ? '模擬試験ホール＆成績レポート'
                  : lang === 'es'
                    ? 'Sala de Examen Simulado y Reporte'
                    : 'Mock Exam Hall & Score Report',
            desc:
              lang === 'vi'
                ? 'Tạo đề thi 10–50 câu theo chủ đề, đồng hồ đếm ngược, bảng câu hỏi, gắn cờ xem lại, chấm thang 10 và tải bảng điểm CSV/PNG.'
                : 'Configure 10–50 question timed or untimed exams with answer-sheet navigation, review flags, category analytics & CSV/PNG reports.',
            footerNote: lang === 'vi' ? 'Gắn cờ · Chấm điểm tự động · Xuất CSV' : 'Review Flags · Auto-Grade · CSV Export',
            ctaLabel: lang === 'vi' ? 'Vào Phòng Thi' : 'Open Exam Hall',
            ctaIcon: <GraduationCap className="w-3.5 h-3.5" />,
            onLaunch: onStartMockExam,
            keywords: 'mock exam test thi thu de thi bao cao diem csv chung nhan hoc tap',
          },
          {
            id: 'notes-to-quiz-ai',
            tab: 'study',
            accentBorder: 'border-cyan-400/50',
            bgClass: 'bg-[#11203B]',
            tagColor: 'text-cyan-300',
            btnClass: 'bg-cyan-400 text-[#060D1C] hover:bg-cyan-300',
            icon: <FileText className="w-4 h-4" />,
            tag:
              lang === 'vi'
                ? 'Tải .txt / .md / .csv · Tạo 5–15 Câu AI'
                : 'Upload .txt / .md / .csv · 5–15 AI Questions',
            stat: <span className="font-mono-num text-cyan-300 font-semibold">AI Studio</span>,
            title:
              lang === 'vi'
                ? 'Tạo Bộ Đề Từ Tài Liệu & Ghi Chú AI'
                : lang === 'ja'
                  ? 'ノート・資料からAI問題自動生成'
                  : lang === 'es'
                    ? 'Notas y Archivos → Quiz con IA'
                    : 'Notes & File → Quiz AI Generator',
            desc:
              lang === 'vi'
                ? 'Dán bài giảng hoặc tải tệp .txt / .md / .csv (tối đa 16.000 ký tự) để AI biến thành bộ câu hỏi trắc nghiệm chơi ngay!'
                : 'Paste lecture notes or upload .txt / .md / .csv files (up to 16,000 chars) to auto-generate playable quizzes with explanations.',
            footerNote: 'Solo 15 · Mock Exam · Classroom MC',
            ctaLabel: lang === 'vi' ? 'Tạo Đề Ngay' : 'Import Notes',
            ctaIcon: <Sparkles className="w-3.5 h-3.5" />,
            onLaunch: onOpenNotesToQuiz,
            keywords: 'notes file upload txt md csv ai quiz tai lieu bai giang ghi chu',
          },
          {
            id: 'study-notebook',
            tab: 'study',
            accentBorder: 'border-[#E5B84B]/35',
            bgClass: 'bg-[#0E1A30]',
            tagColor: 'text-[#F2C964]',
            btnClass: 'bg-[#E5B84B] text-[#060D1C] hover:bg-[#F2C964]',
            icon: <BookOpenCheck className="w-4 h-4" />,
            tag: 'Flashcards SRS · AI Coach',
            stat: (
              <span className="font-mono-num text-[#F2C964] font-semibold">
                {wrongAnswersCount} {lang === 'vi' ? 'câu sai' : 'notes'}
              </span>
            ),
            title: t.studyTitle,
            desc:
              lang === 'vi'
                ? 'Ôn lại toàn bộ câu trả lời sai, lật thẻ Flashcard ghi nhớ ngắt quãng và nhờ AI Coach tạo bộ đề củng cố điểm yếu.'
                : 'Review missed questions, drill Spaced-Repetition Flashcards, and generate custom AI Study Coach practice sets.',
            footerNote: 'SRS Flashcards · AI Study Coach',
            ctaLabel: lang === 'vi' ? 'Mở Sổ Tay' : 'Open Notebook',
            ctaIcon: <BookOpenCheck className="w-3.5 h-3.5" />,
            onLaunch: onOpenStudyNotebook,
            keywords: 'study notebook flashcard srs so tay on tap cau sai ai coach',
          },
          {
            id: 'iq-radar',
            tab: 'study',
            accentBorder: 'border-sky-400/35',
            bgClass: 'bg-[#0E1A30]',
            tagColor: 'text-sky-300',
            btnClass: 'bg-sky-400 text-[#060D1C] hover:bg-sky-300',
            icon: <Brain className="w-4 h-4" />,
            tag: lang === 'vi' ? 'Biểu Đồ 8 Lĩnh Vực' : '8-Domain Mastery Chart',
            stat: <span className="font-mono-num text-sky-300">8 Axes</span>,
            title: lang === 'vi' ? 'Radar IQ 8 Trục & Luyện Điểm Yếu' : '8-Axis Arena IQ Radar',
            desc:
              lang === 'vi'
                ? 'Phân tích tỷ lệ chính xác trên 8 chuyên ngành (Khoa học, Lịch sử, Địa lý...) và bấm 1 chạm luyện ngay chủ đề yếu nhất.'
                : 'Visualize accuracy across 8 knowledge domains and launch targeted 10-question drills on your weakest topic.',
            footerNote: lang === 'vi' ? 'Phân tích trực quan · Luyện nhanh' : 'Visual Analytics · 1-Click Drill',
            ctaLabel: lang === 'vi' ? 'Xem Radar IQ' : 'View IQ Radar',
            ctaIcon: <Brain className="w-3.5 h-3.5" />,
            onLaunch: onOpenIqRadar,
            keywords: 'radar iq 8 truc phan tich thong ke diem yeu',
          },
          {
            id: 'match-history',
            tab: 'study',
            accentBorder: 'border-white/15',
            bgClass: 'bg-[#0E1A30]',
            tagColor: 'text-sky-300',
            btnClass: 'bg-white/10 text-white hover:bg-white/20',
            icon: <History className="w-4 h-4" />,
            tag: lang === 'vi' ? 'Nhật Ký Đấu Trí' : 'Career Match Log',
            stat: <span className="font-mono-num text-sky-300">{matchHistoryCount}</span>,
            title: w3.historyTitle,
            desc: `${matchHistoryCount} ${w3.historySub}`,
            footerNote: 'Filter by Mode · Accuracy Trend',
            ctaLabel: lang === 'vi' ? 'Xem Lịch Sử' : 'View History',
            ctaIcon: <History className="w-3.5 h-3.5" />,
            onLaunch: onOpenMatchHistory,
            keywords: 'history stats lich su dau thong ke',
          },
          {
            id: 'victory-card',
            tab: 'study',
            accentBorder: 'border-white/15',
            bgClass: 'bg-[#0E1A30]',
            tagColor: 'text-emerald-300',
            btnClass: 'bg-white/10 text-white hover:bg-white/20',
            icon: <Share2 className="w-4 h-4" />,
            tag: '1200×630 HD PNG',
            stat: (
              <span className="font-mono-num text-emerald-300">
                {profile.achievements.length}/{ACHIEVEMENTS.length}
              </span>
            ),
            title: w3.victoryTitle,
            desc: w3.victorySub,
            footerNote: frameStyle.label[lang],
            ctaLabel: lang === 'vi' ? 'Tạo Thẻ PNG' : 'Export PNG',
            ctaIcon: <Share2 className="w-3.5 h-3.5" />,
            onLaunch: onOpenVictoryCard,
            keywords: 'victory card png share the chien tich anh',
          },
          {
            id: 'trophy-rewards',
            tab: 'study',
            accentBorder: 'border-white/15',
            bgClass: 'bg-[#0E1A30]',
            tagColor: 'text-violet-300',
            btnClass: 'bg-white/10 text-white hover:bg-white/20',
            icon: <Award className="w-4 h-4" />,
            tag: `${profile.achievements.length}/${ACHIEVEMENTS.length} · Lv.${seasonLevel}`,
            stat: <span className="font-mono-num text-[#F2C964]">{profile.goldCoins.toLocaleString()} G</span>,
            title: lang === 'vi' ? 'Tủ Cúp & Cửa Hàng Vật Phẩm' : 'Trophy Case & Armory',
            desc:
              lang === 'vi'
                ? 'Chiêm ngưỡng toàn bộ cúp vô địch, thành tựu đã mở khóa và dùng Vàng mua khung Avatar, giao diện trường quay.'
                : 'Inspect your earned trophies and spend Gold on strategic lifelines, avatar frames, and studio themes.',
            footerNote: w3.openPass,
            ctaLabel: lang === 'vi' ? 'Mở Tủ Cúp' : 'Open Trophies',
            ctaIcon: <Trophy className="w-3.5 h-3.5" />,
            onLaunch: onOpenTrophyCase,
            keywords: 'trophy case achievements rewards shop tu cup cua hang vang',
          },
          {
            id: 'audio-flashcards',
            tab: 'study',
            accentBorder: 'border-emerald-400/45',
            bgClass: 'bg-[#11203B]',
            tagColor: 'text-emerald-300',
            btnClass: 'bg-emerald-400 text-[#060D1C] hover:bg-emerald-300',
            icon: <Headphones className="w-4 h-4" />,
            tag:
              lang === 'vi'
                ? 'Chế Độ Podcast · Đếm Ngược Tự Lật Thẻ'
                : 'Hands-Free Podcast · Auto-Flip SRS',
            stat: (
              <span className="font-mono-num text-emerald-300">3s · 4s · 6s</span>
            ),
            title:
              lang === 'vi'
                ? 'Nghe Ôn Flashcard Rảnh Tay'
                : lang === 'ja'
                  ? 'ハンズフリー音声フラッシュカード'
                  : lang === 'es'
                    ? 'Flashcards de Audio Manos Libres'
                    : 'Hands-Free Audio Flashcards',
            desc:
              lang === 'vi'
                ? 'Tự động đọc câu hỏi qua loa/tai nghe, đếm ngược suy nghĩ rồi tự lật đọc đáp án & giải thích. Học mọi lúc 100% Offline.'
                : 'Auto-speaks each question, counts down think time, then flips and reads the answer & explanation completely hands-free.',
            footerNote: 'Works with AI Notes & All Offline Packs',
            ctaLabel: lang === 'vi' ? 'Bắt Đầu Nghe' : 'Start Listening',
            ctaIcon: <Headphones className="w-3.5 h-3.5" />,
            onLaunch: onOpenAudioFlashcards,
            keywords: 'audio flashcard podcast nghe on ranh tay voice srs hoc',
          },
        ];

        const QUICK_IDS = new Set([
          'blitz-60',
          'visual-blitz',
          'truefalse',
          'wordle',
          'chronology',
          'connections',
          'triathlon',
        ]);
        const DEEP_IDS = new Set([
          'solo-classic',
          'spire',
          'world-tour',
          'jeopardy-board',
          'wager-gauntlet',
          'five-clue-mystery',
          'crown-wheel',
          'boss-battle',
          'tournament-cup',
          'endless-survival',
          'summit-climb',
        ]);

        const matchesGoal = (m: ModeCardItem) => {
          if (goalFilter === 'all') return true;
          if (goalFilter === 'quick') return QUICK_IDS.has(m.id);
          if (goalFilter === 'deep') return DEEP_IDS.has(m.id);
          if (goalFilter === 'study') return m.tab === 'study';
          if (goalFilter === 'party') return m.tab === 'party' || m.id === 'truefalse' || m.id === 'crown-wheel' || m.id === 'five-clue-mystery';
          return true;
        };

        const qLower = modeQuery.trim().toLowerCase();
        const visibleModes = qLower
          ? allModes.filter(
              (m) =>
                m.title.toLowerCase().includes(qLower) ||
                m.desc.toLowerCase().includes(qLower) ||
                m.tag.toLowerCase().includes(qLower) ||
                m.keywords.includes(qLower)
            )
          : goalFilter !== 'all'
            ? allModes.filter(matchesGoal)
            : allModes.filter((m) => m.tab === hubTab);

        const goalFilterOptions: { id: 'all' | 'quick' | 'deep' | 'study' | 'party'; label: string }[] = [
          { id: 'all', label: lang === 'vi' ? 'Theo nhóm' : lang === 'ja' ? 'カテゴリ別' : lang === 'es' ? 'Por grupo' : 'By Category' },
          { id: 'quick', label: lang === 'vi' ? 'Đấu nhanh 1–2p' : lang === 'ja' ? '短時間 1〜2分' : lang === 'es' ? 'Rápido 1–2m' : 'Quick 1–2 min' },
          { id: 'deep', label: lang === 'vi' ? 'Thử thách dài' : lang === 'ja' ? 'じっくり挑戦' : lang === 'es' ? 'Reto largo' : 'Deep Challenge' },
          { id: 'study', label: lang === 'vi' ? 'Học & Ôn thi' : lang === 'ja' ? '学習・模試' : lang === 'es' ? 'Estudio y Examen' : 'Study & Exams' },
          { id: 'party', label: lang === 'vi' ? 'Chơi 2+ người' : lang === 'ja' ? '2人以上対戦' : lang === 'es' ? '2+ Jugadores' : '2+ Players' },
        ];

        const handleSurpriseMe = () => {
          const playable = allModes.filter((m) => !m.disabled);
          if (playable.length === 0) return;
          const pick = playable[Math.floor(Math.random() * playable.length)];
          soundEngine.playSelect();
          pick.onLaunch();
        };

        // Today's Spotlight rotation
        const daySeed = todayKey.split('').reduce((acc, ch) => acc + ch.charCodeAt(0), 0);
        const spotlightPool = [
          {
            label:
              lang === 'vi'
                ? 'Tiêu điểm mới · Sàn Cược Trí Tuệ 7 Vòng — Cược 10% đến ALL-IN 100%!'
                : "New Spotlight · 7-Round All-In Wager Gauntlet — Risk 10% to 100% Chips!",
            cta: lang === 'vi' ? 'Vào sàn cược' : 'Enter Gauntlet',
            action: onStartWager,
          },
          {
            label:
              lang === 'vi'
                ? 'Tiêu điểm mới · Lật 5 Dữ Kiện (1P Solo & 2P Pass & Play) — Đoán sớm nhận 500đ!'
                : "New Spotlight · 5-Clue Mystery Arena (1P & 2P) — Solve early for 500 pts!",
            cta: lang === 'vi' ? 'Phá án ngay' : 'Play Mystery',
            action: onStartMystery,
          },
          {
            label:
              lang === 'vi'
                ? 'Tiêu điểm hôm nay · Vòng Quay 6 Vương Miện (1P & 2P Đổi Lượt)'
                : "Today's Spotlight · 6-Crown Trivia Wheel (1P Solo & 2P Pass & Play)",
            cta: lang === 'vi' ? 'Chơi ngay' : 'Play Now',
            action: onStartCrownWheel,
          },
          {
            label:
              lang === 'vi'
                ? 'Tiêu điểm hôm nay · Phòng Thi Thử 10–50 Câu & Chấm Thang Điểm 10'
                : "Today's Spotlight · Mock Exam Hall with 10-Point Grade & CSV Report",
            cta: lang === 'vi' ? 'Thử sức' : 'Start Exam',
            action: onStartMockExam,
          },
        ];
        const spotlight = hasFreeWheelSpin
          ? {
              label:
                lang === 'vi'
                  ? 'Ưu đãi hôm nay · Bạn còn 1 lượt quay Vòng Quay Trường Quay miễn phí!'
                  : "Today's Bonus · Your free Daily Studio Wheel spin is ready!",
              cta: lang === 'vi' ? 'Quay miễn phí' : 'Spin Free',
              action: onOpenWheel,
            }
          : spotlightPool[daySeed % spotlightPool.length];

        const pinnedModesList = pinnedModeIds
          .map((pid) => allModes.find((m) => m.id === pid || (pid === 'solo' && m.id === 'solo-classic')))
          .filter((m): m is ModeCardItem => Boolean(m));

        const recentModesList = recentModeIds
          .map((rid) => allModes.find((m) => m.id === rid || (rid === 'play' && m.id === 'solo-classic') || (rid === 'exam' && m.id === 'mock-exam') || (rid === 'blitz' && m.id === 'blitz-60') || (rid === 'visualblitz' && m.id === 'visual-blitz') || (rid === 'wager' && m.id === 'wager-gauntlet') || (rid === 'mystery' && m.id === 'five-clue-mystery') || (rid === 'crownwheel' && m.id === 'crown-wheel') || (rid === 'worldtour' && m.id === 'world-tour') || (rid === 'jeopardy' && m.id === 'jeopardy-board') || (rid === 'buzzer' && m.id === 'buzzer-party')))
          .filter((m): m is ModeCardItem => Boolean(m));

        return (
          <section className="space-y-3 sm:space-y-4">
            {/* Pinned Favorites + Recently Played + Surprise Me + Quick Launcher */}
            <div className="rounded-2xl bg-[#0C1832] border border-white/10 px-3 sm:px-4 py-2.5 sm:py-3 space-y-2">
              <div className="flex flex-col sm:flex-row sm:flex-wrap sm:items-center justify-between gap-2 sm:gap-3">
                <div className="flex flex-nowrap overflow-x-auto no-scrollbar sm:flex-wrap items-center gap-1.5 sm:gap-2 min-w-0">
                  <span className="inline-flex items-center gap-1 text-[11px] sm:text-xs font-bold uppercase tracking-wider text-amber-300 shrink-0">
                    <Pin className="w-3.5 h-3.5" />
                    {lang === 'vi' ? 'Ghim' : 'Pinned'}:
                  </span>
                  {pinnedModesList.length === 0 ? (
                    <span className="text-xs text-slate-400 truncate">
                      {lang === 'vi'
                        ? 'Bấm ghim trên thẻ để tạo lối tắt'
                        : 'Tap pin on any card for shortcuts'}
                    </span>
                  ) : (
                    pinnedModesList.map((m) => (
                      <button
                        key={m.id}
                        type="button"
                        onClick={() => {
                          soundEngine.playClick();
                          m.onLaunch();
                        }}
                        className="min-h-[32px] sm:min-h-[34px] px-2.5 sm:px-3 rounded-xl border border-white/12 bg-slate-900/80 hover:border-amber-400/50 hover:text-amber-200 text-xs font-semibold text-slate-100 inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 transition"
                      >
                        <span className={m.tagColor}>{m.icon}</span>
                        <span className="max-w-[125px] sm:max-w-[140px] truncate">{m.title}</span>
                      </button>
                    ))
                  )}
                </div>

                <div className="flex flex-nowrap overflow-x-auto no-scrollbar sm:flex-wrap items-center gap-1.5 sm:gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={handleSurpriseMe}
                    className="min-h-[34px] sm:min-h-[36px] px-2.5 sm:px-3 rounded-xl border border-violet-400/40 bg-violet-500/15 text-violet-200 hover:bg-violet-500/25 text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 transition"
                  >
                    <Shuffle className="w-3.5 h-3.5" />
                    <span>
                      {lang === 'vi'
                        ? 'Ngẫu nhiên'
                        : lang === 'ja'
                          ? 'おまかせ'
                          : lang === 'es'
                            ? 'Aleatorio'
                            : 'Surprise Me'}
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      soundEngine.playClick();
                      onOpenQuickLauncher();
                    }}
                    className="min-h-[34px] sm:min-h-[36px] px-2.5 sm:px-3 rounded-xl border border-amber-400/35 bg-amber-400/10 text-amber-200 hover:bg-amber-400/20 text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 transition"
                  >
                    <Search className="w-3.5 h-3.5" />
                    <span>{lang === 'vi' ? 'Mở nhanh' : 'Launcher'}</span>
                    <kbd className="font-mono-num hidden sm:inline rounded bg-slate-950/70 px-1.5 py-0.5 text-[10px] text-amber-300">
                      Ctrl+K
                    </kbd>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      soundEngine.playClick();
                      onOpenSettingsBackup();
                    }}
                    className="hidden sm:inline-flex min-h-[36px] px-3 rounded-xl border border-cyan-400/35 bg-cyan-500/10 text-cyan-200 hover:bg-cyan-500/20 text-xs font-semibold items-center gap-1.5 whitespace-nowrap shrink-0 transition"
                  >
                    <Sliders className="w-3.5 h-3.5" />
                    <span>{lang === 'vi' ? 'Âm lượng & Sao lưu' : 'Mixer & Backup'}</span>
                  </button>
                </div>
              </div>

              {recentModesList.length > 0 && (
                <div className="flex flex-nowrap overflow-x-auto no-scrollbar sm:flex-wrap items-center gap-1.5 sm:gap-2 pt-2 border-t border-white/8">
                  <span className="inline-flex items-center gap-1 text-[11px] font-bold uppercase tracking-wider text-sky-300 shrink-0">
                    <History className="w-3.5 h-3.5" />
                    {lang === 'vi' ? 'Vừa chơi' : lang === 'ja' ? '最近プレイ' : lang === 'es' ? 'Recientes' : 'Recent'}:
                  </span>
                  {recentModesList.map((m) => (
                    <button
                      key={`recent-${m.id}`}
                      type="button"
                      onClick={() => {
                        soundEngine.playClick();
                        m.onLaunch();
                      }}
                      className="min-h-[30px] sm:min-h-[32px] px-2.5 rounded-lg border border-sky-400/25 bg-sky-500/10 hover:border-sky-300/60 text-xs font-medium text-sky-100 inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 transition"
                    >
                      <span className={m.tagColor}>{m.icon}</span>
                      <span className="max-w-[125px] sm:max-w-[140px] truncate">{m.title}</span>
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Today's Spotlight Strip */}
            <div className="rounded-2xl bg-[#11203B] border border-[#E5B84B]/30 px-3.5 sm:px-4 py-2.5 sm:py-3 flex items-center justify-between gap-2.5 sm:gap-3">
              <div className="flex items-center gap-2 text-xs sm:text-sm text-slate-200 min-w-0">
                <Sparkles className="w-4 h-4 text-[#F2C964] shrink-0" />
                <span className="font-medium truncate">{spotlight.label}</span>
              </div>
              <button
                type="button"
                onClick={spotlight.action}
                className="min-h-[34px] sm:min-h-[36px] px-3 sm:px-4 rounded-xl bg-[#E5B84B] text-[#060D1C] font-bold text-xs hover:bg-[#F2C964] transition-colors whitespace-nowrap shrink-0"
              >
                {spotlight.cta}
              </button>
            </div>

            {/* Goal-Based Play Style Filter Strip — Single row scroll on mobile */}
            <div className="flex flex-nowrap overflow-x-auto no-scrollbar sm:flex-wrap items-center gap-1.5 -mx-1 px-1 pb-0.5">
              {goalFilterOptions.map((opt) => {
                const active = !qLower && goalFilter === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => {
                      soundEngine.playClick();
                      setModeQuery('');
                      setGoalFilter(opt.id);
                    }}
                    className={`min-h-[34px] sm:min-h-[36px] px-2.5 sm:px-3 rounded-xl border text-xs font-semibold transition whitespace-nowrap shrink-0 ${
                      active
                        ? 'border-[#E5B84B] bg-[#E5B84B]/20 text-[#F8E2A0]'
                        : 'border-white/10 bg-[#0E1A30] text-slate-300 hover:border-white/25 hover:text-white'
                    }`}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>

            {/* 4-Tab Segmented Explorer Header + Quick Mode Search */}
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-2.5 sm:gap-3">
              <div
                className="flex flex-nowrap overflow-x-auto no-scrollbar sm:flex-wrap items-center gap-1 p-1 rounded-xl bg-[#0E1A30] border border-white/10"
                role="tablist"
                aria-label="Arena Mode Categories"
              >
                {tabDefs.map((tab) => {
                  const active = !qLower && goalFilter === 'all' && hubTab === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={() => {
                        soundEngine.playClick();
                        setModeQuery('');
                        setGoalFilter('all');
                        setHubTab(tab.id);
                      }}
                      className={`min-h-[38px] sm:min-h-[40px] px-3 sm:px-3.5 rounded-lg text-xs font-semibold transition-colors inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 ${
                        active
                          ? 'bg-[#E5B84B] text-[#060D1C]'
                          : 'text-slate-300 hover:text-white'
                      }`}
                    >
                      <span>{tab.label}</span>
                      <span
                        className={`font-mono-num text-[11px] ${
                          active ? 'text-[#060D1C]/75' : 'text-slate-500'
                        }`}
                      >
                        {tab.count}
                      </span>
                    </button>
                  );
                })}
              </div>

              {/* Quick Mode Search */}
              <div className="relative w-full lg:w-72 shrink-0">
                <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  value={modeQuery}
                  onChange={(e) => setModeQuery(e.target.value)}
                  placeholder={
                    lang === 'vi'
                      ? 'Tìm nhanh chế độ (4x4, Triathlon, QR...)'
                      : lang === 'ja'
                        ? 'モードを検索 (4x4、模試、QR...)'
                        : lang === 'es'
                          ? 'Buscar modo (4x4, Triatlón, QR...)'
                          : 'Quick search modes (4x4, Triathlon, QR...)'
                  }
                  className="w-full min-h-[40px] sm:min-h-[42px] pl-10 pr-9 rounded-xl bg-[#0E1A30] border border-white/12 text-xs text-white placeholder:text-slate-500 focus:outline-none focus:border-[#E5B84B]/60"
                />
                {modeQuery && (
                  <button
                    type="button"
                    onClick={() => setModeQuery('')}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white p-1"
                    aria-label="Clear search"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            </div>

            {/* Active Tab / Filtered Mode Cards Grid */}
            {visibleModes.length === 0 ? (
              <div className="rounded-2xl bg-[#0E1A30] border border-white/10 p-6 sm:p-8 text-center space-y-3">
                <p className="text-sm text-slate-300">
                  {lang === 'vi'
                    ? `Không tìm thấy chế độ phù hợp với "${modeQuery}".`
                    : `No modes match "${modeQuery}".`}
                </p>
                <button
                  type="button"
                  onClick={() => setModeQuery('')}
                  className="min-h-[38px] px-4 rounded-xl bg-[#E5B84B] text-[#060D1C] font-bold text-xs"
                >
                  {lang === 'vi' ? 'Xóa bộ lọc' : 'Clear filter'}
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-5 items-stretch">
                {visibleModes.map((item) => {
                  const pinKey = item.id === 'solo-classic' ? 'solo' : item.id;
                  const isPinned = pinnedModeIds.includes(pinKey);
                  return (
                    <div
                      key={item.id}
                      className={`rounded-2xl ${item.bgClass} border ${item.accentBorder} p-3.5 sm:p-5 flex flex-col justify-between gap-3 sm:gap-4`}
                    >
                      <div className="space-y-1.5 sm:space-y-2">
                        <div className="flex items-center justify-between gap-2 text-[11px] sm:text-xs">
                          <span className={`font-semibold ${item.tagColor} inline-flex items-center gap-1.5 min-w-0 truncate`}>
                            <span className="shrink-0">{item.icon}</span>
                            <span className="truncate">{item.tag}</span>
                          </span>
                          <div className="flex items-center gap-1.5 shrink-0">
                            <span>{item.stat}</span>
                            <button
                              type="button"
                              onClick={() => onTogglePinMode(pinKey)}
                              title={isPinned ? 'Unpin' : 'Pin to top bar'}
                              aria-label={isPinned ? 'Unpin mode' : 'Pin mode'}
                              className={`flex h-7 w-7 items-center justify-center rounded-lg border transition ${
                                isPinned
                                  ? 'border-amber-400/50 bg-amber-400/20 text-amber-300'
                                  : 'border-white/10 bg-white/5 text-slate-400 hover:text-white'
                              }`}
                            >
                              <Pin className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                        <h2 className="font-display font-bold text-sm sm:text-lg text-white leading-snug">
                          {item.title}
                        </h2>
                        <p className="text-xs text-slate-300 leading-relaxed line-clamp-2 sm:line-clamp-none">
                          {item.desc}
                        </p>
                      </div>
                      <div className="flex items-center justify-between gap-2.5 sm:gap-3 pt-2 border-t border-white/8">
                        <span className="text-[11px] text-slate-400 font-mono-num truncate">
                          {item.footerNote}
                        </span>
                        <button
                          type="button"
                          disabled={item.disabled}
                          onClick={item.onLaunch}
                          className={`min-h-[38px] sm:min-h-[40px] px-3.5 sm:px-4 rounded-xl font-bold text-xs transition-colors inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 disabled:opacity-40 ${item.btnClass}`}
                        >
                          {item.ctaIcon}
                          <span>{item.ctaLabel}</span>
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </section>
        );
      })()}

      {/* 12-Week Study Heatmap + Due SRS Shortcut */}
      <StudyHeatmapCard
        lang={lang}
        heatmap={studyHeatmap}
        dueSrsCount={dueSrsCount}
        pomodoroSessions={pomodoroSessions}
        onOpenFlashcards={onOpenAudioFlashcards}
      />

      {/* Daily Quests + Season Pass Quick Strip */}
      <section className="rounded-2xl bg-[#0E1A30] border border-white/10 p-4 sm:p-6 space-y-4 sm:space-y-5">
        <div className="flex flex-col sm:flex-row sm:flex-wrap sm:items-center justify-between gap-3 sm:gap-4 pb-3.5 sm:pb-4 border-b border-white/10">
          <div className="space-y-0.5 sm:space-y-1">
            <h2 className="font-display font-bold text-base sm:text-lg text-white flex items-center gap-2">
              <CheckCircle2 className="w-5 h-5 text-[#E5B84B]" />
              {w3.questsTitle}
            </h2>
            <p className="text-xs text-slate-400">{w3.questsSub}</p>
          </div>

          <div className="flex flex-nowrap overflow-x-auto no-scrollbar sm:flex-wrap items-center gap-2 -mx-1 px-1 pb-0.5">
            <button
              type="button"
              onClick={onOpenWheel}
              className={`min-h-[38px] sm:min-h-[40px] px-3 sm:px-4 rounded-xl text-xs font-bold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-colors ${
                hasFreeWheelSpin
                  ? 'bg-[#E5B84B] text-[#060D1C] hover:bg-[#F2C964]'
                  : 'bg-[#060D1C] border border-[#E5B84B]/40 text-[#F2C964] hover:border-[#E5B84B]'
              }`}
            >
              <Gift className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
              <span>
                {lang === 'vi'
                  ? hasFreeWheelSpin
                    ? 'Vòng Quay (Free!)'
                    : 'Vòng Quay'
                  : hasFreeWheelSpin
                    ? 'Daily Wheel (Free!)'
                    : 'Studio Wheel'}
              </span>
            </button>
            <button
              type="button"
              onClick={onOpenIqRadar}
              className="min-h-[38px] sm:min-h-[40px] px-3 sm:px-4 rounded-xl bg-[#060D1C] border border-sky-400/40 text-xs font-semibold text-sky-300 hover:border-sky-300 inline-flex items-center gap-1.5 whitespace-nowrap shrink-0"
            >
              <Brain className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
              <span>{lang === 'vi' ? 'Radar IQ' : 'IQ Radar'}</span>
            </button>
            <button
              type="button"
              onClick={onOpenTrophyCase}
              className="min-h-[38px] sm:min-h-[40px] px-3 sm:px-4 rounded-xl bg-[#060D1C] border border-amber-400/40 text-xs font-semibold text-[#F2C964] hover:border-[#E5B84B] inline-flex items-center gap-1.5 whitespace-nowrap shrink-0"
            >
              <Trophy className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
              <span>{lang === 'vi' ? 'Tủ Cúp' : 'Trophy Case'}</span>
            </button>
            <button
              onClick={onOpenRewards}
              className="min-h-[38px] sm:min-h-[40px] px-3 sm:px-4 rounded-xl bg-[#060D1C] border border-[#E5B84B]/40 text-xs font-semibold text-[#F2C964] hover:border-[#E5B84B] inline-flex items-center gap-1.5 whitespace-nowrap shrink-0"
            >
              <Crown className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
              <span>
                {w3.seasonPassLabel} · Lv.{seasonLevel}/15
              </span>
            </button>
          </div>
        </div>

        {/* Season Pass Mini Bar */}
        <div className="space-y-1.5">
          <div className="flex items-center justify-between gap-2 text-[11px] sm:text-xs text-slate-400 font-mono-num">
            <span className="truncate">
              {activeTitle ? `${activeTitle} · ` : ''}Season Lv.{seasonLevel}
            </span>
            <span className="shrink-0">
              {(profile.seasonXp ?? 0).toLocaleString()} / {(15 * XP_PER_SEASON_LEVEL).toLocaleString()} XP
              <span className="hidden sm:inline"> (Next: {nextTierXp} XP)</span>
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
        <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5 sm:gap-3.5">
          {todaysQuests.map((quest) => {
            const currentVal = Math.min(quest.target, dailyQuests.progress[quest.id] ?? 0);
            const pct = Math.min(100, Math.round((currentVal / quest.target) * 100));
            const isClaimed = dailyQuests.claimedIds.includes(quest.id);
            const canClaim = currentVal >= quest.target && !isClaimed;

            return (
              <div
                key={quest.id}
                className={`rounded-xl border p-3.5 sm:p-4 flex flex-col justify-between gap-2.5 sm:gap-3 ${
                  isClaimed
                    ? 'bg-emerald-950/20 border-emerald-500/30'
                    : canClaim
                      ? 'bg-[#132340] border-[#E5B84B]/60'
                      : 'bg-[#060D1C] border-white/10'
                }`}
              >
                <div className="space-y-1.5 sm:space-y-2">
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

        {/* Weekly Mastery Goal Tracker (30 / 60 / 100 Questions) */}
        <div className="rounded-xl bg-[#060D1C] border border-white/10 p-3.5 sm:p-4 space-y-2.5 sm:space-y-3">
          <div className="flex items-center justify-between gap-2">
            <div className="text-xs font-semibold text-white flex items-center gap-1.5 min-w-0 truncate">
              <Trophy className="w-4 h-4 text-[#E5B84B] shrink-0" />
              <span className="truncate">
                {lang === 'vi'
                  ? `Mục Tiêu Tuần (${weeklyGoal.weekKey})`
                  : lang === 'ja'
                    ? `週間マスター目標 (${weeklyGoal.weekKey})`
                    : lang === 'es'
                      ? `Meta Semanal (${weeklyGoal.weekKey})`
                      : `Weekly Mastery Goal (${weeklyGoal.weekKey})`}
              </span>
            </div>
            <span className="font-mono-num text-xs text-[#F2C964] font-bold shrink-0">
              {Math.min(100, weeklyGoal.answeredCount)}/100 Q
            </span>
          </div>

          <div className="h-2 rounded-full bg-white/10 overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-emerald-400 to-[#E5B84B] transition-all duration-300"
              style={{ width: `${Math.min(100, weeklyGoal.answeredCount)}%` }}
            />
          </div>

          <div className="grid grid-cols-3 gap-1.5 sm:gap-2">
            {(
              [
                { target: 30 as const, reward: '+200G' },
                { target: 60 as const, reward: '+400G' },
                { target: 100 as const, reward: '+800G · +150 XP' },
              ]
            ).map((tier) => {
              const claimed = weeklyGoal.claimedTiers.includes(tier.target);
              const ready = weeklyGoal.answeredCount >= tier.target && !claimed;
              return (
                <button
                  key={tier.target}
                  type="button"
                  disabled={!ready}
                  onClick={() => onClaimWeeklyGoalTier(tier.target)}
                  className={`min-h-[38px] px-1.5 sm:px-2.5 py-1.5 rounded-lg border text-center transition-colors ${
                    claimed
                      ? 'bg-emerald-950/40 border-emerald-500/35 text-emerald-300 cursor-default'
                      : ready
                        ? 'bg-[#E5B84B] border-[#E5B84B] text-[#060D1C] font-bold hover:bg-[#F2C964]'
                        : 'bg-[#0E1A30] border-white/10 text-slate-400 cursor-not-allowed'
                  }`}
                >
                  <div className="font-mono-num text-[11px] font-bold">
                    {tier.target}Q {claimed ? '✓' : ''}
                  </div>
                  <div className="font-mono-num text-[10px] opacity-85 truncate">{tier.reward}</div>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Full-width 4-Column Player Summary Strip */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-4">
        <div className="rounded-2xl bg-[#0E1A30] border border-white/10 p-3.5 sm:p-5">
          <div className="text-[11px] sm:text-xs text-slate-400">{t.scoreCol}</div>
          <div className="mt-1 sm:mt-2 font-mono-num text-base sm:text-2xl font-bold text-[#F2C964] truncate">
            {formatBestScore(profile.bestScore, lang)}
          </div>
        </div>
        <div className="rounded-2xl bg-[#0E1A30] border border-white/10 p-3.5 sm:p-5">
          <div className="text-[11px] sm:text-xs text-slate-400">{t.highestReached}</div>
          <div className="mt-1 sm:mt-2 font-mono-num text-base sm:text-2xl font-bold text-white">
            {profile.highestLevel} / 15
          </div>
        </div>
        <div className="rounded-2xl bg-[#0E1A30] border border-white/10 p-3.5 sm:p-5">
          <div className="text-[11px] sm:text-xs text-slate-400 flex items-center gap-1">
            <Swords className="w-3.5 h-3.5 text-[#E5B84B] shrink-0" />
            <span className="truncate">{t.rankedMatchTag}</span>
          </div>
          <div className="mt-1 sm:mt-2 font-mono-num text-sm sm:text-xl font-bold text-sky-300 truncate">
            {t.pvpDivisions[pvpDivision]} · {profile.pvpRating}
          </div>
        </div>
        <div className="rounded-2xl bg-[#0E1A30] border border-white/10 p-3.5 sm:p-5">
          <div className="text-[11px] sm:text-xs text-slate-400">{t.goldEarned}</div>
          <div className="mt-1 sm:mt-2 font-mono-num text-base sm:text-2xl font-bold text-emerald-400">
            {profile.goldCoins.toLocaleString()}
          </div>
        </div>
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
