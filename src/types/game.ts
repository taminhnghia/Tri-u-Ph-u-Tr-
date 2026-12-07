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

export type AudioTriviaPreset =
  | 'ode_to_joy'
  | 'fur_elise'
  | 'twinkle'
  | 'canon_d'
  | 'fifth_symphony'
  | 'happy_birthday'
  | 'morse_sos'
  | 'morse_ok'
  | 'major_triad'
  | 'minor_triad'
  | 'octave_jump'
  | 'pentatonic';

export type LandmarkVisualId =
  | 'eiffel'
  | 'pyramid'
  | 'taj'
  | 'torii'
  | 'colosseum'
  | 'onepillar';

export type ConstellationId =
  | 'orion'
  | 'ursa_major'
  | 'cassiopeia'
  | 'scorpius'
  | 'crux'
  | 'cygnus';

export type VisualSpec =
  | { kind: 'flag'; code: string }
  | { kind: 'geometry'; shape: 'pythagoras' | 'circle_pi' | 'hexagon' | 'cube_net' | 'golden_rect' | 'equilateral' | 'parallelogram' | 'cylinder' }
  | { kind: 'chart'; title: string; bars: { label: string; value: number; accent?: boolean }[]; unit?: string }
  | { kind: 'orbit'; highlightIndex: number }
  | { kind: 'element'; atomicNumber: number; symbol: string; mass: string; group: string }
  | { kind: 'landmark'; landmark: LandmarkVisualId }
  | { kind: 'audio'; preset: AudioTriviaPreset; label: string }
  | { kind: 'timeline'; title: string; events: { year: string; label: string; highlight?: boolean }[] }
  | { kind: 'constellation'; constellation: ConstellationId }
  | { kind: 'world_pin'; lat: number; lon: number; regionHint?: string }
  | { kind: 'spectrum'; title: string; bars: number[]; frequencyLabel?: string };

export type McPersona = 'formal' | 'playful' | 'dramatic';

export interface PhoneExpertResponse {
  expertName: string;
  expertRole: string;
  dialogue: string;
  recommendedIndex: number;
  confidence: number;
  audioBase64?: string;
}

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
  visual?: VisualSpec;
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

export type StudioThemeId =
  | 'classic_gold'
  | 'cyber_arena'
  | 'crimson_gala'
  | 'emerald_vault';

export type PlayerTitleId =
  | 'none'
  | 'history_sage'
  | 'blitz_flash'
  | 'royale_king'
  | 'boss_slayer'
  | 'grand_millionaire'
  | 'season_champion';

export type EmoteId = 'clap' | 'fire' | 'shock' | 'brain' | 'sweat' | 'crown';

export type QuickChatId =
  | 'nice_play'
  | 'so_tense'
  | 'trust_me'
  | 'good_luck'
  | 'team_go'
  | 'hard_one'
  | 'brilliant'
  | 'rematch';

export type TeamSide = 'gold' | 'blue';

export interface RoomEmoteEvent {
  id: string;
  playerId: string;
  playerName: string;
  emoteId: EmoteId;
  sentAt: number;
}

export interface RoomChatEvent {
  id: string;
  playerId: string;
  playerName: string;
  chatId: QuickChatId;
  team?: TeamSide;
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
  seasonXp: number;
  claimedSeasonTiers: number[];
  unlockedThemes: StudioThemeId[];
  equippedTheme: StudioThemeId;
  equippedTitle: PlayerTitleId;
  defeatedBosses: string[];
  tournamentCups: number;
  endlessBestStreak: number;
  summitBestScore: number;
  jeopardyBestScore: number;
  worldTourStars: number;
  battleCry: string;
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
  equippedTitle: PlayerTitleId;
  seasonLevel: number;
  tournamentCups: number;
  endlessBestStreak: number;
  summitBestScore: number;
  jeopardyBestScore: number;
  worldTourStars: number;
  battleCry: string;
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

export type TransactionType =
  | 'shop_item'
  | 'theme_unlock'
  | 'streak_freeze'
  | 'reward_claim'
  | 'season_tier'
  | 'daily_checkin'
  | 'daily_quest'
  | 'weekly_goal'
  | 'wheel_spin'
  | 'clan_chest'
  | 'match_reward';

export interface TransactionRecord {
  txId: string;
  userId?: string;
  type: TransactionType;
  label: string;
  goldDelta: number;
  balanceAfter: number;
  itemRef?: string;
  createdAt: string;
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
  equippedTitle?: PlayerTitleId;
  clanTag?: string;
  isBot?: boolean;
  eliminated?: boolean;
  eliminatedRound?: number | null;
  team?: TeamSide;
}

export interface RoomSpectator {
  id: string;
  name: string;
}

export type RoomStatus = 'waiting' | 'question' | 'reveal' | 'finished';

export interface MultiplayerRoomState {
  code: string;
  mode?: 'classic' | 'royale' | 'team' | 'host';
  isPublic: boolean;
  isRanked?: boolean;
  hostControlled?: boolean;
  deckTitle?: string;
  answerDistribution?: [number, number, number, number];
  potGold?: number;
  aliveCount?: number;
  suddenSaveNotice?: boolean;
  teamScores?: { gold: number; blue: number };
  hostId: string;
  status: RoomStatus;
  totalRounds: number;
  currentRound: number;
  lang: Language;
  packId: string;
  players: MultiplayerPlayer[];
  spectators?: RoomSpectator[];
  spectatorCount?: number;
  currentQuestion: {
    id: string;
    category: QuestionCategory;
    difficulty: DifficultyTier;
    text: Record<Language, string>;
    options: Record<Language, [string, string, string, string]>;
    hint: Record<Language, string>;
    visual?: VisualSpec;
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
  mode?: 'classic' | 'royale' | 'team' | 'host';
  deckTitle?: string;
  hostName: string;
  playerCount: number;
  maxPlayers: number;
  spectatorCount?: number;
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

export type DailyQuestMetric =
  | 'play_matches'
  | 'correct_answers'
  | 'blitz_score'
  | 'solo_level'
  | 'boss_wins'
  | 'flashcard_reviews';

export interface DailyQuestDefinition {
  id: string;
  metric: DailyQuestMetric;
  target: number;
  goldReward: number;
  xpReward: number;
  title: Record<Language, string>;
}

export interface DailyQuestState {
  dateKey: string;
  progress: Record<string, number>;
  claimedIds: string[];
}

export interface SeasonPassTier {
  level: number;
  xpRequired: number;
  goldReward: number;
  bonusItem?: ItemType;
  bonusItemCount?: number;
  titleReward?: PlayerTitleId;
  label: Record<Language, string>;
}

export interface KnowledgeBossDef {
  id: string;
  category: QuestionCategory | 'all';
  rounds: number;
  accuracy: number;
  minDelayMs: number;
  maxDelayMs: number;
  goldReward: number;
  xpReward: number;
  accentHex: string;
  badgeText: string;
  name: Record<Language, string>;
  role: Record<Language, string>;
  quote: Record<Language, string>;
}

export type MatchHistoryMode =
  | 'solo'
  | 'daily'
  | 'blitz'
  | 'boss'
  | 'pvp'
  | 'royale'
  | 'tournament'
  | 'endless'
  | 'team'
  | 'summit'
  | 'host'
  | 'jeopardy'
  | 'worldtour'
  | 'visualblitz'
  | 'buzzer'
  | 'crownwheel'
  | 'exam'
  | 'mystery'
  | 'wager'
  | 'chronology'
  | 'connections'
  | 'triathlon'
  | 'spire'
  | 'truefalse'
  | 'wordle';

export interface MatchHistoryRecord {
  id: string;
  mode: MatchHistoryMode;
  score: number;
  goldEarned: number;
  correctCount: number;
  totalQuestions: number;
  avgResponseSec: number;
  result: 'win' | 'loss' | 'completed';
  detail: string;
  playedAt: string;
}

export interface GhostStepRecord {
  questionId: string;
  correct: boolean;
  elapsedSec: number;
  cumulativeScore: number;
}

export interface GhostChallengeRun {
  code: string;
  creatorName: string;
  creatorClanTag?: string;
  mode: 'solo';
  questionIds: string[];
  levelReached: number;
  prizeAmount: number;
  steps: GhostStepRecord[];
  createdAt: string;
}

export interface FastestFingerPuzzle {
  id: string;
  prompt: Record<Language, string>;
  items: {
    id: string;
    label: Record<Language, string>;
    subValue: string;
    rank: number; // 1..4 ascending order
  }[];
}

export interface CommunityDeckSummary {
  shareCode: string;
  title: Record<Language, string>;
  description: Record<Language, string>;
  authorName: string;
  accentTag: QuestionCategory;
  questionCount: number;
  likes: number;
  isFeatured?: boolean;
  createdAt: string;
}

export interface SummitObstaclePuzzle {
  id: string;
  keyword: Record<Language, string>;
  keywordOptions: Record<Language, [string, string, string, string]>;
  correctKeywordIndex: 0 | 1 | 2 | 3;
  visual: VisualSpec;
  clues: {
    question: Record<Language, string>;
    options: Record<Language, [string, string, string, string]>;
    correctIndex: 0 | 1 | 2 | 3;
    revealedWord: Record<Language, string>;
  }[];
  explanation: Record<Language, string>;
}

export interface StudyCoachResponse {
  summary: string;
  weaknessTips: {
    category: QuestionCategory;
    advice: string;
    mnemonic: string;
  }[];
  practicePack: QuestionPackFull;
}

export interface SrsCardState {
  nextReviewAt: number;
  intervalDays: number;
  reviewCount: number;
}

export interface WorldTourStageDef {
  id: string;
  stageNumber: number;
  mapX: number;
  mapY: number;
  city: Record<Language, string>;
  region: Record<Language, string>;
  modifierTitle: Record<Language, string>;
  modifierDesc: Record<Language, string>;
  categories: QuestionCategory[];
  timePerQuestion: number;
  difficultyBias: DifficultyTier;
  noHints?: boolean;
  visualFocus?: boolean;
  goldReward: number;
  xpReward: number;
}

export interface WeeklyGoalState {
  weekKey: string;
  answeredCount: number;
  claimedTiers: number[];
}

export type DailyTriathlonMedal = 'none' | 'bronze' | 'silver' | 'gold' | 'diamond';

export interface DailyTriathlonRecord {
  dateKey: string;
  medal: DailyTriathlonMedal;
  score: number;
}

export interface ChronologyItem {
  id: string;
  label: Record<Language, string>;
  valueLabel: Record<Language, string>;
  rank: number; // 1 = earliest/smallest .. 4 = latest/largest
}

export interface ChronologyRound {
  id: string;
  category: QuestionCategory;
  title: Record<Language, string>;
  directionLabel: Record<Language, string>;
  explanation: Record<Language, string>;
  items: [ChronologyItem, ChronologyItem, ChronologyItem, ChronologyItem];
}

export type ConnectionsTier = 'easy' | 'medium' | 'hard' | 'expert';

export interface ConnectionsGroup {
  id: string;
  tier: ConnectionsTier;
  title: Record<Language, string>;
  explanation: Record<Language, string>;
  items: [Record<Language, string>, Record<Language, string>, Record<Language, string>, Record<Language, string>];
}

export interface ConnectionsBoard {
  id: string;
  title: Record<Language, string>;
  groups: [ConnectionsGroup, ConnectionsGroup, ConnectionsGroup, ConnectionsGroup];
}

export type SpireRelicId =
  | 'extra_time'
  | 'iron_shield'
  | 'double_science'
  | 'double_history'
  | 'auto_trim'
  | 'gold_magnet'
  | 'combo_surge'
  | 'free_skip';

export interface SpireRelicDef {
  id: SpireRelicId;
  title: Record<Language, string>;
  description: Record<Language, string>;
  badge: string;
}

export interface TrueFalseStatement {
  id: string;
  category: QuestionCategory;
  isTrue: boolean;
  statement: Record<Language, string>;
  explanation: Record<Language, string>;
}

export interface TriviaWordleEntry {
  id: string;
  answer: string; // Uppercase ASCII A-Z (5-8 letters)
  category: QuestionCategory;
  clues: [Record<Language, string>, Record<Language, string>, Record<Language, string>];
  explanation: Record<Language, string>;
}

export type StudyHeatmapMap = Record<string, number>;


