import React, { Suspense, lazy, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { onAuthStateChanged, type User } from 'firebase/auth';
import {
  Award,
  BookOpen,
  Gift,
  Home,
  ShieldCheck,
  Sparkles,
  Users,
  WifiOff,
} from 'lucide-react';
import type { BossMatchResult } from './components/BossBattleArena.tsx';
import { ConfirmExitModal } from './components/ConfirmExitModal.tsx';
import type { WheelReward } from './components/DailyWheelModal.tsx';
import type { EndlessRunResult, FastestFingerResult } from './components/EndlessArena.tsx';
import { ErrorBoundary } from './components/ErrorBoundary.tsx';
import { HomeDashboard } from './components/HomeDashboard.tsx';
import type { OnboardingTrack } from './components/OnboardingModal.tsx';
import { PomodoroFocusBar } from './components/PomodoroFocusBar.tsx';
import { PwaUpdateBanner } from './components/PwaUpdateBanner.tsx';
import type { QuickLauncherAction } from './components/QuickLauncherModal.tsx';
import type { SummitMatchResult } from './components/SummitArena.tsx';
import type { TournamentMatchResult } from './components/TournamentArena.tsx';

const BlitzGameArena = lazy(() =>
  import('./components/BlitzGameArena.tsx').then((m) => ({ default: m.BlitzGameArena }))
);
const BossBattleArena = lazy(() =>
  import('./components/BossBattleArena.tsx').then((m) => ({ default: m.BossBattleArena }))
);
const BuzzerPartyArena = lazy(() =>
  import('./components/BuzzerPartyArena.tsx').then((m) => ({ default: m.BuzzerPartyArena }))
);
const ChronologyArena = lazy(() =>
  import('./components/ChronologyArena.tsx').then((m) => ({ default: m.ChronologyArena }))
);
const ConnectionsArena = lazy(() =>
  import('./components/ConnectionsArena.tsx').then((m) => ({ default: m.ConnectionsArena }))
);
const CrownWheelArena = lazy(() =>
  import('./components/CrownWheelArena.tsx').then((m) => ({ default: m.CrownWheelArena }))
);
const DailyTriathlonArena = lazy(() =>
  import('./components/DailyTriathlonArena.tsx').then((m) => ({ default: m.DailyTriathlonArena }))
);
const DailyWheelModal = lazy(() =>
  import('./components/DailyWheelModal.tsx').then((m) => ({ default: m.DailyWheelModal }))
);
const EndlessArena = lazy(() =>
  import('./components/EndlessArena.tsx').then((m) => ({ default: m.EndlessArena }))
);
const FiveClueMysteryArena = lazy(() =>
  import('./components/FiveClueMysteryArena.tsx').then((m) => ({ default: m.FiveClueMysteryArena }))
);
const IqRadarModal = lazy(() =>
  import('./components/IqRadarModal.tsx').then((m) => ({ default: m.IqRadarModal }))
);
const JeopardyArena = lazy(() =>
  import('./components/JeopardyArena.tsx').then((m) => ({ default: m.JeopardyArena }))
);
const KnowledgeSpireArena = lazy(() =>
  import('./components/KnowledgeSpireArena.tsx').then((m) => ({ default: m.KnowledgeSpireArena }))
);
const LeaderboardView = lazy(() =>
  import('./components/LeaderboardView.tsx').then((m) => ({ default: m.LeaderboardView }))
);
const LegalAboutModal = lazy(() =>
  import('./components/LegalAboutModal.tsx').then((m) => ({ default: m.LegalAboutModal }))
);
const MatchHistoryModal = lazy(() =>
  import('./components/MatchHistoryModal.tsx').then((m) => ({ default: m.MatchHistoryModal }))
);
const MockExamArena = lazy(() =>
  import('./components/MockExamArena.tsx').then((m) => ({ default: m.MockExamArena }))
);
const MultiplayerLobby = lazy(() =>
  import('./components/MultiplayerLobby.tsx').then((m) => ({ default: m.MultiplayerLobby }))
);
const OnboardingModal = lazy(() =>
  import('./components/OnboardingModal.tsx').then((m) => ({ default: m.OnboardingModal }))
);
const PacksOfflineView = lazy(() =>
  import('./components/PacksOfflineView.tsx').then((m) => ({ default: m.PacksOfflineView }))
);
const QuickLauncherModal = lazy(() =>
  import('./components/QuickLauncherModal.tsx').then((m) => ({ default: m.QuickLauncherModal }))
);
const QuizStudioModal = lazy(() =>
  import('./components/QuizStudioModal.tsx').then((m) => ({ default: m.QuizStudioModal }))
);
const RewardsShopView = lazy(() =>
  import('./components/RewardsShopView.tsx').then((m) => ({ default: m.RewardsShopView }))
);
const SettingsBackupModal = lazy(() =>
  import('./components/SettingsBackupModal.tsx').then((m) => ({ default: m.SettingsBackupModal }))
);
const SoloGameArena = lazy(() =>
  import('./components/SoloGameArena.tsx').then((m) => ({ default: m.SoloGameArena }))
);
const StudyNotebookModal = lazy(() =>
  import('./components/StudyNotebookModal.tsx').then((m) => ({ default: m.StudyNotebookModal }))
);
const SummitArena = lazy(() =>
  import('./components/SummitArena.tsx').then((m) => ({ default: m.SummitArena }))
);
const TournamentArena = lazy(() =>
  import('./components/TournamentArena.tsx').then((m) => ({ default: m.TournamentArena }))
);
const TriviaWordleArena = lazy(() =>
  import('./components/TriviaWordleArena.tsx').then((m) => ({ default: m.TriviaWordleArena }))
);
const TrophyCaseModal = lazy(() =>
  import('./components/TrophyCaseModal.tsx').then((m) => ({ default: m.TrophyCaseModal }))
);
const TrueFalseArena = lazy(() =>
  import('./components/TrueFalseArena.tsx').then((m) => ({ default: m.TrueFalseArena }))
);
const VictoryCardModal = lazy(() =>
  import('./components/VictoryCardModal.tsx').then((m) => ({ default: m.VictoryCardModal }))
);
const VisualBlitzArena = lazy(() =>
  import('./components/VisualBlitzArena.tsx').then((m) => ({ default: m.VisualBlitzArena }))
);
const WagerGauntletArena = lazy(() =>
  import('./components/WagerGauntletArena.tsx').then((m) => ({ default: m.WagerGauntletArena }))
);
const WorldTourArena = lazy(() =>
  import('./components/WorldTourArena.tsx').then((m) => ({ default: m.WorldTourArena }))
);
import {
  ACHIEVEMENTS,
  DAILY_CHECKIN_REWARDS,
  daysBetweenUtc,
  getCurrentWeekKey,
  getTodayUtcDateKey,
  isYesterdayUtc,
} from './data/achievements.ts';
import { TRANSLATIONS } from './data/i18n.ts';
import { STUDIO_THEMES, computeSeasonLevel } from './data/progression.ts';
import { ASSETS, QUESTION_PACKS_META } from './data/catalogMeta.ts';
import { getCachedAllQuestions, loadQuestionBank } from './data/questionBankLoader.ts';
import { useOnlineStatus } from './hooks/useOnlineStatus.ts';
import {
  auth,
  contributeClanPointsInCloud,
  createClanInCloud,
  fetchClaimedRewardIds,
  fetchGhostRunFromCloud,
  fetchSharedDeckFromCloud,
  fetchUserTransactions,
  joinClanInCloud,
  leaveClanInCloud,
  loadOrCreateUserProfile,
  logoutGoogle,
  publishSharedDeckInCloud,
  recordRewardClaimInCloud,
  recordTransactionInCloud,
  signInWithGoogle,
  syncUserProfileToCloud,
} from './lib/firebase.ts';
import {
  addWeeklyGoalProgress,
  appendTransactionRecord,
  claimWeeklyGoalTier,
  clearRunCheckpoint,
  getOfflineQuestionPool,
  hasPendingCloudSync,
  incrementConnectionsWins,
  incrementPomodoroSessions,
  incrementWordleWins,
  loadAppSettings,
  loadCategoryStats,
  loadChronologyBestScore,
  loadConnectionsWins,
  loadDailyQuestState,
  loadDailyTriathlonRecord,
  loadLastWheelSpinDate,
  loadLocalProfile,
  loadMatchHistory,
  loadMysteryBestScore,
  loadOfflinePacksMap,
  loadPinnedModes,
  loadPomodoroSessions,
  loadRecentModes,
  loadRunCheckpoint,
  loadSpireBestFloor,
  loadSrsMap,
  loadStreakFreezeCount,
  loadStudyHeatmap,
  loadTransactionLedger,
  loadTrueFalseBestScore,
  loadVisualBlitzBestScore,
  loadWagerBestChips,
  loadWeeklyGoalState,
  loadWordleWins,
  loadWorldTourStarsMap,
  loadWrongAnswers,
  markPendingCloudSync,
  mergeTransactionLedger,
  recordCategoryOutcome,
  recordMatchHistory,
  recordRecentMode,
  recordStudyHeatmapActivity,
  recordWrongAnswer,
  removeOfflinePack,
  removeWrongAnswer,
  saveAppSettings,
  saveChronologyBestScore,
  saveDailyQuestState,
  saveDailyTriathlonRecord,
  saveLastWheelSpinDate,
  saveLocalProfile,
  saveMysteryBestScore,
  saveOfflinePack,
  savePinnedModes,
  saveSpireBestFloor,
  saveStreakFreezeCount,
  saveTrueFalseBestScore,
  saveVisualBlitzBestScore,
  saveWagerBestChips,
  saveWorldTourStageStars,
  updateDailyQuestProgress,
  type ActiveRunCheckpoint,
} from './lib/offlineStorage.ts';
import { soundEngine } from './lib/soundEngine.ts';
import { voiceNarrator } from './lib/voiceNarrator.ts';
import type {
  AvatarFrameId,
  CategoryMasteryStat,
  ClanData,
  DailyChallengePayload,
  DailyQuestDefinition,
  DailyQuestState,
  DailyTriathlonMedal,
  DailyTriathlonRecord,
  GhostChallengeRun,
  ItemType,
  Language,
  MatchHistoryRecord,
  McPersona,
  PlayerTitleId,
  Question,
  QuestionCategory,
  QuestionPackFull,
  RewardDefinition,
  SeasonPassTier,
  StudioThemeId,
  StudyHeatmapMap,
  TransactionRecord,
  TransactionType,
  UserProfileData,
  WeeklyGoalState,
  WrongAnswerRecord,
} from './types/game.ts';

type AppTab =
  | 'home'
  | 'play'
  | 'blitz'
  | 'visualblitz'
  | 'buzzer'
  | 'boss'
  | 'tournament'
  | 'endless'
  | 'summit'
  | 'jeopardy'
  | 'worldtour'
  | 'crownwheel'
  | 'exam'
  | 'mystery'
  | 'wager'
  | 'chronology'
  | 'connections'
  | 'triathlon'
  | 'spire'
  | 'truefalse'
  | 'wordle'
  | 'multiplayer'
  | 'packs'
  | 'leaderboard'
  | 'rewards';
type PlayMode = 'solo' | 'daily' | 'practice';

export default function App() {
  const isOnline = useOnlineStatus();
  const initialSettings = useMemo(() => loadAppSettings(), []);
  const urlRoomCode = useMemo(() => {
    if (typeof window === 'undefined') return null;
    const params = new URLSearchParams(window.location.search);
    return params.get('room');
  }, []);
  const urlGhostCode = useMemo(() => {
    if (typeof window === 'undefined') return null;
    const params = new URLSearchParams(window.location.search);
    return params.get('ghost');
  }, []);

  const [activeTab, setActiveTab] = useState<AppTab>(urlRoomCode ? 'multiplayer' : 'home');
  const [playMode, setPlayMode] = useState<PlayMode>('solo');
  const [presetQuestions, setPresetQuestions] = useState<Question[] | undefined>(undefined);
  const [activeGhost, setActiveGhost] = useState<GhostChallengeRun | null>(null);
  const [recentModeIds, setRecentModeIds] = useState<string[]>(() => loadRecentModes());
  const [savedCheckpoint, setSavedCheckpoint] = useState<ActiveRunCheckpoint | null>(() =>
    loadRunCheckpoint()
  );
  const [activeResumeCheckpoint, setActiveResumeCheckpoint] = useState<ActiveRunCheckpoint | null>(
    null
  );
  const [playRunKey, setPlayRunKey] = useState(0);
  const [activePackFilter, setActivePackFilter] = useState<string | 'all'>('all');
  const [selectedCategory, setSelectedCategory] = useState<QuestionCategory | 'all'>('all');
  const [lang, setLang] = useState<Language>(initialSettings.lang);
  const [soundEnabled, setSoundEnabled] = useState<boolean>(initialSettings.soundEnabled);
  const [musicEnabled, setMusicEnabled] = useState<boolean>(initialSettings.musicEnabled);
  const [sfxVolume, setSfxVolume] = useState<number>(initialSettings.sfxVolume ?? 0.85);
  const [musicVolume, setMusicVolume] = useState<number>(initialSettings.musicVolume ?? 0.7);
  const [hapticsEnabled, setHapticsEnabled] = useState<boolean>(initialSettings.hapticsEnabled);
  const [voiceEnabled, setVoiceEnabled] = useState<boolean>(initialSettings.voiceEnabled);
  const [voiceRate, setVoiceRate] = useState<number>(initialSettings.voiceRate ?? 1.0);
  const [voiceReadOptions, setVoiceReadOptions] = useState<boolean>(
    initialSettings.voiceReadOptions ?? true
  );
  const [voiceReadExplanation, setVoiceReadExplanation] = useState<boolean>(
    initialSettings.voiceReadExplanation ?? true
  );
  const [mcPersona, setMcPersona] = useState<McPersona>(initialSettings.mcPersona ?? 'formal');
  const [liteMode, setLiteMode] = useState<boolean>(initialSettings.liteMode);
  const [largeText, setLargeText] = useState<boolean>(initialSettings.largeText ?? false);
  const [colorblindMode, setColorblindMode] = useState<boolean>(initialSettings.colorblindMode ?? false);
  const [autoStartRoyale, setAutoStartRoyale] = useState<boolean>(false);
  const [studioModalOpen, setStudioModalOpen] = useState<boolean>(false);
  const [studioEditPack, setStudioEditPack] = useState<QuestionPackFull | null>(null);
  const [showVictoryCard, setShowVictoryCard] = useState<boolean>(false);
  const [showHistoryModal, setShowHistoryModal] = useState<boolean>(false);
  const [showWheelModal, setShowWheelModal] = useState<boolean>(false);
  const [showIqRadarModal, setShowIqRadarModal] = useState<boolean>(false);
  const [showQuickLauncher, setShowQuickLauncher] = useState<boolean>(false);
  const [showSettingsBackup, setShowSettingsBackup] = useState<boolean>(false);
  const [studyInitialMode, setStudyInitialMode] = useState<'list' | 'flashcard' | 'coach'>('list');
  const [studyInitialSourceId, setStudyInitialSourceId] = useState<string | undefined>(undefined);
  const [lastWheelSpinDate, setLastWheelSpinDate] = useState<string>(() => loadLastWheelSpinDate());
  const [visualBlitzBestScore, setVisualBlitzBestScore] = useState<number>(() =>
    loadVisualBlitzBestScore()
  );
  const [streakFreezes, setStreakFreezes] = useState<number>(() => loadStreakFreezeCount());
  const [weeklyGoal, setWeeklyGoal] = useState<WeeklyGoalState>(() => loadWeeklyGoalState());
  const [wagerBestChips, setWagerBestChips] = useState<number>(() => loadWagerBestChips());
  const [mysteryBestScore, setMysteryBestScore] = useState<number>(() => loadMysteryBestScore());
  const [chronologyBestScore, setChronologyBestScore] = useState<number>(() => loadChronologyBestScore());
  const [connectionsWins, setConnectionsWins] = useState<number>(() => loadConnectionsWins());
  const [triathlonRecord, setTriathlonRecord] = useState<DailyTriathlonRecord>(() =>
    loadDailyTriathlonRecord()
  );
  const [spireBestFloor, setSpireBestFloor] = useState<number>(() => loadSpireBestFloor());
  const [trueFalseBestScore, setTrueFalseBestScore] = useState<number>(() =>
    loadTrueFalseBestScore()
  );
  const [wordleWins, setWordleWins] = useState<number>(() => loadWordleWins());
  const [studyHeatmap, setStudyHeatmap] = useState<StudyHeatmapMap>(() => loadStudyHeatmap());
  const [pomodoroSessions, setPomodoroSessions] = useState<number>(() => loadPomodoroSessions());
  const [pinnedModeIds, setPinnedModeIds] = useState<string[]>(() => loadPinnedModes());
  const [packsInitialAiMode, setPacksInitialAiMode] = useState<'topic' | 'notes'>('topic');

  const [firebaseUser, setFirebaseUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<UserProfileData>(() => loadLocalProfile());
  const profileRef = useRef<UserProfileData>(profile);
  profileRef.current = profile;
  const [offlinePacks, setOfflinePacks] = useState<Record<string, QuestionPackFull>>(() =>
    loadOfflinePacksMap()
  );
  const [wrongAnswers, setWrongAnswers] = useState<WrongAnswerRecord[]>(() => loadWrongAnswers());
  const [categoryStats, setCategoryStats] = useState<Record<QuestionCategory, CategoryMasteryStat>>(() =>
    loadCategoryStats()
  );
  const [dailyQuests, setDailyQuests] = useState<DailyQuestState>(() => loadDailyQuestState());
  const [matchHistory, setMatchHistory] = useState<MatchHistoryRecord[]>(() => loadMatchHistory());
  const [transactions, setTransactions] = useState<TransactionRecord[]>(() => loadTransactionLedger());
  const [worldTourStarsMap, setWorldTourStarsMap] = useState<Record<string, number>>(() =>
    loadWorldTourStarsMap()
  );
  const [showStudyModal, setShowStudyModal] = useState(false);
  const [showTrophyModal, setShowTrophyModal] = useState(false);
  const [showLegalModal, setShowLegalModal] = useState(false);
  const [showOnboarding, setShowOnboarding] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    try {
      const done = window.localStorage.getItem('millionaire_onboarding_done_v1');
      if (done) return false;
      const initial = loadLocalProfile();
      return initial.gamesPlayed === 0 && !urlRoomCode && !urlGhostCode;
    } catch {
      return false;
    }
  });
  const [pendingExit, setPendingExit] = useState<{ modeName: string; action: () => void } | null>(
    null
  );
  const [achievementToast, setAchievementToast] = useState<string | null>(null);
  const [syncStatus, setSyncStatus] = useState<'idle' | 'syncing' | 'synced'>('idle');
  const [isSigningIn, setIsSigningIn] = useState(false);
  const signingInRef = useRef(false);

  const t = TRANSLATIONS[lang];

  // Apply sound, music, mixer volumes, haptics, voice narrator, lite mode, large-text & colorblind mode globally
  useEffect(() => {
    soundEngine.setEnabled(soundEnabled);
    soundEngine.setMusicEnabled(musicEnabled);
    soundEngine.setSfxVolume(sfxVolume);
    soundEngine.setMusicVolume(musicVolume);
    soundEngine.setHapticsEnabled(hapticsEnabled);
    voiceNarrator.setEnabled(voiceEnabled);
    voiceNarrator.setRate(voiceRate);
    voiceNarrator.setReadOptions(voiceReadOptions);
    voiceNarrator.setReadExplanation(voiceReadExplanation);
    voiceNarrator.setPersona(mcPersona);
    document.documentElement.classList.toggle('lite-mode', liteMode);
    document.documentElement.classList.toggle('large-text-mode', largeText);
    document.documentElement.classList.toggle('colorblind-mode', colorblindMode);
    saveAppSettings({
      soundEnabled,
      musicEnabled,
      sfxVolume,
      musicVolume,
      hapticsEnabled,
      voiceEnabled,
      voiceRate,
      voiceReadOptions,
      voiceReadExplanation,
      mcPersona,
      liteMode,
      largeText,
      colorblindMode,
      lang,
    });
  }, [
    soundEnabled,
    musicEnabled,
    sfxVolume,
    musicVolume,
    hapticsEnabled,
    voiceEnabled,
    voiceRate,
    voiceReadOptions,
    voiceReadExplanation,
    mcPersona,
    liteMode,
    largeText,
    colorblindMode,
    lang,
  ]);

  // Global Ctrl+K / Cmd+K Quick Launcher shortcut
  useEffect(() => {
    const onGlobalKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setShowQuickLauncher((prev) => !prev);
      }
    };
    window.addEventListener('keydown', onGlobalKey);
    return () => window.removeEventListener('keydown', onGlobalKey);
  }, []);

  const [cloudProfileReady, setCloudProfileReady] = useState(false);
  const cloudProfileReadyRef = useRef(false);

  // Listen to Firebase Auth state & automatically restore/merge cloud backup
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (user) => {
      // Lock cloud writes until initial cloud hydration finishes so guest state never overwrites user data
      cloudProfileReadyRef.current = false;
      setCloudProfileReady(false);
      setFirebaseUser(user);
      if (!user) {
        return;
      }
      if (navigator.onLine) {
        setSyncStatus('syncing');
        try {
          const localCurrent = loadLocalProfile();
          const merged = await loadOrCreateUserProfile(user, localCurrent);
          const [claimedIds, cloudTxs] = await Promise.all([
            fetchClaimedRewardIds(user),
            fetchUserTransactions(user),
          ]);
          const withClaims: UserProfileData = {
            ...merged,
            unlockedRewards: Array.from(new Set([...merged.unlockedRewards, ...claimedIds])),
          };
          profileRef.current = withClaims;
          setProfile(withClaims);
          saveLocalProfile(withClaims);
          if (cloudTxs.length > 0) {
            setTransactions(mergeTransactionLedger(cloudTxs));
          }
          markPendingCloudSync(false);
          setSyncStatus('synced');
          cloudProfileReadyRef.current = true;
          setCloudProfileReady(true);
        } catch {
          setSyncStatus('idle');
          cloudProfileReadyRef.current = true;
          setCloudProfileReady(true);
        }
      } else {
        cloudProfileReadyRef.current = true;
        setCloudProfileReady(true);
      }
    });
    return () => unsub();
  }, []);

  // Automatically flush pending offline progress when back online
  useEffect(() => {
    if (isOnline && firebaseUser && cloudProfileReady && hasPendingCloudSync()) {
      setSyncStatus('syncing');
      syncUserProfileToCloud(firebaseUser, profile)
        .then(() => {
          markPendingCloudSync(false);
          setSyncStatus('synced');
        })
        .catch(() => {
          setSyncStatus('idle');
        });
    }
  }, [isOnline, firebaseUser, cloudProfileReady, profile]);

  const showToast = useCallback((message: string) => {
    setAchievementToast(message);
    setTimeout(() => {
      setAchievementToast((prev) => (prev === message ? null : prev));
    }, 3600);
  }, []);

  // Lazy-load full built-in question bank after initial paint so entry bundle stays lean
  useEffect(() => {
    const timer = window.setTimeout(() => {
      void loadQuestionBank().then(() => {
        setOfflinePacks(loadOfflinePacksMap());
      });
    }, 120);
    return () => window.clearTimeout(timer);
  }, []);

  // Track recently played modes and refresh mid-run auto-resume checkpoint on return to Home
  useEffect(() => {
    if (activeTab === 'home') {
      setSavedCheckpoint(loadRunCheckpoint());
      return;
    }
    const tabToModeId: Partial<Record<AppTab, string>> = {
      play: 'solo-classic',
      blitz: 'blitz-60',
      visualblitz: 'visual-blitz',
      boss: 'boss-battle',
      endless: 'endless-arcade',
      wager: 'wager-gauntlet',
      triathlon: 'triathlon',
      chronology: 'chronology',
      connections: 'connections',
      spire: 'spire',
      wordle: 'wordle',
      truefalse: 'truefalse',
      mystery: 'five-clue-mystery',
      crownwheel: 'crown-wheel',
      multiplayer: 'online-mc',
      buzzer: 'buzzer-party',
      jeopardy: 'jeopardy-5x5',
      worldtour: 'world-tour',
      summit: 'summit-arena',
      tournament: 'millionaire-cup',
      exam: 'mock-exam',
    };
    const mappedId = tabToModeId[activeTab];
    if (mappedId) {
      setRecentModeIds(recordRecentMode(mappedId));
    }
  }, [activeTab]);

  // Auto-load Ghost Challenge Duel when opened with ?ghost=CODE (server + Firestore cloud fallback)
  useEffect(() => {
    if (!urlGhostCode || !isOnline) return;
    let cancelled = false;
    (async () => {
      try {
        let foundGhost: GhostChallengeRun | null = null;
        try {
          const res = await fetch(`/api/ghosts/${encodeURIComponent(urlGhostCode)}`);
          if (res.ok) {
            const data = (await res.json()) as { ghost?: GhostChallengeRun };
            if (data.ghost) foundGhost = data.ghost;
          }
        } catch {
          // Fallback to Firestore cloud backup below
        }
        if (!foundGhost && firebaseUser) {
          foundGhost = await fetchGhostRunFromCloud(urlGhostCode);
        }
        if (cancelled || !foundGhost) return;

        const bank = await loadQuestionBank();
        if (cancelled) return;
        const qMap = new Map(bank.ALL_QUESTIONS.map((q) => [q.id, q]));
        const resolved = foundGhost.questionIds
          .map((id) => qMap.get(id))
          .filter((q): q is Question => Boolean(q));
        setActiveResumeCheckpoint(null);
        setActiveGhost(foundGhost);
        setPresetQuestions(resolved.length > 0 ? resolved : bank.ALL_QUESTIONS.slice(0, 15));
        setPlayMode('solo');
        setPlayRunKey((k) => k + 1);
        setActiveTab('play');
        showToast(
          lang === 'vi'
            ? `Đấu Bóng với ${foundGhost.creatorName} (${foundGhost.code})`
            : `Ghost Duel vs ${foundGhost.creatorName} (${foundGhost.code})`
        );
      } catch {
        // Ignore ghost fetch failure
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [urlGhostCode, isOnline, firebaseUser, lang, showToast]);

  const persistProfile = useCallback(
    (updater: (prev: UserProfileData) => UserProfileData) => {
      const prev = profileRef.current;
      const next = updater(prev);
      if (next === prev) return;
      profileRef.current = next;
      setProfile(next);
      saveLocalProfile(next);

      if (firebaseUser && cloudProfileReadyRef.current && navigator.onLine) {
        setSyncStatus('syncing');
        syncUserProfileToCloud(firebaseUser, next)
          .then(() => {
            markPendingCloudSync(false);
            setSyncStatus('synced');
          })
          .catch(() => {
            markPendingCloudSync(true);
            setSyncStatus('idle');
          });
      } else if (firebaseUser) {
        markPendingCloudSync(true);
      }
    },
    [firebaseUser]
  );

  const logTransaction = useCallback(
    (entry: {
      type: TransactionType;
      label: string;
      goldDelta: number;
      balanceAfter: number;
      itemRef?: string;
    }) => {
      const tx: TransactionRecord = {
        txId: `tx_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`,
        userId: firebaseUser?.uid || profileRef.current.uid,
        type: entry.type,
        label: entry.label.slice(0, 120),
        goldDelta: Math.round(entry.goldDelta),
        balanceAfter: Math.max(0, Math.round(entry.balanceAfter)),
        itemRef: entry.itemRef?.slice(0, 64),
        createdAt: new Date().toISOString(),
      };
      setTransactions(appendTransactionRecord(tx));
      if (firebaseUser && cloudProfileReadyRef.current && navigator.onLine) {
        void recordTransactionInCloud(firebaseUser, tx);
      }
    },
    [firebaseUser]
  );

  const awardAchievementsOnProfile = useCallback(
    (base: UserProfileData, candidateIds: string[]): UserProfileData => {
      const newlyUnlocked = candidateIds.filter((id) => !base.achievements.includes(id));
      if (newlyUnlocked.length === 0) return base;

      let bonusGold = 0;
      const unlockedTitles: string[] = [];
      for (const id of newlyUnlocked) {
        const def = ACHIEVEMENTS.find((a) => a.id === id);
        if (def) {
          bonusGold += def.goldReward;
          unlockedTitles.push(def.title[lang]);
        }
      }
      if (unlockedTitles.length > 0) {
        showToast(`${t.unlockedLabel}: ${unlockedTitles.join(', ')} (+${bonusGold} Gold)`);
      }

      return {
        ...base,
        goldCoins: base.goldCoins + bonusGold,
        achievements: Array.from(new Set([...base.achievements, ...newlyUnlocked])),
      };
    },
    [lang, showToast, t.unlockedLabel]
  );

  const handleSignIn = async () => {
    if (signingInRef.current || !isOnline) return;
    signingInRef.current = true;
    setIsSigningIn(true);
    try {
      await signInWithGoogle();
    } catch (err) {
      const code =
        typeof err === 'object' && err !== null && 'code' in err
          ? String((err as { code?: unknown }).code ?? '')
          : '';
      if (code === 'auth/popup-blocked') {
        showToast(
          lang === 'vi'
            ? 'Trình duyệt đã chặn cửa sổ đăng nhập. Vui lòng cho phép pop-up và thử lại.'
            : 'Sign-in pop-up was blocked by your browser. Please allow pop-ups and try again.'
        );
      } else {
        showToast(
          lang === 'vi'
            ? 'Không thể đăng nhập Google lúc này. Vui lòng thử lại.'
            : 'Unable to sign in with Google right now. Please try again.'
        );
      }
    } finally {
      signingInRef.current = false;
      setIsSigningIn(false);
    }
  };

  const handleSignOut = async () => {
    await logoutGoogle();
    setSyncStatus('idle');
  };

  const handleManualSync = async () => {
    if (!firebaseUser || !isOnline) return;
    setSyncStatus('syncing');
    try {
      await syncUserProfileToCloud(firebaseUser, profile);
      markPendingCloudSync(false);
      setSyncStatus('synced');
    } catch {
      setSyncStatus('idle');
    }
  };

  const handleChangeLang = (nextLang: Language) => {
    setLang(nextLang);
    persistProfile((prev) => ({ ...prev, preferredLang: nextLang }));
  };

  const handleConsumeItem = useCallback(
    (item: ItemType) => {
      persistProfile((prev) => ({
        ...prev,
        itemTimeFreeze: item === 'timeFreeze' ? Math.max(0, prev.itemTimeFreeze - 1) : prev.itemTimeFreeze,
        itemSafetyShield: item === 'safetyShield' ? Math.max(0, prev.itemSafetyShield - 1) : prev.itemSafetyShield,
        itemDoublePrize: item === 'doublePrize' ? Math.max(0, prev.itemDoublePrize - 1) : prev.itemDoublePrize,
        itemExpertHint: item === 'expertHint' ? Math.max(0, prev.itemExpertHint - 1) : prev.itemExpertHint,
      }));
    },
    [persistProfile]
  );

  const handleBuyItem = useCallback(
    (item: ItemType, cost: number) => {
      let balanceAfter: number | null = null;
      persistProfile((prev) => {
        if (prev.goldCoins < cost) return prev;
        balanceAfter = prev.goldCoins - cost;
        return {
          ...prev,
          goldCoins: balanceAfter,
          itemTimeFreeze: item === 'timeFreeze' ? Math.min(99, prev.itemTimeFreeze + 1) : prev.itemTimeFreeze,
          itemSafetyShield: item === 'safetyShield' ? Math.min(99, prev.itemSafetyShield + 1) : prev.itemSafetyShield,
          itemDoublePrize: item === 'doublePrize' ? Math.min(99, prev.itemDoublePrize + 1) : prev.itemDoublePrize,
          itemExpertHint: item === 'expertHint' ? Math.min(99, prev.itemExpertHint + 1) : prev.itemExpertHint,
        };
      });
      if (balanceAfter !== null) {
        const itemLabel =
          item === 'timeFreeze'
            ? t.itemTimeFreeze
            : item === 'safetyShield'
              ? t.itemSafetyShield
              : item === 'doublePrize'
                ? t.itemDoublePrize
                : t.itemExpertHint;
        logTransaction({
          type: 'shop_item',
          label: `${t.buyItem}: ${itemLabel}`,
          goldDelta: -cost,
          balanceAfter,
          itemRef: item,
        });
      }
    },
    [persistProfile, logTransaction, t.buyItem, t.itemDoublePrize, t.itemExpertHint, t.itemSafetyShield, t.itemTimeFreeze]
  );

  const handleEquipFrame = useCallback(
    (frame: AvatarFrameId) => {
      persistProfile((prev) => ({ ...prev, equippedFrame: frame }));
    },
    [persistProfile]
  );

  const handleCycleVoiceRate = useCallback(() => {
    setVoiceRate((prev) => {
      if (prev < 1.08) return 1.15;
      if (prev < 1.2) return 1.25;
      return 1.0;
    });
  }, []);

  const handleToggleVoiceReadOptions = useCallback(() => {
    setVoiceReadOptions((prev) => {
      const next = !prev;
      voiceNarrator.setReadOptions(next);
      return next;
    });
  }, []);

  const handleToggleVoiceReadExplanation = useCallback(() => {
    setVoiceReadExplanation((prev) => {
      const next = !prev;
      voiceNarrator.setReadExplanation(next);
      return next;
    });
  }, []);

  const handleBuyOrEquipTheme = useCallback(
    (themeId: StudioThemeId) => {
      const cfg = STUDIO_THEMES[themeId];
      if (!cfg) return;
      let boughtBalance: number | null = null;
      persistProfile((prev) => {
        const owned = (prev.unlockedThemes ?? ['classic_gold']).includes(themeId);
        if (owned) {
          return { ...prev, equippedTheme: themeId };
        }
        if (prev.goldCoins < cfg.cost) return prev;
        boughtBalance = prev.goldCoins - cfg.cost;
        return {
          ...prev,
          goldCoins: boughtBalance,
          unlockedThemes: Array.from(new Set([...(prev.unlockedThemes ?? ['classic_gold']), themeId])),
          equippedTheme: themeId,
        };
      });
      if (boughtBalance !== null && cfg.cost > 0) {
        logTransaction({
          type: 'theme_unlock',
          label: cfg.title[lang],
          goldDelta: -cfg.cost,
          balanceAfter: boughtBalance,
          itemRef: themeId,
        });
      }
    },
    [lang, logTransaction, persistProfile]
  );

  const handleEquipTitle = useCallback(
    (titleId: PlayerTitleId) => {
      persistProfile((prev) => ({ ...prev, equippedTitle: titleId }));
    },
    [persistProfile]
  );

  const handleClaimSeasonTier = useCallback(
    (tier: SeasonPassTier) => {
      let balanceAfter: number | null = null;
      persistProfile((prev) => {
        const currentLv = computeSeasonLevel(prev.seasonXp ?? 0);
        if (currentLv < tier.level) return prev;
        if ((prev.claimedSeasonTiers ?? []).includes(tier.level)) return prev;
        const addCount = tier.bonusItemCount ?? 0;
        balanceAfter = prev.goldCoins + tier.goldReward;
        return {
          ...prev,
          goldCoins: balanceAfter,
          itemTimeFreeze:
            tier.bonusItem === 'timeFreeze' ? Math.min(99, prev.itemTimeFreeze + addCount) : prev.itemTimeFreeze,
          itemSafetyShield:
            tier.bonusItem === 'safetyShield' ? Math.min(99, prev.itemSafetyShield + addCount) : prev.itemSafetyShield,
          itemDoublePrize:
            tier.bonusItem === 'doublePrize' ? Math.min(99, prev.itemDoublePrize + addCount) : prev.itemDoublePrize,
          itemExpertHint:
            tier.bonusItem === 'expertHint' ? Math.min(99, prev.itemExpertHint + addCount) : prev.itemExpertHint,
          claimedSeasonTiers: Array.from(new Set([...(prev.claimedSeasonTiers ?? []), tier.level])),
        };
      });
      if (balanceAfter !== null) {
        logTransaction({
          type: 'season_tier',
          label: `Season Pass Lv.${tier.level}`,
          goldDelta: tier.goldReward,
          balanceAfter,
          itemRef: `season_lv_${tier.level}`,
        });
        showToast(`Season Pass Lv.${tier.level}: +${tier.goldReward} Gold`);
      }
    },
    [logTransaction, persistProfile, showToast]
  );

  const handleClaimDailyQuest = useCallback(
    (quest: DailyQuestDefinition) => {
      let newlyClaimed = false;
      setDailyQuests((prev) => {
        if (prev.claimedIds.includes(quest.id)) return prev;
        if ((prev.progress[quest.id] ?? 0) < quest.target) return prev;
        newlyClaimed = true;
        const next: DailyQuestState = {
          ...prev,
          claimedIds: [...prev.claimedIds, quest.id],
        };
        saveDailyQuestState(next);
        return next;
      });
      if (!newlyClaimed) return;
      let balanceAfter = profileRef.current.goldCoins + quest.goldReward;
      persistProfile((prev) => {
        balanceAfter = prev.goldCoins + quest.goldReward;
        return {
          ...prev,
          goldCoins: balanceAfter,
          seasonXp: (prev.seasonXp ?? 0) + quest.xpReward,
        };
      });
      logTransaction({
        type: 'daily_quest',
        label: quest.title[lang],
        goldDelta: quest.goldReward,
        balanceAfter,
        itemRef: quest.id,
      });
      showToast(`${quest.title[lang]} (+${quest.goldReward} Gold, +${quest.xpReward} XP)`);
    },
    [lang, logTransaction, persistProfile, showToast]
  );

  const handleFlashcardReviewed = useCallback(() => {
    setDailyQuests(updateDailyQuestProgress('flashcard_reviews', 1, 'add'));
    setStudyHeatmap(recordStudyHeatmapActivity(1));
    persistProfile((prev) => ({
      ...prev,
      seasonXp: (prev.seasonXp ?? 0) + 10,
    }));
  }, [persistProfile]);

  const handleDailyCheckIn = useCallback(() => {
    const todayKey = getTodayUtcDateKey();
    const prevDate = profileRef.current.lastCheckInDate;
    const gapDays = daysBetweenUtc(prevDate, todayKey);
    const shouldUseFreeze = gapDays === 2 && streakFreezes > 0 && profileRef.current.loginStreak > 0;

    if (shouldUseFreeze) {
      const remaining = saveStreakFreezeCount(streakFreezes - 1);
      setStreakFreezes(remaining);
      showToast(
        lang === 'vi'
          ? `Khiên giữ chuỗi đã tự động kích hoạt! Chuỗi ngày được bảo toàn (còn ${remaining} khiên).`
          : `Streak Freeze protected your daily streak! (${remaining} left)`
      );
    }

    let rewardedGold = 0;
    let balanceAfter: number | null = null;
    let streakDay = 1;
    persistProfile((prev) => {
      if (prev.lastCheckInDate === todayKey) return prev;
      const nextStreak =
        isYesterdayUtc(prev.lastCheckInDate, todayKey) || shouldUseFreeze
          ? prev.loginStreak + 1
          : 1;
      const rewardIdx = (nextStreak - 1) % DAILY_CHECKIN_REWARDS.length;
      const reward = DAILY_CHECKIN_REWARDS[rewardIdx];
      rewardedGold = reward.gold;
      streakDay = nextStreak;
      balanceAfter = prev.goldCoins + reward.gold;
      return {
        ...prev,
        goldCoins: balanceAfter,
        loginStreak: nextStreak,
        lastCheckInDate: todayKey,
        itemTimeFreeze:
          reward.item === 'timeFreeze' ? Math.min(99, prev.itemTimeFreeze + 1) : prev.itemTimeFreeze,
        itemSafetyShield:
          reward.item === 'safetyShield' ? Math.min(99, prev.itemSafetyShield + 1) : prev.itemSafetyShield,
        itemExpertHint:
          reward.item === 'expertHint' ? Math.min(99, prev.itemExpertHint + 1) : prev.itemExpertHint,
      };
    });
    if (balanceAfter !== null && rewardedGold > 0) {
      logTransaction({
        type: 'daily_checkin',
        label: lang === 'vi' ? `Điểm danh ngày #${streakDay}` : `Daily Check-in Day #${streakDay}`,
        goldDelta: rewardedGold,
        balanceAfter,
        itemRef: todayKey,
      });
    }
  }, [lang, logTransaction, persistProfile, showToast, streakFreezes]);

  const handleBuyStreakFreeze = useCallback(() => {
    if (streakFreezes >= 5 || profileRef.current.goldCoins < 200) return;
    soundEngine.playMilestone();
    const nextCount = saveStreakFreezeCount(streakFreezes + 1);
    setStreakFreezes(nextCount);
    let balanceAfter = Math.max(0, profileRef.current.goldCoins - 200);
    persistProfile((prev) => {
      balanceAfter = Math.max(0, prev.goldCoins - 200);
      return {
        ...prev,
        goldCoins: balanceAfter,
      };
    });
    logTransaction({
      type: 'streak_freeze',
      label: lang === 'vi' ? 'Mua Khiên Bảo Vệ Chuỗi Ngày' : 'Purchase Streak Freeze Shield',
      goldDelta: -200,
      balanceAfter,
      itemRef: 'streak_freeze',
    });
    showToast(
      lang === 'vi'
        ? `Đã mua +1 Khiên Bảo Vệ Chuỗi Ngày (${nextCount}/5)!`
        : `Purchased +1 Streak Freeze Shield (${nextCount}/5)!`
    );
  }, [lang, logTransaction, persistProfile, showToast, streakFreezes]);

  const handleClaimWeeklyGoalTier = useCallback(
    (tierTarget: 30 | 60 | 100) => {
      if (weeklyGoal.answeredCount < tierTarget || weeklyGoal.claimedTiers.includes(tierTarget)) {
        return;
      }
      const next = claimWeeklyGoalTier(tierTarget);
      setWeeklyGoal(next);
      const goldReward = tierTarget === 100 ? 800 : tierTarget === 60 ? 400 : 200;
      const xpReward = tierTarget === 100 ? 150 : tierTarget === 60 ? 75 : 40;
      soundEngine.playVictory();
      let balanceAfter = profileRef.current.goldCoins + goldReward;
      persistProfile((prev) => {
        balanceAfter = prev.goldCoins + goldReward;
        return {
          ...prev,
          goldCoins: balanceAfter,
          seasonXp: (prev.seasonXp ?? 0) + xpReward,
        };
      });
      logTransaction({
        type: 'weekly_goal',
        label: lang === 'vi' ? `Mục tiêu tuần ${tierTarget} câu` : `Weekly Goal ${tierTarget}Q`,
        goldDelta: goldReward,
        balanceAfter,
        itemRef: `weekly_${tierTarget}`,
      });
      showToast(
        lang === 'vi'
          ? `Mục tiêu tuần ${tierTarget} câu: +${goldReward} Gold & +${xpReward} XP!`
          : `Weekly Goal ${tierTarget}Q: +${goldReward} Gold & +${xpReward} XP!`
      );
    },
    [lang, logTransaction, persistProfile, showToast, weeklyGoal.answeredCount, weeklyGoal.claimedTiers]
  );

  const handleStartSoloRun = useCallback(async (packId: string | 'all' = 'all') => {
    voiceNarrator.unlockSpeaker();
    soundEngine.playClick();
    if (getCachedAllQuestions().length === 0) {
      await loadQuestionBank();
      setOfflinePacks(loadOfflinePacksMap());
    }
    setActiveResumeCheckpoint(null);
    setActiveGhost(null);
    setActivePackFilter(packId);
    setPlayMode('solo');
    setPresetQuestions(undefined);
    setPlayRunKey((k) => k + 1);
    setActiveTab('play');
  }, []);

  const handleStartDailyChallenge = useCallback(async () => {
    voiceNarrator.unlockSpeaker();
    soundEngine.playClick();
    setActiveResumeCheckpoint(null);
    setActiveGhost(null);
    const todayKey = getTodayUtcDateKey();
    let dailyQuestions: Question[] | null = null;
    if (isOnline) {
      try {
        const res = await fetch('/api/daily');
        if (res.ok) {
          const data = (await res.json()) as DailyChallengePayload;
          if (Array.isArray(data.questions) && data.questions.length === 15) {
            dailyQuestions = data.questions;
          }
        }
      } catch {
        // Fallback smoothly to deterministic offline daily questions
      }
    }
    if (!dailyQuestions) {
      const bank = await loadQuestionBank();
      dailyQuestions = bank.buildDaily15QuestionRun(todayKey);
    }
    setPlayMode('daily');
    setPresetQuestions(dailyQuestions);
    setPlayRunKey((k) => k + 1);
    setActiveTab('play');
  }, [isOnline]);

  const handleStartPracticeMistakes = useCallback(() => {
    if (wrongAnswers.length === 0) return;
    voiceNarrator.unlockSpeaker();
    soundEngine.playClick();
    setActiveResumeCheckpoint(null);
    setActiveGhost(null);
    setShowStudyModal(false);
    setPlayMode('practice');
    setPresetQuestions(wrongAnswers.slice(0, 15).map((r) => r.question));
    setPlayRunKey((k) => k + 1);
    setActiveTab('play');
  }, [wrongAnswers]);

  const handleResumeCheckpoint = useCallback(async () => {
    const cp = loadRunCheckpoint();
    if (!cp) {
      setSavedCheckpoint(null);
      return;
    }
    voiceNarrator.unlockSpeaker();
    soundEngine.playClick();
    if (getCachedAllQuestions().length === 0) {
      await loadQuestionBank();
      setOfflinePacks(loadOfflinePacksMap());
    }
    setActiveGhost(null);
    setActiveResumeCheckpoint(cp);
    if (cp.type === 'solo') {
      setPlayMode(cp.mode);
      setPresetQuestions(undefined);
      setPlayRunKey((k) => k + 1);
      setActiveTab('play');
    } else if (cp.type === 'exam') {
      setPlayRunKey((k) => k + 1);
      setActiveTab('exam');
    } else if (cp.type === 'spire') {
      setPlayRunKey((k) => k + 1);
      setActiveTab('spire');
    }
  }, []);

  const handleDiscardCheckpoint = useCallback(() => {
    soundEngine.playClick();
    clearRunCheckpoint();
    setSavedCheckpoint(null);
    setActiveResumeCheckpoint(null);
  }, []);

  const handleQuestionResult = useCallback(
    (question: Question, isCorrect: boolean, chosenIndex: number) => {
      setCategoryStats(recordCategoryOutcome(question.category, isCorrect));
      setWeeklyGoal(addWeeklyGoalProgress(1));
      setStudyHeatmap(recordStudyHeatmapActivity(1));
      if (isCorrect) {
        setDailyQuests(updateDailyQuestProgress('correct_answers', 1, 'add'));
      }
      if (!isCorrect) {
        setWrongAnswers(recordWrongAnswer(question, chosenIndex));
      } else if (playMode === 'practice') {
        setWrongAnswers(removeWrongAnswer(question.id));
      }
    },
    [playMode]
  );

  const handleClearMistake = useCallback((questionId: string) => {
    setWrongAnswers(removeWrongAnswer(questionId));
  }, []);

  const contributeClanPoints = useCallback(
    (points: number) => {
      if (!firebaseUser || !navigator.onLine) return;
      const clanId = profileRef.current.clanId;
      if (!clanId || points <= 0) return;
      void contributeClanPointsInCloud(firebaseUser, clanId, points);
    },
    [firebaseUser]
  );

  const handleFinishSoloRun = useCallback(
    (result: {
      mode: PlayMode;
      prizeAmount: number;
      goldEarned: number;
      levelReached: number;
      wonAll: boolean;
      maxStreak: number;
      speedBonusCount: number;
      usedAnyLifeline: boolean;
    }) => {
      const todayKey = getTodayUtcDateKey();
      const candidates: string[] = [];
      if (result.wonAll) candidates.push('first_win');
      if (result.levelReached >= 10 && !result.usedAnyLifeline && result.mode !== 'practice') {
        candidates.push('no_lifeline_hero');
      }
      if (result.speedBonusCount >= 5) candidates.push('speed_demon');
      if (result.maxStreak >= 10) candidates.push('streak_master');
      if (result.mode === 'daily' && result.levelReached >= 5) candidates.push('daily_warrior');

      const seasonXpEarned = Math.max(25, result.levelReached * 14 + (result.wonAll ? 120 : 0));

      let balanceAfter = profileRef.current.goldCoins + result.goldEarned;
      persistProfile((prev) => {
        const updated: UserProfileData = {
          ...prev,
          goldCoins: prev.goldCoins + result.goldEarned,
          seasonXp: (prev.seasonXp ?? 0) + seasonXpEarned,
          bestScore: Math.max(prev.bestScore, result.prizeAmount),
          highestLevel:
            result.mode === 'practice'
              ? prev.highestLevel
              : Math.max(prev.highestLevel, result.levelReached),
          gamesPlayed: prev.gamesPlayed + 1,
          totalWins: result.wonAll ? prev.totalWins + 1 : prev.totalWins,
          winStreak: result.wonAll ? prev.winStreak + 1 : result.mode === 'practice' ? prev.winStreak : 0,
          lastDailyDate:
            result.mode === 'daily' && result.levelReached >= 5 ? todayKey : prev.lastDailyDate,
        };
        const finalProfile = awardAchievementsOnProfile(updated, candidates);
        balanceAfter = finalProfile.goldCoins;
        return finalProfile;
      });
      if (result.goldEarned > 0) {
        logTransaction({
          type: 'match_reward',
          label: `${result.mode === 'daily' ? 'Daily' : 'Solo'} Q${result.levelReached}/15`,
          goldDelta: result.goldEarned,
          balanceAfter,
          itemRef: result.mode,
        });
      }

      setDailyQuests(updateDailyQuestProgress('play_matches', 1, 'add'));
      if (result.mode !== 'practice') {
        setDailyQuests(updateDailyQuestProgress('solo_level', result.levelReached, 'max'));
        setMatchHistory(
          recordMatchHistory({
            mode: result.mode === 'daily' ? 'daily' : 'solo',
            score: result.prizeAmount,
            goldEarned: result.goldEarned,
            correctCount: result.levelReached,
            totalQuestions: 15,
            avgResponseSec: 0,
            result: result.wonAll ? 'win' : result.levelReached >= 5 ? 'completed' : 'loss',
            detail: `Q${result.levelReached}/15 · +${seasonXpEarned} XP`,
          })
        );
        const clanPts = Math.max(40, result.levelReached * 40 + (result.wonAll ? 300 : 0));
        contributeClanPoints(clanPts);
      }
    },
    [persistProfile, awardAchievementsOnProfile, contributeClanPoints, logTransaction]
  );

  const handleStartBlitz = useCallback(() => {
    soundEngine.playClick();
    setPlayRunKey((k) => k + 1);
    setActiveTab('blitz');
  }, []);

  const handleFinishBlitzRun = useCallback(
    (summary: { score: number; answered: number; maxStreak: number; goldEarned: number }) => {
      const candidates: string[] = [];
      if (summary.score >= 1500) candidates.push('blitz_master');
      if (summary.maxStreak >= 10) candidates.push('streak_master');
      const xpEarned = Math.max(30, Math.round(summary.score / 25));

      let balanceAfter = profileRef.current.goldCoins + summary.goldEarned;
      persistProfile((prev) => {
        const updated: UserProfileData = {
          ...prev,
          goldCoins: prev.goldCoins + summary.goldEarned,
          seasonXp: (prev.seasonXp ?? 0) + xpEarned,
          blitzBestScore: Math.max(prev.blitzBestScore, summary.score),
          gamesPlayed: prev.gamesPlayed + 1,
        };
        const finalProfile = awardAchievementsOnProfile(updated, candidates);
        balanceAfter = finalProfile.goldCoins;
        return finalProfile;
      });
      if (summary.goldEarned > 0) {
        logTransaction({
          type: 'match_reward',
          label: `Blitz 60s (${summary.score.toLocaleString()} pts)`,
          goldDelta: summary.goldEarned,
          balanceAfter,
          itemRef: 'blitz',
        });
      }

      setDailyQuests(updateDailyQuestProgress('play_matches', 1, 'add'));
      setDailyQuests(updateDailyQuestProgress('blitz_score', summary.score, 'max'));
      setMatchHistory(
        recordMatchHistory({
          mode: 'blitz',
          score: summary.score,
          goldEarned: summary.goldEarned,
          correctCount: summary.answered,
          totalQuestions: Math.max(summary.answered, 1),
          avgResponseSec: summary.answered > 0 ? Number((60 / summary.answered).toFixed(1)) : 0,
          result: summary.score >= 1000 ? 'win' : 'completed',
          detail: `Max Streak ${summary.maxStreak} · +${xpEarned} XP`,
        })
      );

      contributeClanPoints(Math.max(40, Math.round(summary.score / 5)));
    },
    [persistProfile, awardAchievementsOnProfile, contributeClanPoints, logTransaction]
  );

  const handleCompleteBossMatch = useCallback(
    (result: BossMatchResult) => {
      persistProfile((prev) => {
        const nextBosses = result.won
          ? Array.from(new Set([...(prev.defeatedBosses ?? []), result.boss.id]))
          : (prev.defeatedBosses ?? []);
        return {
          ...prev,
          goldCoins: prev.goldCoins + result.goldEarned,
          seasonXp: (prev.seasonXp ?? 0) + result.xpEarned,
          gamesPlayed: prev.gamesPlayed + 1,
          totalWins: result.won ? prev.totalWins + 1 : prev.totalWins,
          defeatedBosses: nextBosses,
        };
      });

      setDailyQuests(updateDailyQuestProgress('play_matches', 1, 'add'));
      if (result.won) {
        setDailyQuests(updateDailyQuestProgress('boss_wins', 1, 'add'));
      }
      setMatchHistory(
        recordMatchHistory({
          mode: 'boss',
          score: result.playerScore,
          goldEarned: result.goldEarned,
          correctCount: result.correctCount,
          totalQuestions: result.totalRounds,
          avgResponseSec: result.avgResponseSec,
          result: result.won ? 'win' : 'loss',
          detail: `${result.boss.name[lang]} (${result.playerScore} vs ${result.bossScore})`,
        })
      );
      contributeClanPoints(result.won ? 280 : 90);
    },
    [lang, persistProfile, contributeClanPoints]
  );

  const handleCompleteTournament = useCallback(
    (result: TournamentMatchResult) => {
      persistProfile((prev) => ({
        ...prev,
        goldCoins: prev.goldCoins + result.goldEarned,
        seasonXp: (prev.seasonXp ?? 0) + result.xpEarned,
        gamesPlayed: prev.gamesPlayed + 1,
        totalWins: result.wonCup ? prev.totalWins + 1 : prev.totalWins,
        tournamentCups: result.wonCup ? (prev.tournamentCups ?? 0) + 1 : (prev.tournamentCups ?? 0),
      }));

      setDailyQuests(updateDailyQuestProgress('play_matches', 1, 'add'));
      setMatchHistory(
        recordMatchHistory({
          mode: 'tournament',
          score: result.score,
          goldEarned: result.goldEarned,
          correctCount: result.correctCount,
          totalQuestions: Math.max(1, result.totalQuestions),
          avgResponseSec: result.avgResponseSec,
          result: result.wonCup ? 'win' : result.roundReached >= 2 ? 'completed' : 'loss',
          detail: result.wonCup
            ? `Champion Cup · +${result.xpEarned} XP`
            : `Round ${result.roundReached}/3 · +${result.xpEarned} XP`,
        })
      );
      contributeClanPoints(result.wonCup ? 420 : result.roundReached * 90);
    },
    [persistProfile, contributeClanPoints]
  );

  const handleCompleteEndless = useCallback(
    (result: EndlessRunResult) => {
      persistProfile((prev) => ({
        ...prev,
        goldCoins: prev.goldCoins + result.goldEarned,
        seasonXp: (prev.seasonXp ?? 0) + result.xpEarned,
        gamesPlayed: prev.gamesPlayed + 1,
        endlessBestStreak: Math.max(prev.endlessBestStreak ?? 0, result.streak),
      }));

      setDailyQuests(updateDailyQuestProgress('play_matches', 1, 'add'));
      setMatchHistory(
        recordMatchHistory({
          mode: 'endless',
          score: result.streak * 100,
          goldEarned: result.goldEarned,
          correctCount: result.streak,
          totalQuestions: result.streak + 1,
          avgResponseSec: result.avgResponseSec,
          result: result.streak >= 10 ? 'win' : 'completed',
          detail: `Streak ${result.streak} · +${result.xpEarned} XP`,
        })
      );
      contributeClanPoints(Math.max(40, result.streak * 25));
    },
    [persistProfile, contributeClanPoints]
  );

  const handleCompleteFastestFinger = useCallback(
    (result: FastestFingerResult) => {
      persistProfile((prev) => ({
        ...prev,
        goldCoins: prev.goldCoins + result.goldEarned,
        seasonXp: (prev.seasonXp ?? 0) + result.xpEarned,
        gamesPlayed: prev.gamesPlayed + 1,
        totalWins: result.won ? prev.totalWins + 1 : prev.totalWins,
        itemTimeFreeze:
          result.bonusItem === 'timeFreeze' ? Math.min(99, prev.itemTimeFreeze + 1) : prev.itemTimeFreeze,
        itemSafetyShield:
          result.bonusItem === 'safetyShield' ? Math.min(99, prev.itemSafetyShield + 1) : prev.itemSafetyShield,
        itemDoublePrize:
          result.bonusItem === 'doublePrize' ? Math.min(99, prev.itemDoublePrize + 1) : prev.itemDoublePrize,
        itemExpertHint:
          result.bonusItem === 'expertHint' ? Math.min(99, prev.itemExpertHint + 1) : prev.itemExpertHint,
      }));

      setDailyQuests(updateDailyQuestProgress('play_matches', 1, 'add'));
      setMatchHistory(
        recordMatchHistory({
          mode: 'endless',
          score: result.won ? Math.max(200, Math.round((15 - result.elapsedSec) * 100)) : 0,
          goldEarned: result.goldEarned,
          correctCount: result.won ? 1 : 0,
          totalQuestions: 1,
          avgResponseSec: result.elapsedSec,
          result: result.won ? 'win' : 'loss',
          detail: `Fastest Finger · ${result.elapsedSec.toFixed(1)}s`,
        })
      );
      contributeClanPoints(result.won ? 120 : 30);
    },
    [persistProfile, contributeClanPoints]
  );

  const handleCompleteSummit = useCallback(
    (result: SummitMatchResult) => {
      persistProfile((prev) => ({
        ...prev,
        goldCoins: prev.goldCoins + result.goldEarned,
        seasonXp: (prev.seasonXp ?? 0) + result.xpEarned,
        gamesPlayed: prev.gamesPlayed + 1,
        totalWins: result.score >= 150 ? prev.totalWins + 1 : prev.totalWins,
        summitBestScore: Math.max(prev.summitBestScore ?? 0, result.score),
      }));

      setDailyQuests(updateDailyQuestProgress('play_matches', 1, 'add'));
      setMatchHistory(
        recordMatchHistory({
          mode: 'summit',
          score: result.score,
          goldEarned: result.goldEarned,
          correctCount: result.correctCount,
          totalQuestions: Math.max(1, result.totalQuestions),
          avgResponseSec: result.avgResponseSec,
          result: result.score >= 150 ? 'win' : 'completed',
          detail: `${result.roundScores.join(' / ')} pts${result.crackedObstacle ? ' · Obstacle ✓' : ''}`,
        })
      );
      contributeClanPoints(Math.max(80, Math.round(result.score * 1.6)));
    },
    [persistProfile, contributeClanPoints]
  );

  const handleToggleVoice = useCallback(() => {
    setVoiceEnabled((prev) => {
      const next = !prev;
      // Sync enabled flag immediately inside the click gesture before child effects run
      voiceNarrator.setEnabled(next);
      return next;
    });
  }, []);

  const handleSelectMcPersona = useCallback(
    (persona: McPersona) => {
      soundEngine.playClick();
      setMcPersona(persona);
      voiceNarrator.setPersona(persona);
      if (voiceEnabled) {
        voiceNarrator.unlockSpeaker();
        voiceNarrator.testSpeaker(lang);
      }
    },
    [lang, voiceEnabled]
  );

  const handleClaimWheelReward = useCallback(
    (reward: WheelReward, paidCost: number, usedFreeSpin: boolean) => {
      if (usedFreeSpin) {
        const todayKey = getTodayUtcDateKey();
        saveLastWheelSpinDate(todayKey);
        setLastWheelSpinDate(todayKey);
      }
      const addCount = reward.itemCount ?? 0;
      const netDelta = reward.gold - paidCost;
      let balanceAfter = Math.max(0, profileRef.current.goldCoins - paidCost) + reward.gold;
      persistProfile((prev) => {
        balanceAfter = Math.max(0, prev.goldCoins - paidCost) + reward.gold;
        return {
          ...prev,
          goldCoins: balanceAfter,
          seasonXp: (prev.seasonXp ?? 0) + reward.xp,
          itemTimeFreeze:
            reward.item === 'timeFreeze' ? Math.min(99, prev.itemTimeFreeze + addCount) : prev.itemTimeFreeze,
          itemSafetyShield:
            reward.item === 'safetyShield' ? Math.min(99, prev.itemSafetyShield + addCount) : prev.itemSafetyShield,
          itemDoublePrize:
            reward.item === 'doublePrize' ? Math.min(99, prev.itemDoublePrize + addCount) : prev.itemDoublePrize,
          itemExpertHint:
            reward.item === 'expertHint' ? Math.min(99, prev.itemExpertHint + addCount) : prev.itemExpertHint,
        };
      });
      if (netDelta !== 0 || paidCost > 0) {
        logTransaction({
          type: 'wheel_spin',
          label: reward.label[lang],
          goldDelta: netDelta,
          balanceAfter,
          itemRef: usedFreeSpin ? 'free_spin' : 'paid_spin',
        });
      }
      showToast(reward.label[lang]);
    },
    [lang, logTransaction, persistProfile, showToast]
  );

  const handleTrainWeakestCategory = useCallback(
    async (category: QuestionCategory) => {
      soundEngine.playClick();
      setShowIqRadarModal(false);
      setActiveResumeCheckpoint(null);
      setActiveGhost(null);
      const pool = getOfflineQuestionPool('all').filter((q) => q.category === category);
      let source = pool;
      if (source.length === 0) {
        const bank = await loadQuestionBank();
        source = bank.ALL_QUESTIONS.filter((q) => q.category === category);
      }
      const shuffled = [...source].sort(() => Math.random() - 0.5).slice(0, 10);
      setSelectedCategory(category);
      setPlayMode('practice');
      setPresetQuestions(shuffled);
      setPlayRunKey((k) => k + 1);
      setActiveTab('play');
    },
    []
  );

  const handleFinishVisualBlitz = useCallback(
    (result: {
      score: number;
      correctCount: number;
      totalQuestions: number;
      maxStreak: number;
      goldEarned: number;
      avgResponseSec: number;
    }) => {
      const nextBest = saveVisualBlitzBestScore(result.score);
      setVisualBlitzBestScore(nextBest);
      const xpEarned = Math.max(40, Math.round(result.score / 22));
      const candidates: string[] = [];
      if (result.score >= 1500) candidates.push('blitz_master');
      if (result.maxStreak >= 10) candidates.push('streak_master');

      persistProfile((prev) => {
        const updated: UserProfileData = {
          ...prev,
          goldCoins: prev.goldCoins + result.goldEarned,
          seasonXp: (prev.seasonXp ?? 0) + xpEarned,
          gamesPlayed: prev.gamesPlayed + 1,
          totalWins: result.score >= 1200 ? prev.totalWins + 1 : prev.totalWins,
        };
        return candidates.length > 0 ? awardAchievementsOnProfile(updated, candidates) : updated;
      });

      setDailyQuests(updateDailyQuestProgress('play_matches', 1, 'add'));
      setDailyQuests(updateDailyQuestProgress('blitz_score', result.score, 'max'));
      setMatchHistory(
        recordMatchHistory({
          mode: 'visualblitz',
          score: result.score,
          goldEarned: result.goldEarned,
          correctCount: result.correctCount,
          totalQuestions: Math.max(1, result.totalQuestions),
          avgResponseSec: result.avgResponseSec,
          result: result.score >= 1200 ? 'win' : 'completed',
          detail: `Visual Blitz · Streak ${result.maxStreak} · +${xpEarned} XP`,
        })
      );
      contributeClanPoints(Math.max(60, Math.round(result.score / 5)));
    },
    [persistProfile, awardAchievementsOnProfile, contributeClanPoints]
  );

  const handleFinishBuzzerParty = useCallback(
    (result: {
      winnerName: string;
      winnerScore: number;
      playerCount: number;
      roundsPlayed: number;
      goldEarned: number;
    }) => {
      const xpEarned = Math.max(60, result.roundsPlayed * 12);
      persistProfile((prev) => ({
        ...prev,
        goldCoins: prev.goldCoins + result.goldEarned,
        seasonXp: (prev.seasonXp ?? 0) + xpEarned,
        gamesPlayed: prev.gamesPlayed + 1,
      }));
      setDailyQuests(updateDailyQuestProgress('play_matches', 1, 'add'));
      setMatchHistory(
        recordMatchHistory({
          mode: 'buzzer',
          score: Math.max(0, result.winnerScore),
          goldEarned: result.goldEarned,
          correctCount: result.roundsPlayed,
          totalQuestions: Math.max(1, result.roundsPlayed),
          avgResponseSec: 0,
          result: 'win',
          detail: `${result.winnerName} (${result.playerCount}P Buzzer · +${xpEarned} XP)`,
        })
      );
      contributeClanPoints(120);
    },
    [persistProfile, contributeClanPoints]
  );

  const handleCompleteCrownWheel = useCallback(
    (result: {
      won: boolean;
      crownsEarned: number;
      correctCount: number;
      totalAnswered: number;
      goldEarned: number;
      xpEarned: number;
      modeLabel: string;
    }) => {
      persistProfile((prev) => ({
        ...prev,
        goldCoins: prev.goldCoins + result.goldEarned,
        seasonXp: (prev.seasonXp ?? 0) + result.xpEarned,
        gamesPlayed: prev.gamesPlayed + 1,
        totalWins: result.won ? prev.totalWins + 1 : prev.totalWins,
      }));
      setDailyQuests(updateDailyQuestProgress('play_matches', 1, 'add'));
      setMatchHistory(
        recordMatchHistory({
          mode: 'crownwheel',
          score: result.crownsEarned * 300 + result.correctCount * 50,
          goldEarned: result.goldEarned,
          correctCount: result.correctCount,
          totalQuestions: Math.max(1, result.totalAnswered),
          avgResponseSec: 0,
          result: result.won ? 'win' : 'completed',
          detail: `${result.modeLabel} · ${result.crownsEarned}/6 Crowns · +${result.xpEarned} XP`,
        })
      );
      contributeClanPoints(result.won ? 280 : Math.max(80, result.crownsEarned * 45));
      showToast(
        lang === 'vi'
          ? `Vòng Quay Vương Miện: ${result.crownsEarned}/6 Vương Miện (+${result.goldEarned} Gold)`
          : `Crown Wheel: ${result.crownsEarned}/6 Crowns (+${result.goldEarned} Gold)`
      );
    },
    [lang, persistProfile, contributeClanPoints, showToast]
  );

  const handleCompleteMockExam = useCallback(
    (result: {
      score10: number;
      correctCount: number;
      totalQuestions: number;
      elapsedSec: number;
      goldEarned: number;
      xpEarned: number;
      categoryLabel: string;
    }) => {
      const passed = result.score10 >= 8.0;
      persistProfile((prev) => ({
        ...prev,
        goldCoins: prev.goldCoins + result.goldEarned,
        seasonXp: (prev.seasonXp ?? 0) + result.xpEarned,
        gamesPlayed: prev.gamesPlayed + 1,
        totalWins: passed ? prev.totalWins + 1 : prev.totalWins,
      }));
      setDailyQuests(updateDailyQuestProgress('play_matches', 1, 'add'));
      setMatchHistory(
        recordMatchHistory({
          mode: 'exam',
          score: Math.round(result.score10 * 100),
          goldEarned: result.goldEarned,
          correctCount: result.correctCount,
          totalQuestions: Math.max(1, result.totalQuestions),
          avgResponseSec:
            result.totalQuestions > 0 ? Number((result.elapsedSec / result.totalQuestions).toFixed(1)) : 0,
          result: passed ? 'win' : result.score10 >= 5 ? 'completed' : 'loss',
          detail: `${result.score10.toFixed(1)}/10 · ${result.categoryLabel} · +${result.xpEarned} XP`,
        })
      );
      contributeClanPoints(Math.max(80, Math.round(result.score10 * 28)));
      showToast(
        lang === 'vi'
          ? `Thi thử: ${result.score10.toFixed(1)}/10 (${result.correctCount}/${result.totalQuestions}) · +${result.goldEarned} Gold`
          : `Mock Exam: ${result.score10.toFixed(1)}/10 (${result.correctCount}/${result.totalQuestions}) · +${result.goldEarned} Gold`
      );
    },
    [lang, persistProfile, contributeClanPoints, showToast]
  );

  const handleCompleteMystery = useCallback(
    (result: {
      mode: '1p' | '2p';
      score: number;
      p2Score: number;
      solvedCount: number;
      totalRounds: number;
      goldEarned: number;
      xpEarned: number;
      detail: string;
    }) => {
      const topScore = result.mode === '2p' ? Math.max(result.score, result.p2Score) : result.score;
      const nextBest = saveMysteryBestScore(topScore);
      setMysteryBestScore(nextBest);
      setWeeklyGoal(addWeeklyGoalProgress(result.totalRounds));
      persistProfile((prev) => ({
        ...prev,
        goldCoins: prev.goldCoins + result.goldEarned,
        seasonXp: (prev.seasonXp ?? 0) + result.xpEarned,
        gamesPlayed: prev.gamesPlayed + 1,
        totalWins: result.solvedCount >= 4 ? prev.totalWins + 1 : prev.totalWins,
      }));
      setDailyQuests(updateDailyQuestProgress('play_matches', 1, 'add'));
      setMatchHistory(
        recordMatchHistory({
          mode: 'mystery',
          score: topScore,
          goldEarned: result.goldEarned,
          correctCount: result.solvedCount,
          totalQuestions: result.totalRounds,
          avgResponseSec: 0,
          result: result.solvedCount >= 4 ? 'win' : 'completed',
          detail: result.detail,
        })
      );
      contributeClanPoints(Math.max(80, Math.round(topScore / 10)));
      showToast(
        lang === 'vi'
          ? `Lật 5 Dữ Kiện: ${topScore.toLocaleString()} pts · +${result.goldEarned} Gold`
          : `5-Clue Mystery: ${topScore.toLocaleString()} pts · +${result.goldEarned} Gold`
      );
    },
    [lang, persistProfile, contributeClanPoints, showToast]
  );

  const handleCompleteWager = useCallback(
    (result: {
      finalChips: number;
      cashedOut: boolean;
      roundsCleared: number;
      correctCount: number;
      totalAnswered: number;
      goldEarned: number;
      xpEarned: number;
      detail: string;
    }) => {
      const nextBest = saveWagerBestChips(result.finalChips);
      setWagerBestChips(nextBest);
      persistProfile((prev) => ({
        ...prev,
        goldCoins: prev.goldCoins + result.goldEarned,
        seasonXp: (prev.seasonXp ?? 0) + result.xpEarned,
        gamesPlayed: prev.gamesPlayed + 1,
        totalWins: result.finalChips >= 1000 ? prev.totalWins + 1 : prev.totalWins,
      }));
      setDailyQuests(updateDailyQuestProgress('play_matches', 1, 'add'));
      setMatchHistory(
        recordMatchHistory({
          mode: 'wager',
          score: result.finalChips,
          goldEarned: result.goldEarned,
          correctCount: result.correctCount,
          totalQuestions: Math.max(1, result.totalAnswered),
          avgResponseSec: 0,
          result: result.finalChips >= 1000 ? 'win' : result.finalChips > 0 ? 'completed' : 'loss',
          detail: result.detail,
        })
      );
      contributeClanPoints(Math.max(60, Math.round(result.finalChips / 12)));
      showToast(
        lang === 'vi'
          ? `Sàn Cược 7 Vòng: ${result.finalChips.toLocaleString()} Chips · +${result.goldEarned} Gold`
          : `Wager Gauntlet: ${result.finalChips.toLocaleString()} Chips · +${result.goldEarned} Gold`
      );
    },
    [lang, persistProfile, contributeClanPoints, showToast]
  );

  const handleCompleteChronology = useCallback(
    (result: {
      score: number;
      perfectRounds: number;
      totalRounds: number;
      goldEarned: number;
      xpEarned: number;
    }) => {
      const nextBest = saveChronologyBestScore(result.score);
      setChronologyBestScore(nextBest);
      persistProfile((prev) => ({
        ...prev,
        goldCoins: prev.goldCoins + result.goldEarned,
        seasonXp: (prev.seasonXp ?? 0) + result.xpEarned,
        gamesPlayed: prev.gamesPlayed + 1,
        totalWins: result.perfectRounds >= 3 ? prev.totalWins + 1 : prev.totalWins,
      }));
      setDailyQuests(updateDailyQuestProgress('play_matches', 1, 'add'));
      setWeeklyGoal(addWeeklyGoalProgress(result.totalRounds));
      setMatchHistory(
        recordMatchHistory({
          mode: 'chronology',
          score: result.score,
          goldEarned: result.goldEarned,
          correctCount: result.perfectRounds,
          totalQuestions: result.totalRounds,
          avgResponseSec: 0,
          result: result.perfectRounds >= 3 ? 'win' : 'completed',
          detail: `${result.perfectRounds}/${result.totalRounds} perfect`,
        })
      );
      contributeClanPoints(Math.max(40, Math.round(result.score / 12)));
      showToast(
        lang === 'vi'
          ? `Thang Thứ Hạng: ${result.score.toLocaleString()}đ · +${result.goldEarned} Gold`
          : `Chronology Ladder: ${result.score.toLocaleString()} pts · +${result.goldEarned} Gold`
      );
    },
    [lang, persistProfile, contributeClanPoints, showToast]
  );

  const handleCompleteConnections = useCallback(
    (result: {
      won: boolean;
      boardTitle: string;
      mistakesUsed: number;
      solvedGroups: number;
      goldEarned: number;
      xpEarned: number;
    }) => {
      if (result.won) {
        setConnectionsWins(incrementConnectionsWins());
      }
      persistProfile((prev) => ({
        ...prev,
        goldCoins: prev.goldCoins + result.goldEarned,
        seasonXp: (prev.seasonXp ?? 0) + result.xpEarned,
        gamesPlayed: prev.gamesPlayed + 1,
        totalWins: result.won ? prev.totalWins + 1 : prev.totalWins,
      }));
      setDailyQuests(updateDailyQuestProgress('play_matches', 1, 'add'));
      setWeeklyGoal(addWeeklyGoalProgress(4));
      setMatchHistory(
        recordMatchHistory({
          mode: 'connections',
          score: result.solvedGroups * 250,
          goldEarned: result.goldEarned,
          correctCount: result.solvedGroups,
          totalQuestions: 4,
          avgResponseSec: 0,
          result: result.won ? 'win' : 'loss',
          detail: `${result.boardTitle} (${result.solvedGroups}/4)`,
        })
      );
      contributeClanPoints(result.won ? 90 : 30);
      showToast(
        lang === 'vi'
          ? `Kết Nối 4×4: ${result.solvedGroups}/4 nhóm · +${result.goldEarned} Gold`
          : `Connections 4×4: ${result.solvedGroups}/4 groups · +${result.goldEarned} Gold`
      );
    },
    [lang, persistProfile, contributeClanPoints, showToast]
  );

  const handleCompleteTriathlon = useCallback(
    (result: {
      score: number;
      medal: DailyTriathlonMedal;
      correctCount: number;
      totalTasks: number;
      goldEarned: number;
      xpEarned: number;
    }) => {
      const nextRec = saveDailyTriathlonRecord(result.medal, result.score);
      setTriathlonRecord(nextRec);
      persistProfile((prev) => ({
        ...prev,
        goldCoins: prev.goldCoins + result.goldEarned,
        seasonXp: (prev.seasonXp ?? 0) + result.xpEarned,
        gamesPlayed: prev.gamesPlayed + 1,
        totalWins: result.medal === 'gold' || result.medal === 'diamond' ? prev.totalWins + 1 : prev.totalWins,
      }));
      setDailyQuests(updateDailyQuestProgress('play_matches', 1, 'add'));
      setWeeklyGoal(addWeeklyGoalProgress(result.totalTasks));
      setMatchHistory(
        recordMatchHistory({
          mode: 'triathlon',
          score: result.score,
          goldEarned: result.goldEarned,
          correctCount: result.correctCount,
          totalQuestions: result.totalTasks,
          avgResponseSec: 0,
          result: result.medal === 'gold' || result.medal === 'diamond' ? 'win' : 'completed',
          detail: `${result.medal.toUpperCase()} · ${result.score.toLocaleString()} pts`,
        })
      );
      contributeClanPoints(Math.max(80, Math.round(result.score / 10)));
      showToast(
        lang === 'vi'
          ? `Triathlon (${result.medal.toUpperCase()}): +${result.goldEarned} Gold · +${result.xpEarned} XP`
          : `Daily Triathlon (${result.medal.toUpperCase()}): +${result.goldEarned} Gold · +${result.xpEarned} XP`
      );
    },
    [lang, persistProfile, contributeClanPoints, showToast]
  );

  const handleTogglePinMode = useCallback((modeId: string) => {
    setPinnedModeIds((prev) => {
      const exists = prev.includes(modeId);
      const next = exists ? prev.filter((id) => id !== modeId) : [modeId, ...prev].slice(0, 4);
      soundEngine.playClick();
      return savePinnedModes(next);
    });
  }, []);

  const handleOpenAudioFlashcards = useCallback((packId?: string) => {
    voiceNarrator.unlockSpeaker();
    soundEngine.playClick();
    setStudyInitialMode('flashcard');
    setStudyInitialSourceId(packId ?? 'core-classic');
    setShowStudyModal(true);
  }, []);

  const handleBackupRestored = useCallback(() => {
    const nextSettings = loadAppSettings();
    setSoundEnabled(nextSettings.soundEnabled);
    setMusicEnabled(nextSettings.musicEnabled);
    setSfxVolume(nextSettings.sfxVolume);
    setMusicVolume(nextSettings.musicVolume);
    setHapticsEnabled(nextSettings.hapticsEnabled);
    setVoiceEnabled(nextSettings.voiceEnabled);
    setVoiceRate(nextSettings.voiceRate);
    setVoiceReadOptions(nextSettings.voiceReadOptions);
    setVoiceReadExplanation(nextSettings.voiceReadExplanation);
    setMcPersona(nextSettings.mcPersona);
    setLiteMode(nextSettings.liteMode);
    setLargeText(nextSettings.largeText);
    setColorblindMode(nextSettings.colorblindMode);
    setLang(nextSettings.lang);
    const restoredProfile = loadLocalProfile();
    profileRef.current = restoredProfile;
    setProfile(restoredProfile);
    setTransactions(loadTransactionLedger());
    setOfflinePacks(loadOfflinePacksMap());
    setWrongAnswers(loadWrongAnswers());
    setCategoryStats(loadCategoryStats());
    setDailyQuests(loadDailyQuestState());
    setMatchHistory(loadMatchHistory());
    setWorldTourStarsMap(loadWorldTourStarsMap());
    setPinnedModeIds(loadPinnedModes());
    setChronologyBestScore(loadChronologyBestScore());
    setConnectionsWins(loadConnectionsWins());
    setTriathlonRecord(loadDailyTriathlonRecord());
    setWagerBestChips(loadWagerBestChips());
    setMysteryBestScore(loadMysteryBestScore());
    setVisualBlitzBestScore(loadVisualBlitzBestScore());
    setStreakFreezes(loadStreakFreezeCount());
    setWeeklyGoal(loadWeeklyGoalState());
    setSpireBestFloor(loadSpireBestFloor());
    setTrueFalseBestScore(loadTrueFalseBestScore());
    setWordleWins(loadWordleWins());
    setStudyHeatmap(loadStudyHeatmap());
    setPomodoroSessions(loadPomodoroSessions());
    showToast(lang === 'vi' ? 'Đã khôi phục toàn bộ dữ liệu Offline!' : 'Offline backup restored!');
  }, [lang, showToast]);

  const handleCompleteSpire = useCallback(
    (result: {
      floorsCleared: number;
      score: number;
      goldEarned: number;
      xpEarned: number;
      relicsCount: number;
      correctCount: number;
      totalAnswered: number;
      victory: boolean;
    }) => {
      setSpireBestFloor(saveSpireBestFloor(result.floorsCleared));
      setStudyHeatmap(recordStudyHeatmapActivity(Math.max(1, result.totalAnswered)));
      setWeeklyGoal(addWeeklyGoalProgress(Math.max(1, result.totalAnswered)));
      persistProfile((prev) => ({
        ...prev,
        goldCoins: prev.goldCoins + result.goldEarned,
        seasonXp: (prev.seasonXp ?? 0) + result.xpEarned,
        gamesPlayed: prev.gamesPlayed + 1,
        totalWins: result.victory ? prev.totalWins + 1 : prev.totalWins,
      }));
      setDailyQuests(updateDailyQuestProgress('play_matches', 1, 'add'));
      setMatchHistory(
        recordMatchHistory({
          mode: 'spire',
          score: result.score,
          goldEarned: result.goldEarned,
          correctCount: result.correctCount,
          totalQuestions: Math.max(1, result.totalAnswered),
          avgResponseSec: 0,
          result: result.victory ? 'win' : result.floorsCleared >= 5 ? 'completed' : 'loss',
          detail: `Floor ${result.floorsCleared}/10 · ${result.relicsCount} Relics`,
        })
      );
      contributeClanPoints(Math.max(50, Math.round(result.score / 25)));
      showToast(
        lang === 'vi'
          ? `Tháp Tri Thức: Tầng ${result.floorsCleared}/10 · +${result.goldEarned} Gold`
          : `Knowledge Spire: Floor ${result.floorsCleared}/10 · +${result.goldEarned} Gold`
      );
    },
    [lang, persistProfile, contributeClanPoints, showToast]
  );

  const handleCompleteTrueFalse = useCallback(
    (result: {
      variant: '1p' | '2p';
      score: number;
      correctCount: number;
      totalRounds: number;
      goldEarned: number;
      xpEarned: number;
      detail: string;
    }) => {
      if (result.variant === '1p') {
        setTrueFalseBestScore(saveTrueFalseBestScore(result.score));
      }
      setStudyHeatmap(recordStudyHeatmapActivity(Math.max(1, result.totalRounds)));
      setWeeklyGoal(addWeeklyGoalProgress(Math.max(1, result.totalRounds)));
      persistProfile((prev) => ({
        ...prev,
        goldCoins: prev.goldCoins + result.goldEarned,
        seasonXp: (prev.seasonXp ?? 0) + result.xpEarned,
        gamesPlayed: prev.gamesPlayed + 1,
        totalWins:
          result.variant === '2p' || result.correctCount >= 8 ? prev.totalWins + 1 : prev.totalWins,
      }));
      setDailyQuests(updateDailyQuestProgress('play_matches', 1, 'add'));
      setMatchHistory(
        recordMatchHistory({
          mode: 'truefalse',
          score: result.score,
          goldEarned: result.goldEarned,
          correctCount: result.correctCount,
          totalQuestions: Math.max(1, result.totalRounds),
          avgResponseSec: 0,
          result: result.variant === '2p' || result.correctCount >= 8 ? 'win' : 'completed',
          detail: result.detail,
        })
      );
      contributeClanPoints(Math.max(40, Math.round(result.score / 20)));
      showToast(
        lang === 'vi'
          ? `Thật Hay Giả: +${result.goldEarned} Gold · +${result.xpEarned} XP`
          : `True or False: +${result.goldEarned} Gold · +${result.xpEarned} XP`
      );
    },
    [lang, persistProfile, contributeClanPoints, showToast]
  );

  const handleCompleteWordle = useCallback(
    (result: {
      word: string;
      won: boolean;
      attempts: number;
      cluesUsed: number;
      goldEarned: number;
      xpEarned: number;
    }) => {
      if (result.won) {
        setWordleWins(incrementWordleWins());
      }
      setStudyHeatmap(recordStudyHeatmapActivity(result.won ? 3 : 1));
      setWeeklyGoal(addWeeklyGoalProgress(1));
      persistProfile((prev) => ({
        ...prev,
        goldCoins: prev.goldCoins + result.goldEarned,
        seasonXp: (prev.seasonXp ?? 0) + result.xpEarned,
        gamesPlayed: prev.gamesPlayed + 1,
        totalWins: result.won ? prev.totalWins + 1 : prev.totalWins,
      }));
      setDailyQuests(updateDailyQuestProgress('play_matches', 1, 'add'));
      setMatchHistory(
        recordMatchHistory({
          mode: 'wordle',
          score: result.won ? (7 - result.attempts) * 200 : 100,
          goldEarned: result.goldEarned,
          correctCount: result.won ? 1 : 0,
          totalQuestions: 1,
          avgResponseSec: 0,
          result: result.won ? 'win' : 'loss',
          detail: `${result.word} · ${result.attempts}/6`,
        })
      );
      contributeClanPoints(result.won ? 70 : 20);
      showToast(
        lang === 'vi'
          ? `Giải Mã "${result.word}": +${result.goldEarned} Gold`
          : `Wordle "${result.word}": +${result.goldEarned} Gold`
      );
    },
    [lang, persistProfile, contributeClanPoints, showToast]
  );

  const handleCompletePomodoroSession = useCallback(() => {
    const nextSessions = incrementPomodoroSessions();
    setPomodoroSessions(nextSessions);
    setStudyHeatmap(recordStudyHeatmapActivity(5));
    persistProfile((prev) => ({
      ...prev,
      goldCoins: prev.goldCoins + 60,
      seasonXp: (prev.seasonXp ?? 0) + 35,
    }));
    showToast(
      lang === 'vi'
        ? `Hoàn thành phiên Pomodoro #${nextSessions}! +60 Gold · +35 XP`
        : `Pomodoro session #${nextSessions} complete! +60 Gold · +35 XP`
    );
  }, [lang, persistProfile, showToast]);

  const dueSrsCount = useMemo(() => {
    const srsMap = loadSrsMap();
    const now = Date.now();
    let due = 0;
    const seen = new Set<string>();
    for (const item of wrongAnswers) {
      seen.add(item.question.id);
      const st = srsMap[item.question.id];
      if (!st || st.nextReviewAt <= now) due += 1;
    }
    for (const [qid, st] of Object.entries(srsMap)) {
      if (!seen.has(qid) && st.nextReviewAt <= now) due += 1;
    }
    return due;
  }, [wrongAnswers, studyHeatmap]);

  const handleCompleteJeopardy = useCallback(
    (result: {
      score: number;
      won: boolean;
      goldEarned: number;
      xpEarned: number;
      correctCount: number;
      totalAnswered: number;
      modeLabel: string;
    }) => {
      persistProfile((prev) => ({
        ...prev,
        goldCoins: prev.goldCoins + result.goldEarned,
        seasonXp: (prev.seasonXp ?? 0) + result.xpEarned,
        gamesPlayed: prev.gamesPlayed + 1,
        totalWins: result.won ? prev.totalWins + 1 : prev.totalWins,
        jeopardyBestScore: Math.max(prev.jeopardyBestScore ?? 0, result.score),
      }));
      setDailyQuests(updateDailyQuestProgress('play_matches', 1, 'add'));
      setMatchHistory(
        recordMatchHistory({
          mode: 'jeopardy',
          score: result.score,
          goldEarned: result.goldEarned,
          correctCount: result.correctCount,
          totalQuestions: Math.max(1, result.totalAnswered),
          avgResponseSec: 0,
          result: result.won ? 'win' : 'completed',
          detail: `${result.modeLabel} · +${result.xpEarned} XP`,
        })
      );
      contributeClanPoints(result.won ? 280 : 120);
    },
    [persistProfile, contributeClanPoints]
  );

  const handleCompleteWorldTour = useCallback(
    (result: {
      stageId: string;
      stageNumber: number;
      cityName: string;
      starsEarned: number;
      totalStarsAfter: number;
      correctCount: number;
      totalQuestions: number;
      goldEarned: number;
      xpEarned: number;
    }) => {
      const updatedMap = saveWorldTourStageStars(result.stageId, result.starsEarned);
      setWorldTourStarsMap(updatedMap);
      const totalStars = Object.values(updatedMap).reduce((sum, n) => sum + n, 0);

      persistProfile((prev) => ({
        ...prev,
        goldCoins: prev.goldCoins + result.goldEarned,
        seasonXp: (prev.seasonXp ?? 0) + result.xpEarned,
        gamesPlayed: prev.gamesPlayed + 1,
        totalWins: result.starsEarned >= 1 ? prev.totalWins + 1 : prev.totalWins,
        worldTourStars: Math.max(prev.worldTourStars ?? 0, totalStars),
      }));
      setDailyQuests(updateDailyQuestProgress('play_matches', 1, 'add'));
      setMatchHistory(
        recordMatchHistory({
          mode: 'worldtour',
          score: result.correctCount * 200,
          goldEarned: result.goldEarned,
          correctCount: result.correctCount,
          totalQuestions: result.totalQuestions,
          avgResponseSec: 0,
          result: result.starsEarned >= 1 ? 'win' : 'loss',
          detail: `#${result.stageNumber} ${result.cityName} · ${result.starsEarned}★`,
        })
      );
      contributeClanPoints(result.starsEarned * 90);
      if (result.starsEarned >= 1) {
        showToast(`${result.cityName}: ${result.starsEarned}★ (+${result.goldEarned} Gold)`);
      }
    },
    [persistProfile, contributeClanPoints, showToast]
  );

  const handleUpdateProfileIdentity = useCallback(
    (displayName: string, battleCry: string) => {
      const cleanName = displayName.trim().slice(0, 36);
      const cleanCry = battleCry.trim().slice(0, 60);
      if (cleanName.length < 2) return;
      persistProfile((prev) => ({
        ...prev,
        displayName: cleanName,
        battleCry: cleanCry,
      }));
      showToast(lang === 'vi' ? 'Đã cập nhật hồ sơ cá nhân!' : 'Profile identity updated!');
    },
    [persistProfile, showToast, lang]
  );

  const handleStartInstantRoyale = useCallback(() => {
    soundEngine.playClick();
    setAutoStartRoyale(true);
    setActiveTab('multiplayer');
  }, []);

  const handleMultiplayerReward = useCallback(
    (
      goldEarned: number,
      scoreEarned: number,
      won: boolean,
      isRanked: boolean,
      isRoyale = false,
      isTeam = false
    ) => {
      const candidates: string[] = [];
      if (won) candidates.push('pvp_gladiator');
      if (won && isRoyale) candidates.push('royale_survivor');
      const xpEarned = won ? (isRoyale ? 140 : isTeam ? 125 : 110) : 55;

      let balanceAfter = profileRef.current.goldCoins + goldEarned;
      persistProfile((prev) => {
        const ratingDelta = isRanked ? (won ? 28 : -14) : won ? 10 : 0;
        const nextRating = Math.max(800, Math.min(9999, prev.pvpRating + ratingDelta));
        const updated: UserProfileData = {
          ...prev,
          goldCoins: prev.goldCoins + goldEarned,
          seasonXp: (prev.seasonXp ?? 0) + xpEarned,
          bestScore: Math.max(prev.bestScore, scoreEarned),
          gamesPlayed: prev.gamesPlayed + 1,
          totalWins: won ? prev.totalWins + 1 : prev.totalWins,
          royaleWins: won && isRoyale ? prev.royaleWins + 1 : prev.royaleWins,
          pvpRating: nextRating,
        };
        const finalProfile = candidates.length > 0 ? awardAchievementsOnProfile(updated, candidates) : updated;
        balanceAfter = finalProfile.goldCoins;
        return finalProfile;
      });
      if (goldEarned > 0) {
        logTransaction({
          type: 'match_reward',
          label: isRoyale ? 'Battle Royale' : isTeam ? '2v2 Team Arena' : isRanked ? 'Ranked 1v1' : 'Arena Match',
          goldDelta: goldEarned,
          balanceAfter,
          itemRef: isRoyale ? 'royale' : isTeam ? 'team' : 'pvp',
        });
      }

      setDailyQuests(updateDailyQuestProgress('play_matches', 1, 'add'));
      setMatchHistory(
        recordMatchHistory({
          mode: isRoyale ? 'royale' : isTeam ? 'team' : 'pvp',
          score: scoreEarned,
          goldEarned,
          correctCount: won ? 8 : 5,
          totalQuestions: 10,
          avgResponseSec: 0,
          result: won ? 'win' : 'loss',
          detail: `${
            isRoyale ? 'Battle Royale' : isTeam ? '2v2 Team' : isRanked ? 'Ranked 1v1' : 'Arena Room'
          } · +${xpEarned} XP`,
        })
      );

      contributeClanPoints(won ? 350 : 120);
    },
    [persistProfile, awardAchievementsOnProfile, contributeClanPoints, logTransaction]
  );

  const handleCreateClan = useCallback(
    async (name: string, tag: string, description: string) => {
      if (!firebaseUser) throw new Error(t.clanSignInNote);
      const created = await createClanInCloud(firebaseUser, name, tag, description);
      persistProfile((prev) => ({
        ...prev,
        clanId: created.clanId,
        clanTag: created.tag,
      }));
      soundEngine.playMilestone();
      showToast(`[${created.tag}] ${created.name}`);
    },
    [firebaseUser, t.clanSignInNote, persistProfile, showToast]
  );

  const handleJoinClan = useCallback(
    async (clan: ClanData) => {
      if (!firebaseUser) throw new Error(t.clanSignInNote);
      await joinClanInCloud(firebaseUser, clan);
      persistProfile((prev) => ({
        ...prev,
        clanId: clan.clanId,
        clanTag: clan.tag,
      }));
      soundEngine.playMilestone();
      showToast(`[${clan.tag}] ${clan.name}`);
    },
    [firebaseUser, t.clanSignInNote, persistProfile, showToast]
  );

  const handleLeaveClan = useCallback(async () => {
    if (!firebaseUser || !profileRef.current.clanId) return;
    await leaveClanInCloud(firebaseUser, profileRef.current.clanId);
    persistProfile((prev) => ({
      ...prev,
      clanId: '',
      clanTag: '',
    }));
  }, [firebaseUser, persistProfile]);

  const handleClaimClanChest = useCallback(() => {
    const week = getCurrentWeekKey();
    let balanceAfter: number | null = null;
    persistProfile((prev) => {
      if (prev.lastClanChestWeek === week || !prev.clanId) return prev;
      balanceAfter = prev.goldCoins + 350;
      return {
        ...prev,
        goldCoins: balanceAfter,
        itemSafetyShield: Math.min(99, prev.itemSafetyShield + 1),
        lastClanChestWeek: week,
      };
    });
    if (balanceAfter !== null) {
      logTransaction({
        type: 'clan_chest',
        label: t.clanChestTitle,
        goldDelta: 350,
        balanceAfter,
        itemRef: week,
      });
      soundEngine.playVictory();
      showToast(`${t.clanChestTitle}: +350 Gold & +1 ${t.itemSafetyShield}`);
    }
  }, [logTransaction, persistProfile, showToast, t.clanChestTitle, t.itemSafetyShield]);

  const handleClaimReward = useCallback(
    async (reward: RewardDefinition) => {
      if (profile.unlockedRewards.includes(reward.id)) return;
      if (firebaseUser && navigator.onLine) {
        await recordRewardClaimInCloud(firebaseUser, reward, lang);
      }
      let balanceAfter: number | null = null;
      persistProfile((prev) => {
        if (prev.unlockedRewards.includes(reward.id)) return prev;
        const addCount = reward.bonusItemCount ?? 0;
        balanceAfter = prev.goldCoins + reward.goldBonus;
        return {
          ...prev,
          goldCoins: balanceAfter,
          itemTimeFreeze:
            reward.bonusItem === 'timeFreeze' ? Math.min(99, prev.itemTimeFreeze + addCount) : prev.itemTimeFreeze,
          itemSafetyShield:
            reward.bonusItem === 'safetyShield' ? Math.min(99, prev.itemSafetyShield + addCount) : prev.itemSafetyShield,
          itemDoublePrize:
            reward.bonusItem === 'doublePrize' ? Math.min(99, prev.itemDoublePrize + addCount) : prev.itemDoublePrize,
          itemExpertHint:
            reward.bonusItem === 'expertHint' ? Math.min(99, prev.itemExpertHint + addCount) : prev.itemExpertHint,
          unlockedRewards: [...prev.unlockedRewards, reward.id],
        };
      });
      if (balanceAfter !== null) {
        logTransaction({
          type: 'reward_claim',
          label: reward.title[lang],
          goldDelta: reward.goldBonus,
          balanceAfter,
          itemRef: reward.id,
        });
      }
    },
    [profile.unlockedRewards, firebaseUser, lang, logTransaction, persistProfile]
  );

  const checkVaultAchievement = useCallback(
    (packsCount: number) => {
      if (packsCount >= 3) {
        persistProfile((prev) => awardAchievementsOnProfile(prev, ['scholar_vault']));
      }
    },
    [persistProfile, awardAchievementsOnProfile]
  );

  const handleDownloadPack = useCallback(
    async (packId: string) => {
      try {
        const res = await fetch(`/api/packs/${encodeURIComponent(packId)}`);
        if (res.ok) {
          const fullPack = (await res.json()) as QuestionPackFull;
          const nextMap = saveOfflinePack(fullPack);
          setOfflinePacks(nextMap);
          persistProfile((prev) => ({
            ...prev,
            downloadedPackIds: Array.from(new Set([...prev.downloadedPackIds, packId])),
          }));
          checkVaultAchievement(Object.keys(nextMap).length);
          return;
        }
      } catch {
        // Fallback to local bundle if network interrupted
      }
      const meta = QUESTION_PACKS_META.find((p) => p.id === packId);
      if (meta) {
        const bank = await loadQuestionBank();
        const localFull: QuestionPackFull = {
          ...meta,
          questions: bank.ALL_QUESTIONS.filter((q) => q.packId === packId),
        };
        const nextMap = saveOfflinePack(localFull);
        setOfflinePacks(nextMap);
        persistProfile((prev) => ({
          ...prev,
          downloadedPackIds: Array.from(new Set([...prev.downloadedPackIds, packId])),
        }));
        checkVaultAchievement(Object.keys(nextMap).length);
      }
    },
    [persistProfile, checkVaultAchievement]
  );

  const handleSaveCustomPack = useCallback(
    (pack: QuestionPackFull) => {
      const nextMap = saveOfflinePack(pack);
      setOfflinePacks(nextMap);
      persistProfile((prev) => {
        const withPack: UserProfileData = {
          ...prev,
          downloadedPackIds: Array.from(new Set([...prev.downloadedPackIds, pack.id])).slice(0, 30),
        };
        const candidates = ['ai_creator'];
        if (Object.keys(nextMap).length >= 3) candidates.push('scholar_vault');
        return awardAchievementsOnProfile(withPack, candidates);
      });
    },
    [persistProfile, awardAchievementsOnProfile]
  );

  const handlePlayCoachPack = useCallback(
    (pack: QuestionPackFull) => {
      handleSaveCustomPack(pack);
      setShowStudyModal(false);
      setActiveGhost(null);
      setPlayMode('practice');
      setPresetQuestions(pack.questions.slice(0, 15));
      setPlayRunKey((k) => k + 1);
      setActiveTab('play');
    },
    [handleSaveCustomPack]
  );

  const handlePublishStudioPack = useCallback(
    async (pack: QuestionPackFull): Promise<{ shareCode: string; pack: QuestionPackFull }> => {
      const res = await fetch('/api/shared-decks', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          pack,
          authorName: profileRef.current.displayName,
        }),
      });
      const payload = (await res.json()) as {
        shareCode?: string;
        pack?: QuestionPackFull;
        error?: string;
      };
      if (!res.ok || !payload.shareCode || !payload.pack) {
        throw new Error(payload.error || 'Could not publish shared deck.');
      }

      const publishedPack: QuestionPackFull = {
        ...payload.pack,
        shareCode: payload.shareCode,
        isStudio: true,
      };

      if (firebaseUser && navigator.onLine) {
        try {
          await publishSharedDeckInCloud(firebaseUser, payload.shareCode, publishedPack, lang);
        } catch {
          // Server share code already succeeded; continue smoothly
        }
      }

      handleSaveCustomPack(publishedPack);
      showToast(`${t.studioShareCodeLabel}: ${payload.shareCode}`);
      return { shareCode: payload.shareCode, pack: publishedPack };
    },
    [firebaseUser, lang, handleSaveCustomPack, showToast, t.studioShareCodeLabel]
  );

  const handleImportSharedCode = useCallback(
    async (code: string) => {
      const clean = code.trim().toUpperCase();
      let foundPack: QuestionPackFull | null = null;
      try {
        const res = await fetch(`/api/shared-decks/${encodeURIComponent(clean)}`);
        if (res.ok) {
          const data = (await res.json()) as { pack?: QuestionPackFull };
          if (data.pack) foundPack = data.pack;
        }
      } catch {
        // Fallback to cloud Firestore below
      }

      if (!foundPack && firebaseUser && navigator.onLine) {
        foundPack = await fetchSharedDeckFromCloud(clean);
      }

      if (!foundPack) {
        throw new Error(
          lang === 'vi'
            ? `Không tìm thấy bộ đề với mã "${clean}".`
            : `No shared deck found for code "${clean}".`
        );
      }

      handleSaveCustomPack(foundPack);
      showToast(`${t.downloaded}: ${foundPack.title[lang] || foundPack.title.en}`);
    },
    [firebaseUser, lang, handleSaveCustomPack, showToast, t.downloaded]
  );

  const handleRemovePack = useCallback(
    (packId: string) => {
      const nextMap = removeOfflinePack(packId);
      setOfflinePacks(nextMap);
      persistProfile((prev) => ({
        ...prev,
        downloadedPackIds: prev.downloadedPackIds.filter((id) => id !== packId),
      }));
    },
    [persistProfile]
  );

  const handleDownloadAllPacks = useCallback(async () => {
    const missing = QUESTION_PACKS_META.filter((p) => !offlinePacks[p.id]);
    for (const pack of missing) {
      await handleDownloadPack(pack.id);
    }
  }, [offlinePacks, handleDownloadPack]);

  const offlineQuestionCount = useMemo(
    () => Object.values(offlinePacks).reduce((sum, p) => sum + p.questions.length, 0),
    [offlinePacks]
  );

  const activeQuestionPool = useMemo(
    () => getOfflineQuestionPool(activePackFilter),
    [activePackFilter, offlinePacks]
  );

  const navItems: { id: AppTab; label: string; icon: React.ReactNode }[] = [
    { id: 'home', label: t.navHome, icon: <Home className="w-5 h-5" /> },
    { id: 'multiplayer', label: t.navArena, icon: <Users className="w-5 h-5" /> },
    { id: 'packs', label: t.navPacks, icon: <BookOpen className="w-5 h-5" /> },
    { id: 'leaderboard', label: t.navLeaderboard, icon: <Award className="w-5 h-5" /> },
    { id: 'rewards', label: t.navRewards, icon: <Gift className="w-5 h-5" /> },
  ];

  const guardedModeLabel = useCallback(
    (tab: AppTab): string | null => {
      if (tab === 'play') {
        return lang === 'vi'
          ? 'Ghế Nóng 15 Câu'
          : lang === 'ja'
            ? '15問ホットシート'
            : lang === 'es'
              ? 'Silla Caliente 15 Niveles'
              : '15-Level Hot Seat';
      }
      if (tab === 'exam') {
        return lang === 'vi'
          ? 'Phòng Thi Thử'
          : lang === 'ja'
            ? '模擬試験ホール'
            : lang === 'es'
              ? 'Examen Simulado'
              : 'Mock Exam Hall';
      }
      if (tab === 'spire') {
        return lang === 'vi'
          ? 'Tháp Tri Thức 10 Tầng'
          : lang === 'ja'
            ? '知識の塔（10階）'
            : lang === 'es'
              ? 'Torre del Saber'
              : 'Knowledge Spire';
      }
      return null;
    },
    [lang]
  );

  const requestLeaveCurrentRun = useCallback(
    (action: () => void) => {
      const label = guardedModeLabel(activeTab);
      if (label) {
        setPendingExit({ modeName: label, action });
      } else {
        action();
      }
    },
    [activeTab, guardedModeLabel]
  );

  const handleNavSwitch = useCallback(
    (targetTab: AppTab) => {
      if (targetTab === activeTab) return;
      requestLeaveCurrentRun(() => {
        voiceNarrator.stop();
        soundEngine.stopTensionMusic();
        setActiveGhost(null);
        setActiveTab(targetTab);
      });
    },
    [activeTab, requestLeaveCurrentRun]
  );

  const handleOnboardingSkip = useCallback(() => {
    try {
      window.localStorage.setItem('millionaire_onboarding_done_v1', '1');
    } catch {
      // Ignore storage errors in private mode
    }
    setShowOnboarding(false);
  }, []);

  const handleOnboardingComplete = useCallback(
    (displayName: string, track: OnboardingTrack) => {
      try {
        window.localStorage.setItem('millionaire_onboarding_done_v1', '1');
      } catch {
        // Ignore storage errors
      }
      if (displayName.length >= 2) {
        persistProfile((prev) => ({
          ...prev,
          displayName: displayName.slice(0, 32),
        }));
      }
      setShowOnboarding(false);
      soundEngine.playSelect();
      if (track === 'classic') {
        handleStartSoloRun('all');
      } else if (track === 'quick') {
        setPlayRunKey((k) => k + 1);
        setActiveTab('truefalse');
      } else {
        setPlayRunKey((k) => k + 1);
        setActiveTab('exam');
      }
    },
    [persistProfile, handleStartSoloRun]
  );

  const activeTheme = STUDIO_THEMES[profile.equippedTheme ?? 'classic_gold'] ?? STUDIO_THEMES.classic_gold;
  const isArenaFullscreen =
    activeTab !== 'home' &&
    activeTab !== 'packs' &&
    activeTab !== 'leaderboard' &&
    activeTab !== 'rewards';

  const lazyFallback = (
    <div className="mx-auto flex min-h-[55vh] max-w-4xl flex-col items-center justify-center gap-3 px-4 py-16 text-center">
      <div className="h-9 w-9 animate-spin rounded-full border-2 border-[#E5B84B]/25 border-t-[#E5B84B]" />
      <p className="text-xs font-semibold tracking-wide text-slate-300">
        {lang === 'vi'
          ? 'Đang mở sân khấu...'
          : lang === 'ja'
            ? 'ステージを読み込み中...'
            : lang === 'es'
              ? 'Cargando arena...'
              : 'Loading arena...'}
      </p>
    </div>
  );

  return (
    <ErrorBoundary>
      <div
        className={`min-h-screen text-slate-100 flex flex-col transition-colors duration-300 ${
          isArenaFullscreen ? 'pb-4 lg:pb-0' : 'pb-[62px] lg:pb-0'
        }`}
        style={{ background: activeTheme.rootBackdropStyle }}
      >
        {/* Strict 3-Zone Top Bar Contract: [Brand Wordmark] — [5 Nav Links] — [1 Primary Action] */}
        <header className="sticky top-0 z-30 h-12 sm:h-16 bg-[#060D1C]/92 backdrop-blur-md border-b border-white/10">
          <div className="mx-auto max-w-6xl h-full px-3 sm:px-4 flex items-center justify-between gap-3 sm:gap-8">
            {/* Zone 1: Single-line Brand Logo & Wordmark */}
            <button
              onClick={() => handleNavSwitch('home')}
              className="inline-flex items-center gap-2 sm:gap-2.5 font-display text-sm sm:text-lg font-extrabold tracking-tight text-white hover:text-[#F2C964] transition-colors whitespace-nowrap shrink-0 min-w-0"
            >
              <img
                src={ASSETS.brandLogo}
                alt={t.brandName}
                referrerPolicy="no-referrer"
                className="w-7 h-7 sm:w-9 sm:h-9 rounded-lg object-cover ring-1 ring-[#E5B84B]/45 shadow-sm shrink-0"
              />
              <span className="truncate">{t.brandName}</span>
            </button>

            {/* Zone 2: 5 Clean Single-Line Nav Links (Desktop) */}
            <nav className="hidden lg:flex items-center gap-7 text-sm font-medium">
              {navItems.map((item) => {
                const isActive = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    onClick={() => handleNavSwitch(item.id)}
                    className={`py-1 transition-colors whitespace-nowrap shrink-0 border-b-2 ${
                      isActive
                        ? 'text-[#F2C964] border-[#E5B84B]'
                        : 'text-slate-300 border-transparent hover:text-white'
                    }`}
                  >
                    {item.label}
                  </button>
                );
              })}
            </nav>

            {/* Zone 3: 1 Primary CTA Action */}
            <div className="flex items-center shrink-0">
              <button
                onClick={() =>
                  requestLeaveCurrentRun(() => {
                    handleStartSoloRun('all');
                  })
                }
                className="min-h-[34px] sm:min-h-[40px] px-3 sm:px-4 rounded-lg sm:rounded-xl bg-[#E5B84B] text-[#060D1C] font-bold text-xs sm:text-sm hover:bg-[#F2C964] transition-colors whitespace-nowrap shrink-0"
              >
                {t.playNow}
              </button>
            </div>
          </div>
        </header>

        {/* Main View Area */}
        <main className="flex-1">
          <Suspense fallback={lazyFallback}>
          {activeTab === 'home' && (
            <HomeDashboard
              lang={lang}
              profile={profile}
              selectedCategory={selectedCategory}
              isAuthenticated={Boolean(firebaseUser)}
              isSigningIn={isSigningIn}
              isOnline={isOnline}
              soundEnabled={soundEnabled}
              musicEnabled={musicEnabled}
              hapticsEnabled={hapticsEnabled}
              voiceEnabled={voiceEnabled}
              voiceRate={voiceRate}
              voiceReadOptions={voiceReadOptions}
              voiceReadExplanation={voiceReadExplanation}
              mcPersona={mcPersona}
              liteMode={liteMode}
              largeText={largeText}
              offlineQuestionCount={offlineQuestionCount}
              wrongAnswersCount={wrongAnswers.length}
              matchHistoryCount={matchHistory.length}
              hasFreeWheelSpin={lastWheelSpinDate !== getTodayUtcDateKey()}
              visualBlitzBestScore={visualBlitzBestScore}
              streakFreezes={streakFreezes}
              weeklyGoal={weeklyGoal}
              wagerBestChips={wagerBestChips}
              mysteryBestScore={mysteryBestScore}
              chronologyBestScore={chronologyBestScore}
              connectionsWins={connectionsWins}
              triathlonRecord={triathlonRecord}
              spireBestFloor={spireBestFloor}
              trueFalseBestScore={trueFalseBestScore}
              wordleWins={wordleWins}
              studyHeatmap={studyHeatmap}
              dueSrsCount={dueSrsCount}
              pomodoroSessions={pomodoroSessions}
              pinnedModeIds={pinnedModeIds}
              recentModeIds={recentModeIds}
              savedCheckpoint={savedCheckpoint}
              onResumeCheckpoint={() => void handleResumeCheckpoint()}
              onDiscardCheckpoint={handleDiscardCheckpoint}
              dailyQuests={dailyQuests}
              syncStatus={syncStatus}
              onSelectCategory={setSelectedCategory}
              onStartSolo={() => void handleStartSoloRun('all')}
              onStartDaily={() => void handleStartDailyChallenge()}
              onStartBlitz={handleStartBlitz}
              onStartVisualBlitz={() => {
                voiceNarrator.unlockSpeaker();
                soundEngine.playClick();
                setPlayRunKey((k) => k + 1);
                setActiveTab('visualblitz');
              }}
              onStartBuzzerParty={() => {
                voiceNarrator.unlockSpeaker();
                soundEngine.playClick();
                setPlayRunKey((k) => k + 1);
                setActiveTab('buzzer');
              }}
              onStartBoss={() => {
                soundEngine.playClick();
                setActiveTab('boss');
              }}
              onStartTournament={() => {
                soundEngine.playClick();
                setActiveTab('tournament');
              }}
              onStartEndless={() => {
                soundEngine.playClick();
                setActiveTab('endless');
              }}
              onStartSummit={() => {
                soundEngine.playClick();
                setActiveTab('summit');
              }}
              onStartJeopardy={() => {
                voiceNarrator.unlockSpeaker();
                soundEngine.playClick();
                setActiveTab('jeopardy');
              }}
              onStartWorldTour={() => {
                voiceNarrator.unlockSpeaker();
                soundEngine.playClick();
                setActiveTab('worldtour');
              }}
              onStartCrownWheel={() => {
                voiceNarrator.unlockSpeaker();
                soundEngine.playClick();
                setPlayRunKey((k) => k + 1);
                setActiveTab('crownwheel');
              }}
              onStartMockExam={() => {
                soundEngine.playClick();
                setActiveResumeCheckpoint(null);
                setPlayRunKey((k) => k + 1);
                setActiveTab('exam');
              }}
              onStartMystery={() => {
                voiceNarrator.unlockSpeaker();
                soundEngine.playClick();
                setPlayRunKey((k) => k + 1);
                setActiveTab('mystery');
              }}
              onStartWager={() => {
                soundEngine.playClick();
                setPlayRunKey((k) => k + 1);
                setActiveTab('wager');
              }}
              onStartChronology={() => {
                soundEngine.playClick();
                setPlayRunKey((k) => k + 1);
                setActiveTab('chronology');
              }}
              onStartConnections={() => {
                soundEngine.playClick();
                setPlayRunKey((k) => k + 1);
                setActiveTab('connections');
              }}
              onStartTriathlon={() => {
                soundEngine.playClick();
                setPlayRunKey((k) => k + 1);
                setActiveTab('triathlon');
              }}
              onStartSpire={() => {
                soundEngine.playClick();
                setActiveResumeCheckpoint(null);
                setPlayRunKey((k) => k + 1);
                setActiveTab('spire');
              }}
              onStartTrueFalse={() => {
                soundEngine.playClick();
                setPlayRunKey((k) => k + 1);
                setActiveTab('truefalse');
              }}
              onStartWordle={() => {
                soundEngine.playClick();
                setPlayRunKey((k) => k + 1);
                setActiveTab('wordle');
              }}
              onOpenAudioFlashcards={() => handleOpenAudioFlashcards()}
              onOpenQuickLauncher={() => setShowQuickLauncher(true)}
              onOpenSettingsBackup={() => setShowSettingsBackup(true)}
              onTogglePinMode={handleTogglePinMode}
              onOpenNotesToQuiz={() => {
                soundEngine.playClick();
                setPacksInitialAiMode('notes');
                setActiveTab('packs');
              }}
              onStartInstantRoyale={handleStartInstantRoyale}
              onDailyCheckIn={handleDailyCheckIn}
              onBuyStreakFreeze={handleBuyStreakFreeze}
              onClaimWeeklyGoalTier={handleClaimWeeklyGoalTier}
              onClaimDailyQuest={handleClaimDailyQuest}
              onOpenMultiplayer={() => setActiveTab('multiplayer')}
              onOpenPacks={() => {
                setPacksInitialAiMode('topic');
                setActiveTab('packs');
              }}
              onOpenRewards={() => setActiveTab('rewards')}
              onOpenStudyNotebook={() => {
                setStudyInitialMode('list');
                setStudyInitialSourceId(undefined);
                setShowStudyModal(true);
              }}
              onOpenMatchHistory={() => setShowHistoryModal(true)}
              onOpenVictoryCard={() => setShowVictoryCard(true)}
              onOpenTrophyCase={() => setShowTrophyModal(true)}
              onOpenWheel={() => setShowWheelModal(true)}
              onOpenIqRadar={() => setShowIqRadarModal(true)}
              onChangeLang={handleChangeLang}
              onToggleSound={() => setSoundEnabled((prev) => !prev)}
              onToggleMusic={() => setMusicEnabled((prev) => !prev)}
              onToggleHaptics={() => setHapticsEnabled((prev) => !prev)}
              onToggleVoice={handleToggleVoice}
              onCycleVoiceRate={handleCycleVoiceRate}
              onToggleVoiceReadOptions={handleToggleVoiceReadOptions}
              onToggleVoiceReadExplanation={handleToggleVoiceReadExplanation}
              onSelectMcPersona={handleSelectMcPersona}
              onToggleLiteMode={() => setLiteMode((prev) => !prev)}
              onToggleLargeText={() => setLargeText((prev) => !prev)}
              onSignIn={() => void handleSignIn()}
              onSignOut={() => void handleSignOut()}
              onManualSync={() => void handleManualSync()}
            />
          )}

          {activeTab === 'play' && (
            <SoloGameArena
              key={playRunKey}
              lang={lang}
              mode={playMode}
              presetQuestions={presetQuestions}
              questionPool={activeQuestionPool}
              categoryFilter={selectedCategory}
              ghostChallenge={activeGhost}
              resumeCheckpoint={
                activeResumeCheckpoint?.type === 'solo' ? activeResumeCheckpoint : null
              }
              playerName={profile.displayName}
              playerClanTag={profile.clanTag}
              inventory={{
                itemTimeFreeze: profile.itemTimeFreeze,
                itemSafetyShield: profile.itemSafetyShield,
                itemDoublePrize: profile.itemDoublePrize,
                itemExpertHint: profile.itemExpertHint,
              }}
              liteMode={liteMode}
              isOnline={isOnline}
              voiceEnabled={voiceEnabled}
              musicEnabled={musicEnabled}
              onToggleVoice={handleToggleVoice}
              onToggleMusic={() => setMusicEnabled((prev) => !prev)}
              onConsumeItem={handleConsumeItem}
              onQuestionResult={handleQuestionResult}
              onFinishRun={handleFinishSoloRun}
              onExit={() =>
                requestLeaveCurrentRun(() => {
                  voiceNarrator.stop();
                  soundEngine.stopTensionMusic();
                  setActiveGhost(null);
                  setActiveResumeCheckpoint(null);
                  setActiveTab('home');
                })
              }
            />
          )}

          {activeTab === 'blitz' && (
            <BlitzGameArena
              key={`blitz-${playRunKey}`}
              questions={getOfflineQuestionPool('all')}
              lang={lang}
              bestScore={profile.blitzBestScore}
              musicEnabled={musicEnabled}
              onToggleMusic={() => setMusicEnabled((prev) => !prev)}
              onRecordQuestionResult={handleQuestionResult}
              onFinishBlitz={handleFinishBlitzRun}
              onExit={() => {
                soundEngine.stopTensionMusic();
                setActiveTab('home');
              }}
            />
          )}

          {activeTab === 'boss' && (
            <BossBattleArena
              lang={lang}
              profile={profile}
              isOnline={isOnline}
              voiceEnabled={voiceEnabled}
              onToggleVoice={handleToggleVoice}
              onExit={() => {
                voiceNarrator.stop();
                soundEngine.stopTensionMusic();
                setActiveTab('home');
              }}
              onOpenVictoryCard={() => setShowVictoryCard(true)}
              onRecordAnswerOutcome={(q, chosen, ok) => handleQuestionResult(q, ok, chosen)}
              onCompleteBossMatch={handleCompleteBossMatch}
            />
          )}

          {activeTab === 'tournament' && (
            <TournamentArena
              lang={lang}
              profile={profile}
              isOnline={isOnline}
              voiceEnabled={voiceEnabled}
              onToggleVoice={handleToggleVoice}
              onExit={() => {
                voiceNarrator.stop();
                soundEngine.stopTensionMusic();
                setActiveTab('home');
              }}
              onOpenVictoryCard={() => setShowVictoryCard(true)}
              onRecordAnswerOutcome={(q, chosen, ok) => handleQuestionResult(q, ok, chosen)}
              onCompleteTournament={handleCompleteTournament}
            />
          )}

          {activeTab === 'endless' && (
            <EndlessArena
              lang={lang}
              profile={profile}
              voiceEnabled={voiceEnabled}
              onToggleVoice={handleToggleVoice}
              onExit={() => {
                voiceNarrator.stop();
                soundEngine.stopTensionMusic();
                setActiveTab('home');
              }}
              onRecordAnswerOutcome={(q, chosen, ok) => handleQuestionResult(q, ok, chosen)}
              onCompleteEndless={handleCompleteEndless}
              onCompleteFastestFinger={handleCompleteFastestFinger}
            />
          )}

          {activeTab === 'summit' && (
            <SummitArena
              lang={lang}
              soundEnabled={soundEnabled}
              voiceMcEnabled={voiceEnabled}
              bestScore={profile.summitBestScore ?? 0}
              onToggleSound={() => setSoundEnabled((prev) => !prev)}
              onComplete={handleCompleteSummit}
              onExit={() => {
                voiceNarrator.stop();
                soundEngine.stopTensionMusic();
                setActiveTab('home');
              }}
              onOpenShareCard={() => setShowVictoryCard(true)}
            />
          )}

          {activeTab === 'jeopardy' && (
            <JeopardyArena
              lang={lang}
              playerName={profile.displayName}
              liteMode={liteMode}
              onExit={() => {
                voiceNarrator.stop();
                setActiveTab('home');
              }}
              onComplete={handleCompleteJeopardy}
            />
          )}

          {activeTab === 'visualblitz' && (
            <VisualBlitzArena
              key={`visualblitz-${playRunKey}`}
              lang={lang}
              questionPool={getOfflineQuestionPool('all')}
              bestScore={visualBlitzBestScore}
              playerName={profile.displayName}
              playerClanTag={profile.clanTag}
              voiceEnabled={voiceEnabled}
              onToggleVoice={handleToggleVoice}
              onQuestionResult={handleQuestionResult}
              onFinishRun={handleFinishVisualBlitz}
              onExit={() => {
                voiceNarrator.stop();
                setActiveTab('home');
              }}
            />
          )}

          {activeTab === 'buzzer' && (
            <BuzzerPartyArena
              key={`buzzer-${playRunKey}`}
              lang={lang}
              questionPool={getOfflineQuestionPool('all')}
              voiceEnabled={voiceEnabled}
              onToggleVoice={handleToggleVoice}
              onFinishParty={handleFinishBuzzerParty}
              onExit={() => {
                voiceNarrator.stop();
                setActiveTab('home');
              }}
            />
          )}

          {activeTab === 'worldtour' && (
            <WorldTourArena
              lang={lang}
              playerName={profile.displayName}
              stageStarsMap={worldTourStarsMap}
              liteMode={liteMode}
              onExit={() => {
                voiceNarrator.stop();
                setActiveTab('home');
              }}
              onStageComplete={handleCompleteWorldTour}
            />
          )}

          {activeTab === 'crownwheel' && (
            <CrownWheelArena
              key={`crownwheel-${playRunKey}`}
              lang={lang}
              questionPool={getOfflineQuestionPool('all')}
              playerName={profile.displayName}
              liteMode={liteMode}
              onQuestionResult={handleQuestionResult}
              onComplete={handleCompleteCrownWheel}
              onExit={() => {
                voiceNarrator.stop();
                setActiveTab('home');
              }}
            />
          )}

          {activeTab === 'exam' && (
            <MockExamArena
              key={`exam-${playRunKey}`}
              lang={lang}
              questionPool={getOfflineQuestionPool('all')}
              playerName={profile.displayName}
              liteMode={liteMode}
              resumeCheckpoint={
                activeResumeCheckpoint?.type === 'exam' ? activeResumeCheckpoint : null
              }
              onQuestionResult={handleQuestionResult}
              onComplete={handleCompleteMockExam}
              onExit={() =>
                requestLeaveCurrentRun(() => {
                  voiceNarrator.stop();
                  setActiveResumeCheckpoint(null);
                  setActiveTab('home');
                })
              }
            />
          )}

          {activeTab === 'mystery' && (
            <FiveClueMysteryArena
              key={`mystery-${playRunKey}`}
              lang={lang}
              playerName={profile.displayName}
              bestScore={mysteryBestScore}
              liteMode={liteMode}
              onComplete={handleCompleteMystery}
              onExit={() => {
                voiceNarrator.stop();
                setActiveTab('home');
              }}
            />
          )}

          {activeTab === 'wager' && (
            <WagerGauntletArena
              key={`wager-${playRunKey}`}
              lang={lang}
              questionPool={getOfflineQuestionPool('all')}
              playerName={profile.displayName}
              bestChips={wagerBestChips}
              liteMode={liteMode}
              onQuestionResult={(cat, correct) => {
                setCategoryStats(recordCategoryOutcome(cat, correct));
                setWeeklyGoal(addWeeklyGoalProgress(1));
                if (correct) {
                  setDailyQuests(updateDailyQuestProgress('correct_answers', 1, 'add'));
                }
              }}
              onComplete={handleCompleteWager}
              onExit={() => {
                voiceNarrator.stop();
                setActiveTab('home');
              }}
            />
          )}

          {activeTab === 'chronology' && (
            <ChronologyArena
              key={`chrono-${playRunKey}`}
              lang={lang}
              bestScore={chronologyBestScore}
              onComplete={handleCompleteChronology}
              onExit={() => {
                voiceNarrator.stop();
                setActiveTab('home');
              }}
            />
          )}

          {activeTab === 'connections' && (
            <ConnectionsArena
              key={`conn-${playRunKey}`}
              lang={lang}
              winsCount={connectionsWins}
              onComplete={handleCompleteConnections}
              onExit={() => {
                voiceNarrator.stop();
                setActiveTab('home');
              }}
            />
          )}

          {activeTab === 'triathlon' && (
            <DailyTriathlonArena
              key={`tri-${playRunKey}`}
              lang={lang}
              todayRecord={triathlonRecord}
              onComplete={handleCompleteTriathlon}
              onExit={() => {
                voiceNarrator.stop();
                setActiveTab('home');
              }}
            />
          )}

          {activeTab === 'spire' && (
            <KnowledgeSpireArena
              key={`spire-${playRunKey}`}
              lang={lang}
              questionPool={getOfflineQuestionPool('all')}
              bestFloor={spireBestFloor}
              resumeCheckpoint={
                activeResumeCheckpoint?.type === 'spire' ? activeResumeCheckpoint : null
              }
              onComplete={handleCompleteSpire}
              onExit={() =>
                requestLeaveCurrentRun(() => {
                  voiceNarrator.stop();
                  setActiveResumeCheckpoint(null);
                  setActiveTab('home');
                })
              }
            />
          )}

          {activeTab === 'truefalse' && (
            <TrueFalseArena
              key={`tf-${playRunKey}`}
              lang={lang}
              bestScore={trueFalseBestScore}
              onComplete={handleCompleteTrueFalse}
              onExit={() => {
                voiceNarrator.stop();
                setActiveTab('home');
              }}
            />
          )}

          {activeTab === 'wordle' && (
            <TriviaWordleArena
              key={`wordle-${playRunKey}`}
              lang={lang}
              totalWins={wordleWins}
              onComplete={handleCompleteWordle}
              onExit={() => {
                voiceNarrator.stop();
                setActiveTab('home');
              }}
            />
          )}

          {activeTab === 'multiplayer' && (
            <MultiplayerLobby
              lang={lang}
              profile={profile}
              isOnline={isOnline}
              voiceEnabled={voiceEnabled}
              initialRoomCode={urlRoomCode}
              autoStartRoyale={autoStartRoyale}
              offlinePacks={offlinePacks}
              onConsumedAutoRoyale={() => setAutoStartRoyale(false)}
              onToggleVoice={handleToggleVoice}
              onConsumeItem={handleConsumeItem}
              onMatchReward={handleMultiplayerReward}
              onOpenVictoryCard={() => setShowVictoryCard(true)}
            />
          )}

          {activeTab === 'packs' && (
            <PacksOfflineView
              lang={lang}
              isOnline={isOnline}
              offlinePacks={offlinePacks}
              wrongAnswersCount={wrongAnswers.length}
              initialAiMode={packsInitialAiMode}
              onDownloadPack={handleDownloadPack}
              onDownloadAllPacks={handleDownloadAllPacks}
              onSaveCustomPack={handleSaveCustomPack}
              onRemovePack={handleRemovePack}
              onPlayPack={(packId) => {
                setSelectedCategory('all');
                handleStartSoloRun(packId);
              }}
              onAudioStudyPack={(packId) => handleOpenAudioFlashcards(packId)}
              onLaunchExam={() => {
                soundEngine.playClick();
                setPlayRunKey((k) => k + 1);
                setActiveTab('exam');
              }}
              onOpenStudyNotebook={() => {
                setStudyInitialMode('list');
                setStudyInitialSourceId(undefined);
                setShowStudyModal(true);
              }}
              onOpenStudio={(pack) => {
                setStudioEditPack(pack ?? null);
                setStudioModalOpen(true);
              }}
              onImportSharedCode={handleImportSharedCode}
            />
          )}

          {activeTab === 'leaderboard' && (
            <LeaderboardView
              lang={lang}
              currentUid={profile.uid}
              profile={profile}
              isAuthenticated={Boolean(firebaseUser)}
              isSigningIn={isSigningIn}
              onSignIn={() => void handleSignIn()}
              onCreateClan={handleCreateClan}
              onJoinClan={handleJoinClan}
              onLeaveClan={handleLeaveClan}
              onClaimClanChest={handleClaimClanChest}
              onUpdateProfileIdentity={handleUpdateProfileIdentity}
            />
          )}

          {activeTab === 'rewards' && (
            <RewardsShopView
              lang={lang}
              profile={profile}
              transactions={transactions}
              onClaimReward={handleClaimReward}
              onBuyItem={handleBuyItem}
              onEquipFrame={handleEquipFrame}
              onBuyOrEquipTheme={handleBuyOrEquipTheme}
              onEquipTitle={handleEquipTitle}
              onClaimSeasonTier={handleClaimSeasonTier}
            />
          )}
          </Suspense>

          {activeTab === 'home' && (
            <footer className="mx-auto mt-10 max-w-6xl border-t border-white/10 px-4 py-6 text-xs text-slate-400">
              <div className="flex flex-col items-start justify-between gap-3 sm:flex-row sm:items-center">
                <div className="flex items-center gap-2">
                  <span className="font-display font-bold text-slate-200">{t.brandName}</span>
                  <span className="text-slate-600">·</span>
                  <span className="font-mono text-[11px] text-slate-400">v2.0 PWA</span>
                </div>
                <div className="flex flex-wrap items-center gap-4">
                  <button
                    type="button"
                    onClick={() => setShowOnboarding(true)}
                    className="inline-flex min-h-[36px] items-center gap-1.5 text-slate-300 hover:text-[#F2C964] transition-colors"
                  >
                    <Sparkles className="h-3.5 w-3.5" />
                    <span>
                      {lang === 'vi'
                        ? 'Hướng dẫn nhanh'
                        : lang === 'ja'
                          ? 'クイックガイド'
                          : lang === 'es'
                            ? 'Guía rápida'
                            : 'Quick Setup'}
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowLegalModal(true)}
                    className="inline-flex min-h-[36px] items-center gap-1.5 text-slate-300 hover:text-[#F2C964] transition-colors"
                  >
                    <ShieldCheck className="h-3.5 w-3.5" />
                    <span>
                      {lang === 'vi'
                        ? 'Giới thiệu & Quyền riêng tư'
                        : lang === 'ja'
                          ? '概要・プライバシー'
                          : lang === 'es'
                            ? 'Acerca de y Privacidad'
                            : 'About & Privacy'}
                    </span>
                  </button>
                </div>
              </div>
            </footer>
          )}
        </main>

        <Suspense fallback={null}>
        {/* Study Notebook, Flashcard SRS, Hands-Free Audio Study, AI Study Coach & 8-Axis Radar Analytics Modal */}
        {showStudyModal && (
          <StudyNotebookModal
            lang={lang}
            isOnline={isOnline}
            wrongAnswers={wrongAnswers}
            offlinePacks={offlinePacks}
            categoryStats={categoryStats}
            initialMode={studyInitialMode}
            initialSourceId={studyInitialSourceId}
            onClose={() => setShowStudyModal(false)}
            onPracticeMistakes={handleStartPracticeMistakes}
            onClearMistake={handleClearMistake}
            onFlashcardReviewed={handleFlashcardReviewed}
            onPlayCoachPack={handlePlayCoachPack}
          />
        )}

        {/* Ctrl+K Quick Launcher Modal */}
        {showQuickLauncher && (
          <QuickLauncherModal
            lang={lang}
            pinnedModeIds={pinnedModeIds}
            offlinePacks={offlinePacks}
            onTogglePin={handleTogglePinMode}
            onPlayPack={(packId) => {
              setSelectedCategory('all');
              handleStartSoloRun(packId);
            }}
            onAudioStudyPack={(packId) => handleOpenAudioFlashcards(packId)}
            onClose={() => setShowQuickLauncher(false)}
            actions={
              [
                {
                  id: 'solo',
                  group: 'mode',
                  pinnable: true,
                  title: lang === 'vi' ? 'Ghế Nóng 15 Câu (Solo)' : '15-Level Hot Seat (Solo)',
                  subtitle: lang === 'vi' ? '4 quyền trợ giúp + Mic Rảnh Tay' : '4 lifelines + Hands-free Mic',
                  keywords: 'solo classic millionaire 15 ghe nong',
                  onRun: () => handleStartSoloRun('all'),
                },
                {
                  id: 'triathlon',
                  group: 'mode',
                  pinnable: true,
                  title: lang === 'vi' ? 'Ba Môn Phối Hợp Hàng Ngày (Triathlon)' : 'Daily Medley Triathlon',
                  subtitle: lang === 'vi' ? 'Tốc Độ → Thứ Tự → Cược Chung Kết' : 'Speed → Order → Final Wager',
                  keywords: 'triathlon daily ba mon phoi hop',
                  onRun: () => {
                    setPlayRunKey((k) => k + 1);
                    setActiveTab('triathlon');
                  },
                },
                {
                  id: 'chronology',
                  group: 'mode',
                  pinnable: true,
                  title: lang === 'vi' ? 'Thang Thời Gian & Thứ Hạng' : 'Chronology & Ranking Ladder',
                  subtitle: lang === 'vi' ? 'Xếp thứ tự 4 mốc sự kiện / kỷ lục' : 'Order 4 timeline or ranking items',
                  keywords: 'chronology timeline ranking sap xep thang thoi gian',
                  onRun: () => {
                    setPlayRunKey((k) => k + 1);
                    setActiveTab('chronology');
                  },
                },
                {
                  id: 'connections',
                  group: 'mode',
                  pinnable: true,
                  title: lang === 'vi' ? 'Mạng Lưới Kết Nối 4×4' : 'Connections 4×4 Grid',
                  subtitle: lang === 'vi' ? 'Tìm 4 nhóm kiến thức ẩn trong 16 ô' : 'Find 4 hidden groups in 16 tiles',
                  keywords: 'connections 4x4 grid mang luoi ket noi',
                  onRun: () => {
                    setPlayRunKey((k) => k + 1);
                    setActiveTab('connections');
                  },
                },
                {
                  id: 'spire',
                  group: 'mode',
                  pinnable: true,
                  title: lang === 'vi' ? 'Tháp Tri Thức 10 Tầng (Roguelike)' : 'Knowledge Spire (10 Floors)',
                  subtitle: lang === 'vi' ? 'Chọn Cổ Vật chiến thuật sau mỗi 2 tầng' : 'Draft tactical Relics every 2 floors',
                  keywords: 'spire tower roguelike relic perks thap tri thuc co vat',
                  onRun: () => {
                    setPlayRunKey((k) => k + 1);
                    setActiveTab('spire');
                  },
                },
                {
                  id: 'truefalse',
                  group: 'mode',
                  pinnable: true,
                  title: lang === 'vi' ? 'Thật Hay Giả Siêu Tốc (1P & 2P)' : 'True or False Lightning (1P & 2P)',
                  subtitle: lang === 'vi' ? 'Phản xạ 6s hoặc Chia đôi màn hình 2P' : '6s Blitz or 2P Split-Screen Duel',
                  keywords: 'true false myth fact split screen 2p that hay gia dung sai',
                  onRun: () => {
                    setPlayRunKey((k) => k + 1);
                    setActiveTab('truefalse');
                  },
                },
                {
                  id: 'wordle',
                  group: 'mode',
                  pinnable: true,
                  title: lang === 'vi' ? 'Giải Mã Từ Khóa Kiến Thức (Wordle)' : 'Trivia Wordle · Keyword Decoder',
                  subtitle: lang === 'vi' ? 'Đoán từ khóa trong 6 lượt · 3 gợi ý' : 'Crack keywords in 6 tries with clues',
                  keywords: 'wordle keyword decoder giai ma tu khoa kien thuc',
                  onRun: () => {
                    setPlayRunKey((k) => k + 1);
                    setActiveTab('wordle');
                  },
                },
                {
                  id: 'blitz-60',
                  group: 'mode',
                  pinnable: true,
                  title: t.blitzTitle,
                  subtitle: '60s · Combo ×4',
                  keywords: 'blitz 60s speed nhanh',
                  onRun: handleStartBlitz,
                },
                {
                  id: 'visual-blitz',
                  group: 'mode',
                  pinnable: true,
                  title: lang === 'vi' ? 'Nhìn Hình & Nghe Nhạc (Visual Blitz)' : 'Visual & Audio Blitz',
                  subtitle: '75s · Maps, Flags & Melodies',
                  keywords: 'visual blitz music flag map',
                  onRun: () => {
                    setPlayRunKey((k) => k + 1);
                    setActiveTab('visualblitz');
                  },
                },
                {
                  id: 'wager-gauntlet',
                  group: 'mode',
                  pinnable: true,
                  title: lang === 'vi' ? 'Sàn Cược Trí Tuệ 7 Vòng' : '7-Round All-In Wager Gauntlet',
                  subtitle: '1,000 Chips · All-In',
                  keywords: 'wager bet chips san cuoc',
                  onRun: () => {
                    setPlayRunKey((k) => k + 1);
                    setActiveTab('wager');
                  },
                },
                {
                  id: 'five-clue-mystery',
                  group: 'mode',
                  pinnable: true,
                  title: lang === 'vi' ? 'Lật 5 Dữ Kiện (5-Clue Mystery)' : '5-Clue Mystery Arena',
                  subtitle: '1P Solo & 2P Pass & Play',
                  keywords: 'mystery 5 clues detective lat 5 du kien',
                  onRun: () => {
                    setPlayRunKey((k) => k + 1);
                    setActiveTab('mystery');
                  },
                },
                {
                  id: 'crown-wheel',
                  group: 'mode',
                  pinnable: true,
                  title: lang === 'vi' ? 'Vòng Quay 6 Vương Miện' : '6-Crown Trivia Wheel',
                  subtitle: '1P & 2P Pass & Play',
                  keywords: 'crown wheel vong quay vuong mien',
                  onRun: () => {
                    setPlayRunKey((k) => k + 1);
                    setActiveTab('crownwheel');
                  },
                },
                {
                  id: 'mock-exam',
                  group: 'mode',
                  pinnable: true,
                  title: lang === 'vi' ? 'Phòng Thi Thử & Chấm Điểm 10' : 'Mock Exam Hall',
                  subtitle: '10–50 Q · CSV Report',
                  keywords: 'exam mock test phong thi thu',
                  onRun: () => {
                    setPlayRunKey((k) => k + 1);
                    setActiveTab('exam');
                  },
                },
                {
                  id: 'world-tour',
                  group: 'mode',
                  pinnable: true,
                  title: lang === 'vi' ? 'Hành Trình Vòng Quanh Thế Giới' : 'World Tour Campaign',
                  subtitle: '10 Cities · 30 Stars',
                  keywords: 'world tour campaign vong quanh the gioi',
                  onRun: () => setActiveTab('worldtour'),
                },
                {
                  id: 'jeopardy-board',
                  group: 'mode',
                  pinnable: true,
                  title: lang === 'vi' ? 'Bảng Tri Thức 5×5 (Jeopardy)' : '5×5 Jeopardy Board',
                  subtitle: 'Daily Double · 25 Tiles',
                  keywords: 'jeopardy 5x5 bang tri thuc',
                  onRun: () => setActiveTab('jeopardy'),
                },
                {
                  id: 'audio_flashcards',
                  group: 'tool',
                  title: lang === 'vi' ? 'Nghe Ôn Flashcard Rảnh Tay' : 'Hands-Free Audio Flashcards',
                  subtitle: lang === 'vi' ? 'Tự đọc câu hỏi → đếm ngược → lật đáp án' : 'Auto-read podcast study mode',
                  keywords: 'audio flashcard podcast nghe on ranh tay',
                  onRun: () => handleOpenAudioFlashcards(),
                },
                {
                  id: 'settings_backup',
                  group: 'tool',
                  title: lang === 'vi' ? 'Âm lượng, Trợ năng & Sao lưu JSON' : 'Audio Mixer, Accessibility & Backup',
                  subtitle: lang === 'vi' ? 'SFX / Nhạc nền, Mù màu, Export/Import .json' : 'Volume sliders, Colorblind mode, JSON backup',
                  keywords: 'settings backup json export import volume mixer colorblind',
                  onRun: () => setShowSettingsBackup(true),
                },
                {
                  id: 'study',
                  group: 'tool',
                  title: t.studyTitle,
                  subtitle: lang === 'vi' ? 'Sổ tay lỗi sai, SRS & AI Gia Sư' : 'Mistakes, SRS & AI Coach',
                  keywords: 'study notebook mistakes srs coach so tay',
                  onRun: () => {
                    setStudyInitialMode('list');
                    setStudyInitialSourceId(undefined);
                    setShowStudyModal(true);
                  },
                },
                {
                  id: 'iq_radar',
                  group: 'tool',
                  title: lang === 'vi' ? 'Biểu Đồ IQ 8 Lĩnh Vực' : '8-Axis IQ Radar',
                  subtitle: lang === 'vi' ? 'Phân tích thế mạnh kiến thức' : 'Knowledge mastery radar',
                  keywords: 'iq radar stats phan tich',
                  onRun: () => setShowIqRadarModal(true),
                },
              ] as QuickLauncherAction[]
            }
          />
        )}

        {/* Audio Mixer, Accessibility & Offline JSON Backup Modal */}
        {showSettingsBackup && (
          <SettingsBackupModal
            lang={lang}
            soundEnabled={soundEnabled}
            musicEnabled={musicEnabled}
            sfxVolume={sfxVolume}
            musicVolume={musicVolume}
            hapticsEnabled={hapticsEnabled}
            voiceEnabled={voiceEnabled}
            voiceRate={voiceRate}
            voiceReadOptions={voiceReadOptions}
            voiceReadExplanation={voiceReadExplanation}
            liteMode={liteMode}
            largeText={largeText}
            colorblindMode={colorblindMode}
            onToggleSound={() => setSoundEnabled((prev) => !prev)}
            onToggleMusic={() => setMusicEnabled((prev) => !prev)}
            onChangeSfxVolume={setSfxVolume}
            onChangeMusicVolume={setMusicVolume}
            onToggleHaptics={() => setHapticsEnabled((prev) => !prev)}
            onToggleVoice={handleToggleVoice}
            onChangeVoiceRate={setVoiceRate}
            onToggleVoiceReadOptions={handleToggleVoiceReadOptions}
            onToggleVoiceReadExplanation={handleToggleVoiceReadExplanation}
            onToggleLiteMode={() => setLiteMode((prev) => !prev)}
            onToggleLargeText={() => setLargeText((prev) => !prev)}
            onToggleColorblindMode={() => setColorblindMode((prev) => !prev)}
            onBackupRestored={handleBackupRestored}
            onClose={() => setShowSettingsBackup(false)}
          />
        )}

        {/* Match History & Career Analytics Modal */}
        {showHistoryModal && (
          <MatchHistoryModal
            lang={lang}
            history={matchHistory}
            categoryStats={categoryStats}
            onClose={() => setShowHistoryModal(false)}
            onOpenVictoryCard={() => {
              setShowHistoryModal(false);
              setShowVictoryCard(true);
            }}
          />
        )}

        {/* Shareable Victory Card PNG Modal */}
        {showVictoryCard && (
          <VictoryCardModal
            lang={lang}
            profile={profile}
            categoryStats={categoryStats}
            onClose={() => setShowVictoryCard(false)}
          />
        )}

        {/* Career Trophy Case Modal */}
        {showTrophyModal && (
          <TrophyCaseModal
            lang={lang}
            profile={profile}
            onClose={() => setShowTrophyModal(false)}
          />
        )}

        {/* Daily Studio Prize Wheel Modal */}
        {showWheelModal && (
          <DailyWheelModal
            lang={lang}
            goldCoins={profile.goldCoins}
            lastSpinDate={lastWheelSpinDate}
            onClaimReward={handleClaimWheelReward}
            onClose={() => setShowWheelModal(false)}
          />
        )}

        {/* 8-Axis Arena IQ Radar Analytics Modal */}
        {showIqRadarModal && (
          <IqRadarModal
            lang={lang}
            categoryStats={categoryStats}
            matchHistory={matchHistory}
            onTrainCategory={handleTrainWeakestCategory}
            onClose={() => setShowIqRadarModal(false)}
          />
        )}

        {/* Quiz Studio Modal */}
        {studioModalOpen && (
          <QuizStudioModal
            lang={lang}
            isOnline={isOnline}
            authorName={profile.displayName}
            initialPack={studioEditPack}
            onClose={() => {
              setStudioModalOpen(false);
              setStudioEditPack(null);
            }}
            onSavePack={handleSaveCustomPack}
            onPublishPack={handlePublishStudioPack}
          />
        )}

        {/* About, Privacy Policy & Release Notes Modal */}
        {showLegalModal && (
          <LegalAboutModal lang={lang} onClose={() => setShowLegalModal(false)} />
        )}

        {/* First-Time 10-Second Welcome Onboarding Modal */}
        {showOnboarding && (
          <OnboardingModal
            lang={lang}
            initialName={profile.displayName}
            onChangeLang={handleChangeLang}
            onComplete={handleOnboardingComplete}
            onSkip={handleOnboardingSkip}
          />
        )}
        </Suspense>

        {/* In-App Confirmation Guard for Long Runs */}
        {pendingExit && (
          <ConfirmExitModal
            lang={lang}
            modeName={pendingExit.modeName}
            onCancel={() => setPendingExit(null)}
            onConfirm={() => {
              const fn = pendingExit.action;
              setPendingExit(null);
              fn();
            }}
          />
        )}

        {/* Achievement Unlock Toast */}
        {achievementToast && (
          <div className="fixed top-20 right-4 z-50 max-w-sm rounded-xl bg-[#132340] border border-[#E5B84B]/60 px-4 py-3 text-xs font-semibold text-[#F2C964] shadow-xl flex items-center gap-2.5">
            <Sparkles className="w-4 h-4 shrink-0" />
            <span>{achievementToast}</span>
          </div>
        )}

        {/* Persistent Collapsible Pomodoro Focus Widget */}
        <PomodoroFocusBar
          lang={lang}
          sessionsCompleted={pomodoroSessions}
          hideOnMobile={isArenaFullscreen}
          onCompleteFocusSession={handleCompletePomodoroSession}
          onQuickLaunchBlitz={handleStartBlitz}
          onQuickLaunchConnections={() => {
            setPlayRunKey((k) => k + 1);
            setActiveTab('connections');
          }}
        />

        {/* Mobile Fixed Bottom Navigation Bar (hidden during fullscreen gameplay for max vertical arena space) */}
        {!isArenaFullscreen && (
          <nav
            aria-label="Mobile Navigation"
            className="lg:hidden fixed bottom-0 left-0 right-0 z-40 bg-[#060D1C]/95 backdrop-blur-md border-t border-white/10 pb-safe"
          >
            <div className="grid grid-cols-5 items-center h-[52px]">
              {navItems.map((item) => {
                const isActive = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    onClick={() => handleNavSwitch(item.id)}
                    className={`flex flex-col items-center justify-center min-h-[44px] gap-0.5 transition-colors ${
                      isActive ? 'text-[#F2C964]' : 'text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    {item.icon}
                    <span className="text-[10px] font-medium tracking-tight truncate max-w-[66px]">
                      {item.label}
                    </span>
                  </button>
                );
              })}
            </div>
          </nav>
        )}

        {/* Non-Intrusive PWA Update Banner */}
        <PwaUpdateBanner lang={lang} />

        {/* Non-Intrusive Offline Connectivity Notice */}
        {!isOnline && (
          <div
            className={`fixed left-3 sm:left-4 z-50 flex items-center gap-2 rounded-xl bg-amber-600/95 px-3 py-1.5 text-xs font-semibold text-white shadow-lg ${
              isArenaFullscreen ? 'bottom-3' : 'bottom-16 lg:bottom-4'
            }`}
          >
            <WifiOff className="w-3.5 h-3.5 shrink-0" />
            <span>{t.offlineMode}</span>
          </div>
        )}
      </div>
    </ErrorBoundary>
  );
}
