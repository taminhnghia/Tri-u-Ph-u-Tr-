import { initializeApp } from 'firebase/app';
import {
  GoogleAuthProvider,
  getAuth,
  signInWithPopup,
  signOut,
  type User,
} from 'firebase/auth';
import {
  collection,
  doc,
  getDoc,
  getDocFromServer,
  getDocs,
  getFirestore,
  initializeFirestore,
  limit,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  Timestamp,
  updateDoc,
  where,
  writeBatch,
  type Unsubscribe,
} from 'firebase/firestore';
import firebaseConfig from '../../firebase-applet-config.json';
import { getCurrentWeekKey } from '../data/achievements.ts';
import { computeSeasonLevel } from '../data/progression.ts';
import { computeRankTier } from '../data/catalogMeta.ts';
import type {
  AvatarFrameId,
  ClanData,
  GhostChallengeRun,
  GhostStepRecord,
  Language,
  LeaderboardEntryData,
  PlayerTitleId,
  Question,
  QuestionCategory,
  QuestionPackFull,
  RewardDefinition,
  StudioThemeId,
  TransactionRecord,
  TransactionType,
  UserProfileData,
} from '../types/game.ts';

const app = initializeApp(firebaseConfig);
export const db = (() => {
  try {
    return initializeFirestore(
      app,
      { experimentalForceLongPolling: true },
      firebaseConfig.firestoreDatabaseId
    );
  } catch {
    return getFirestore(app, firebaseConfig.firestoreDatabaseId);
  }
})();
export const auth = getAuth(app);
const googleProvider = new GoogleAuthProvider();

function isTransientOfflineError(error: unknown): boolean {
  const code =
    typeof error === 'object' && error !== null && 'code' in error
      ? String((error as { code?: unknown }).code ?? '')
      : '';
  const msg = error instanceof Error ? error.message : String(error ?? '');
  return (
    code === 'unavailable' ||
    msg.includes('the client is offline') ||
    msg.includes('Could not reach Cloud Firestore backend')
  );
}

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  };
}

export function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null
): never {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo:
        auth.currentUser?.providerData?.map((provider) => ({
          providerId: provider.providerId,
          email: provider.email,
        })) || [],
    },
    operationType,
    path,
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

async function testConnection() {
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.error('Please check your Firebase configuration.');
    }
  }
}
void testConnection();

let pendingGoogleSignIn: Promise<User | null> | null = null;

export async function signInWithGoogle(): Promise<User | null> {
  if (auth.currentUser) return auth.currentUser;
  if (pendingGoogleSignIn) return pendingGoogleSignIn;

  pendingGoogleSignIn = (async () => {
    try {
      const result = await signInWithPopup(auth, googleProvider);
      return result.user;
    } catch (error) {
      const code =
        typeof error === 'object' && error !== null && 'code' in error
          ? String((error as { code?: unknown }).code ?? '')
          : '';
      if (
        code === 'auth/popup-closed-by-user' ||
        code === 'auth/cancelled-popup-request'
      ) {
        return null;
      }
      throw error;
    } finally {
      pendingGoogleSignIn = null;
    }
  })();

  return pendingGoogleSignIn;
}

export async function logoutGoogle(): Promise<void> {
  await signOut(auth);
}

function clampInt(val: number, min: number, max: number): number {
  if (!Number.isFinite(val)) return min;
  return Math.max(min, Math.min(max, Math.floor(val)));
}

function sanitizeStringList(list: string[], maxItems = 30): string[] {
  const unique = Array.from(new Set(list.filter((x) => typeof x === 'string' && x.length > 0)));
  return unique.slice(0, maxItems).map((s) => s.slice(0, 64));
}

function sanitizeLang(lang: string): Language {
  if (lang === 'vi' || lang === 'en' || lang === 'ja' || lang === 'es') return lang;
  return 'vi';
}

function sanitizeFrame(frame: string | undefined): AvatarFrameId {
  if (
    frame === 'gold_crown' ||
    frame === 'emerald_sage' ||
    frame === 'royal_violet' ||
    frame === 'crimson_flame' ||
    frame === 'cyber_cyan'
  ) {
    return frame;
  }
  return 'default';
}

function sanitizeDateKey(val: string | undefined): string {
  if (typeof val !== 'string') return '';
  return val.trim().slice(0, 16);
}

function sanitizeClanId(val: string | undefined): string {
  if (typeof val !== 'string') return '';
  return val.replace(/[^a-zA-Z0-9_\-]/g, '').slice(0, 64);
}

function sanitizeClanTag(val: string | undefined): string {
  if (typeof val !== 'string') return '';
  return val.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 5);
}

function sanitizeTheme(theme: string | undefined): StudioThemeId {
  if (
    theme === 'cyber_arena' ||
    theme === 'crimson_gala' ||
    theme === 'emerald_vault'
  ) {
    return theme;
  }
  return 'classic_gold';
}

function sanitizeTitle(title: string | undefined): PlayerTitleId {
  if (
    title === 'history_sage' ||
    title === 'blitz_flash' ||
    title === 'royale_king' ||
    title === 'boss_slayer' ||
    title === 'grand_millionaire' ||
    title === 'season_champion'
  ) {
    return title;
  }
  return 'none';
}

function sanitizeTierList(list: number[] | undefined): number[] {
  if (!Array.isArray(list)) return [];
  return Array.from(
    new Set(
      list
        .map((n) => Math.floor(Number(n)))
        .filter((n) => Number.isFinite(n) && n >= 1 && n <= 15)
    )
  ).slice(0, 15);
}

function sanitizeThemeList(list: string[] | undefined): StudioThemeId[] {
  const valid = (Array.isArray(list) ? list : []).map((t) => sanitizeTheme(t));
  return Array.from(new Set<StudioThemeId>(['classic_gold', ...valid])).slice(0, 10);
}

function sanitizeBattleCry(val: string | undefined): string {
  if (typeof val !== 'string') return '';
  return val.trim().slice(0, 60);
}

function sanitizeProfileFields(user: User, input: UserProfileData) {
  const displayName = (input.displayName || user.displayName || 'Player').trim().slice(0, 60) || 'Player';
  const email = (user.email || input.email || '').trim().slice(0, 160);
  const photoUrl = (user.photoURL || input.photoUrl || '').trim().slice(0, 500);

  return {
    uid: user.uid,
    displayName,
    email,
    photoUrl,
    goldCoins: clampInt(input.goldCoins, 0, 100_000_000),
    bestScore: clampInt(input.bestScore, 0, 500_000_000),
    totalWins: clampInt(input.totalWins, 0, 100_000),
    gamesPlayed: clampInt(input.gamesPlayed, 0, 500_000),
    highestLevel: clampInt(input.highestLevel, 0, 15),
    winStreak: clampInt(input.winStreak, 0, 10_000),
    preferredLang: sanitizeLang(input.preferredLang),
    itemTimeFreeze: clampInt(input.itemTimeFreeze, 0, 99),
    itemSafetyShield: clampInt(input.itemSafetyShield, 0, 99),
    itemDoublePrize: clampInt(input.itemDoublePrize, 0, 99),
    itemExpertHint: clampInt(input.itemExpertHint, 0, 99),
    unlockedRewards: sanitizeStringList(input.unlockedRewards, 40),
    downloadedPackIds: sanitizeStringList(input.downloadedPackIds, 60),
    pvpRating: clampInt(input.pvpRating ?? 1000, 0, 10_000),
    loginStreak: clampInt(input.loginStreak ?? 0, 0, 3650),
    lastCheckInDate: sanitizeDateKey(input.lastCheckInDate),
    lastDailyDate: sanitizeDateKey(input.lastDailyDate),
    achievements: sanitizeStringList(input.achievements ?? [], 40),
    equippedFrame: sanitizeFrame(input.equippedFrame),
    blitzBestScore: clampInt(input.blitzBestScore ?? 0, 0, 1_000_000),
    royaleWins: clampInt(input.royaleWins ?? 0, 0, 10_000),
    clanId: sanitizeClanId(input.clanId),
    clanTag: sanitizeClanTag(input.clanTag),
    lastClanChestWeek: sanitizeDateKey(input.lastClanChestWeek),
    seasonXp: clampInt(input.seasonXp ?? 0, 0, 1_000_000),
    claimedSeasonTiers: sanitizeTierList(input.claimedSeasonTiers),
    unlockedThemes: sanitizeThemeList(input.unlockedThemes),
    equippedTheme: sanitizeTheme(input.equippedTheme),
    equippedTitle: sanitizeTitle(input.equippedTitle),
    defeatedBosses: sanitizeStringList(input.defeatedBosses ?? [], 15),
    tournamentCups: clampInt(input.tournamentCups ?? 0, 0, 10_000),
    endlessBestStreak: clampInt(input.endlessBestStreak ?? 0, 0, 10_000),
    summitBestScore: clampInt(input.summitBestScore ?? 0, 0, 5_000),
    jeopardyBestScore: clampInt(input.jeopardyBestScore ?? 0, 0, 50_000),
    worldTourStars: clampInt(input.worldTourStars ?? 0, 0, 30),
    battleCry: sanitizeBattleCry(input.battleCry),
  };
}

export async function loadOrCreateUserProfile(
  user: User,
  localState: UserProfileData
): Promise<UserProfileData> {
  const userPath = `users/${user.uid}`;
  const userRef = doc(db, 'users', user.uid);
  const lbPath = `leaderboard/${user.uid}`;
  const lbRef = doc(db, 'leaderboard', user.uid);

  let existingSnap;
  try {
    existingSnap = await getDoc(userRef);
  } catch (error) {
    if (isTransientOfflineError(error)) {
      return localState;
    }
    handleFirestoreError(error, OperationType.GET, userPath);
  }

  if (existingSnap.exists()) {
    const cloud = existingSnap.data() as Partial<UserProfileData>;
    // Detect a brand-new untouched guest profile on a fresh device so its 500 starter Gold
    // and starter items never inflate or overwrite an existing account's spent balance.
    const isUntouchedFreshGuest =
      localState.uid.startsWith('guest_') &&
      localState.gamesPlayed === 0 &&
      localState.bestScore === 0 &&
      localState.unlockedRewards.length === 0 &&
      localState.achievements.length === 0 &&
      (localState.unlockedThemes?.length ?? 1) <= 1 &&
      (localState.claimedSeasonTiers?.length ?? 0) === 0;

    const merged: UserProfileData = {
      uid: user.uid,
      displayName: cloud.displayName || user.displayName || localState.displayName || 'Player',
      email: user.email || cloud.email || '',
      photoUrl: user.photoURL || cloud.photoUrl || '',
      goldCoins: isUntouchedFreshGuest
        ? (cloud.goldCoins ?? 500)
        : Math.max(cloud.goldCoins ?? 0, localState.goldCoins ?? 0),
      bestScore: Math.max(cloud.bestScore ?? 0, localState.bestScore ?? 0),
      totalWins: Math.max(cloud.totalWins ?? 0, localState.totalWins ?? 0),
      gamesPlayed: Math.max(cloud.gamesPlayed ?? 0, localState.gamesPlayed ?? 0),
      highestLevel: Math.max(cloud.highestLevel ?? 0, localState.highestLevel ?? 0),
      winStreak: isUntouchedFreshGuest
        ? (cloud.winStreak ?? 0)
        : Math.max(cloud.winStreak ?? 0, localState.winStreak ?? 0),
      preferredLang: sanitizeLang(
        isUntouchedFreshGuest
          ? cloud.preferredLang || localState.preferredLang || 'vi'
          : localState.preferredLang || cloud.preferredLang || 'vi'
      ),
      itemTimeFreeze: isUntouchedFreshGuest
        ? (cloud.itemTimeFreeze ?? 0)
        : Math.max(cloud.itemTimeFreeze ?? 0, localState.itemTimeFreeze ?? 0),
      itemSafetyShield: isUntouchedFreshGuest
        ? (cloud.itemSafetyShield ?? 0)
        : Math.max(cloud.itemSafetyShield ?? 0, localState.itemSafetyShield ?? 0),
      itemDoublePrize: isUntouchedFreshGuest
        ? (cloud.itemDoublePrize ?? 0)
        : Math.max(cloud.itemDoublePrize ?? 0, localState.itemDoublePrize ?? 0),
      itemExpertHint: isUntouchedFreshGuest
        ? (cloud.itemExpertHint ?? 0)
        : Math.max(cloud.itemExpertHint ?? 0, localState.itemExpertHint ?? 0),
      unlockedRewards: sanitizeStringList([...(cloud.unlockedRewards || []), ...(localState.unlockedRewards || [])], 40),
      downloadedPackIds: sanitizeStringList(
        [
          'core-classic',
          ...(cloud.downloadedPackIds || []),
          ...(localState.downloadedPackIds || []),
        ],
        60
      ),
      pvpRating: isUntouchedFreshGuest
        ? (cloud.pvpRating ?? 1000)
        : Math.max(cloud.pvpRating ?? 1000, localState.pvpRating ?? 1000),
      loginStreak: Math.max(cloud.loginStreak ?? 0, localState.loginStreak ?? 0),
      lastCheckInDate:
        (localState.lastCheckInDate || '') > (cloud.lastCheckInDate || '')
          ? sanitizeDateKey(localState.lastCheckInDate)
          : sanitizeDateKey(cloud.lastCheckInDate),
      lastDailyDate:
        (localState.lastDailyDate || '') > (cloud.lastDailyDate || '')
          ? sanitizeDateKey(localState.lastDailyDate)
          : sanitizeDateKey(cloud.lastDailyDate),
      achievements: sanitizeStringList([...(cloud.achievements || []), ...(localState.achievements || [])], 40),
      equippedFrame: sanitizeFrame(
        !isUntouchedFreshGuest && localState.equippedFrame && localState.equippedFrame !== 'default'
          ? localState.equippedFrame
          : cloud.equippedFrame
      ),
      blitzBestScore: Math.max(cloud.blitzBestScore ?? 0, localState.blitzBestScore ?? 0),
      royaleWins: Math.max(cloud.royaleWins ?? 0, localState.royaleWins ?? 0),
      clanId: sanitizeClanId(cloud.clanId || localState.clanId),
      clanTag: sanitizeClanTag(cloud.clanTag || localState.clanTag),
      lastClanChestWeek:
        (localState.lastClanChestWeek || '') > (cloud.lastClanChestWeek || '')
          ? sanitizeDateKey(localState.lastClanChestWeek)
          : sanitizeDateKey(cloud.lastClanChestWeek),
      seasonXp: Math.max(cloud.seasonXp ?? 0, localState.seasonXp ?? 0),
      claimedSeasonTiers: sanitizeTierList([
        ...(cloud.claimedSeasonTiers || []),
        ...(localState.claimedSeasonTiers || []),
      ]),
      unlockedThemes: sanitizeThemeList([
        ...(cloud.unlockedThemes || []),
        ...(localState.unlockedThemes || []),
      ]),
      equippedTheme: sanitizeTheme(
        !isUntouchedFreshGuest && localState.equippedTheme && localState.equippedTheme !== 'classic_gold'
          ? localState.equippedTheme
          : cloud.equippedTheme
      ),
      equippedTitle: sanitizeTitle(
        !isUntouchedFreshGuest && localState.equippedTitle && localState.equippedTitle !== 'none'
          ? localState.equippedTitle
          : cloud.equippedTitle
      ),
      defeatedBosses: sanitizeStringList(
        [...(cloud.defeatedBosses || []), ...(localState.defeatedBosses || [])],
        15
      ),
      tournamentCups: Math.max(cloud.tournamentCups ?? 0, localState.tournamentCups ?? 0),
      endlessBestStreak: Math.max(cloud.endlessBestStreak ?? 0, localState.endlessBestStreak ?? 0),
      summitBestScore: Math.max(cloud.summitBestScore ?? 0, localState.summitBestScore ?? 0),
      jeopardyBestScore: Math.max(cloud.jeopardyBestScore ?? 0, localState.jeopardyBestScore ?? 0),
      worldTourStars: Math.max(cloud.worldTourStars ?? 0, localState.worldTourStars ?? 0),
      battleCry: sanitizeBattleCry(cloud.battleCry || localState.battleCry),
    };

    if (!isUntouchedFreshGuest) {
      await syncUserProfileToCloud(user, merged);
    }
    return merged;
  }

  const sanitized = sanitizeProfileFields(user, localState);
  try {
    await setDoc(userRef, {
      ...sanitized,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, userPath);
  }

  try {
    await setDoc(lbRef, {
      userId: user.uid,
      displayName: sanitized.displayName,
      photoUrl: sanitized.photoUrl,
      bestScore: sanitized.bestScore,
      totalWins: sanitized.totalWins,
      highestLevel: sanitized.highestLevel,
      rankTier: computeRankTier(sanitized.bestScore, sanitized.highestLevel),
      preferredLang: sanitized.preferredLang,
      pvpRating: sanitized.pvpRating,
      equippedFrame: sanitized.equippedFrame,
      clanTag: sanitized.clanTag,
      blitzBestScore: sanitized.blitzBestScore,
      royaleWins: sanitized.royaleWins,
      equippedTitle: sanitized.equippedTitle,
      seasonLevel: computeSeasonLevel(sanitized.seasonXp),
      tournamentCups: sanitized.tournamentCups,
      endlessBestStreak: sanitized.endlessBestStreak,
      summitBestScore: sanitized.summitBestScore,
      jeopardyBestScore: sanitized.jeopardyBestScore,
      worldTourStars: sanitized.worldTourStars,
      battleCry: sanitized.battleCry,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, lbPath);
  }

  return sanitized;
}

const ALLOWED_USER_PROFILE_KEYS = new Set([
  'uid',
  'displayName',
  'email',
  'photoUrl',
  'goldCoins',
  'bestScore',
  'totalWins',
  'gamesPlayed',
  'highestLevel',
  'winStreak',
  'preferredLang',
  'itemTimeFreeze',
  'itemSafetyShield',
  'itemDoublePrize',
  'itemExpertHint',
  'unlockedRewards',
  'downloadedPackIds',
  'pvpRating',
  'loginStreak',
  'lastCheckInDate',
  'lastDailyDate',
  'achievements',
  'equippedFrame',
  'blitzBestScore',
  'royaleWins',
  'clanId',
  'clanTag',
  'lastClanChestWeek',
  'seasonXp',
  'claimedSeasonTiers',
  'unlockedThemes',
  'equippedTheme',
  'equippedTitle',
  'defeatedBosses',
  'tournamentCups',
  'endlessBestStreak',
  'summitBestScore',
  'jeopardyBestScore',
  'worldTourStars',
  'battleCry',
  'createdAt',
  'updatedAt',
]);

const ALLOWED_LEADERBOARD_KEYS = new Set([
  'userId',
  'displayName',
  'photoUrl',
  'bestScore',
  'totalWins',
  'highestLevel',
  'rankTier',
  'preferredLang',
  'pvpRating',
  'equippedFrame',
  'clanTag',
  'blitzBestScore',
  'royaleWins',
  'equippedTitle',
  'seasonLevel',
  'tournamentCups',
  'endlessBestStreak',
  'summitBestScore',
  'jeopardyBestScore',
  'worldTourStars',
  'battleCry',
  'createdAt',
  'updatedAt',
]);

let activeProfileSyncChain: Promise<void> = Promise.resolve();

export function syncUserProfileToCloud(
  user: User,
  profile: UserProfileData
): Promise<void> {
  const run = activeProfileSyncChain
    .catch(() => undefined)
    .then(() => executeSyncUserProfileToCloud(user, profile));
  activeProfileSyncChain = run.catch(() => undefined);
  return run;
}

async function executeSyncUserProfileToCloud(
  user: User,
  profile: UserProfileData
): Promise<void> {
  const userPath = `users/${user.uid}`;
  const lbPath = `leaderboard/${user.uid}`;
  const sanitized = sanitizeProfileFields(user, profile);

  const userRef = doc(db, 'users', user.uid);
  let userSnapData: Record<string, unknown> | null = null;
  try {
    const snap = await getDoc(userRef);
    userSnapData = snap.exists() ? (snap.data() as Record<string, unknown>) : null;
  } catch (error) {
    if (isTransientOfflineError(error)) {
      throw error;
    }
    handleFirestoreError(error, OperationType.GET, userPath);
  }

  // Defensive monotonic protection: never regress permanent unlocks or career progress
  // on an existing cloud profile, even if a stale browser tab or app update syncs out of order.
  const cloudNum = (key: string): number => {
    const v = userSnapData?.[key];
    return typeof v === 'number' && Number.isFinite(v) ? Math.floor(v) : 0;
  };
  const cloudStrList = (key: string): string[] => {
    const v = userSnapData?.[key];
    return Array.isArray(v) ? v.filter((x): x is string => typeof x === 'string') : [];
  };
  const cloudNumList = (key: string): number[] => {
    const v = userSnapData?.[key];
    return Array.isArray(v) ? v.filter((x): x is number => typeof x === 'number') : [];
  };

  const existingGold = userSnapData && typeof userSnapData.goldCoins === 'number'
    ? Math.floor(userSnapData.goldCoins)
    : null;
  const safeGoldCoins =
    existingGold !== null
      ? Math.min(sanitized.goldCoins, existingGold + 100_000)
      : sanitized.goldCoins;

  const protectedSanitized = userSnapData
    ? {
        ...sanitized,
        goldCoins: clampInt(safeGoldCoins, 0, 100_000_000),
        bestScore: Math.max(sanitized.bestScore, cloudNum('bestScore')),
        totalWins: Math.max(sanitized.totalWins, cloudNum('totalWins')),
        gamesPlayed: Math.max(sanitized.gamesPlayed, cloudNum('gamesPlayed')),
        highestLevel: Math.max(sanitized.highestLevel, cloudNum('highestLevel')),
        blitzBestScore: Math.max(sanitized.blitzBestScore, cloudNum('blitzBestScore')),
        royaleWins: Math.max(sanitized.royaleWins, cloudNum('royaleWins')),
        seasonXp: Math.max(sanitized.seasonXp, cloudNum('seasonXp')),
        tournamentCups: Math.max(sanitized.tournamentCups, cloudNum('tournamentCups')),
        endlessBestStreak: Math.max(sanitized.endlessBestStreak, cloudNum('endlessBestStreak')),
        summitBestScore: Math.max(sanitized.summitBestScore, cloudNum('summitBestScore')),
        jeopardyBestScore: Math.max(sanitized.jeopardyBestScore, cloudNum('jeopardyBestScore')),
        worldTourStars: Math.max(sanitized.worldTourStars, cloudNum('worldTourStars')),
        unlockedRewards: sanitizeStringList(
          [...cloudStrList('unlockedRewards'), ...sanitized.unlockedRewards],
          40
        ),
        achievements: sanitizeStringList(
          [...cloudStrList('achievements'), ...sanitized.achievements],
          40
        ),
        claimedSeasonTiers: sanitizeTierList([
          ...cloudNumList('claimedSeasonTiers'),
          ...sanitized.claimedSeasonTiers,
        ]),
        unlockedThemes: sanitizeThemeList([
          ...cloudStrList('unlockedThemes'),
          ...sanitized.unlockedThemes,
        ]),
        defeatedBosses: sanitizeStringList(
          [...cloudStrList('defeatedBosses'), ...sanitized.defeatedBosses],
          15
        ),
      }
    : sanitized;

  const mutableUserFields = {
    displayName: protectedSanitized.displayName,
    photoUrl: protectedSanitized.photoUrl,
    goldCoins: protectedSanitized.goldCoins,
    bestScore: protectedSanitized.bestScore,
    totalWins: protectedSanitized.totalWins,
    gamesPlayed: protectedSanitized.gamesPlayed,
    highestLevel: protectedSanitized.highestLevel,
    winStreak: protectedSanitized.winStreak,
    preferredLang: protectedSanitized.preferredLang,
    itemTimeFreeze: protectedSanitized.itemTimeFreeze,
    itemSafetyShield: protectedSanitized.itemSafetyShield,
    itemDoublePrize: protectedSanitized.itemDoublePrize,
    itemExpertHint: protectedSanitized.itemExpertHint,
    unlockedRewards: protectedSanitized.unlockedRewards,
    downloadedPackIds: protectedSanitized.downloadedPackIds,
    pvpRating: protectedSanitized.pvpRating,
    loginStreak: protectedSanitized.loginStreak,
    lastCheckInDate: protectedSanitized.lastCheckInDate,
    lastDailyDate: protectedSanitized.lastDailyDate,
    achievements: protectedSanitized.achievements,
    equippedFrame: protectedSanitized.equippedFrame,
    blitzBestScore: protectedSanitized.blitzBestScore,
    royaleWins: protectedSanitized.royaleWins,
    clanId: protectedSanitized.clanId,
    clanTag: protectedSanitized.clanTag,
    lastClanChestWeek: protectedSanitized.lastClanChestWeek,
    seasonXp: protectedSanitized.seasonXp,
    claimedSeasonTiers: protectedSanitized.claimedSeasonTiers,
    unlockedThemes: protectedSanitized.unlockedThemes,
    equippedTheme: protectedSanitized.equippedTheme,
    equippedTitle: protectedSanitized.equippedTitle,
    defeatedBosses: protectedSanitized.defeatedBosses,
    tournamentCups: protectedSanitized.tournamentCups,
    endlessBestStreak: protectedSanitized.endlessBestStreak,
    summitBestScore: protectedSanitized.summitBestScore,
    jeopardyBestScore: protectedSanitized.jeopardyBestScore,
    worldTourStars: protectedSanitized.worldTourStars,
    battleCry: protectedSanitized.battleCry,
    updatedAt: serverTimestamp(),
  };

  if (userSnapData) {
    const existingKeys = Object.keys(userSnapData);
    const extraKeys = existingKeys.filter((k) => !ALLOWED_USER_PROFILE_KEYS.has(k));
    const hasExtraKey = extraKeys.length > 0;
    const hasValidCreatedAt = userSnapData.createdAt instanceof Timestamp;
    const hasValidEmail = typeof userSnapData.email === 'string' && userSnapData.email.length <= 160;
    const hasValidUid = userSnapData.uid === user.uid;
    const needsMigration = hasExtraKey || !hasValidCreatedAt || !hasValidEmail || !hasValidUid;

    try {
      if (needsMigration) {
        await setDoc(userRef, {
          ...protectedSanitized,
          email: hasValidEmail ? String(userSnapData.email) : protectedSanitized.email,
          createdAt: hasValidCreatedAt ? userSnapData.createdAt : serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      } else {
        await updateDoc(userRef, mutableUserFields);
      }
    } catch (error) {
      if (isTransientOfflineError(error)) {
        throw error;
      }
      // Retry once against a fresh server read in case local cache was stale
      try {
        const freshSnap = await getDocFromServer(userRef);
        if (freshSnap.exists()) {
          const freshData = freshSnap.data() as Record<string, unknown>;
          const freshExtra = Object.keys(freshData).some((k) => !ALLOWED_USER_PROFILE_KEYS.has(k));
          const freshCreatedOk = freshData.createdAt instanceof Timestamp;
          const freshEmailOk = typeof freshData.email === 'string' && freshData.email.length <= 160;
          const freshUidOk = freshData.uid === user.uid;
          if (freshExtra || !freshCreatedOk || !freshEmailOk || !freshUidOk) {
            await setDoc(userRef, {
              ...protectedSanitized,
              email: freshEmailOk ? String(freshData.email) : protectedSanitized.email,
              createdAt: freshCreatedOk ? freshData.createdAt : serverTimestamp(),
              updatedAt: serverTimestamp(),
            });
            userSnapData = freshData;
          } else {
            throw error;
          }
        } else {
          await setDoc(userRef, {
            ...sanitized,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        }
      } catch (retryError) {
        if (isTransientOfflineError(retryError)) {
          throw retryError;
        }
        const existingKeySet = new Set(existingKeys);
        const missingKeys = Array.from(ALLOWED_USER_PROFILE_KEYS).filter((k) => !existingKeySet.has(k));
        const failedChecks: string[] = [];
        if (!user.emailVerified) failedChecks.push('emailVerified');
        if (!/^[a-zA-Z0-9_\-]+$/.test(user.uid)) failedChecks.push('uidRegex');
        if (sanitized.displayName.length < 1 || sanitized.displayName.length > 60) failedChecks.push('displayNameLen');
        if (sanitized.photoUrl.length > 500) failedChecks.push('photoUrlLen');
        if (sanitized.battleCry.length > 60) failedChecks.push('battleCryLen');
        if (sanitized.clanTag.length > 8) failedChecks.push('clanTagLen');
        if (sanitized.downloadedPackIds.length > 60) failedChecks.push('downloadedPackIdsMax');
        if (sanitized.unlockedRewards.length > 40) failedChecks.push('unlockedRewardsMax');
        if (sanitized.achievements.length > 40) failedChecks.push('achievementsMax');
        const diag = {
          needsMigration,
          hasValidUid,
          hasValidEmail,
          hasValidCreatedAt,
          createdAtType: userSnapData.createdAt === null ? 'null' : typeof userSnapData.createdAt,
          extraKeys,
          missingKeys,
          failedChecks,
          existingKeyCount: existingKeys.length,
          downloadedPackCount: sanitized.downloadedPackIds.length,
          rewardsCount: sanitized.unlockedRewards.length,
          achievementsCount: sanitized.achievements.length,
        };
        const baseMsg = retryError instanceof Error ? retryError.message : String(retryError);
        handleFirestoreError(
          new Error(`${baseMsg} [diag:${JSON.stringify(diag)}]`),
          OperationType.UPDATE,
          userPath
        );
      }
    }
  } else {
    try {
      await setDoc(userRef, {
        ...sanitized,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } catch (error) {
      if (isTransientOfflineError(error)) {
        throw error;
      }
      handleFirestoreError(error, OperationType.CREATE, userPath);
    }
  }

  const lbRef = doc(db, 'leaderboard', user.uid);
  let lbSnapData: Record<string, unknown> | null = null;
  try {
    const snap = await getDoc(lbRef);
    lbSnapData = snap.exists() ? (snap.data() as Record<string, unknown>) : null;
  } catch (error) {
    if (isTransientOfflineError(error)) {
      throw error;
    }
    handleFirestoreError(error, OperationType.GET, lbPath);
  }

  const lbBase = {
    displayName: protectedSanitized.displayName,
    photoUrl: protectedSanitized.photoUrl,
    bestScore: protectedSanitized.bestScore,
    totalWins: protectedSanitized.totalWins,
    highestLevel: protectedSanitized.highestLevel,
    rankTier: computeRankTier(protectedSanitized.bestScore, protectedSanitized.highestLevel),
    preferredLang: protectedSanitized.preferredLang,
    pvpRating: protectedSanitized.pvpRating,
    equippedFrame: protectedSanitized.equippedFrame,
    clanTag: protectedSanitized.clanTag,
    blitzBestScore: protectedSanitized.blitzBestScore,
    royaleWins: protectedSanitized.royaleWins,
    equippedTitle: protectedSanitized.equippedTitle,
    seasonLevel: computeSeasonLevel(protectedSanitized.seasonXp),
    tournamentCups: protectedSanitized.tournamentCups,
    endlessBestStreak: protectedSanitized.endlessBestStreak,
    summitBestScore: protectedSanitized.summitBestScore,
    jeopardyBestScore: protectedSanitized.jeopardyBestScore,
    worldTourStars: protectedSanitized.worldTourStars,
    battleCry: protectedSanitized.battleCry,
    updatedAt: serverTimestamp(),
  };

  if (lbSnapData) {
    const hasExtraKey = Object.keys(lbSnapData).some((k) => !ALLOWED_LEADERBOARD_KEYS.has(k));
    const hasValidCreatedAt = lbSnapData.createdAt instanceof Timestamp;
    const hasValidUid = lbSnapData.userId === user.uid;
    const needsMigration = hasExtraKey || !hasValidCreatedAt || !hasValidUid;

    try {
      if (needsMigration) {
        await setDoc(lbRef, {
          userId: user.uid,
          ...lbBase,
          createdAt: hasValidCreatedAt ? lbSnapData.createdAt : serverTimestamp(),
        });
      } else {
        await updateDoc(lbRef, lbBase);
      }
    } catch (error) {
      if (isTransientOfflineError(error)) {
        throw error;
      }
      handleFirestoreError(error, OperationType.UPDATE, lbPath);
    }
  } else {
    try {
      await setDoc(lbRef, {
        userId: user.uid,
        ...lbBase,
        createdAt: serverTimestamp(),
      });
    } catch (error) {
      if (isTransientOfflineError(error)) {
        throw error;
      }
      handleFirestoreError(error, OperationType.CREATE, lbPath);
    }
  }
}

export function subscribeLeaderboard(
  onData: (entries: LeaderboardEntryData[]) => void,
  onError?: (err: Error) => void
): Unsubscribe {
  const lbQuery = query(
    collection(db, 'leaderboard'),
    where('bestScore', '>=', 0),
    orderBy('bestScore', 'desc'),
    limit(50)
  );

  return onSnapshot(
    lbQuery,
    (snapshot) => {
      const items: LeaderboardEntryData[] = snapshot.docs.map((d) => {
        const data = d.data();
        return {
          userId: String(data.userId ?? d.id),
          displayName: String(data.displayName ?? 'Player'),
          photoUrl: String(data.photoUrl ?? ''),
          bestScore: Number(data.bestScore ?? 0),
          totalWins: Number(data.totalWins ?? 0),
          highestLevel: Number(data.highestLevel ?? 0),
          rankTier: data.rankTier ?? 'challenger',
          preferredLang: sanitizeLang(String(data.preferredLang ?? 'vi')),
          pvpRating: Number(data.pvpRating ?? 1000),
          equippedFrame: sanitizeFrame(typeof data.equippedFrame === 'string' ? data.equippedFrame : 'default'),
          clanTag: sanitizeClanTag(typeof data.clanTag === 'string' ? data.clanTag : ''),
          blitzBestScore: Number(data.blitzBestScore ?? 0),
          royaleWins: Number(data.royaleWins ?? 0),
          equippedTitle: sanitizeTitle(typeof data.equippedTitle === 'string' ? data.equippedTitle : 'none'),
          seasonLevel: clampInt(Number(data.seasonLevel ?? 1), 1, 15),
          tournamentCups: clampInt(Number(data.tournamentCups ?? 0), 0, 10_000),
          endlessBestStreak: clampInt(Number(data.endlessBestStreak ?? 0), 0, 10_000),
          summitBestScore: clampInt(Number(data.summitBestScore ?? 0), 0, 5_000),
          jeopardyBestScore: clampInt(Number(data.jeopardyBestScore ?? 0), 0, 50_000),
          worldTourStars: clampInt(Number(data.worldTourStars ?? 0), 0, 30),
          battleCry: sanitizeBattleCry(typeof data.battleCry === 'string' ? data.battleCry : ''),
        };
      });
      onData(items);
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.LIST, 'leaderboard');
      } catch (wrapped) {
        onError?.(wrapped as Error);
      }
    }
  );
}

export async function recordRewardClaimInCloud(
  user: User,
  reward: RewardDefinition,
  lang: Language
): Promise<void> {
  const safeRewardId = reward.id.replace(/[^a-zA-Z0-9_\-]/g, '').slice(0, 64);
  const claimId = `${user.uid}_${safeRewardId}`.slice(0, 128);
  const claimPath = `rewardClaims/${claimId}`;
  const claimRef = doc(db, 'rewardClaims', claimId);

  try {
    const existing = await getDoc(claimRef);
    if (existing.exists()) return;
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, claimPath);
  }

  try {
    await setDoc(claimRef, {
      claimId,
      userId: user.uid,
      rewardId: safeRewardId,
      rewardTitle: reward.title[lang].slice(0, 100),
      goldBonus: clampInt(reward.goldBonus, 0, 500_000),
      claimedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, claimPath);
  }
}

export async function fetchClaimedRewardIds(user: User): Promise<string[]> {
  const path = 'rewardClaims';
  try {
    const q = query(collection(db, path), where('userId', '==', user.uid));
    const snap = await getDocs(q);
    return snap.docs.map((d) => String(d.data().rewardId ?? '')).filter(Boolean);
  } catch (error) {
    if (isTransientOfflineError(error)) {
      return [];
    }
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

// --- Immutable Append-Only User Transaction Ledger ---

const VALID_TX_TYPES = new Set<TransactionType>([
  'shop_item',
  'theme_unlock',
  'streak_freeze',
  'reward_claim',
  'season_tier',
  'daily_checkin',
  'daily_quest',
  'weekly_goal',
  'clan_chest',
  'wheel_spin',
  'match_reward',
]);

export async function recordTransactionInCloud(
  user: User,
  tx: TransactionRecord
): Promise<void> {
  const safeTxId = tx.txId.replace(/[^a-zA-Z0-9_\-]/g, '').slice(0, 64);
  if (safeTxId.length < 4) return;
  const safeType: TransactionType = VALID_TX_TYPES.has(tx.type) ? tx.type : 'match_reward';
  const txRef = doc(db, 'users', user.uid, 'transactions', safeTxId);
  try {
    await setDoc(txRef, {
      txId: safeTxId,
      userId: user.uid,
      type: safeType,
      label: tx.label.trim().slice(0, 120) || safeType,
      goldDelta: clampInt(tx.goldDelta, -1_000_000, 1_000_000),
      balanceAfter: clampInt(tx.balanceAfter, 0, 100_000_000),
      itemRef: (tx.itemRef ?? '').trim().slice(0, 64),
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    if (isTransientOfflineError(error)) return;
    // Non-blocking audit log write; never crash gameplay if network drops mid-write
    console.warn('Transaction cloud audit write skipped:', error);
  }
}

export async function fetchUserTransactions(user: User): Promise<TransactionRecord[]> {
  try {
    const txQuery = query(
      collection(db, 'users', user.uid, 'transactions'),
      where('userId', '==', user.uid),
      orderBy('createdAt', 'desc'),
      limit(50)
    );
    const snap = await getDocs(txQuery);
    return snap.docs.map((d) => {
      const data = d.data();
      const rawType = String(data.type ?? 'match_reward') as TransactionType;
      const createdAtIso =
        data.createdAt instanceof Timestamp
          ? data.createdAt.toDate().toISOString()
          : new Date().toISOString();
      return {
        txId: String(data.txId ?? d.id),
        userId: String(data.userId ?? user.uid),
        type: VALID_TX_TYPES.has(rawType) ? rawType : 'match_reward',
        label: String(data.label ?? ''),
        goldDelta: Number(data.goldDelta ?? 0),
        balanceAfter: Number(data.balanceAfter ?? 0),
        itemRef: typeof data.itemRef === 'string' && data.itemRef ? data.itemRef : undefined,
        createdAt: createdAtIso,
      };
    });
  } catch (error) {
    if (isTransientOfflineError(error)) {
      return [];
    }
    console.warn('Could not fetch cloud transaction history:', error);
    return [];
  }
}

// --- Knowledge Clans & Weekly Cup ---

export function subscribeClans(
  onData: (clans: ClanData[]) => void,
  onError?: (err: Error) => void
): Unsubscribe {
  const q = query(
    collection(db, 'clans'),
    where('weeklyPoints', '>=', 0),
    orderBy('weeklyPoints', 'desc'),
    limit(30)
  );
  const currentWeek = getCurrentWeekKey();

  return onSnapshot(
    q,
    (snapshot) => {
      const list: ClanData[] = snapshot.docs.map((d) => {
        const data = d.data();
        const docWeek = String(data.weekKey ?? currentWeek);
        return {
          clanId: String(data.clanId ?? d.id),
          name: String(data.name ?? 'Clan'),
          tag: sanitizeClanTag(String(data.tag ?? '')),
          description: String(data.description ?? ''),
          leaderId: String(data.leaderId ?? ''),
          leaderName: String(data.leaderName ?? 'Leader'),
          weeklyPoints: docWeek === currentWeek ? Number(data.weeklyPoints ?? 0) : 0,
          memberCount: Number(data.memberCount ?? 1),
          weekKey: docWeek,
        };
      });
      onData(list);
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.LIST, 'clans');
      } catch (wrapped) {
        onError?.(wrapped as Error);
      }
    }
  );
}

export async function createClanInCloud(
  user: User,
  nameRaw: string,
  tagRaw: string,
  descRaw: string
): Promise<ClanData> {
  const name = nameRaw.trim().slice(0, 40);
  const tag = sanitizeClanTag(tagRaw);
  const description = descRaw.trim().slice(0, 140);
  if (name.length < 2 || tag.length < 2) {
    throw new Error('Clan name and 2-5 character tag are required.');
  }

  const clanId = `clan_${tag.toLowerCase()}_${Date.now().toString(36).slice(-5)}`;
  const weekKey = getCurrentWeekKey();
  const displayName = (user.displayName || 'Leader').trim().slice(0, 60) || 'Leader';
  const photoUrl = (user.photoURL || '').trim().slice(0, 500);

  const clanRef = doc(db, 'clans', clanId);
  const memberRef = doc(db, 'clans', clanId, 'members', user.uid);
  const batch = writeBatch(db);

  batch.set(clanRef, {
    clanId,
    name,
    tag,
    description,
    leaderId: user.uid,
    leaderName: displayName,
    weeklyPoints: 0,
    memberCount: 1,
    weekKey,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });

  batch.set(memberRef, {
    userId: user.uid,
    clanId,
    displayName,
    photoUrl,
    role: 'leader',
    weeklyContribution: 0,
    joinedAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });

  try {
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `clans/${clanId}`);
  }

  return {
    clanId,
    name,
    tag,
    description,
    leaderId: user.uid,
    leaderName: displayName,
    weeklyPoints: 0,
    memberCount: 1,
    weekKey,
  };
}

export async function joinClanInCloud(user: User, clan: ClanData): Promise<void> {
  const clanRef = doc(db, 'clans', clan.clanId);
  const memberRef = doc(db, 'clans', clan.clanId, 'members', user.uid);
  const snap = await getDoc(clanRef);
  if (!snap.exists()) throw new Error('Clan not found.');
  const currentCount = clampInt(Number(snap.data().memberCount ?? 1), 0, 99);
  if (currentCount >= 100) throw new Error('Clan is full.');

  const displayName = (user.displayName || 'Player').trim().slice(0, 60) || 'Player';
  const photoUrl = (user.photoURL || '').trim().slice(0, 500);

  const batch = writeBatch(db);
  batch.set(memberRef, {
    userId: user.uid,
    clanId: clan.clanId,
    displayName,
    photoUrl,
    role: 'member',
    weeklyContribution: 0,
    joinedAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
  batch.update(clanRef, {
    memberCount: currentCount + 1,
    updatedAt: serverTimestamp(),
  });

  try {
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `clans/${clan.clanId}`);
  }
}

export async function leaveClanInCloud(user: User, clanId: string): Promise<void> {
  const safeId = sanitizeClanId(clanId);
  if (!safeId) return;
  const clanRef = doc(db, 'clans', safeId);
  const memberRef = doc(db, 'clans', safeId, 'members', user.uid);
  const snap = await getDoc(clanRef);
  if (!snap.exists()) return;
  const currentCount = clampInt(Number(snap.data().memberCount ?? 1), 1, 100);

  const batch = writeBatch(db);
  batch.delete(memberRef);
  batch.update(clanRef, {
    memberCount: Math.max(0, currentCount - 1),
    updatedAt: serverTimestamp(),
  });

  try {
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `clans/${safeId}`);
  }
}

export async function contributeClanPointsInCloud(
  user: User,
  clanId: string,
  pointsToAdd: number
): Promise<void> {
  const safeId = sanitizeClanId(clanId);
  const pts = clampInt(pointsToAdd, 1, 50_000);
  if (!safeId || pts <= 0) return;

  const clanRef = doc(db, 'clans', safeId);
  const memberRef = doc(db, 'clans', safeId, 'members', user.uid);
  const weekKey = getCurrentWeekKey();

  try {
    const [clanSnap, memberSnap] = await Promise.all([getDoc(clanRef), getDoc(memberRef)]);
    if (!clanSnap.exists() || !memberSnap.exists()) return;

    const clanData = clanSnap.data();
    const sameWeek = String(clanData.weekKey ?? '') === weekKey;
    const prevClanPts = sameWeek ? Number(clanData.weeklyPoints ?? 0) : 0;
    const prevMemberPts = Number(memberSnap.data().weeklyContribution ?? 0);

    const batch = writeBatch(db);
    batch.update(clanRef, {
      weeklyPoints: clampInt(prevClanPts + pts, 0, 100_000_000),
      weekKey,
      updatedAt: serverTimestamp(),
    });
    batch.update(memberRef, {
      displayName: (user.displayName || 'Player').trim().slice(0, 60) || 'Player',
      photoUrl: (user.photoURL || '').trim().slice(0, 500),
      weeklyContribution: clampInt(prevMemberPts + pts, 0, 10_000_000),
      updatedAt: serverTimestamp(),
    });
    await batch.commit();
  } catch (error) {
    // Non-blocking background clan sync; log structured info
    console.warn('Clan contribution skipped:', error);
  }
}

// --- Quiz Studio Shared Decks ---

export async function publishSharedDeckInCloud(
  user: User,
  shareCodeRaw: string,
  pack: QuestionPackFull,
  lang: Language
): Promise<void> {
  const shareCode = shareCodeRaw.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 10);
  if (shareCode.length < 4) throw new Error('Invalid share code.');

  const deckRef = doc(db, 'sharedDecks', shareCode);
  const questions = pack.questions.slice(0, 30).map((q, idx) => ({
    id: `${shareCode}-q${idx + 1}`,
    category: q.category,
    difficulty: q.difficulty,
    text: q.text[lang] || q.text.vi,
    options: q.options[lang] || q.options.vi,
    correctIndex: q.correctIndex,
    hint: q.hint[lang] || q.hint.vi || '',
    explanation: q.explanation[lang] || q.explanation.vi || '',
  }));

  try {
    await setDoc(deckRef, {
      shareCode,
      authorId: user.uid,
      authorName: (user.displayName || 'Creator').trim().slice(0, 60) || 'Creator',
      title: (pack.title[lang] || pack.title.vi || 'Custom Quiz').trim().slice(0, 80),
      description: (pack.description[lang] || pack.description.vi || '').trim().slice(0, 200),
      accentTag: pack.accentTag,
      lang,
      questionCount: questions.length,
      questions,
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `sharedDecks/${shareCode}`);
  }
}

export async function fetchSharedDeckFromCloud(shareCodeRaw: string): Promise<QuestionPackFull | null> {
  const shareCode = shareCodeRaw.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 10);
  if (shareCode.length < 4) return null;

  const deckRef = doc(db, 'sharedDecks', shareCode);
  try {
    const snap = await getDoc(deckRef);
    if (!snap.exists()) return null;
    const data = snap.data();
    const rawQs = Array.isArray(data.questions) ? data.questions : [];
    const wrap = (txt: string): Record<Language, string> => ({ vi: txt, en: txt, ja: txt, es: txt });
    const packId = `studio-${shareCode.toLowerCase()}`;
    const questions: Question[] = rawQs.slice(0, 30).map((rq: Record<string, unknown>, idx: number) => {
      const optsRaw = Array.isArray(rq.options) ? rq.options.map((o) => String(o ?? '')) : ['A', 'B', 'C', 'D'];
      while (optsRaw.length < 4) optsRaw.push(`Option ${optsRaw.length + 1}`);
      const four: [string, string, string, string] = [optsRaw[0], optsRaw[1], optsRaw[2], optsRaw[3]];
      return {
        id: `${packId}-q${idx + 1}`,
        packId,
        category: (rq.category as QuestionCategory) || 'culture',
        difficulty: (rq.difficulty === 1 || rq.difficulty === 2 || rq.difficulty === 3 ? rq.difficulty : idx < 5 ? 1 : idx < 10 ? 2 : 3) as 1 | 2 | 3,
        text: wrap(String(rq.text ?? '')),
        options: { vi: four, en: four, ja: four, es: four },
        correctIndex: (Number(rq.correctIndex) >= 0 && Number(rq.correctIndex) <= 3 ? Number(rq.correctIndex) : 0) as 0 | 1 | 2 | 3,
        hint: wrap(String(rq.hint ?? '')),
        explanation: wrap(String(rq.explanation ?? '')),
      };
    });

    const titleStr = String(data.title ?? `Deck ${shareCode}`);
    const descStr = String(data.description ?? '');
    return {
      id: packId,
      weekNumber: 52,
      isCore: false,
      isNew: true,
      isStudio: true,
      shareCode,
      releasedAt: new Date().toISOString().slice(0, 10),
      questionCount: questions.length,
      sizeKb: Math.max(6, Math.round(JSON.stringify(questions).length / 1024)),
      title: wrap(titleStr),
      description: wrap(descStr),
      accentTag: (data.accentTag as QuestionCategory) || 'culture',
      questions,
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, `sharedDecks/${shareCode}`);
  }
}

// --- Persistent Ghost Duel Replays ---

export async function publishGhostRunInCloud(
  user: User,
  ghost: GhostChallengeRun
): Promise<void> {
  const ghostCode = ghost.code.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 10);
  if (ghostCode.length < 4) return;
  const questionIds = ghost.questionIds
    .map((id) => String(id).trim().slice(0, 64))
    .filter(Boolean)
    .slice(0, 15);
  const steps = ghost.steps.slice(0, 15).map((s) => ({
    questionId: String(s.questionId ?? '').trim().slice(0, 64),
    correct: Boolean(s.correct),
    elapsedSec: Math.max(0.2, Math.min(60, Number(s.elapsedSec) || 5)),
    cumulativeScore: clampInt(Number(s.cumulativeScore ?? 0), 0, 500_000_000),
  }));
  if (questionIds.length < 1 || steps.length < 1) return;

  const ref = doc(db, 'ghostRuns', ghostCode);
  try {
    await setDoc(ref, {
      ghostCode,
      creatorId: user.uid,
      creatorName: (ghost.creatorName || user.displayName || 'Challenger').trim().slice(0, 60) || 'Challenger',
      creatorClanTag: sanitizeClanTag(ghost.creatorClanTag),
      questionIds,
      steps,
      prizeAmount: clampInt(Number(ghost.prizeAmount ?? 0), 0, 500_000_000),
      levelReached: clampInt(Number(ghost.levelReached ?? 0), 0, 15),
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    // Non-blocking cloud backup alongside server persistence
    console.warn('Cloud ghost run backup skipped:', error);
  }
}

export async function fetchGhostRunFromCloud(ghostCodeRaw: string): Promise<GhostChallengeRun | null> {
  const ghostCode = ghostCodeRaw.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 10);
  if (ghostCode.length < 4) return null;

  const ref = doc(db, 'ghostRuns', ghostCode);
  try {
    const snap = await getDoc(ref);
    if (!snap.exists()) return null;
    const data = snap.data();
    const questionIds = Array.isArray(data.questionIds)
      ? data.questionIds.map((id) => String(id ?? '')).filter(Boolean).slice(0, 15)
      : [];
    const rawSteps = Array.isArray(data.steps) ? data.steps.slice(0, 15) : [];
    const steps: GhostStepRecord[] = rawSteps.map((raw: Record<string, unknown>, idx: number) => ({
      questionId: typeof raw.questionId === 'string' ? raw.questionId : questionIds[idx] || '',
      correct: Boolean(raw.correct),
      elapsedSec: Math.max(0.2, Math.min(60, Number(raw.elapsedSec) || 5)),
      cumulativeScore: clampInt(Number(raw.cumulativeScore ?? 0), 0, 500_000_000),
    }));
    if (questionIds.length < 1 || steps.length < 1) return null;
    const createdAtIso =
      data.createdAt instanceof Timestamp
        ? data.createdAt.toDate().toISOString()
        : new Date().toISOString();
    return {
      code: ghostCode,
      creatorName: String(data.creatorName ?? 'Challenger').slice(0, 60),
      creatorClanTag: sanitizeClanTag(data.creatorClanTag),
      mode: 'solo',
      questionIds,
      steps,
      prizeAmount: clampInt(Number(data.prizeAmount ?? 0), 0, 500_000_000),
      levelReached: clampInt(Number(data.levelReached ?? 0), 0, 15),
      createdAt: createdAtIso,
    };
  } catch {
    return null;
  }
}
