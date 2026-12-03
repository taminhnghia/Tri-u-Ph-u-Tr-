export type Language = 'vi' | 'en' | 'ja' | 'es';

export type QuestionCategory =
  | 'science'
  | 'history'
  | 'geography'
  | 'culture'
  | 'sports'
  | 'technology'
  | 'nature'
  | 'literature';

export type DifficultyTier = 1 | 2 | 3; // 1: Q1-5, 2: Q6-10, 3: Q11-15

export interface Question {
  id: string;
  packId: string;
  category: QuestionCategory;
  difficulty: DifficultyTier;
  text: Record<Language, string>;
  options: Record<Language, [string, string, string, string]>;
  correctIndex: 0 | 1 | 2 | 3;
  hint: Record<Language, string>;
  explanation: Record<Language, string>;
}

export interface QuestionPackMeta {
  id: string;
  weekNumber: number;
  isCore: boolean;
  isNew: boolean;
  isCustomAi?: boolean;
  isStudio?: boolean;
  shareCode?: string;
  releasedAt: string;
  questionCount: number;
  sizeKb: number;
  title: Record<Language, string>;
  description: Record<Language, string>;
  accentTag: QuestionCategory;
}

export interface QuestionPackFull extends QuestionPackMeta {
  questions: Question[];
}

export type LifelineType = 'fiftyFifty' | 'phoneFriend' | 'askAudience' | 'switchQuestion';

export type ItemType = 'timeFreeze' | 'safetyShield' | 'doublePrize' | 'expertHint';

export type RankTier = 'challenger' | 'scholar' | 'master' | 'grandmaster' | 'millionaire';

export type PvpDivision = 'bronze' | 'silver' | 'gold' | 'platinum' | 'legend';

export type AvatarFrameId =
  | 'default'
  | 'gold_crown'
  | 'emerald_sage'
  | 'royal_violet'
  | 'crimson_flame'
  | 'cyber_cyan';

export type EmoteId = 'clap' | 'fire' | 'shock' | 'brain' | 'sweat' | 'crown';

export interface RoomEmoteEvent {
  id: string;
  playerId: string;
  playerName: string;
  emoteId: EmoteId;
  sentAt: number;
}

export interface AiExplainResponse {
  deepExplanation: string;
  memoryTip: string;
  funFact: string;
}

export interface ClanData {
  clanId: string;
  name: string;
  tag: string;
  description: string;
  leaderId: string;
  leaderName: string;
  weeklyPoints: number;
  memberCount: number;
  weekKey: string;
}

export interface PlayerInventory {
  itemTimeFreeze: number;
  itemSafetyShield: number;
  itemDoublePrize: number;
  itemExpertHint: number;
}

export interface UserProfileData extends PlayerInventory {
  uid: string;
  displayName: string;
  email: string;
  photoUrl: string;
  goldCoins: number;
  bestScore: number;
  totalWins: number;
  gamesPlayed: number;
  highestLevel: number;
  winStreak: number;
  preferredLang: Language;
  unlockedRewards: string[];
  downloadedPackIds: string[];
  pvpRating: number;
  loginStreak: number;
  lastCheckInDate: string;
  lastDailyDate: string;
  achievements: string[];
  equippedFrame: AvatarFrameId;
  blitzBestScore: number;
  royaleWins: number;
  clanId: string;
  clanTag: string;
  lastClanChestWeek: string;
}

export interface LeaderboardEntryData {
  userId: string;
  displayName: string;
  photoUrl: string;
  bestScore: number;
  totalWins: number;
  highestLevel: number;
  rankTier: RankTier;
  preferredLang: Language;
  pvpRating: number;
  equippedFrame: AvatarFrameId;
  clanTag: string;
  blitzBestScore: number;
  royaleWins: number;
}

export interface RewardDefinition {
  id: string;
  minScore: number;
  minWins: number;
  minLevel: number;
  goldBonus: number;
  bonusItem?: ItemType;
  bonusItemCount?: number;
  image?: string;
  title: Record<Language, string>;
  description: Record<Language, string>;
  tierLabel: Record<Language, string>;
}

export interface RewardClaimData {
  claimId: string;
  userId: string;
  rewardId: string;
  rewardTitle: string;
  goldBonus: number;
}

export interface PrizeLevel {
  level: number;
  amount: number;
  goldReward: number;
  safeMilestone: boolean;
  difficulty: DifficultyTier;
}

export interface MultiplayerPlayer {
  id: string;
  name: string;
  photoUrl: string;
  score: number;
  streak: number;
  ready: boolean;
  isHost: boolean;
  connected: boolean;
  answeredCurrent: boolean;
  lastAnswerCorrect: boolean | null;
  lastAnswerPoints: number;
  doubleActive: boolean;
  pvpRating?: number;
  equippedFrame?: AvatarFrameId;
  clanTag?: string;
  isBot?: boolean;
  eliminated?: boolean;
  eliminatedRound?: number | null;
}

export type RoomStatus = 'waiting' | 'question' | 'reveal' | 'finished';

export interface MultiplayerRoomState {
  code: string;
  mode?: 'classic' | 'royale';
  isPublic: boolean;
  isRanked?: boolean;
  potGold?: number;
  aliveCount?: number;
  suddenSaveNotice?: boolean;
  hostId: string;
  status: RoomStatus;
  totalRounds: number;
  currentRound: number;
  lang: Language;
  packId: string;
  players: MultiplayerPlayer[];
  currentQuestion: {
    id: string;
    category: QuestionCategory;
    difficulty: DifficultyTier;
    text: Record<Language, string>;
    options: Record<Language, [string, string, string, string]>;
    hint: Record<Language, string>;
  } | null;
  revealData: {
    correctIndex: number;
    explanation: Record<Language, string>;
  } | null;
  roundEndsAt: number | null;
  serverNow: number;
}

export interface PublicRoomSummary {
  code: string;
  mode?: 'classic' | 'royale';
  hostName: string;
  playerCount: number;
  maxPlayers: number;
  totalRounds: number;
  lang: Language;
  status: RoomStatus;
}

export interface WrongAnswerRecord {
  question: Question;
  chosenIndex: number;
  missedAt: string;
  reviewCount: number;
}

export interface CategoryMasteryStat {
  correct: number;
  total: number;
}

export interface AchievementDefinition {
  id: string;
  goldReward: number;
  frameReward?: AvatarFrameId;
  title: Record<Language, string>;
  description: Record<Language, string>;
  badgeCode: string;
}

export interface DailyChallengePayload {
  dateKey: string;
  questions: Question[];
  bonusGold: number;
}
