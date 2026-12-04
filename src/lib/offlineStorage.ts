import { ALL_QUESTIONS, QUESTION_PACKS_META } from '../data/questions.ts';
import { getTodayUtcDateKey } from '../data/achievements.ts';
import { getDailyQuestsForDate } from '../data/progression.ts';
import type {
  CategoryMasteryStat,
  DailyQuestMetric,
  DailyQuestState,
  Language,
  MatchHistoryRecord,
  Question,
  QuestionCategory,
  QuestionPackFull,
  StudioThemeId,
  UserProfileData,
  WrongAnswerRecord,
} from '../types/game.ts';

const PROFILE_KEY = 'tpdt_profile_v1';
const PACKS_KEY = 'tpdt_offline_packs_v1';
const SETTINGS_KEY = 'tpdt_settings_v1';
const PENDING_SYNC_KEY = 'tpdt_pending_sync_v1';
const RECENT_IDS_KEY = 'tpdt_recent_qids_v1';
const WRONG_ANSWERS_KEY = 'tpdt_wrong_answers_v1';
const CATEGORY_STATS_KEY = 'tpdt_category_stats_v1';
const DAILY_QUESTS_KEY = 'tpdt_daily_quests_v1';
const MATCH_HISTORY_KEY = 'tpdt_match_history_v1';

export interface AppSettings {
  soundEnabled: boolean;
  musicEnabled: boolean;
  hapticsEnabled: boolean;
  voiceEnabled: boolean;
  voiceRate: number;
  liteMode: boolean;
  largeText: boolean;
  lang: Language;
}

export function createDefaultProfile(lang: Language = 'vi'): UserProfileData {
  return {
    uid: `guest_${Math.random().toString(36).slice(2, 10)}`,
    displayName: lang === 'vi' ? 'Thí sinh mới' : lang === 'ja' ? 'チャレンジャー' : lang === 'es' ? 'Aspirante' : 'Challenger',
    email: '',
    photoUrl: '',
    goldCoins: 500,
    bestScore: 0,
    totalWins: 0,
    gamesPlayed: 0,
    highestLevel: 0,
    winStreak: 0,
    preferredLang: lang,
    itemTimeFreeze: 2,
    itemSafetyShield: 1,
    itemDoublePrize: 1,
    itemExpertHint: 2,
    unlockedRewards: [],
    downloadedPackIds: ['core-classic'],
    pvpRating: 1000,
    loginStreak: 0,
    lastCheckInDate: '',
    lastDailyDate: '',
    achievements: [],
    equippedFrame: 'default',
    blitzBestScore: 0,
    royaleWins: 0,
    clanId: '',
    clanTag: '',
    lastClanChestWeek: '',
    seasonXp: 0,
    claimedSeasonTiers: [],
    unlockedThemes: ['classic_gold'],
    equippedTheme: 'classic_gold',
    equippedTitle: 'none',
    defeatedBosses: [],
    tournamentCups: 0,
    endlessBestStreak: 0,
    summitBestScore: 0,
    battleCry: '',
  };
}

export function loadLocalProfile(): UserProfileData {
  try {
    const raw = localStorage.getItem(PROFILE_KEY);
    if (!raw) return createDefaultProfile('vi');
    const parsed = JSON.parse(raw) as Partial<UserProfileData>;
    const defaults = createDefaultProfile(parsed.preferredLang ?? 'vi');
    const themesRaw = Array.isArray(parsed.unlockedThemes) ? parsed.unlockedThemes : [];
    const unlockedThemes = Array.from(new Set<StudioThemeId>(['classic_gold', ...themesRaw]));
    return {
      ...defaults,
      ...parsed,
      downloadedPackIds: Array.from(new Set(['core-classic', ...(parsed.downloadedPackIds ?? [])])),
      unlockedRewards: Array.isArray(parsed.unlockedRewards) ? parsed.unlockedRewards : [],
      achievements: Array.isArray(parsed.achievements) ? parsed.achievements : [],
      pvpRating: typeof parsed.pvpRating === 'number' ? parsed.pvpRating : 1000,
      loginStreak: typeof parsed.loginStreak === 'number' ? parsed.loginStreak : 0,
      lastCheckInDate: typeof parsed.lastCheckInDate === 'string' ? parsed.lastCheckInDate : '',
      lastDailyDate: typeof parsed.lastDailyDate === 'string' ? parsed.lastDailyDate : '',
      equippedFrame: parsed.equippedFrame ?? 'default',
      blitzBestScore: typeof parsed.blitzBestScore === 'number' ? parsed.blitzBestScore : 0,
      royaleWins: typeof parsed.royaleWins === 'number' ? parsed.royaleWins : 0,
      clanId: typeof parsed.clanId === 'string' ? parsed.clanId : '',
      clanTag: typeof parsed.clanTag === 'string' ? parsed.clanTag : '',
      lastClanChestWeek: typeof parsed.lastClanChestWeek === 'string' ? parsed.lastClanChestWeek : '',
      seasonXp: typeof parsed.seasonXp === 'number' ? parsed.seasonXp : 0,
      claimedSeasonTiers: Array.isArray(parsed.claimedSeasonTiers)
        ? parsed.claimedSeasonTiers.filter((n): n is number => typeof n === 'number')
        : [],
      unlockedThemes,
      equippedTheme: parsed.equippedTheme ?? 'classic_gold',
      equippedTitle: parsed.equippedTitle ?? 'none',
      defeatedBosses: Array.isArray(parsed.defeatedBosses)
        ? parsed.defeatedBosses.filter((x): x is string => typeof x === 'string')
        : [],
      tournamentCups: typeof parsed.tournamentCups === 'number' ? parsed.tournamentCups : 0,
      endlessBestStreak: typeof parsed.endlessBestStreak === 'number' ? parsed.endlessBestStreak : 0,
      summitBestScore: typeof parsed.summitBestScore === 'number' ? parsed.summitBestScore : 0,
      battleCry: typeof parsed.battleCry === 'string' ? parsed.battleCry.slice(0, 60) : '',
    };
  } catch {
    return createDefaultProfile('vi');
  }
}

export function saveLocalProfile(profile: UserProfileData): void {
  try {
    localStorage.setItem(PROFILE_KEY, JSON.stringify(profile));
  } catch {
    // Storage quota exceeded or restricted mode
  }
}

export function loadAppSettings(): AppSettings {
  try {
    const raw = localStorage.getItem(SETTINGS_KEY);
    if (!raw) {
      return {
        soundEnabled: true,
        musicEnabled: false,
        hapticsEnabled: true,
        voiceEnabled: false,
        voiceRate: 1.05,
        liteMode: false,
        largeText: false,
        lang: 'vi',
      };
    }
    const parsed = JSON.parse(raw) as Partial<AppSettings>;
    return {
      soundEnabled: parsed.soundEnabled ?? true,
      musicEnabled: parsed.musicEnabled ?? false,
      hapticsEnabled: parsed.hapticsEnabled ?? true,
      voiceEnabled: parsed.voiceEnabled ?? false,
      voiceRate: typeof parsed.voiceRate === 'number' ? parsed.voiceRate : 1.05,
      liteMode: parsed.liteMode ?? false,
      largeText: parsed.largeText ?? false,
      lang: parsed.lang === 'en' || parsed.lang === 'ja' || parsed.lang === 'es' ? parsed.lang : 'vi',
    };
  } catch {
    return {
      soundEnabled: true,
      musicEnabled: false,
      hapticsEnabled: true,
      voiceEnabled: false,
      voiceRate: 1.05,
      liteMode: false,
      largeText: false,
      lang: 'vi',
    };
  }
}

export function saveAppSettings(settings: AppSettings): void {
  try {
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
  } catch {
    // Ignore
  }
}

export function loadDailyQuestState(): DailyQuestState {
  const today = getTodayUtcDateKey();
  try {
    const raw = localStorage.getItem(DAILY_QUESTS_KEY);
    if (!raw) return { dateKey: today, progress: {}, claimedIds: [] };
    const parsed = JSON.parse(raw) as Partial<DailyQuestState>;
    if (parsed.dateKey !== today) {
      return { dateKey: today, progress: {}, claimedIds: [] };
    }
    return {
      dateKey: today,
      progress: parsed.progress && typeof parsed.progress === 'object' ? parsed.progress : {},
      claimedIds: Array.isArray(parsed.claimedIds) ? parsed.claimedIds : [],
    };
  } catch {
    return { dateKey: today, progress: {}, claimedIds: [] };
  }
}

export function saveDailyQuestState(state: DailyQuestState): void {
  try {
    localStorage.setItem(DAILY_QUESTS_KEY, JSON.stringify(state));
  } catch {
    // Ignore
  }
}

export function updateDailyQuestProgress(
  metric: DailyQuestMetric,
  value: number,
  mode: 'add' | 'max' = 'add'
): DailyQuestState {
  const state = loadDailyQuestState();
  const quests = getDailyQuestsForDate(state.dateKey);
  const nextProgress = { ...state.progress };
  for (const q of quests) {
    if (q.metric !== metric) continue;
    const prev = nextProgress[q.id] ?? 0;
    nextProgress[q.id] = mode === 'max' ? Math.max(prev, value) : prev + value;
  }
  const nextState: DailyQuestState = { ...state, progress: nextProgress };
  saveDailyQuestState(nextState);
  return nextState;
}

export function loadMatchHistory(): MatchHistoryRecord[] {
  try {
    const raw = localStorage.getItem(MATCH_HISTORY_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as MatchHistoryRecord[]) : [];
  } catch {
    return [];
  }
}

export function recordMatchHistory(entry: Omit<MatchHistoryRecord, 'id' | 'playedAt'>): MatchHistoryRecord[] {
  const prev = loadMatchHistory();
  const item: MatchHistoryRecord = {
    ...entry,
    id: `m_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`,
    playedAt: new Date().toISOString(),
  };
  const next = [item, ...prev].slice(0, 25);
  try {
    localStorage.setItem(MATCH_HISTORY_KEY, JSON.stringify(next));
  } catch {
    // Ignore
  }
  return next;
}

export function markPendingCloudSync(pending: boolean): void {
  try {
    if (pending) {
      localStorage.setItem(PENDING_SYNC_KEY, '1');
    } else {
      localStorage.removeItem(PENDING_SYNC_KEY);
    }
  } catch {
    // Ignore
  }
}

export function hasPendingCloudSync(): boolean {
  try {
    return localStorage.getItem(PENDING_SYNC_KEY) === '1';
  } catch {
    return false;
  }
}

export function loadOfflinePacksMap(): Record<string, QuestionPackFull> {
  const coreMeta = QUESTION_PACKS_META[0];
  const coreFull: QuestionPackFull = {
    ...coreMeta,
    questions: ALL_QUESTIONS.filter((q) => q.packId === 'core-classic'),
  };

  try {
    const raw = localStorage.getItem(PACKS_KEY);
    if (!raw) return { 'core-classic': coreFull };
    const parsed = JSON.parse(raw) as Record<string, QuestionPackFull>;
    return {
      ...parsed,
      'core-classic': coreFull,
    };
  } catch {
    return { 'core-classic': coreFull };
  }
}

export function saveOfflinePack(pack: QuestionPackFull): Record<string, QuestionPackFull> {
  const current = loadOfflinePacksMap();
  const next = { ...current, [pack.id]: pack };
  try {
    localStorage.setItem(PACKS_KEY, JSON.stringify(next));
  } catch {
    // Ignore quota failure
  }
  return next;
}

export function removeOfflinePack(packId: string): Record<string, QuestionPackFull> {
  if (packId === 'core-classic') return loadOfflinePacksMap();
  const current = loadOfflinePacksMap();
  delete current[packId];
  try {
    localStorage.setItem(PACKS_KEY, JSON.stringify(current));
  } catch {
    // Ignore
  }
  return current;
}

export function getOfflineQuestionPool(packIdFilter: string | 'all'): Question[] {
  const packsMap = loadOfflinePacksMap();
  if (packIdFilter !== 'all' && packsMap[packIdFilter]) {
    const chosen = packsMap[packIdFilter].questions;
    if (chosen.length >= 15) return chosen;
    return [...chosen, ...packsMap['core-classic'].questions];
  }
  return Object.values(packsMap).flatMap((p) => p.questions);
}

export function loadRecentQuestionIds(): string[] {
  try {
    const raw = localStorage.getItem(RECENT_IDS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((x): x is string => typeof x === 'string') : [];
  } catch {
    return [];
  }
}

export function recordSeenQuestionIds(ids: string[]): void {
  try {
    const prev = loadRecentQuestionIds();
    const merged = Array.from(new Set([...ids, ...prev])).slice(0, 60);
    localStorage.setItem(RECENT_IDS_KEY, JSON.stringify(merged));
  } catch {
    // Ignore storage quota
  }
}

// --- Study Notebook & Category Mastery Analytics ---

export function loadWrongAnswers(): WrongAnswerRecord[] {
  try {
    const raw = localStorage.getItem(WRONG_ANSWERS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as WrongAnswerRecord[]) : [];
  } catch {
    return [];
  }
}

export function recordWrongAnswer(question: Question, chosenIndex: number): WrongAnswerRecord[] {
  const current = loadWrongAnswers();
  const filtered = current.filter((item) => item.question.id !== question.id);
  const existing = current.find((item) => item.question.id === question.id);
  const entry: WrongAnswerRecord = {
    question,
    chosenIndex,
    missedAt: new Date().toISOString(),
    reviewCount: (existing?.reviewCount ?? 0) + 1,
  };
  const next = [entry, ...filtered].slice(0, 60);
  try {
    localStorage.setItem(WRONG_ANSWERS_KEY, JSON.stringify(next));
  } catch {
    // Ignore quota
  }
  return next;
}

export function removeWrongAnswer(questionId: string): WrongAnswerRecord[] {
  const next = loadWrongAnswers().filter((item) => item.question.id !== questionId);
  try {
    localStorage.setItem(WRONG_ANSWERS_KEY, JSON.stringify(next));
  } catch {
    // Ignore
  }
  return next;
}

const DEFAULT_CATEGORY_STATS: Record<QuestionCategory, CategoryMasteryStat> = {
  science: { correct: 0, total: 0 },
  history: { correct: 0, total: 0 },
  geography: { correct: 0, total: 0 },
  culture: { correct: 0, total: 0 },
  sports: { correct: 0, total: 0 },
  technology: { correct: 0, total: 0 },
  nature: { correct: 0, total: 0 },
  literature: { correct: 0, total: 0 },
};

export function loadCategoryStats(): Record<QuestionCategory, CategoryMasteryStat> {
  try {
    const raw = localStorage.getItem(CATEGORY_STATS_KEY);
    if (!raw) return { ...DEFAULT_CATEGORY_STATS };
    const parsed = JSON.parse(raw) as Partial<Record<QuestionCategory, CategoryMasteryStat>>;
    return {
      ...DEFAULT_CATEGORY_STATS,
      ...parsed,
    };
  } catch {
    return { ...DEFAULT_CATEGORY_STATS };
  }
}

export function recordCategoryOutcome(
  category: QuestionCategory,
  isCorrect: boolean
): Record<QuestionCategory, CategoryMasteryStat> {
  const stats = loadCategoryStats();
  const prev = stats[category] ?? { correct: 0, total: 0 };
  const next: Record<QuestionCategory, CategoryMasteryStat> = {
    ...stats,
    [category]: {
      correct: prev.correct + (isCorrect ? 1 : 0),
      total: prev.total + 1,
    },
  };
  try {
    localStorage.setItem(CATEGORY_STATS_KEY, JSON.stringify(next));
  } catch {
    // Ignore
  }
  return next;
}
