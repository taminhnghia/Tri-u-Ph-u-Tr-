import { ALL_QUESTIONS, QUESTION_PACKS_META } from '../data/questions.ts';
import type {
  CategoryMasteryStat,
  Language,
  Question,
  QuestionCategory,
  QuestionPackFull,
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

export interface AppSettings {
  soundEnabled: boolean;
  musicEnabled: boolean;
  hapticsEnabled: boolean;
  voiceEnabled: boolean;
  liteMode: boolean;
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
  };
}

export function loadLocalProfile(): UserProfileData {
  try {
    const raw = localStorage.getItem(PROFILE_KEY);
    if (!raw) return createDefaultProfile('vi');
    const parsed = JSON.parse(raw) as Partial<UserProfileData>;
    const defaults = createDefaultProfile(parsed.preferredLang ?? 'vi');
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
        liteMode: false,
        lang: 'vi',
      };
    }
    const parsed = JSON.parse(raw) as Partial<AppSettings>;
    return {
      soundEnabled: parsed.soundEnabled ?? true,
      musicEnabled: parsed.musicEnabled ?? false,
      hapticsEnabled: parsed.hapticsEnabled ?? true,
      voiceEnabled: parsed.voiceEnabled ?? false,
      liteMode: parsed.liteMode ?? false,
      lang: parsed.lang === 'en' || parsed.lang === 'ja' || parsed.lang === 'es' ? parsed.lang : 'vi',
    };
  } catch {
    return {
      soundEnabled: true,
      musicEnabled: false,
      hapticsEnabled: true,
      voiceEnabled: false,
      liteMode: false,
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
      'core-classic': coreFull,
      ...parsed,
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
