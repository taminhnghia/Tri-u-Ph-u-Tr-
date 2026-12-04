import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { onAuthStateChanged, type User } from 'firebase/auth';
import {
  Award,
  BookOpen,
  Gift,
  Home,
  Sparkles,
  Users,
  WifiOff,
} from 'lucide-react';
import { BlitzGameArena } from './components/BlitzGameArena.tsx';
import { BossBattleArena, type BossMatchResult } from './components/BossBattleArena.tsx';
import {
  EndlessArena,
  type EndlessRunResult,
  type FastestFingerResult,
} from './components/EndlessArena.tsx';
import { ErrorBoundary } from './components/ErrorBoundary.tsx';
import { HomeDashboard } from './components/HomeDashboard.tsx';
import { LeaderboardView } from './components/LeaderboardView.tsx';
import { MatchHistoryModal } from './components/MatchHistoryModal.tsx';
import { MultiplayerLobby } from './components/MultiplayerLobby.tsx';
import { PacksOfflineView } from './components/PacksOfflineView.tsx';
import { QuizStudioModal } from './components/QuizStudioModal.tsx';
import { RewardsShopView } from './components/RewardsShopView.tsx';
import { SoloGameArena } from './components/SoloGameArena.tsx';
import { StudyNotebookModal } from './components/StudyNotebookModal.tsx';
import { SummitArena, type SummitMatchResult } from './components/SummitArena.tsx';
import {
  TournamentArena,
  type TournamentMatchResult,
} from './components/TournamentArena.tsx';
import { VictoryCardModal } from './components/VictoryCardModal.tsx';
import {
  ACHIEVEMENTS,
  DAILY_CHECKIN_REWARDS,
  getCurrentWeekKey,
  getTodayUtcDateKey,
  isYesterdayUtc,
} from './data/achievements.ts';
import { TRANSLATIONS } from './data/i18n.ts';
import { STUDIO_THEMES, computeSeasonLevel } from './data/progression.ts';
import {
  ALL_QUESTIONS,
  QUESTION_PACKS_META,
  buildDaily15QuestionRun,
} from './data/questions.ts';
import { useOnlineStatus } from './hooks/useOnlineStatus.ts';
import {
  auth,
  contributeClanPointsInCloud,
  createClanInCloud,
  fetchClaimedRewardIds,
  fetchSharedDeckFromCloud,
  joinClanInCloud,
  leaveClanInCloud,
  loadOrCreateUserProfile,
  logoutGoogle,
  publishSharedDeckInCloud,
  recordRewardClaimInCloud,
  signInWithGoogle,
  syncUserProfileToCloud,
} from './lib/firebase.ts';
import {
  getOfflineQuestionPool,
  hasPendingCloudSync,
  loadAppSettings,
  loadCategoryStats,
  loadDailyQuestState,
  loadLocalProfile,
  loadMatchHistory,
  loadOfflinePacksMap,
  loadWrongAnswers,
  markPendingCloudSync,
  recordCategoryOutcome,
  recordMatchHistory,
  recordWrongAnswer,
  removeOfflinePack,
  removeWrongAnswer,
  saveAppSettings,
  saveDailyQuestState,
  saveLocalProfile,
  saveOfflinePack,
  updateDailyQuestProgress,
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
  GhostChallengeRun,
  ItemType,
  Language,
  MatchHistoryRecord,
  PlayerTitleId,
  Question,
  QuestionCategory,
  QuestionPackFull,
  RewardDefinition,
  SeasonPassTier,
  StudioThemeId,
  UserProfileData,
  WrongAnswerRecord,
} from './types/game.ts';

type AppTab =
  | 'home'
  | 'play'
  | 'blitz'
  | 'boss'
  | 'tournament'
  | 'endless'
  | 'summit'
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
  const [playRunKey, setPlayRunKey] = useState(0);
  const [activePackFilter, setActivePackFilter] = useState<string | 'all'>('all');
  const [selectedCategory, setSelectedCategory] = useState<QuestionCategory | 'all'>('all');
  const [lang, setLang] = useState<Language>(initialSettings.lang);
  const [soundEnabled, setSoundEnabled] = useState<boolean>(initialSettings.soundEnabled);
  const [musicEnabled, setMusicEnabled] = useState<boolean>(initialSettings.musicEnabled);
  const [hapticsEnabled, setHapticsEnabled] = useState<boolean>(initialSettings.hapticsEnabled);
  const [voiceEnabled, setVoiceEnabled] = useState<boolean>(initialSettings.voiceEnabled);
  const [voiceRate, setVoiceRate] = useState<number>(initialSettings.voiceRate ?? 1.05);
  const [liteMode, setLiteMode] = useState<boolean>(initialSettings.liteMode);
  const [largeText, setLargeText] = useState<boolean>(initialSettings.largeText ?? false);
  const [autoStartRoyale, setAutoStartRoyale] = useState<boolean>(false);
  const [studioModalOpen, setStudioModalOpen] = useState<boolean>(false);
  const [studioEditPack, setStudioEditPack] = useState<QuestionPackFull | null>(null);
  const [showVictoryCard, setShowVictoryCard] = useState<boolean>(false);
  const [showHistoryModal, setShowHistoryModal] = useState<boolean>(false);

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
  const [showStudyModal, setShowStudyModal] = useState(false);
  const [achievementToast, setAchievementToast] = useState<string | null>(null);
  const [syncStatus, setSyncStatus] = useState<'idle' | 'syncing' | 'synced'>('idle');
  const [isSigningIn, setIsSigningIn] = useState(false);
  const signingInRef = useRef(false);

  const t = TRANSLATIONS[lang];

  // Apply sound, music, haptics, voice narrator, lite mode & large-text mode globally
  useEffect(() => {
    soundEngine.setEnabled(soundEnabled);
    soundEngine.setMusicEnabled(musicEnabled);
    soundEngine.setHapticsEnabled(hapticsEnabled);
    voiceNarrator.setEnabled(voiceEnabled);
    voiceNarrator.setRate(voiceRate);
    document.documentElement.classList.toggle('lite-mode', liteMode);
    document.documentElement.classList.toggle('large-text-mode', largeText);
    saveAppSettings({ soundEnabled, musicEnabled, hapticsEnabled, voiceEnabled, voiceRate, liteMode, largeText, lang });
  }, [soundEnabled, musicEnabled, hapticsEnabled, voiceEnabled, voiceRate, liteMode, largeText, lang]);

  // Listen to Firebase Auth state & automatically restore/merge cloud backup
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (user) => {
      setFirebaseUser(user);
      if (user && navigator.onLine) {
        setSyncStatus('syncing');
        try {
          const localCurrent = loadLocalProfile();
          const merged = await loadOrCreateUserProfile(user, localCurrent);
          const claimedIds = await fetchClaimedRewardIds(user);
          const withClaims: UserProfileData = {
            ...merged,
            unlockedRewards: Array.from(new Set([...merged.unlockedRewards, ...claimedIds])),
          };
          profileRef.current = withClaims;
          setProfile(withClaims);
          saveLocalProfile(withClaims);
          markPendingCloudSync(false);
          setSyncStatus('synced');
        } catch {
          setSyncStatus('idle');
        }
      }
    });
    return () => unsub();
  }, []);

  // Automatically flush pending offline progress when back online
  useEffect(() => {
    if (isOnline && firebaseUser && hasPendingCloudSync()) {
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
  }, [isOnline, firebaseUser, profile]);

  const showToast = useCallback((message: string) => {
    setAchievementToast(message);
    setTimeout(() => {
      setAchievementToast((prev) => (prev === message ? null : prev));
    }, 3600);
  }, []);

  // Auto-load Ghost Challenge Duel when opened with ?ghost=CODE
  useEffect(() => {
    if (!urlGhostCode || !isOnline) return;
    let cancelled = false;
    (async () => {
      try {
        const res = await fetch(`/api/ghosts/${encodeURIComponent(urlGhostCode)}`);
        if (!res.ok) return;
        const data = (await res.json()) as { ghost?: GhostChallengeRun };
        if (cancelled || !data.ghost) return;
        const qMap = new Map(ALL_QUESTIONS.map((q) => [q.id, q]));
        const resolved = data.ghost.questionIds
          .map((id) => qMap.get(id))
          .filter((q): q is Question => Boolean(q));
        setActiveGhost(data.ghost);
        setPresetQuestions(resolved.length > 0 ? resolved : ALL_QUESTIONS.slice(0, 15));
        setPlayMode('solo');
        setPlayRunKey((k) => k + 1);
        setActiveTab('play');
        showToast(
          lang === 'vi'
            ? `Đấu Bóng với ${data.ghost.creatorName} (${data.ghost.code})`
            : `Ghost Duel vs ${data.ghost.creatorName} (${data.ghost.code})`
        );
      } catch {
        // Ignore ghost fetch failure
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [urlGhostCode, isOnline, lang, showToast]);

  const persistProfile = useCallback(
    (updater: (prev: UserProfileData) => UserProfileData) => {
      const prev = profileRef.current;
      const next = updater(prev);
      if (next === prev) return;
      profileRef.current = next;
      setProfile(next);
      saveLocalProfile(next);

      if (firebaseUser && navigator.onLine) {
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
      persistProfile((prev) => {
        if (prev.goldCoins < cost) return prev;
        return {
          ...prev,
          goldCoins: prev.goldCoins - cost,
          itemTimeFreeze: item === 'timeFreeze' ? Math.min(99, prev.itemTimeFreeze + 1) : prev.itemTimeFreeze,
          itemSafetyShield: item === 'safetyShield' ? Math.min(99, prev.itemSafetyShield + 1) : prev.itemSafetyShield,
          itemDoublePrize: item === 'doublePrize' ? Math.min(99, prev.itemDoublePrize + 1) : prev.itemDoublePrize,
          itemExpertHint: item === 'expertHint' ? Math.min(99, prev.itemExpertHint + 1) : prev.itemExpertHint,
        };
      });
    },
    [persistProfile]
  );

  const handleEquipFrame = useCallback(
    (frame: AvatarFrameId) => {
      persistProfile((prev) => ({ ...prev, equippedFrame: frame }));
    },
    [persistProfile]
  );

  const handleCycleVoiceRate = useCallback(() => {
    setVoiceRate((prev) => {
      if (prev < 1.0) return 1.05;
      if (prev < 1.15) return 1.2;
      return 0.9;
    });
  }, []);

  const handleBuyOrEquipTheme = useCallback(
    (themeId: StudioThemeId) => {
      const cfg = STUDIO_THEMES[themeId];
      if (!cfg) return;
      persistProfile((prev) => {
        const owned = (prev.unlockedThemes ?? ['classic_gold']).includes(themeId);
        if (owned) {
          return { ...prev, equippedTheme: themeId };
        }
        if (prev.goldCoins < cfg.cost) return prev;
        return {
          ...prev,
          goldCoins: prev.goldCoins - cfg.cost,
          unlockedThemes: Array.from(new Set([...(prev.unlockedThemes ?? ['classic_gold']), themeId])),
          equippedTheme: themeId,
        };
      });
    },
    [persistProfile]
  );

  const handleEquipTitle = useCallback(
    (titleId: PlayerTitleId) => {
      persistProfile((prev) => ({ ...prev, equippedTitle: titleId }));
    },
    [persistProfile]
  );

  const handleClaimSeasonTier = useCallback(
    (tier: SeasonPassTier) => {
      persistProfile((prev) => {
        const currentLv = computeSeasonLevel(prev.seasonXp ?? 0);
        if (currentLv < tier.level) return prev;
        if ((prev.claimedSeasonTiers ?? []).includes(tier.level)) return prev;
        const addCount = tier.bonusItemCount ?? 0;
        return {
          ...prev,
          goldCoins: prev.goldCoins + tier.goldReward,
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
      showToast(`Season Pass Lv.${tier.level}: +${tier.goldReward} Gold`);
    },
    [persistProfile, showToast]
  );

  const handleClaimDailyQuest = useCallback(
    (quest: DailyQuestDefinition) => {
      setDailyQuests((prev) => {
        if (prev.claimedIds.includes(quest.id)) return prev;
        if ((prev.progress[quest.id] ?? 0) < quest.target) return prev;
        const next: DailyQuestState = {
          ...prev,
          claimedIds: [...prev.claimedIds, quest.id],
        };
        saveDailyQuestState(next);
        return next;
      });
      persistProfile((prev) => ({
        ...prev,
        goldCoins: prev.goldCoins + quest.goldReward,
        seasonXp: (prev.seasonXp ?? 0) + quest.xpReward,
      }));
      showToast(`${quest.title[lang]} (+${quest.goldReward} Gold, +${quest.xpReward} XP)`);
    },
    [lang, persistProfile, showToast]
  );

  const handleFlashcardReviewed = useCallback(() => {
    setDailyQuests(updateDailyQuestProgress('flashcard_reviews', 1, 'add'));
    persistProfile((prev) => ({
      ...prev,
      seasonXp: (prev.seasonXp ?? 0) + 10,
    }));
  }, [persistProfile]);

  const handleDailyCheckIn = useCallback(() => {
    const todayKey = getTodayUtcDateKey();
    persistProfile((prev) => {
      if (prev.lastCheckInDate === todayKey) return prev;
      const nextStreak = isYesterdayUtc(prev.lastCheckInDate, todayKey)
        ? prev.loginStreak + 1
        : 1;
      const rewardIdx = (nextStreak - 1) % DAILY_CHECKIN_REWARDS.length;
      const reward = DAILY_CHECKIN_REWARDS[rewardIdx];
      return {
        ...prev,
        goldCoins: prev.goldCoins + reward.gold,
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
  }, [persistProfile]);

  const handleStartSoloRun = useCallback((packId: string | 'all' = 'all') => {
    soundEngine.playClick();
    setActiveGhost(null);
    setActivePackFilter(packId);
    setPlayMode('solo');
    setPresetQuestions(undefined);
    setPlayRunKey((k) => k + 1);
    setActiveTab('play');
  }, []);

  const handleStartDailyChallenge = useCallback(async () => {
    soundEngine.playClick();
    setActiveGhost(null);
    const todayKey = getTodayUtcDateKey();
    let dailyQuestions: Question[] = buildDaily15QuestionRun(todayKey);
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
    setPlayMode('daily');
    setPresetQuestions(dailyQuestions);
    setPlayRunKey((k) => k + 1);
    setActiveTab('play');
  }, [isOnline]);

  const handleStartPracticeMistakes = useCallback(() => {
    if (wrongAnswers.length === 0) return;
    soundEngine.playClick();
    setActiveGhost(null);
    setShowStudyModal(false);
    setPlayMode('practice');
    setPresetQuestions(wrongAnswers.slice(0, 15).map((r) => r.question));
    setPlayRunKey((k) => k + 1);
    setActiveTab('play');
  }, [wrongAnswers]);

  const handleQuestionResult = useCallback(
    (question: Question, isCorrect: boolean, chosenIndex: number) => {
      setCategoryStats(recordCategoryOutcome(question.category, isCorrect));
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
        return awardAchievementsOnProfile(updated, candidates);
      });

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
    [persistProfile, awardAchievementsOnProfile, contributeClanPoints]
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

      persistProfile((prev) => {
        const updated: UserProfileData = {
          ...prev,
          goldCoins: prev.goldCoins + summary.goldEarned,
          seasonXp: (prev.seasonXp ?? 0) + xpEarned,
          blitzBestScore: Math.max(prev.blitzBestScore, summary.score),
          gamesPlayed: prev.gamesPlayed + 1,
        };
        return awardAchievementsOnProfile(updated, candidates);
      });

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
    [persistProfile, awardAchievementsOnProfile, contributeClanPoints]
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
        return candidates.length > 0 ? awardAchievementsOnProfile(updated, candidates) : updated;
      });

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
    [persistProfile, awardAchievementsOnProfile, contributeClanPoints]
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
    persistProfile((prev) => {
      if (prev.lastClanChestWeek === week || !prev.clanId) return prev;
      return {
        ...prev,
        goldCoins: prev.goldCoins + 350,
        itemSafetyShield: Math.min(99, prev.itemSafetyShield + 1),
        lastClanChestWeek: week,
      };
    });
    soundEngine.playVictory();
    showToast(`${t.clanChestTitle}: +350 Gold & +1 ${t.itemSafetyShield}`);
  }, [persistProfile, showToast, t.clanChestTitle, t.itemSafetyShield]);

  const handleClaimReward = useCallback(
    async (reward: RewardDefinition) => {
      if (profile.unlockedRewards.includes(reward.id)) return;
      if (firebaseUser && navigator.onLine) {
        await recordRewardClaimInCloud(firebaseUser, reward, lang);
      }
      persistProfile((prev) => {
        if (prev.unlockedRewards.includes(reward.id)) return prev;
        const addCount = reward.bonusItemCount ?? 0;
        return {
          ...prev,
          goldCoins: prev.goldCoins + reward.goldBonus,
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
    },
    [profile.unlockedRewards, firebaseUser, lang, persistProfile]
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
        const localFull: QuestionPackFull = {
          ...meta,
          questions: ALL_QUESTIONS.filter((q) => q.packId === packId),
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

  const activeTheme = STUDIO_THEMES[profile.equippedTheme ?? 'classic_gold'] ?? STUDIO_THEMES.classic_gold;

  return (
    <ErrorBoundary>
      <div
        className="min-h-screen text-slate-100 flex flex-col pb-16 lg:pb-0 transition-colors duration-300"
        style={{ background: activeTheme.rootBackdropStyle }}
      >
        {/* Strict 3-Zone Top Bar Contract: [Brand Wordmark] — [5 Nav Links] — [1 Primary Action] */}
        <header className="sticky top-0 z-30 h-14 sm:h-16 bg-[#060D1C]/92 backdrop-blur-md border-b border-white/10">
          <div className="mx-auto max-w-6xl h-full px-4 flex items-center justify-between gap-8">
            {/* Zone 1: Single-line Brand Wordmark */}
            <button
              onClick={() => setActiveTab('home')}
              className="font-display text-base sm:text-lg font-extrabold tracking-tight text-white hover:text-[#F2C964] transition-colors whitespace-nowrap shrink-0"
            >
              {t.brandName}
            </button>

            {/* Zone 2: 5 Clean Single-Line Nav Links (Desktop) */}
            <nav className="hidden lg:flex items-center gap-7 text-sm font-medium">
              {navItems.map((item) => {
                const isActive = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    onClick={() => setActiveTab(item.id)}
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
                onClick={() => handleStartSoloRun('all')}
                className="min-h-[40px] px-4 rounded-xl bg-[#E5B84B] text-[#060D1C] font-bold text-xs sm:text-sm hover:bg-[#F2C964] transition-colors whitespace-nowrap shrink-0"
              >
                {t.playNow}
              </button>
            </div>
          </div>
        </header>

        {/* Main View Area */}
        <main className="flex-1">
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
              liteMode={liteMode}
              largeText={largeText}
              offlineQuestionCount={offlineQuestionCount}
              wrongAnswersCount={wrongAnswers.length}
              matchHistoryCount={matchHistory.length}
              dailyQuests={dailyQuests}
              syncStatus={syncStatus}
              onSelectCategory={setSelectedCategory}
              onStartSolo={() => handleStartSoloRun('all')}
              onStartDaily={() => void handleStartDailyChallenge()}
              onStartBlitz={handleStartBlitz}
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
              onStartInstantRoyale={handleStartInstantRoyale}
              onDailyCheckIn={handleDailyCheckIn}
              onClaimDailyQuest={handleClaimDailyQuest}
              onOpenMultiplayer={() => setActiveTab('multiplayer')}
              onOpenPacks={() => setActiveTab('packs')}
              onOpenRewards={() => setActiveTab('rewards')}
              onOpenStudyNotebook={() => setShowStudyModal(true)}
              onOpenMatchHistory={() => setShowHistoryModal(true)}
              onOpenVictoryCard={() => setShowVictoryCard(true)}
              onChangeLang={handleChangeLang}
              onToggleSound={() => setSoundEnabled((prev) => !prev)}
              onToggleMusic={() => setMusicEnabled((prev) => !prev)}
              onToggleHaptics={() => setHapticsEnabled((prev) => !prev)}
              onToggleVoice={() => setVoiceEnabled((prev) => !prev)}
              onCycleVoiceRate={handleCycleVoiceRate}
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
              onToggleVoice={() => setVoiceEnabled((prev) => !prev)}
              onToggleMusic={() => setMusicEnabled((prev) => !prev)}
              onConsumeItem={handleConsumeItem}
              onQuestionResult={handleQuestionResult}
              onFinishRun={handleFinishSoloRun}
              onExit={() => {
                voiceNarrator.stop();
                soundEngine.stopTensionMusic();
                setActiveGhost(null);
                setActiveTab('home');
              }}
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
              onToggleVoice={() => setVoiceEnabled((prev) => !prev)}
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
              onToggleVoice={() => setVoiceEnabled((prev) => !prev)}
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
              onToggleVoice={() => setVoiceEnabled((prev) => !prev)}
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
              onToggleVoice={() => setVoiceEnabled((prev) => !prev)}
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
              onDownloadPack={handleDownloadPack}
              onDownloadAllPacks={handleDownloadAllPacks}
              onSaveCustomPack={handleSaveCustomPack}
              onRemovePack={handleRemovePack}
              onPlayPack={(packId) => {
                setSelectedCategory('all');
                handleStartSoloRun(packId);
              }}
              onOpenStudyNotebook={() => setShowStudyModal(true)}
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
              onClaimReward={handleClaimReward}
              onBuyItem={handleBuyItem}
              onEquipFrame={handleEquipFrame}
              onBuyOrEquipTheme={handleBuyOrEquipTheme}
              onEquipTitle={handleEquipTitle}
              onClaimSeasonTier={handleClaimSeasonTier}
            />
          )}
        </main>

        {/* Study Notebook, Flashcard SRS, AI Study Coach & 8-Axis Radar Analytics Modal */}
        {showStudyModal && (
          <StudyNotebookModal
            lang={lang}
            isOnline={isOnline}
            wrongAnswers={wrongAnswers}
            offlinePacks={offlinePacks}
            categoryStats={categoryStats}
            onClose={() => setShowStudyModal(false)}
            onPracticeMistakes={handleStartPracticeMistakes}
            onClearMistake={handleClearMistake}
            onFlashcardReviewed={handleFlashcardReviewed}
            onPlayCoachPack={handlePlayCoachPack}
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

        {/* Achievement Unlock Toast */}
        {achievementToast && (
          <div className="fixed top-20 right-4 z-50 max-w-sm rounded-xl bg-[#132340] border border-[#E5B84B]/60 px-4 py-3 text-xs font-semibold text-[#F2C964] shadow-xl flex items-center gap-2.5">
            <Sparkles className="w-4 h-4 shrink-0" />
            <span>{achievementToast}</span>
          </div>
        )}

        {/* Mobile Fixed Bottom Navigation Bar (Ergonomic Thumb Zone) */}
        <nav
          aria-label="Mobile Navigation"
          className="lg:hidden fixed bottom-0 left-0 right-0 z-40 bg-[#060D1C]/95 backdrop-blur-md border-t border-white/10 pb-safe"
        >
          <div className="grid grid-cols-5 items-center h-14">
            {navItems.map((item) => {
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => setActiveTab(item.id)}
                  className={`flex flex-col items-center justify-center min-h-[44px] gap-0.5 transition-colors ${
                    isActive ? 'text-[#F2C964]' : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  {item.icon}
                  <span className="text-[10px] font-medium tracking-tight truncate max-w-[68px]">
                    {item.label}
                  </span>
                </button>
              );
            })}
          </div>
        </nav>

        {/* Non-Intrusive Offline Connectivity Notice */}
        {!isOnline && (
          <div className="fixed bottom-16 lg:bottom-4 left-4 z-50 flex items-center gap-2 rounded-xl bg-amber-600/95 px-3.5 py-2 text-xs font-semibold text-white shadow-lg">
            <WifiOff className="w-3.5 h-3.5 shrink-0" />
            <span>{t.offlineMode}</span>
          </div>
        )}
      </div>
    </ErrorBoundary>
  );
}
