import { QUESTION_PACKS_META } from '../data/catalogMeta.ts';
import { getCachedAllQuestions } from '../data/questionBankLoader.ts';
import { getCurrentWeekKey, getTodayUtcDateKey } from '../data/achievements.ts';
import { getDailyQuestsForDate } from '../data/progression.ts';
import type {
  CategoryMasteryStat,
  DailyQuestMetric,
  DailyQuestState,
  DailyTriathlonMedal,
  DailyTriathlonRecord,
  GhostStepRecord,
  Language,
  LifelineType,
  MatchHistoryRecord,
  McPersona,
  Question,
  QuestionCategory,
  QuestionPackFull,
  SpireRelicId,
  SrsCardState,
  StudyHeatmapMap,
  StudioThemeId,
  TransactionRecord,
  UserProfileData,
  WeeklyGoalState,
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
const WORLD_TOUR_STARS_KEY = 'tpdt_world_tour_stars_v1';
const SRS_CARDS_KEY = 'tpdt_srs_cards_v1';
const WHEEL_SPIN_DATE_KEY = 'tpdt_wheel_spin_date_v1';
const VISUAL_BLITZ_BEST_KEY = 'tpdt_visual_blitz_best_v1';
const STREAK_FREEZE_KEY = 'tpdt_streak_freeze_v1';
const WEEKLY_GOAL_KEY = 'tpdt_weekly_goal_v1';
const WAGER_BEST_KEY = 'tpdt_wager_best_v1';
const MYSTERY_BEST_KEY = 'tpdt_mystery_best_v1';
const PINNED_MODES_KEY = 'tpdt_pinned_modes_v1';
const CHRONOLOGY_BEST_KEY = 'tpdt_chronology_best_v1';
const CONNECTIONS_WINS_KEY = 'tpdt_connections_wins_v1';
const TRIATHLON_RECORD_KEY = 'tpdt_triathlon_record_v1';
const SPIRE_BEST_FLOOR_KEY = 'tpdt_spire_best_floor_v1';
const TRUEFALSE_BEST_KEY = 'tpdt_truefalse_best_v1';
const WORDLE_WINS_KEY = 'tpdt_wordle_wins_v1';
const STUDY_HEATMAP_KEY = 'tpdt_study_heatmap_v1';
const POMODORO_SESSIONS_KEY = 'tpdt_pomodoro_sessions_v1';
const RECENT_MODES_KEY = 'tpdt_recent_modes_v1';
const RUN_CHECKPOINT_KEY = 'tpdt_run_checkpoint_v1';
const TX_LEDGER_KEY = 'tpdt_tx_ledger_v1';

export interface AppSettings {
  soundEnabled: boolean;
  musicEnabled: boolean;
  sfxVolume: number;
  musicVolume: number;
  hapticsEnabled: boolean;
  voiceEnabled: boolean;
  voiceRate: number;
  voiceReadOptions: boolean;
  voiceReadExplanation: boolean;
  mcPersona: McPersona;
  liteMode: boolean;
  largeText: boolean;
  colorblindMode: boolean;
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
    jeopardyBestScore: 0,
    worldTourStars: 0,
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
      jeopardyBestScore: typeof parsed.jeopardyBestScore === 'number' ? parsed.jeopardyBestScore : 0,
      worldTourStars: typeof parsed.worldTourStars === 'number' ? parsed.worldTourStars : 0,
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
  const defaults: AppSettings = {
    soundEnabled: true,
    musicEnabled: false,
    sfxVolume: 0.85,
    musicVolume: 0.7,
    hapticsEnabled: true,
    voiceEnabled: false,
    voiceRate: 1.0,
    voiceReadOptions: true,
    voiceReadExplanation: true,
    mcPersona: 'formal',
    liteMode: false,
    largeText: false,
    colorblindMode: false,
    lang: 'vi',
  };
  try {
    const raw = localStorage.getItem(SETTINGS_KEY);
    if (!raw) return defaults;
    const parsed = JSON.parse(raw) as Partial<AppSettings>;
    const mcPersona: McPersona =
      parsed.mcPersona === 'playful' || parsed.mcPersona === 'dramatic'
        ? parsed.mcPersona
        : 'formal';
    const sfxVolume =
      typeof parsed.sfxVolume === 'number' && Number.isFinite(parsed.sfxVolume)
        ? Math.max(0, Math.min(1, parsed.sfxVolume))
        : defaults.sfxVolume;
    const musicVolume =
      typeof parsed.musicVolume === 'number' && Number.isFinite(parsed.musicVolume)
        ? Math.max(0, Math.min(1, parsed.musicVolume))
        : defaults.musicVolume;
    return {
      soundEnabled: parsed.soundEnabled ?? defaults.soundEnabled,
      musicEnabled: parsed.musicEnabled ?? defaults.musicEnabled,
      sfxVolume,
      musicVolume,
      hapticsEnabled: parsed.hapticsEnabled ?? defaults.hapticsEnabled,
      voiceEnabled: parsed.voiceEnabled ?? defaults.voiceEnabled,
      voiceRate: typeof parsed.voiceRate === 'number' ? parsed.voiceRate : defaults.voiceRate,
      voiceReadOptions: parsed.voiceReadOptions ?? defaults.voiceReadOptions,
      voiceReadExplanation: parsed.voiceReadExplanation ?? defaults.voiceReadExplanation,
      mcPersona,
      liteMode: parsed.liteMode ?? defaults.liteMode,
      largeText: parsed.largeText ?? defaults.largeText,
      colorblindMode: parsed.colorblindMode ?? defaults.colorblindMode,
      lang: parsed.lang === 'en' || parsed.lang === 'ja' || parsed.lang === 'es' ? parsed.lang : 'vi',
    };
  } catch {
    return defaults;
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

// --- Daily Studio Wheel, Visual Blitz, Streak Freeze, Weekly Goal & Wave 9 Bests ---

export function loadLastWheelSpinDate(): string {
  try {
    return localStorage.getItem(WHEEL_SPIN_DATE_KEY) || '';
  } catch {
    return '';
  }
}

export function saveLastWheelSpinDate(dateKey: string): void {
  try {
    localStorage.setItem(WHEEL_SPIN_DATE_KEY, dateKey);
  } catch {
    // Ignore
  }
}

export function loadVisualBlitzBestScore(): number {
  try {
    const raw = Number(localStorage.getItem(VISUAL_BLITZ_BEST_KEY));
    return Number.isFinite(raw) && raw > 0 ? Math.round(raw) : 0;
  } catch {
    return 0;
  }
}

export function saveVisualBlitzBestScore(score: number): number {
  const prev = loadVisualBlitzBestScore();
  const best = Math.max(prev, Math.round(score));
  try {
    localStorage.setItem(VISUAL_BLITZ_BEST_KEY, String(best));
  } catch {
    // Ignore
  }
  return best;
}

export function loadStreakFreezeCount(): number {
  try {
    const raw = Number(localStorage.getItem(STREAK_FREEZE_KEY));
    return Number.isFinite(raw) && raw >= 0 ? Math.min(10, Math.floor(raw)) : 0;
  } catch {
    return 0;
  }
}

export function saveStreakFreezeCount(count: number): number {
  const safe = Math.max(0, Math.min(10, Math.floor(count)));
  try {
    localStorage.setItem(STREAK_FREEZE_KEY, String(safe));
  } catch {
    // Ignore
  }
  return safe;
}

export function loadWeeklyGoalState(): WeeklyGoalState {
  const weekKey = getCurrentWeekKey();
  try {
    const raw = localStorage.getItem(WEEKLY_GOAL_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as WeeklyGoalState;
      if (parsed && parsed.weekKey === weekKey) {
        return {
          weekKey,
          answeredCount: Math.max(0, Math.floor(Number(parsed.answeredCount) || 0)),
          claimedTiers: Array.isArray(parsed.claimedTiers) ? parsed.claimedTiers : [],
        };
      }
    }
  } catch {
    // Ignore
  }
  return { weekKey, answeredCount: 0, claimedTiers: [] };
}

export function addWeeklyGoalProgress(delta = 1): WeeklyGoalState {
  const cur = loadWeeklyGoalState();
  const next: WeeklyGoalState = {
    ...cur,
    answeredCount: cur.answeredCount + Math.max(0, Math.floor(delta)),
  };
  try {
    localStorage.setItem(WEEKLY_GOAL_KEY, JSON.stringify(next));
  } catch {
    // Ignore
  }
  return next;
}

export function claimWeeklyGoalTier(tierTarget: number): WeeklyGoalState {
  const cur = loadWeeklyGoalState();
  if (cur.claimedTiers.includes(tierTarget) || cur.answeredCount < tierTarget) {
    return cur;
  }
  const next: WeeklyGoalState = {
    ...cur,
    claimedTiers: [...cur.claimedTiers, tierTarget],
  };
  try {
    localStorage.setItem(WEEKLY_GOAL_KEY, JSON.stringify(next));
  } catch {
    // Ignore
  }
  return next;
}

export function loadWagerBestChips(): number {
  try {
    const raw = Number(localStorage.getItem(WAGER_BEST_KEY));
    return Number.isFinite(raw) && raw > 0 ? Math.round(raw) : 0;
  } catch {
    return 0;
  }
}

export function saveWagerBestChips(chips: number): number {
  const prev = loadWagerBestChips();
  const best = Math.max(prev, Math.round(chips));
  try {
    localStorage.setItem(WAGER_BEST_KEY, String(best));
  } catch {
    // Ignore
  }
  return best;
}

export function loadMysteryBestScore(): number {
  try {
    const raw = Number(localStorage.getItem(MYSTERY_BEST_KEY));
    return Number.isFinite(raw) && raw > 0 ? Math.round(raw) : 0;
  } catch {
    return 0;
  }
}

export function saveMysteryBestScore(score: number): number {
  const prev = loadMysteryBestScore();
  const best = Math.max(prev, Math.round(score));
  try {
    localStorage.setItem(MYSTERY_BEST_KEY, String(best));
  } catch {
    // Ignore
  }
  return best;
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
  const cachedCore = getCachedAllQuestions().filter((q) => q.packId === 'core-classic');

  try {
    const raw = localStorage.getItem(PACKS_KEY);
    if (!raw) {
      return {
        'core-classic': {
          ...coreMeta,
          questions: cachedCore,
        },
      };
    }
    const parsed = JSON.parse(raw) as Record<string, QuestionPackFull>;
    const existingCoreQuestions = parsed['core-classic']?.questions;
    const coreFull: QuestionPackFull = {
      ...coreMeta,
      questions:
        cachedCore.length > 0
          ? cachedCore
          : Array.isArray(existingCoreQuestions)
            ? existingCoreQuestions
            : [],
    };
    return {
      ...parsed,
      'core-classic': coreFull,
    };
  } catch {
    return {
      'core-classic': {
        ...coreMeta,
        questions: cachedCore,
      },
    };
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

// --- World Tour Campaign Stage Stars ---

export function loadWorldTourStarsMap(): Record<string, number> {
  try {
    const raw = localStorage.getItem(WORLD_TOUR_STARS_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as Record<string, unknown>;
    const clean: Record<string, number> = {};
    for (const [k, v] of Object.entries(parsed)) {
      if (typeof v === 'number' && v >= 0 && v <= 3) {
        clean[k] = Math.round(v);
      }
    }
    return clean;
  } catch {
    return {};
  }
}

export function saveWorldTourStageStars(
  stageId: string,
  stars: number
): Record<string, number> {
  const prev = loadWorldTourStarsMap();
  const clamped = Math.max(0, Math.min(3, Math.round(stars)));
  const next = { ...prev, [stageId]: Math.max(prev[stageId] ?? 0, clamped) };
  try {
    localStorage.setItem(WORLD_TOUR_STARS_KEY, JSON.stringify(next));
  } catch {
    // Ignore
  }
  return next;
}

// --- True Spaced Repetition (SRS 1 / 3 / 7 / 14 days) ---

export function loadSrsMap(): Record<string, SrsCardState> {
  try {
    const raw = localStorage.getItem(SRS_CARDS_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as Record<string, SrsCardState>;
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

export function recordSrsReview(
  questionId: string,
  rating: 'hard' | 'good' | 'easy'
): Record<string, SrsCardState> {
  const prev = loadSrsMap();
  const existing = prev[questionId];
  const prevInterval = existing?.intervalDays ?? 0;

  let intervalDays = 1;
  if (rating === 'hard') {
    intervalDays = 1;
  } else if (rating === 'good') {
    intervalDays = prevInterval >= 3 ? 7 : 3;
  } else {
    intervalDays = prevInterval >= 7 ? 14 : 7;
  }

  const nextState: SrsCardState = {
    intervalDays,
    reviewCount: (existing?.reviewCount ?? 0) + 1,
    nextReviewAt: Date.now() + intervalDays * 24 * 60 * 60 * 1000,
  };

  const next = { ...prev, [questionId]: nextState };
  try {
    localStorage.setItem(SRS_CARDS_KEY, JSON.stringify(next));
  } catch {
    // Ignore
  }
  return next;
}

// --- Wave 10: Pinned Modes, Chronology, Connections, Daily Triathlon & JSON Backup ---

export function loadPinnedModes(): string[] {
  try {
    const raw = localStorage.getItem(PINNED_MODES_KEY);
    if (!raw) return ['solo', 'triathlon', 'connections', 'chronology'];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return ['solo', 'triathlon', 'connections', 'chronology'];
    return parsed.filter((x): x is string => typeof x === 'string' && x.length <= 32).slice(0, 4);
  } catch {
    return ['solo', 'triathlon', 'connections', 'chronology'];
  }
}

export function savePinnedModes(modeIds: string[]): string[] {
  const unique = Array.from(new Set(modeIds.filter((x) => typeof x === 'string' && x.length <= 32))).slice(0, 4);
  try {
    localStorage.setItem(PINNED_MODES_KEY, JSON.stringify(unique));
  } catch {
    // Ignore
  }
  return unique;
}

export function loadChronologyBestScore(): number {
  try {
    const raw = Number(localStorage.getItem(CHRONOLOGY_BEST_KEY));
    return Number.isFinite(raw) && raw > 0 ? Math.round(raw) : 0;
  } catch {
    return 0;
  }
}

export function saveChronologyBestScore(score: number): number {
  const best = Math.max(loadChronologyBestScore(), Math.round(score));
  try {
    localStorage.setItem(CHRONOLOGY_BEST_KEY, String(best));
  } catch {
    // Ignore
  }
  return best;
}

export function loadConnectionsWins(): number {
  try {
    const raw = Number(localStorage.getItem(CONNECTIONS_WINS_KEY));
    return Number.isFinite(raw) && raw > 0 ? Math.floor(raw) : 0;
  } catch {
    return 0;
  }
}

export function incrementConnectionsWins(): number {
  const next = loadConnectionsWins() + 1;
  try {
    localStorage.setItem(CONNECTIONS_WINS_KEY, String(next));
  } catch {
    // Ignore
  }
  return next;
}

const MEDAL_RANK: Record<DailyTriathlonMedal, number> = {
  none: 0,
  bronze: 1,
  silver: 2,
  gold: 3,
  diamond: 4,
};

export function loadDailyTriathlonRecord(): DailyTriathlonRecord {
  const today = getTodayUtcDateKey();
  try {
    const raw = localStorage.getItem(TRIATHLON_RECORD_KEY);
    if (!raw) return { dateKey: today, medal: 'none', score: 0 };
    const parsed = JSON.parse(raw) as Partial<DailyTriathlonRecord>;
    if (parsed.dateKey !== today) {
      return { dateKey: today, medal: 'none', score: 0 };
    }
    const medal: DailyTriathlonMedal =
      parsed.medal === 'bronze' ||
      parsed.medal === 'silver' ||
      parsed.medal === 'gold' ||
      parsed.medal === 'diamond'
        ? parsed.medal
        : 'none';
    return {
      dateKey: today,
      medal,
      score: typeof parsed.score === 'number' && Number.isFinite(parsed.score) ? Math.round(parsed.score) : 0,
    };
  } catch {
    return { dateKey: today, medal: 'none', score: 0 };
  }
}

export function saveDailyTriathlonRecord(
  medal: DailyTriathlonMedal,
  score: number
): DailyTriathlonRecord {
  const today = getTodayUtcDateKey();
  const prev = loadDailyTriathlonRecord();
  const bestMedal = MEDAL_RANK[medal] >= MEDAL_RANK[prev.medal] ? medal : prev.medal;
  const bestScore = Math.max(prev.score, Math.round(score));
  const next: DailyTriathlonRecord = { dateKey: today, medal: bestMedal, score: bestScore };
  try {
    localStorage.setItem(TRIATHLON_RECORD_KEY, JSON.stringify(next));
  } catch {
    // Ignore
  }
  return next;
}

const BACKUP_ALLOWED_KEYS = [
  PROFILE_KEY,
  PACKS_KEY,
  SETTINGS_KEY,
  WRONG_ANSWERS_KEY,
  CATEGORY_STATS_KEY,
  DAILY_QUESTS_KEY,
  MATCH_HISTORY_KEY,
  WORLD_TOUR_STARS_KEY,
  SRS_CARDS_KEY,
  WHEEL_SPIN_DATE_KEY,
  VISUAL_BLITZ_BEST_KEY,
  STREAK_FREEZE_KEY,
  WEEKLY_GOAL_KEY,
  WAGER_BEST_KEY,
  MYSTERY_BEST_KEY,
  PINNED_MODES_KEY,
  CHRONOLOGY_BEST_KEY,
  CONNECTIONS_WINS_KEY,
  TRIATHLON_RECORD_KEY,
  SPIRE_BEST_FLOOR_KEY,
  TRUEFALSE_BEST_KEY,
  WORDLE_WINS_KEY,
  STUDY_HEATMAP_KEY,
  POMODORO_SESSIONS_KEY,
  TX_LEDGER_KEY,
] as const;

// --- Append-Only Immutable Transaction Ledger ---

function isValidTxRecord(raw: unknown): raw is TransactionRecord {
  if (!raw || typeof raw !== 'object') return false;
  const r = raw as Partial<TransactionRecord>;
  return (
    typeof r.txId === 'string' &&
    r.txId.length >= 4 &&
    typeof r.type === 'string' &&
    typeof r.label === 'string' &&
    typeof r.goldDelta === 'number' &&
    Number.isFinite(r.goldDelta) &&
    typeof r.balanceAfter === 'number' &&
    Number.isFinite(r.balanceAfter) &&
    typeof r.createdAt === 'string'
  );
}

export function loadTransactionLedger(): TransactionRecord[] {
  try {
    const raw = localStorage.getItem(TX_LEDGER_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(isValidTxRecord).slice(0, 200);
  } catch {
    return [];
  }
}

export function appendTransactionRecord(tx: TransactionRecord): TransactionRecord[] {
  const prev = loadTransactionLedger();
  if (prev.some((item) => item.txId === tx.txId)) {
    return prev;
  }
  const next = [tx, ...prev].slice(0, 200);
  try {
    localStorage.setItem(TX_LEDGER_KEY, JSON.stringify(next));
  } catch {
    // Ignore storage quota
  }
  return next;
}

export function mergeTransactionLedger(incoming: TransactionRecord[]): TransactionRecord[] {
  const prev = loadTransactionLedger();
  const byId = new Map<string, TransactionRecord>();
  for (const item of prev) {
    byId.set(item.txId, item);
  }
  for (const item of incoming) {
    if (isValidTxRecord(item) && !byId.has(item.txId)) {
      byId.set(item.txId, item);
    }
  }
  const merged = Array.from(byId.values())
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
    .slice(0, 200);
  try {
    localStorage.setItem(TX_LEDGER_KEY, JSON.stringify(merged));
  } catch {
    // Ignore storage quota
  }
  return merged;
}

// --- Wave 11: Spire, True/False, Wordle, 84-Day Study Heatmap & Pomodoro ---

export function loadSpireBestFloor(): number {
  try {
    const raw = Number(localStorage.getItem(SPIRE_BEST_FLOOR_KEY));
    return Number.isFinite(raw) && raw > 0 ? Math.min(10, Math.floor(raw)) : 0;
  } catch {
    return 0;
  }
}

export function saveSpireBestFloor(floor: number): number {
  const best = Math.max(loadSpireBestFloor(), Math.min(10, Math.max(0, Math.floor(floor))));
  try {
    localStorage.setItem(SPIRE_BEST_FLOOR_KEY, String(best));
  } catch {
    // Ignore
  }
  return best;
}

export function loadTrueFalseBestScore(): number {
  try {
    const raw = Number(localStorage.getItem(TRUEFALSE_BEST_KEY));
    return Number.isFinite(raw) && raw > 0 ? Math.round(raw) : 0;
  } catch {
    return 0;
  }
}

export function saveTrueFalseBestScore(score: number): number {
  const best = Math.max(loadTrueFalseBestScore(), Math.round(score));
  try {
    localStorage.setItem(TRUEFALSE_BEST_KEY, String(best));
  } catch {
    // Ignore
  }
  return best;
}

export function loadWordleWins(): number {
  try {
    const raw = Number(localStorage.getItem(WORDLE_WINS_KEY));
    return Number.isFinite(raw) && raw > 0 ? Math.floor(raw) : 0;
  } catch {
    return 0;
  }
}

export function incrementWordleWins(): number {
  const next = loadWordleWins() + 1;
  try {
    localStorage.setItem(WORDLE_WINS_KEY, String(next));
  } catch {
    // Ignore
  }
  return next;
}

export function loadStudyHeatmap(): StudyHeatmapMap {
  try {
    const raw = localStorage.getItem(STUDY_HEATMAP_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as Record<string, unknown>;
    const clean: StudyHeatmapMap = {};
    for (const [k, v] of Object.entries(parsed)) {
      if (/^\d{4}-\d{2}-\d{2}$/.test(k) && typeof v === 'number' && Number.isFinite(v) && v > 0) {
        clean[k] = Math.min(999, Math.round(v));
      }
    }
    return clean;
  } catch {
    return {};
  }
}

export function recordStudyHeatmapActivity(delta = 1): StudyHeatmapMap {
  const today = getTodayUtcDateKey();
  const prev = loadStudyHeatmap();
  const next: StudyHeatmapMap = {
    ...prev,
    [today]: Math.min(999, (prev[today] ?? 0) + Math.max(1, Math.round(delta))),
  };
  // Keep latest 100 days to stay compact
  const sortedKeys = Object.keys(next).sort();
  if (sortedKeys.length > 100) {
    const drop = sortedKeys.slice(0, sortedKeys.length - 100);
    for (const k of drop) delete next[k];
  }
  try {
    localStorage.setItem(STUDY_HEATMAP_KEY, JSON.stringify(next));
  } catch {
    // Ignore
  }
  return next;
}

export function loadPomodoroSessions(): number {
  try {
    const raw = Number(localStorage.getItem(POMODORO_SESSIONS_KEY));
    return Number.isFinite(raw) && raw > 0 ? Math.floor(raw) : 0;
  } catch {
    return 0;
  }
}

export function incrementPomodoroSessions(): number {
  const next = loadPomodoroSessions() + 1;
  try {
    localStorage.setItem(POMODORO_SESSIONS_KEY, String(next));
  } catch {
    // Ignore
  }
  return next;
}

export interface BackupImportResult {
  ok: boolean;
  restoredKeys: number;
  error?: string;
}

export function exportFullBackupJson(): string {
  const data: Record<string, unknown> = {};
  for (const key of BACKUP_ALLOWED_KEYS) {
    try {
      const raw = localStorage.getItem(key);
      if (raw !== null) {
        try {
          data[key] = JSON.parse(raw);
        } catch {
          data[key] = raw;
        }
      }
    } catch {
      // Ignore inaccessible storage key
    }
  }
  return JSON.stringify(
    {
      app: 'trieu-phu-dau-tri',
      version: 1,
      exportedAt: new Date().toISOString(),
      data,
    },
    null,
    2
  );
}

export function importFullBackupJson(rawJson: string): BackupImportResult {
  if (!rawJson || rawJson.length > 5_000_000) {
    return { ok: false, restoredKeys: 0, error: 'File size invalid or empty.' };
  }
  try {
    const parsed = JSON.parse(rawJson) as {
      app?: unknown;
      version?: unknown;
      data?: Record<string, unknown>;
    };
    if (parsed.app !== 'trieu-phu-dau-tri' || !parsed.data || typeof parsed.data !== 'object') {
      return { ok: false, restoredKeys: 0, error: 'Invalid backup signature.' };
    }
    const allowedSet = new Set<string>(BACKUP_ALLOWED_KEYS);
    let restoredKeys = 0;
    for (const [key, value] of Object.entries(parsed.data)) {
      if (!allowedSet.has(key) || value === undefined || value === null) continue;
      if (key === PROFILE_KEY && typeof value === 'object') {
        // Non-destructive monotonic profile merge: never lose permanent unlocks or career highs
        const existing = loadLocalProfile();
        const incoming = value as Partial<UserProfileData>;
        const mergedProfile: UserProfileData = {
          ...existing,
          ...incoming,
          uid: existing.uid,
          goldCoins: Math.max(existing.goldCoins, Number(incoming.goldCoins ?? 0) || 0),
          bestScore: Math.max(existing.bestScore, Number(incoming.bestScore ?? 0) || 0),
          totalWins: Math.max(existing.totalWins, Number(incoming.totalWins ?? 0) || 0),
          gamesPlayed: Math.max(existing.gamesPlayed, Number(incoming.gamesPlayed ?? 0) || 0),
          highestLevel: Math.max(existing.highestLevel, Number(incoming.highestLevel ?? 0) || 0),
          seasonXp: Math.max(existing.seasonXp ?? 0, Number(incoming.seasonXp ?? 0) || 0),
          blitzBestScore: Math.max(existing.blitzBestScore, Number(incoming.blitzBestScore ?? 0) || 0),
          royaleWins: Math.max(existing.royaleWins, Number(incoming.royaleWins ?? 0) || 0),
          tournamentCups: Math.max(existing.tournamentCups ?? 0, Number(incoming.tournamentCups ?? 0) || 0),
          endlessBestStreak: Math.max(existing.endlessBestStreak ?? 0, Number(incoming.endlessBestStreak ?? 0) || 0),
          summitBestScore: Math.max(existing.summitBestScore ?? 0, Number(incoming.summitBestScore ?? 0) || 0),
          jeopardyBestScore: Math.max(existing.jeopardyBestScore ?? 0, Number(incoming.jeopardyBestScore ?? 0) || 0),
          worldTourStars: Math.max(existing.worldTourStars ?? 0, Number(incoming.worldTourStars ?? 0) || 0),
          unlockedRewards: Array.from(
            new Set([...existing.unlockedRewards, ...(Array.isArray(incoming.unlockedRewards) ? incoming.unlockedRewards : [])])
          ),
          unlockedThemes: Array.from(
            new Set<StudioThemeId>([
              'classic_gold',
              ...(existing.unlockedThemes ?? ['classic_gold']),
              ...(Array.isArray(incoming.unlockedThemes) ? incoming.unlockedThemes : []),
            ])
          ),
          achievements: Array.from(
            new Set([...existing.achievements, ...(Array.isArray(incoming.achievements) ? incoming.achievements : [])])
          ),
          claimedSeasonTiers: Array.from(
            new Set([
              ...(existing.claimedSeasonTiers ?? []),
              ...(Array.isArray(incoming.claimedSeasonTiers) ? incoming.claimedSeasonTiers : []),
            ])
          ),
          defeatedBosses: Array.from(
            new Set([
              ...(existing.defeatedBosses ?? []),
              ...(Array.isArray(incoming.defeatedBosses) ? incoming.defeatedBosses : []),
            ])
          ),
          downloadedPackIds: Array.from(
            new Set([
              'core-classic',
              ...existing.downloadedPackIds,
              ...(Array.isArray(incoming.downloadedPackIds) ? incoming.downloadedPackIds : []),
            ])
          ),
        };
        saveLocalProfile(mergedProfile);
        restoredKeys += 1;
        continue;
      }
      if (key === TX_LEDGER_KEY && Array.isArray(value)) {
        mergeTransactionLedger(value as TransactionRecord[]);
        restoredKeys += 1;
        continue;
      }
      const serialized = typeof value === 'string' ? value : JSON.stringify(value);
      localStorage.setItem(key, serialized);
      restoredKeys += 1;
    }
    if (restoredKeys === 0) {
      return { ok: false, restoredKeys: 0, error: 'Backup contained no valid data.' };
    }
    return { ok: true, restoredKeys };
  } catch {
    return { ok: false, restoredKeys: 0, error: 'Malformed JSON file.' };
  }
}

// --- Recently Played Modes (Last 4) ---

export function loadRecentModes(): string[] {
  try {
    const raw = localStorage.getItem(RECENT_MODES_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter((x): x is string => typeof x === 'string').slice(0, 4);
  } catch {
    return [];
  }
}

export function recordRecentMode(modeId: string): string[] {
  const clean = modeId.trim();
  if (!clean) return loadRecentModes();
  const prev = loadRecentModes().filter((id) => id !== clean);
  const next = [clean, ...prev].slice(0, 4);
  try {
    localStorage.setItem(RECENT_MODES_KEY, JSON.stringify(next));
  } catch {
    // Ignore storage quota
  }
  return next;
}

// --- Mid-Run Auto-Resume Checkpoints (Solo 15, Mock Exam, Knowledge Spire) ---

export interface SoloRunCheckpoint {
  type: 'solo';
  savedAt: number;
  mode: 'solo' | 'daily' | 'practice';
  questions: Question[];
  currentIndex: number;
  streak: number;
  maxStreak: number;
  speedBonusGold: number;
  speedBonusCount: number;
  usedLifelines: Record<LifelineType, boolean>;
  shieldActive: boolean;
  doubleActive: boolean;
  ghostSteps: GhostStepRecord[];
}

export interface ExamRunCheckpoint {
  type: 'exam';
  savedAt: number;
  examQuestions: Question[];
  currentIdx: number;
  answers: Record<number, number>;
  flagged: Record<number, boolean>;
  remainingSec: number;
  elapsedSec: number;
  timeMinutes: 0 | 5 | 10 | 20 | 30;
  selectedCat: QuestionCategory | 'all';
}

export interface SpireRunCheckpoint {
  type: 'spire';
  savedAt: number;
  floors: Question[];
  spares: Question[];
  floorIdx: number;
  hearts: number;
  shieldCharges: number;
  swapCharges: number;
  relics: SpireRelicId[];
  score: number;
  streak: number;
  floorsCleared: number;
  correctCount: number;
  totalAnswered: number;
  goldBonus: number;
}

export type ActiveRunCheckpoint =
  | SoloRunCheckpoint
  | ExamRunCheckpoint
  | SpireRunCheckpoint;

const CHECKPOINT_TTL_MS = 24 * 60 * 60 * 1000;

export function loadRunCheckpoint(): ActiveRunCheckpoint | null {
  try {
    const raw = localStorage.getItem(RUN_CHECKPOINT_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<ActiveRunCheckpoint>;
    if (!parsed || typeof parsed.savedAt !== 'number') return null;
    if (Date.now() - parsed.savedAt > CHECKPOINT_TTL_MS) {
      localStorage.removeItem(RUN_CHECKPOINT_KEY);
      return null;
    }
    if (parsed.type === 'solo' && Array.isArray(parsed.questions) && parsed.questions.length > 0) {
      return parsed as SoloRunCheckpoint;
    }
    if (parsed.type === 'exam' && Array.isArray(parsed.examQuestions) && parsed.examQuestions.length > 0) {
      return parsed as ExamRunCheckpoint;
    }
    if (parsed.type === 'spire' && Array.isArray(parsed.floors) && parsed.floors.length > 0) {
      return parsed as SpireRunCheckpoint;
    }
    return null;
  } catch {
    return null;
  }
}

export function saveRunCheckpoint(checkpoint: ActiveRunCheckpoint): void {
  try {
    localStorage.setItem(RUN_CHECKPOINT_KEY, JSON.stringify(checkpoint));
  } catch {
    // Ignore storage quota
  }
}

export function clearRunCheckpoint(onlyType?: ActiveRunCheckpoint['type']): void {
  try {
    if (onlyType) {
      const current = loadRunCheckpoint();
      if (current && current.type !== onlyType) return;
    }
    localStorage.removeItem(RUN_CHECKPOINT_KEY);
  } catch {
    // Ignore
  }
}


