import 'dotenv/config';
import express from 'express';
import fs from 'fs';
import http from 'http';
import path from 'path';
import { fileURLToPath } from 'url';
import { WebSocketServer, WebSocket } from 'ws';
import {
  ALL_QUESTIONS,
  QUESTION_PACKS_META,
  buildDaily15QuestionRun,
  getQuestionsForPacks,
} from './src/data/questions.ts';
import {
  TtsQuotaError,
  explainQuestionWithAi,
  generateAiPackFromNotes,
  generateAiStudyCoach,
  generateAiTopicPack,
  generatePhoneExpertCall,
  synthesizeMcSpeech,
} from './src/server/aiPackGenerator.ts';
import type {
  AvatarFrameId,
  CommunityDeckSummary,
  DifficultyTier,
  EmoteId,
  GhostChallengeRun,
  GhostStepRecord,
  Language,
  McPersona,
  MultiplayerPlayer,
  MultiplayerRoomState,
  PublicRoomSummary,
  Question,
  QuestionCategory,
  QuestionPackFull,
  QuickChatId,
  RoomStatus,
  TeamSide,
} from './src/types/game.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const PORT = Number(process.env.PORT) || 3000;
const ROUND_DURATION_MS = 20_000;
const HOST_ROUND_DURATION_MS = 30_000;
const ROYALE_ROUND_DURATION_MS = 14_000;
const REVEAL_DURATION_MS = 3_800;
const MAX_PLAYERS_CLASSIC = 8;
const MAX_PLAYERS_ROYALE = 10;
const MAX_PLAYERS_TEAM = 4;
const MAX_PLAYERS_HOST = 40;

const VALID_EMOTES: EmoteId[] = ['clap', 'fire', 'shock', 'brain', 'sweat', 'crown'];
const VALID_QUICK_CHATS: QuickChatId[] = [
  'nice_play',
  'so_tense',
  'trust_me',
  'good_luck',
  'team_go',
  'hard_one',
  'brilliant',
  'rematch',
];
const VALID_CATEGORIES: QuestionCategory[] = [
  'science',
  'history',
  'geography',
  'culture',
  'sports',
  'technology',
  'nature',
  'literature',
];

const ROYALE_BOT_ROSTER: { name: string; rating: number; frame: AvatarFrameId; tag: string }[] = [
  { name: 'Minh Khôi', rating: 1320, frame: 'gold_crown', tag: 'VNPRO' },
  { name: 'Lan Anh', rating: 1210, frame: 'emerald_sage', tag: 'APEX' },
  { name: 'Kenji Sato', rating: 1480, frame: 'cyber_cyan', tag: 'TOKYO' },
  { name: 'Elena Cruz', rating: 1180, frame: 'royal_violet', tag: 'NOVA' },
  { name: 'Hoàng Nam', rating: 1390, frame: 'crimson_flame', tag: 'VNPRO' },
  { name: 'Liam Chen', rating: 1260, frame: 'default', tag: 'SAGE' },
  { name: 'Thu Hà', rating: 1140, frame: 'emerald_sage', tag: 'LOTUS' },
  { name: 'Marcus Reid', rating: 1520, frame: 'gold_crown', tag: 'APEX' },
  { name: 'Yuki Tanaka', rating: 1290, frame: 'royal_violet', tag: 'TOKYO' },
  { name: 'Bảo Trâm', rating: 1230, frame: 'default', tag: 'LOTUS' },
];

interface InternalPlayer extends MultiplayerPlayer {
  socket: WebSocket | null;
  answerIndex: number | null;
  answeredAt: number | null;
  lastEmoteAt: number;
}

interface InternalSpectator {
  id: string;
  name: string;
  socket: WebSocket;
  lastEmoteAt: number;
}

interface InternalRoom {
  code: string;
  mode: 'classic' | 'royale' | 'team' | 'host';
  isPublic: boolean;
  isRanked?: boolean;
  hostControlled?: boolean;
  deckTitle?: string;
  customQuestions?: Question[];
  potGold: number;
  suddenSaveNotice: boolean;
  hostId: string;
  status: RoomStatus;
  totalRounds: number;
  currentRound: number;
  lang: Language;
  packId: string;
  questions: Question[];
  players: Map<string, InternalPlayer>;
  spectators: Map<string, InternalSpectator>;
  roundEndsAt: number | null;
  roundTimer: ReturnType<typeof setTimeout> | null;
  revealTimer: ReturnType<typeof setTimeout> | null;
  botTimers: ReturnType<typeof setTimeout>[];
  createdAt: number;
}

interface StoredCommunityDeck {
  pack: QuestionPackFull;
  authorName: string;
  likes: number;
  isFeatured: boolean;
  createdAt: string;
}

interface QueueEntry {
  ws: WebSocket;
  playerId: string;
  playerName: string;
  photoUrl: string;
  pvpRating: number;
  equippedFrame: AvatarFrameId;
  clanTag: string;
  lang: Language;
  joinedAt: number;
}

const rooms = new Map<string, InternalRoom>();
const socketMeta = new Map<WebSocket, { roomCode: string; playerId: string; isSpectator?: boolean }>();
const quickMatchQueue: QueueEntry[] = [];
const sharedDecksStore = new Map<string, StoredCommunityDeck>();
const ghostChallengesStore = new Map<string, GhostChallengeRun>();
const GHOST_DATA_DIR = path.join(__dirname, '.data');
const GHOST_DATA_FILE = path.join(GHOST_DATA_DIR, 'ghosts.json');
const SHARED_DECKS_DATA_FILE = path.join(GHOST_DATA_DIR, 'shared-decks.json');

function loadPersistedGhosts(): void {
  try {
    if (!fs.existsSync(GHOST_DATA_FILE)) return;
    const raw = fs.readFileSync(GHOST_DATA_FILE, 'utf8');
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) return;
    for (const item of parsed.slice(-300)) {
      if (
        item &&
        typeof item === 'object' &&
        typeof (item as GhostChallengeRun).code === 'string' &&
        Array.isArray((item as GhostChallengeRun).questionIds) &&
        Array.isArray((item as GhostChallengeRun).steps)
      ) {
        const g = item as GhostChallengeRun;
        ghostChallengesStore.set(g.code.toUpperCase(), g);
      }
    }
  } catch (err) {
    console.warn('Could not load persisted ghost duels:', err);
  }
}

function persistGhostsToDisk(): void {
  try {
    fs.mkdirSync(GHOST_DATA_DIR, { recursive: true });
    const payload = JSON.stringify(Array.from(ghostChallengesStore.values()).slice(-300));
    const tmpPath = `${GHOST_DATA_FILE}.tmp`;
    fs.writeFileSync(tmpPath, payload, 'utf8');
    fs.renameSync(tmpPath, GHOST_DATA_FILE);
  } catch (err) {
    console.warn('Could not persist ghost duels to disk:', err);
  }
}

function loadPersistedSharedDecks(): void {
  try {
    if (!fs.existsSync(SHARED_DECKS_DATA_FILE)) return;
    const raw = fs.readFileSync(SHARED_DECKS_DATA_FILE, 'utf8');
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) return;
    for (const item of parsed.slice(-200)) {
      if (!item || typeof item !== 'object') continue;
      const rec = item as { code?: unknown; entry?: StoredCommunityDeck };
      if (
        typeof rec.code === 'string' &&
        rec.entry &&
        typeof rec.entry === 'object' &&
        rec.entry.pack &&
        Array.isArray(rec.entry.pack.questions)
      ) {
        sharedDecksStore.set(rec.code.toUpperCase(), rec.entry);
      }
    }
  } catch (err) {
    console.warn('Could not load persisted shared decks:', err);
  }
}

function persistSharedDecksToDisk(): void {
  try {
    fs.mkdirSync(GHOST_DATA_DIR, { recursive: true });
    const customEntries = Array.from(sharedDecksStore.entries())
      .filter(([, entry]) => !entry.isFeatured)
      .slice(-200)
      .map(([code, entry]) => ({ code, entry }));
    const tmpPath = `${SHARED_DECKS_DATA_FILE}.tmp`;
    fs.writeFileSync(tmpPath, JSON.stringify(customEntries), 'utf8');
    fs.renameSync(tmpPath, SHARED_DECKS_DATA_FILE);
  } catch (err) {
    console.warn('Could not persist shared decks to disk:', err);
  }
}

loadPersistedGhosts();

function seedFeaturedCommunityDecks(): void {
  if (sharedDecksStore.size > 0) return;
  const defs: {
    code: string;
    authorName: string;
    likes: number;
    accentTag: QuestionCategory;
    packIdFilter: string;
    title: Record<Language, string>;
    description: Record<Language, string>;
  }[] = [
    {
      code: 'QZFLAG',
      authorName: 'GeoMaster VN',
      likes: 148,
      accentTag: 'geography',
      packIdFilter: 'weekly-w56',
      title: {
        vi: 'Thử Thách Quốc Kỳ & Bản Đồ SVG',
        en: 'SVG Flags & World Atlas Sprint',
        ja: '国旗＆世界地理SVGクイズ',
        es: 'Reto de Banderas y Atlas SVG',
      },
      description: {
        vi: 'Tuyển tập 15 câu hỏi trực quan quốc kỳ thế giới do cộng đồng bình chọn.',
        en: 'Community-voted 15-question visual flags & global geography deck.',
        ja: 'コミュニティ厳選のビジュアル国旗・地理15問デッキ。',
        es: 'Mazo visual de 15 preguntas sobre banderas votado por la comunidad.',
      },
    },
    {
      code: 'QZTECH',
      authorName: 'CyberSage AI',
      likes: 126,
      accentTag: 'technology',
      packIdFilter: 'weekly-w59',
      title: {
        vi: 'Đấu Trường AI, Bảo Mật & Kỹ Thuật',
        en: 'AI, Cybersecurity & Tech Pro Deck',
        ja: 'AI・セキュリティ・最新技術デッキ',
        es: 'Arena de IA, Ciberseguridad y Tech',
      },
      description: {
        vi: 'Bộ câu hỏi công nghệ hiện đại từ Transformer đến mật mã lượng tử.',
        en: 'Modern tech deck from Transformer architecture to cloud & cybersecurity.',
        ja: 'Transformerからクラウド、セキュリティまで網羅した15問。',
        es: 'De arquitecturas Transformer a ciberseguridad moderna.',
      },
    },
    {
      code: 'QZMATH',
      authorName: 'Prof. Euler',
      likes: 109,
      accentTag: 'science',
      packIdFilter: 'weekly-w57',
      title: {
        vi: 'Hình Học, Quỹ Đạo & Biểu Đồ Trực Quan',
        en: 'Visual Geometry, Orbits & Charts',
        ja: '図形・太陽系軌道・グラフ問題集',
        es: 'Geometría Visual, Órbitas y Gráficos',
      },
      description: {
        vi: '15 câu hỏi kèm sơ đồ hình học SVG, quỹ đạo hành tinh và biểu đồ dữ liệu.',
        en: '15 visual puzzles featuring inline geometry diagrams, orbits, and bar charts.',
        ja: '図形や軌道図・グラフを読み解くビジュアル科学15問。',
        es: '15 retos visuales con diagramas geométricos, órbitas y gráficos.',
      },
    },
    {
      code: 'QZCINE',
      authorName: 'Studio Pop',
      likes: 94,
      accentTag: 'culture',
      packIdFilter: 'weekly-w58',
      title: {
        vi: 'Điện Ảnh Oscar, Âm Nhạc & Văn Hóa Đại Chúng',
        en: 'Oscar Cinema, Music & Pop Culture',
        ja: '映画・音楽・ポップカルチャー特集',
        es: 'Cine Oscar, Música y Cultura Pop',
      },
      description: {
        vi: 'Từ Studio Ghibli, Parasite đến những tượng đài âm nhạc thế kỷ 20-21.',
        en: 'From Studio Ghibli and Parasite to global music legends.',
        ja: 'ジブリやアカデミー賞名作から音楽史まで楽しむ15問。',
        es: 'Desde Studio Ghibli y Parásitos hasta leyendas de la música.',
      },
    },
  ];

  for (const d of defs) {
    const qs = ALL_QUESTIONS.filter((q) => q.packId === d.packIdFilter).slice(0, 15);
    if (qs.length < 5) continue;
    const pack: QuestionPackFull = {
      id: `studio-${d.code.toLowerCase()}`,
      weekNumber: 61,
      isCore: false,
      isNew: false,
      isStudio: true,
      shareCode: d.code,
      releasedAt: '2026-12-03',
      questionCount: qs.length,
      sizeKb: Math.max(8, Math.round(JSON.stringify(qs).length / 1024)),
      accentTag: d.accentTag,
      title: d.title,
      description: d.description,
      questions: qs,
    };
    sharedDecksStore.set(d.code, {
      pack,
      authorName: d.authorName,
      likes: d.likes,
      isFeatured: true,
      createdAt: '2026-12-03T00:00:00.000Z',
    });
  }
}

seedFeaturedCommunityDecks();
loadPersistedSharedDecks();

function sanitizeFrame(value: unknown): AvatarFrameId {
  if (
    value === 'gold_crown' ||
    value === 'emerald_sage' ||
    value === 'royal_violet' ||
    value === 'crimson_flame' ||
    value === 'cyber_cyan'
  ) {
    return value;
  }
  return 'default';
}

function sanitizeRating(value: unknown): number {
  const num = Number(value);
  if (!Number.isFinite(num)) return 1000;
  return Math.max(0, Math.min(10000, Math.round(num)));
}

function sanitizeClanTag(value: unknown): string {
  if (typeof value !== 'string') return '';
  return value.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 5);
}

function sanitizeCategory(value: unknown): QuestionCategory {
  if (typeof value === 'string' && VALID_CATEGORIES.includes(value as QuestionCategory)) {
    return value as QuestionCategory;
  }
  return 'culture';
}

function broadcastQueueSizes(): void {
  const queueSize = quickMatchQueue.length;
  for (const entry of quickMatchQueue) {
    if (entry.ws.readyState === WebSocket.OPEN) {
      entry.ws.send(JSON.stringify({ type: 'queue:status', inQueue: true, queueSize }));
    }
  }
}

function removeFromQuickQueue(ws: WebSocket, notify = false): void {
  const idx = quickMatchQueue.findIndex((q) => q.ws === ws);
  if (idx !== -1) {
    quickMatchQueue.splice(idx, 1);
    if (notify && ws.readyState === WebSocket.OPEN) {
      ws.send(JSON.stringify({ type: 'queue:status', inQueue: false, queueSize: quickMatchQueue.length }));
    }
    broadcastQueueSizes();
  }
}

function generateRoomCode(prefix = ''): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let code = '';
  const targetLen = Math.max(4, 6 - prefix.length);
  do {
    code = prefix;
    for (let i = 0; i < targetLen; i++) {
      code += chars[Math.floor(Math.random() * chars.length)];
    }
  } while (rooms.has(code) || sharedDecksStore.has(code) || ghostChallengesStore.has(code));
  return code;
}

function sanitizeText(value: unknown, maxLen: number, fallback: string): string {
  if (typeof value !== 'string') return fallback;
  const trimmed = value.trim().slice(0, maxLen);
  return trimmed.length > 0 ? trimmed : fallback;
}

function sanitizeLang(value: unknown): Language {
  if (value === 'vi' || value === 'en' || value === 'ja' || value === 'es') return value;
  return 'vi';
}

function shuffleQuestions(list: Question[]): Question[] {
  const copy = [...list];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function selectMatchQuestions(packId: string, rounds: number): Question[] {
  const pool =
    packId === 'all'
      ? ALL_QUESTIONS
      : getQuestionsForPacks(packId === 'core-classic' ? ['core-classic'] : ['core-classic', packId]);
  const easy = shuffleQuestions(pool.filter((q) => q.difficulty === 1));
  const medium = shuffleQuestions(pool.filter((q) => q.difficulty === 2));
  const hard = shuffleQuestions(pool.filter((q) => q.difficulty === 3));
  const ordered = [...easy, ...medium, ...hard];
  if (ordered.length >= rounds) {
    const eCount = Math.ceil(rounds / 3);
    const mCount = Math.ceil((rounds - eCount) / 2);
    const hCount = Math.max(0, rounds - eCount - mCount);
    const result = [
      ...easy.slice(0, eCount),
      ...medium.slice(0, mCount),
      ...hard.slice(0, hCount),
    ];
    if (result.length < rounds) {
      const used = new Set(result.map((q) => q.id));
      for (const q of shuffleQuestions(ALL_QUESTIONS)) {
        if (!used.has(q.id)) {
          result.push(q);
          used.add(q.id);
          if (result.length === rounds) break;
        }
      }
    }
    return result;
  }
  return shuffleQuestions(ALL_QUESTIONS).slice(0, rounds);
}

function getAlivePlayers(room: InternalRoom): InternalPlayer[] {
  return Array.from(room.players.values()).filter((p) => !p.eliminated);
}

function serializeRoom(room: InternalRoom): MultiplayerRoomState {
  const activeQuestion =
    (room.status === 'question' || room.status === 'reveal') && room.currentRound >= 1
      ? room.questions[room.currentRound - 1] ?? null
      : null;

  const sortedPlayers = Array.from(room.players.values())
    .map((p) => ({
      id: p.id,
      name: p.name,
      photoUrl: p.photoUrl,
      score: p.score,
      streak: p.streak,
      ready: p.ready,
      isHost: p.isHost,
      connected: p.connected,
      answeredCurrent: p.answeredCurrent,
      lastAnswerCorrect: p.lastAnswerCorrect,
      lastAnswerPoints: p.lastAnswerPoints,
      doubleActive: p.doubleActive,
      pvpRating: p.pvpRating ?? 1000,
      equippedFrame: p.equippedFrame ?? 'default',
      clanTag: p.clanTag ?? '',
      isBot: Boolean(p.isBot),
      eliminated: Boolean(p.eliminated),
      eliminatedRound: p.eliminatedRound ?? null,
      team: p.team,
    }))
    .sort((a, b) => {
      if (room.mode === 'royale') {
        if (Boolean(a.eliminated) !== Boolean(b.eliminated)) {
          return a.eliminated ? 1 : -1;
        }
        if ((b.eliminatedRound ?? 99) !== (a.eliminatedRound ?? 99)) {
          return (b.eliminatedRound ?? 99) - (a.eliminatedRound ?? 99);
        }
      }
      return b.score - a.score;
    });

  const teamScores =
    room.mode === 'team'
      ? sortedPlayers.reduce(
          (acc, p) => {
            if (p.team === 'blue') acc.blue += p.score;
            else acc.gold += p.score;
            return acc;
          },
          { gold: 0, blue: 0 }
        )
      : undefined;

  const answerDistribution: [number, number, number, number] = [0, 0, 0, 0];
  if (room.status === 'reveal' || room.hostControlled) {
    for (const p of room.players.values()) {
      if (room.hostControlled && p.id === room.hostId) continue;
      if (p.answerIndex !== null && p.answerIndex >= 0 && p.answerIndex <= 3) {
        answerDistribution[p.answerIndex] += 1;
      }
    }
  }

  return {
    code: room.code,
    mode: room.mode,
    isPublic: room.isPublic,
    isRanked: Boolean(room.isRanked),
    hostControlled: Boolean(room.hostControlled),
    deckTitle: room.deckTitle,
    answerDistribution,
    potGold: room.potGold,
    aliveCount: sortedPlayers.filter((p) => !p.eliminated).length,
    suddenSaveNotice: room.suddenSaveNotice,
    teamScores,
    hostId: room.hostId,
    status: room.status,
    totalRounds: room.totalRounds,
    currentRound: room.currentRound,
    lang: room.lang,
    packId: room.packId,
    players: sortedPlayers,
    spectators: Array.from(room.spectators.values()).map((s) => ({
      id: s.id,
      name: s.name,
    })),
    spectatorCount: room.spectators.size,
    currentQuestion: activeQuestion
      ? {
          id: activeQuestion.id,
          category: activeQuestion.category,
          difficulty: activeQuestion.difficulty,
          text: activeQuestion.text,
          options: activeQuestion.options,
          hint: activeQuestion.hint,
          visual: activeQuestion.visual,
        }
      : null,
    revealData:
      room.status === 'reveal' && activeQuestion
        ? {
            correctIndex: activeQuestion.correctIndex,
            explanation: activeQuestion.explanation,
          }
        : null,
    roundEndsAt: room.roundEndsAt,
    serverNow: Date.now(),
  };
}

function broadcastRoom(room: InternalRoom): void {
  const payload = JSON.stringify({ type: 'room:state', room: serializeRoom(room) });
  for (const player of room.players.values()) {
    if (player.socket && player.socket.readyState === WebSocket.OPEN) {
      player.socket.send(payload);
    }
  }
  for (const spec of room.spectators.values()) {
    if (spec.socket.readyState === WebSocket.OPEN) {
      spec.socket.send(payload);
    }
  }
}

function broadcastEmote(
  room: InternalRoom,
  sender: { id: string; name: string },
  emoteId: EmoteId
): void {
  const payload = JSON.stringify({
    type: 'room:emote',
    emote: {
      id: `${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`,
      playerId: sender.id,
      playerName: sender.name,
      emoteId,
      sentAt: Date.now(),
    },
  });
  for (const p of room.players.values()) {
    if (p.socket && p.socket.readyState === WebSocket.OPEN) {
      p.socket.send(payload);
    }
  }
  for (const s of room.spectators.values()) {
    if (s.socket.readyState === WebSocket.OPEN) {
      s.socket.send(payload);
    }
  }
}

function broadcastChat(
  room: InternalRoom,
  sender: { id: string; name: string },
  chatId: QuickChatId,
  team?: TeamSide
): void {
  const payload = JSON.stringify({
    type: 'room:chat',
    chat: {
      id: `${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`,
      playerId: sender.id,
      playerName: sender.name,
      chatId,
      team,
      sentAt: Date.now(),
    },
  });
  for (const p of room.players.values()) {
    if (p.socket && p.socket.readyState === WebSocket.OPEN) {
      p.socket.send(payload);
    }
  }
  for (const s of room.spectators.values()) {
    if (s.socket.readyState === WebSocket.OPEN) {
      s.socket.send(payload);
    }
  }
}

function sendError(ws: WebSocket, message: string): void {
  if (ws.readyState === WebSocket.OPEN) {
    ws.send(JSON.stringify({ type: 'room:error', message }));
  }
}

function clearRoomTimers(room: InternalRoom): void {
  if (room.roundTimer) {
    clearTimeout(room.roundTimer);
    room.roundTimer = null;
  }
  if (room.revealTimer) {
    clearTimeout(room.revealTimer);
    room.revealTimer = null;
  }
  for (const t of room.botTimers) {
    clearTimeout(t);
  }
  room.botTimers = [];
}

function fillRoyaleBots(room: InternalRoom): void {
  const shuffledBots = [...ROYALE_BOT_ROSTER].sort(() => Math.random() - 0.5);
  let idx = 0;
  while (room.players.size < MAX_PLAYERS_ROYALE && idx < shuffledBots.length) {
    const bot = shuffledBots[idx++];
    const botId = `bot_${room.code}_${idx}`;
    room.players.set(botId, {
      id: botId,
      name: bot.name,
      photoUrl: '',
      score: 0,
      streak: 0,
      ready: true,
      isHost: false,
      connected: true,
      answeredCurrent: false,
      lastAnswerCorrect: null,
      lastAnswerPoints: 0,
      doubleActive: false,
      pvpRating: bot.rating,
      equippedFrame: bot.frame,
      clanTag: bot.tag,
      isBot: true,
      eliminated: false,
      eliminatedRound: null,
      socket: null,
      answerIndex: null,
      answeredAt: null,
      lastEmoteAt: 0,
    });
  }
}

function pickBalancedTeam(room: InternalRoom): TeamSide {
  let gold = 0;
  let blue = 0;
  for (const p of room.players.values()) {
    if (p.team === 'blue') blue++;
    else gold++;
  }
  return gold <= blue ? 'gold' : 'blue';
}

function fillTeamBots(room: InternalRoom): void {
  const shuffledBots = [...ROYALE_BOT_ROSTER].sort(() => Math.random() - 0.5);
  let idx = 0;
  while (room.players.size < MAX_PLAYERS_TEAM && idx < shuffledBots.length) {
    const bot = shuffledBots[idx++];
    const botId = `tbot_${room.code}_${idx}`;
    const team = pickBalancedTeam(room);
    room.players.set(botId, {
      id: botId,
      name: bot.name,
      photoUrl: '',
      score: 0,
      streak: 0,
      ready: true,
      isHost: false,
      connected: true,
      answeredCurrent: false,
      lastAnswerCorrect: null,
      lastAnswerPoints: 0,
      doubleActive: false,
      pvpRating: bot.rating,
      equippedFrame: bot.frame,
      clanTag: bot.tag,
      isBot: true,
      eliminated: false,
      eliminatedRound: null,
      team,
      socket: null,
      answerIndex: null,
      answeredAt: null,
      lastEmoteAt: 0,
    });
  }
}

function scheduleRoyaleBots(room: InternalRoom, question: Question, roundDurationMs: number): void {
  const accuracy =
    question.difficulty === 1 ? 0.82 : question.difficulty === 2 ? 0.66 : 0.48;

  for (const player of room.players.values()) {
    if (!player.isBot || player.eliminated) continue;
    const delayMs = 2200 + Math.floor(Math.random() * (roundDurationMs - 4500));
    const timer = setTimeout(() => {
      if (room.status !== 'question' || player.answeredCurrent || player.eliminated) return;
      const isRight = Math.random() < accuracy;
      let chosen = question.correctIndex;
      if (!isRight) {
        const wrongs = [0, 1, 2, 3].filter((i) => i !== question.correctIndex);
        chosen = wrongs[Math.floor(Math.random() * wrongs.length)] as 0 | 1 | 2 | 3;
      }
      player.answerIndex = chosen;
      player.answeredAt = Date.now();
      player.answeredCurrent = true;
      broadcastRoom(room);

      const activeAlive = Array.from(room.players.values()).filter(
        (p) => p.connected && !p.eliminated
      );
      if (activeAlive.length > 0 && activeAlive.every((p) => p.answeredCurrent)) {
        revealCurrentRound(room);
      }
    }, delayMs);
    room.botTimers.push(timer);
  }
}

function advanceToNextRound(room: InternalRoom): void {
  clearRoomTimers(room);
  room.suddenSaveNotice = false;

  if (room.mode === 'royale' && room.currentRound >= 1 && getAlivePlayers(room).length <= 1) {
    room.status = 'finished';
    room.roundEndsAt = null;
    broadcastRoom(room);
    return;
  }

  if (room.currentRound >= room.totalRounds) {
    room.status = 'finished';
    room.roundEndsAt = null;
    broadcastRoom(room);
    return;
  }

  room.currentRound += 1;
  room.status = 'question';
  const durationMs =
    room.mode === 'royale'
      ? ROYALE_ROUND_DURATION_MS
      : room.mode === 'host'
        ? HOST_ROUND_DURATION_MS
        : ROUND_DURATION_MS;
  room.roundEndsAt = Date.now() + durationMs;

  for (const player of room.players.values()) {
    player.answeredCurrent = false;
    player.answerIndex = null;
    player.answeredAt = null;
    player.lastAnswerCorrect = null;
    player.lastAnswerPoints = 0;
  }

  broadcastRoom(room);

  const q = room.questions[room.currentRound - 1];
  if ((room.mode === 'royale' || room.mode === 'team') && q) {
    scheduleRoyaleBots(room, q, durationMs);
  }

  room.roundTimer = setTimeout(() => {
    revealCurrentRound(room);
  }, durationMs);
}

function revealCurrentRound(room: InternalRoom): void {
  if (room.status !== 'question') return;
  clearRoomTimers(room);
  const question = room.questions[room.currentRound - 1];
  if (!question) {
    room.status = 'finished';
    broadcastRoom(room);
    return;
  }

  const endAt = room.roundEndsAt ?? Date.now();
  const durationMs =
    room.mode === 'royale'
      ? ROYALE_ROUND_DURATION_MS
      : room.mode === 'host'
        ? HOST_ROUND_DURATION_MS
        : ROUND_DURATION_MS;
  const basePoints = question.difficulty === 1 ? 1000 : question.difficulty === 2 ? 2000 : 3500;

  if (room.mode === 'royale') {
    const aliveBefore = getAlivePlayers(room);
    const correctAlive = aliveBefore.filter((p) => p.answerIndex === question.correctIndex);
    const allMissed = aliveBefore.length > 1 && correctAlive.length === 0;
    room.suddenSaveNotice = allMissed;

    for (const player of aliveBefore) {
      if (player.answerIndex === question.correctIndex) {
        const remainingMs = Math.max(0, endAt - (player.answeredAt ?? endAt));
        const speedBonus = Math.round((remainingMs / durationMs) * 600);
        const streakBonus = player.streak * 200;
        const multiplier = player.doubleActive ? 2 : 1;
        const gained = (basePoints + speedBonus + streakBonus) * multiplier;
        player.score += gained;
        player.streak += 1;
        player.lastAnswerCorrect = true;
        player.lastAnswerPoints = gained;
      } else {
        player.streak = 0;
        player.lastAnswerCorrect = false;
        player.lastAnswerPoints = 0;
        if (!allMissed) {
          player.eliminated = true;
          player.eliminatedRound = room.currentRound;
        }
      }
      player.doubleActive = false;
    }
  } else {
    for (const player of room.players.values()) {
      if (room.hostControlled && player.id === room.hostId) {
        continue;
      }
      if (player.answerIndex === question.correctIndex) {
        const remainingMs = Math.max(0, endAt - (player.answeredAt ?? endAt));
        const speedBonus = Math.round((remainingMs / durationMs) * 600);
        const streakBonus = player.streak * 200;
        const multiplier = player.doubleActive ? 2 : 1;
        const gained = (basePoints + speedBonus + streakBonus) * multiplier;
        player.score += gained;
        player.streak += 1;
        player.lastAnswerCorrect = true;
        player.lastAnswerPoints = gained;
      } else {
        player.streak = 0;
        player.lastAnswerCorrect = false;
        player.lastAnswerPoints = 0;
      }
      player.doubleActive = false;
    }
  }

  room.status = 'reveal';
  room.roundEndsAt = room.hostControlled ? null : Date.now() + REVEAL_DURATION_MS;
  broadcastRoom(room);

  if (!room.hostControlled) {
    room.revealTimer = setTimeout(() => {
      advanceToNextRound(room);
    }, REVEAL_DURATION_MS);
  }
}

function removePlayerFromRoom(ws: WebSocket): void {
  const meta = socketMeta.get(ws);
  if (!meta) return;
  socketMeta.delete(ws);

  const room = rooms.get(meta.roomCode);
  if (!room) return;

  if (meta.isSpectator) {
    room.spectators.delete(meta.playerId);
    broadcastRoom(room);
    return;
  }

  const player = room.players.get(meta.playerId);
  if (!player) return;

  if (room.status === 'waiting') {
    room.players.delete(meta.playerId);
  } else {
    player.connected = false;
    player.socket = null;
  }

  const connectedHumans = Array.from(room.players.values()).filter(
    (p) => p.connected && !p.isBot
  );
  if (connectedHumans.length === 0) {
    clearRoomTimers(room);
    rooms.delete(room.code);
    return;
  }

  if (room.hostId === meta.playerId) {
    const nextHost = connectedHumans[0];
    room.hostId = nextHost.id;
    for (const p of room.players.values()) {
      p.isHost = p.id === nextHost.id;
    }
  }

  broadcastRoom(room);
}

function getNextSundayMidnightIso(): string {
  const now = new Date();
  const daysUntilSunday = (7 - now.getUTCDay()) % 7 || 7;
  const next = new Date(
    Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() + daysUntilSunday, 0, 0, 0)
  );
  return next.toISOString();
}

function createIpRateLimiter(
  maxRequests: number,
  windowMs: number
): express.RequestHandler {
  const hits = new Map<string, number[]>();
  const timer = setInterval(() => {
    const cutoff = Date.now() - windowMs;
    for (const [ip, timestamps] of hits.entries()) {
      const kept = timestamps.filter((t) => t > cutoff);
      if (kept.length === 0) {
        hits.delete(ip);
      } else {
        hits.set(ip, kept);
      }
    }
  }, Math.max(windowMs, 60_000));
  if (typeof timer.unref === 'function') timer.unref();

  return (req, res, next) => {
    const rawForwarded = req.headers['x-forwarded-for'];
    const forwardedIp =
      typeof rawForwarded === 'string'
        ? rawForwarded.split(',')[0]?.trim()
        : Array.isArray(rawForwarded)
          ? rawForwarded[0]?.trim()
          : '';
    const clientIp = forwardedIp || req.ip || req.socket.remoteAddress || 'unknown';
    const now = Date.now();
    const cutoff = now - windowMs;
    const recent = (hits.get(clientIp) ?? []).filter((t) => t > cutoff);
    if (recent.length >= maxRequests) {
      const retryAfterSec = Math.max(1, Math.ceil((recent[0] + windowMs - now) / 1000));
      res.setHeader('Retry-After', String(retryAfterSec));
      res.status(429).json({
        error: 'Too many requests. Please wait a moment before trying again.',
        retryAfterSec,
      });
      return;
    }
    recent.push(now);
    hits.set(clientIp, recent);
    next();
  };
}

async function startServer() {
  const app = express();
  app.disable('x-powered-by');
  app.use((_req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    res.setHeader('Permissions-Policy', 'camera=(), geolocation=()');
    res.setHeader('X-DNS-Prefetch-Control', 'off');
    next();
  });
  app.use(express.json({ limit: '512kb' }));

  const aiRateLimiter = createIpRateLimiter(15, 60_000);
  const ttsRateLimiter = createIpRateLimiter(45, 60_000);
  const writeRateLimiter = createIpRateLimiter(30, 60_000);

  // Server-side LRU cache for MC Voice WAV responses (saves Gemini quota & speeds up classroom/repeat reads)
  const ttsAudioCache = new Map<string, { audioBase64: string; expiresAt: number }>();
  const TTS_CACHE_MAX_ENTRIES = 250;
  const TTS_CACHE_TTL_MS = 6 * 60 * 60 * 1000;

  app.use('/api/ai', (req, res, next) => {
    if (req.path === '/tts') {
      ttsRateLimiter(req, res, next);
      return;
    }
    aiRateLimiter(req, res, next);
  });

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true, activeRooms: rooms.size, sharedDecks: sharedDecksStore.size });
  });

  app.get('/api/packs', (_req, res) => {
    res.json({
      currentWeek: 77,
      nextDropIso: getNextSundayMidnightIso(),
      packs: QUESTION_PACKS_META,
    });
  });

  app.get('/api/packs/:packId', (req, res) => {
    const packId = req.params.packId;
    const meta = QUESTION_PACKS_META.find((p) => p.id === packId);
    if (!meta) {
      res.status(404).json({ error: 'Pack not found' });
      return;
    }
    const questions = ALL_QUESTIONS.filter((q) => q.packId === packId);
    res.json({ ...meta, questions });
  });

  app.get('/api/daily', (_req, res) => {
    const dateKey = new Date().toISOString().slice(0, 10);
    const questions = buildDaily15QuestionRun(dateKey);
    res.json({
      dateKey,
      questions,
      bonusGold: 300,
    });
  });

  app.post('/api/ai/generate-pack', async (req, res) => {
    try {
      const body = (req.body ?? {}) as { topic?: unknown; lang?: unknown };
      const topic = sanitizeText(body.topic, 80, '');
      const lang = sanitizeLang(body.lang);
      if (topic.length < 2) {
        res.status(400).json({ error: 'Please enter a valid topic (at least 2 characters).' });
        return;
      }
      const pack = await generateAiTopicPack(topic, lang);
      res.json({ pack });
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to generate AI question pack.';
      console.error('AI pack generation error:', message);
      res.status(500).json({ error: message });
    }
  });

  app.post('/api/ai/explain', async (req, res) => {
    try {
      const body = (req.body ?? {}) as {
        questionText?: unknown;
        options?: unknown;
        correctIndex?: unknown;
        lang?: unknown;
      };
      const questionText = sanitizeText(body.questionText, 300, '');
      const options = Array.isArray(body.options)
        ? body.options.slice(0, 4).map((o) => sanitizeText(o, 120, ''))
        : [];
      const correctIndex = Number(body.correctIndex);
      const lang = sanitizeLang(body.lang);
      if (!questionText || options.length < 2) {
        res.status(400).json({ error: 'Invalid question payload.' });
        return;
      }
      const explanation = await explainQuestionWithAi({
        questionText,
        options,
        correctIndex: Number.isInteger(correctIndex) ? correctIndex : 0,
        lang,
      });
      res.json({ explanation });
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to explain question with AI.';
      console.error('AI explain error:', message);
      res.status(500).json({ error: message });
    }
  });

  const handleNotesToQuiz = async (req: express.Request, res: express.Response) => {
    try {
      const body = (req.body ?? {}) as {
        notes?: unknown;
        title?: unknown;
        lang?: unknown;
        count?: unknown;
      };
      const notes = typeof body.notes === 'string' ? body.notes.trim().slice(0, 16000) : '';
      const title = sanitizeText(body.title, 70, '');
      const lang = sanitizeLang(body.lang);
      const rawCount = Number(body.count);
      const count: 5 | 10 | 15 = rawCount === 5 ? 5 : rawCount === 10 ? 10 : 15;
      if (notes.length < 40) {
        res.status(400).json({ error: 'Please paste at least 40 characters of notes.' });
        return;
      }
      const pack = await generateAiPackFromNotes(notes, title, lang, count);
      res.json({ pack });
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to generate pack from notes.';
      console.error('AI notes-to-quiz error:', message);
      res.status(502).json({ error: message });
    }
  };

  app.post('/api/ai/generate-from-notes', handleNotesToQuiz);
  app.post('/api/ai/notes-to-quiz', handleNotesToQuiz);

  app.post('/api/ai/study-coach', async (req, res) => {
    try {
      const body = (req.body ?? {}) as {
        weakCategories?: unknown;
        recentMistakes?: unknown;
        lang?: unknown;
      };
      const lang = sanitizeLang(body.lang);
      const weakCategories = Array.isArray(body.weakCategories)
        ? body.weakCategories.slice(0, 6).map((item: unknown) => {
            const rec = (item ?? {}) as Record<string, unknown>;
            return {
              category: sanitizeCategory(rec.category),
              accuracy: Math.max(0, Math.min(100, Math.round(Number(rec.accuracy) || 0))),
              total: Math.max(0, Math.round(Number(rec.total) || 0)),
            };
          })
        : [];
      const recentMistakes = Array.isArray(body.recentMistakes)
        ? body.recentMistakes.slice(0, 10).map((item: unknown) => {
            const rec = (item ?? {}) as Record<string, unknown>;
            return {
              questionText: sanitizeText(rec.questionText, 180, ''),
              category: sanitizeCategory(rec.category),
              correctAnswer: sanitizeText(rec.correctAnswer, 100, ''),
            };
          }).filter((m) => m.questionText.length > 0)
        : [];
      const coach = await generateAiStudyCoach({ weakCategories, recentMistakes, lang });
      res.json({ coach });
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to generate AI Study Coach analysis.';
      console.error('AI study coach error:', message);
      res.status(500).json({ error: message });
    }
  });

  app.post('/api/ai/tts', async (req, res) => {
    try {
      const body = (req.body ?? {}) as { text?: unknown; lang?: unknown; persona?: unknown };
      const text = typeof body.text === 'string' ? body.text.trim().slice(0, 900) : '';
      const lang = sanitizeLang(body.lang);
      const persona: McPersona =
        body.persona === 'playful' || body.persona === 'dramatic' ? body.persona : 'formal';
      if (!text) {
        res.status(400).json({ error: 'Text is required for TTS.' });
        return;
      }

      const cacheKey = `${lang}|${persona}|${text}`;
      const now = Date.now();
      const cached = ttsAudioCache.get(cacheKey);
      if (cached && cached.expiresAt > now) {
        // Refresh LRU order
        ttsAudioCache.delete(cacheKey);
        ttsAudioCache.set(cacheKey, cached);
        res.setHeader('X-TTS-Cache', 'HIT');
        res.json({ audioBase64: cached.audioBase64, mimeType: 'audio/wav' });
        return;
      }
      if (cached) {
        ttsAudioCache.delete(cacheKey);
      }

      const audioBase64 = await synthesizeMcSpeech(text, lang, persona);
      if (ttsAudioCache.size >= TTS_CACHE_MAX_ENTRIES) {
        const oldestKey = ttsAudioCache.keys().next().value;
        if (oldestKey) ttsAudioCache.delete(oldestKey);
      }
      ttsAudioCache.set(cacheKey, { audioBase64, expiresAt: now + TTS_CACHE_TTL_MS });
      res.setHeader('X-TTS-Cache', 'MISS');
      res.json({ audioBase64, mimeType: 'audio/wav' });
    } catch (err) {
      if (err instanceof TtsQuotaError) {
        res.setHeader('Retry-After', String(err.retryAfterSec));
        res.status(429).json({
          error: err.message,
          code: 'TTS_QUOTA_EXHAUSTED',
          retryAfterSec: err.retryAfterSec,
          isDailyLimit: err.isDailyLimit,
        });
        return;
      }
      const message = err instanceof Error ? err.message : 'Failed to synthesize speech.';
      console.error('AI TTS error:', message);
      res.status(500).json({ error: message });
    }
  });

  app.post('/api/ai/phone-expert', async (req, res) => {
    try {
      const body = (req.body ?? {}) as {
        questionText?: unknown;
        options?: unknown;
        correctIndex?: unknown;
        category?: unknown;
        difficulty?: unknown;
        eliminatedIndices?: unknown;
        lang?: unknown;
      };
      const questionText = sanitizeText(body.questionText, 300, '');
      const options = Array.isArray(body.options)
        ? body.options.slice(0, 4).map((o) => sanitizeText(o, 120, ''))
        : [];
      const correctIndex = Number(body.correctIndex);
      const category = sanitizeCategory(body.category);
      const rawDiff = Number(body.difficulty);
      const difficulty: DifficultyTier = rawDiff === 3 ? 3 : rawDiff === 2 ? 2 : 1;
      const eliminatedIndices = Array.isArray(body.eliminatedIndices)
        ? body.eliminatedIndices.filter((n): n is number => Number.isInteger(n) && n >= 0 && n <= 3)
        : [];
      const lang = sanitizeLang(body.lang);

      if (!questionText || options.length < 2) {
        res.status(400).json({ error: 'Invalid question payload for phone expert.' });
        return;
      }

      const expert = await generatePhoneExpertCall({
        questionText,
        options,
        correctIndex: Number.isInteger(correctIndex) ? correctIndex : 0,
        category,
        difficulty,
        eliminatedIndices,
        lang,
      });
      res.json({ expert });
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to reach studio expert.';
      console.error('AI phone expert error:', message);
      res.status(500).json({ error: message });
    }
  });

  // --- Ghost Challenge Async Duel Registry ---
  app.post('/api/ghosts', writeRateLimiter, (req, res) => {
    const body = (req.body ?? {}) as {
      creatorName?: unknown;
      creatorClanTag?: unknown;
      lang?: unknown;
      questionIds?: unknown;
      steps?: unknown;
      finalPrize?: unknown;
      prizeAmount?: unknown;
      levelReached?: unknown;
    };

    const questionIds = Array.isArray(body.questionIds)
      ? body.questionIds.filter((id): id is string => typeof id === 'string').slice(0, 15)
      : [];
    const rawSteps = Array.isArray(body.steps) ? body.steps.slice(0, 15) : [];

    if (questionIds.length < 1 || rawSteps.length < 1) {
      res.status(400).json({ error: 'Ghost run requires at least 1 recorded question.' });
      return;
    }

    const steps: GhostStepRecord[] = rawSteps.map((s: unknown, idx: number) => {
      const item = (s ?? {}) as Record<string, unknown>;
      return {
        questionId: typeof item.questionId === 'string' ? item.questionId : questionIds[idx] || '',
        correct: Boolean(item.correct),
        elapsedSec: Math.max(0.2, Math.min(60, Number(item.elapsedSec) || 5)),
        cumulativeScore: Math.max(0, Math.round(Number(item.cumulativeScore) || 0)),
      };
    });

    const code = generateRoomCode('GH');
    const ghost: GhostChallengeRun = {
      code,
      creatorName: sanitizeText(body.creatorName, 36, 'Challenger'),
      creatorClanTag: sanitizeClanTag(body.creatorClanTag),
      mode: 'solo',
      questionIds,
      steps,
      prizeAmount: Math.max(0, Math.round(Number(body.prizeAmount ?? body.finalPrize) || 0)),
      levelReached: Math.max(0, Math.min(15, Math.round(Number(body.levelReached) || 0))),
      createdAt: new Date().toISOString(),
    };

    if (ghostChallengesStore.size >= 300) {
      const oldest = ghostChallengesStore.keys().next().value;
      if (oldest) ghostChallengesStore.delete(oldest);
    }
    ghostChallengesStore.set(code, ghost);
    persistGhostsToDisk();
    res.json({ ghost });
  });

  app.get('/api/ghosts/:code', (req, res) => {
    const code = String(req.params.code || '').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 10);
    const ghost = ghostChallengesStore.get(code);
    if (!ghost) {
      res.status(404).json({ error: 'Ghost challenge not found or expired.' });
      return;
    }
    res.json({ ghost });
  });

  // --- Quiz Studio & Community Shared Decks Registry ---
  app.get('/api/shared-decks', (req, res) => {
    const catFilter = typeof req.query.category === 'string' ? req.query.category.toLowerCase() : 'all';
    const qFilter = typeof req.query.q === 'string' ? req.query.q.trim().toLowerCase() : '';

    const summaries: CommunityDeckSummary[] = [];
    for (const [shareCode, entry] of sharedDecksStore.entries()) {
      if (catFilter !== 'all' && entry.pack.accentTag !== catFilter) continue;
      if (qFilter) {
        const hay = `${entry.pack.title.vi} ${entry.pack.title.en} ${entry.authorName} ${shareCode}`.toLowerCase();
        if (!hay.includes(qFilter)) continue;
      }
      summaries.push({
        shareCode,
        title: entry.pack.title,
        description: entry.pack.description,
        accentTag: entry.pack.accentTag,
        questionCount: entry.pack.questionCount,
        authorName: entry.authorName,
        likes: entry.likes,
        createdAt: entry.createdAt,
        isFeatured: entry.isFeatured,
      });
    }

    summaries.sort((a, b) => b.likes - a.likes || b.createdAt.localeCompare(a.createdAt));
    res.json({ decks: summaries.slice(0, 40) });
  });

  app.post('/api/shared-decks/:code/like', writeRateLimiter, (req, res) => {
    const code = String(req.params.code || '').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 10);
    const entry = sharedDecksStore.get(code);
    if (!entry) {
      res.status(404).json({ error: 'Shared deck not found.' });
      return;
    }
    entry.likes += 1;
    if (!entry.isFeatured) persistSharedDecksToDisk();
    res.json({ shareCode: code, likes: entry.likes });
  });

  app.post('/api/shared-decks', writeRateLimiter, (req, res) => {
    const body = (req.body ?? {}) as {
      pack?: QuestionPackFull;
      requestedCode?: unknown;
      authorName?: unknown;
    };
    const incomingPack = body.pack;
    if (!incomingPack || !Array.isArray(incomingPack.questions) || incomingPack.questions.length < 5) {
      res.status(400).json({ error: 'Deck must contain between 5 and 30 valid questions.' });
      return;
    }

    const reqCode =
      typeof body.requestedCode === 'string'
        ? body.requestedCode.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 8)
        : '';
    const shareCode =
      reqCode.length >= 4 && !sharedDecksStore.has(reqCode) ? reqCode : generateRoomCode('QZ');

    const cleanQuestions = incomingPack.questions.slice(0, 30).map((q, idx) => ({
      ...q,
      id: `studio-${shareCode.toLowerCase()}-q${idx + 1}`,
      packId: `studio-${shareCode.toLowerCase()}`,
      category: sanitizeCategory(q.category),
      difficulty: (q.difficulty === 1 || q.difficulty === 2 || q.difficulty === 3 ? q.difficulty : idx < 5 ? 1 : idx < 10 ? 2 : 3) as 1 | 2 | 3,
      correctIndex: (Number.isInteger(q.correctIndex) && q.correctIndex >= 0 && q.correctIndex <= 3 ? q.correctIndex : 0) as 0 | 1 | 2 | 3,
    }));

    const storedPack: QuestionPackFull = {
      ...incomingPack,
      id: `studio-${shareCode.toLowerCase()}`,
      isCore: false,
      isNew: true,
      isStudio: true,
      shareCode,
      accentTag: sanitizeCategory(incomingPack.accentTag),
      questionCount: cleanQuestions.length,
      sizeKb: Math.max(6, Math.round(JSON.stringify(cleanQuestions).length / 1024)),
      releasedAt: new Date().toISOString().slice(0, 10),
      questions: cleanQuestions,
    };

    if (sharedDecksStore.size >= 200) {
      const firstKey = sharedDecksStore.keys().next().value;
      if (firstKey) sharedDecksStore.delete(firstKey);
    }
    const authorName = sanitizeText(body.authorName, 36, 'Quiz Creator');
    sharedDecksStore.set(shareCode, {
      pack: storedPack,
      authorName,
      likes: 1,
      isFeatured: false,
      createdAt: new Date().toISOString(),
    });
    persistSharedDecksToDisk();
    res.json({ shareCode, pack: storedPack });
  });

  app.get('/api/shared-decks/:code', (req, res) => {
    const code = String(req.params.code || '').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 10);
    const entry = sharedDecksStore.get(code);
    if (!entry) {
      res.status(404).json({ error: 'Shared deck code not found.' });
      return;
    }
    res.json({ pack: entry.pack, authorName: entry.authorName, likes: entry.likes });
  });

  app.get('/api/rooms', (_req, res) => {
    const publicList: PublicRoomSummary[] = [];
    for (const room of rooms.values()) {
      if (room.isPublic && room.status !== 'finished') {
        const host = room.players.get(room.hostId);
        publicList.push({
          code: room.code,
          mode: room.mode,
          deckTitle: room.deckTitle,
          hostName: host?.name ?? 'Host',
          playerCount: Array.from(room.players.values()).filter((p) => p.connected).length,
          maxPlayers:
            room.mode === 'royale'
              ? MAX_PLAYERS_ROYALE
              : room.mode === 'team'
                ? MAX_PLAYERS_TEAM
                : room.mode === 'host'
                  ? MAX_PLAYERS_HOST
                  : MAX_PLAYERS_CLASSIC,
          spectatorCount: room.spectators.size,
          totalRounds: room.totalRounds,
          lang: room.lang,
          status: room.status,
        });
      }
    }
    res.json({ rooms: publicList, queueSize: quickMatchQueue.length });
  });

  const server = http.createServer(app);
  const wss = new WebSocketServer({ noServer: true, maxPayload: 32 * 1024 });

  server.on('upgrade', (request, socket, head) => {
    const pathname = new URL(request.url || '/', 'http://localhost').pathname;
    if (pathname === '/ws') {
      wss.handleUpgrade(request, socket, head, (ws) => {
        wss.emit('connection', ws, request);
      });
    }
  });

  wss.on('connection', (ws) => {
    ws.on('message', (raw) => {
      let msg: Record<string, unknown>;
      try {
        msg = JSON.parse(String(raw)) as Record<string, unknown>;
      } catch {
        sendError(ws, 'Invalid message format');
        return;
      }

      const type = msg.type;

      if (type === 'start_instant_royale') {
        removeFromQuickQueue(ws, true);
        removePlayerFromRoom(ws);
        const playerId = sanitizeText(msg.playerId, 64, `guest_${Math.random().toString(36).slice(2, 9)}`);
        const playerName = sanitizeText(msg.playerName, 40, 'Challenger');
        const photoUrl = sanitizeText(msg.photoUrl, 400, '');
        const pvpRating = sanitizeRating(msg.pvpRating);
        const equippedFrame = sanitizeFrame(msg.equippedFrame);
        const clanTag = sanitizeClanTag(msg.clanTag);
        const lang = sanitizeLang(msg.lang);

        const code = generateRoomCode('BR');
        const humanPlayer: InternalPlayer = {
          id: playerId,
          name: playerName,
          photoUrl,
          score: 0,
          streak: 0,
          ready: true,
          isHost: true,
          connected: true,
          answeredCurrent: false,
          lastAnswerCorrect: null,
          lastAnswerPoints: 0,
          doubleActive: false,
          pvpRating,
          equippedFrame,
          clanTag,
          isBot: false,
          eliminated: false,
          eliminatedRound: null,
          socket: ws,
          answerIndex: null,
          answeredAt: null,
          lastEmoteAt: 0,
        };

        const royaleRoom: InternalRoom = {
          code,
          mode: 'royale',
          isPublic: false,
          isRanked: false,
          potGold: 500,
          suddenSaveNotice: false,
          hostId: playerId,
          status: 'waiting',
          totalRounds: 12,
          currentRound: 0,
          lang,
          packId: 'all',
          questions: selectMatchQuestions('all', 12),
          players: new Map([[playerId, humanPlayer]]),
          spectators: new Map(),
          roundEndsAt: null,
          roundTimer: null,
          revealTimer: null,
          botTimers: [],
          createdAt: Date.now(),
        };

        fillRoyaleBots(royaleRoom);
        rooms.set(code, royaleRoom);
        socketMeta.set(ws, { roomCode: code, playerId });
        advanceToNextRound(royaleRoom);
        return;
      }

      if (type === 'start_instant_team') {
        removeFromQuickQueue(ws, true);
        removePlayerFromRoom(ws);
        const playerId = sanitizeText(msg.playerId, 64, `guest_${Math.random().toString(36).slice(2, 9)}`);
        const playerName = sanitizeText(msg.playerName, 40, 'Challenger');
        const photoUrl = sanitizeText(msg.photoUrl, 400, '');
        const pvpRating = sanitizeRating(msg.pvpRating);
        const equippedFrame = sanitizeFrame(msg.equippedFrame);
        const clanTag = sanitizeClanTag(msg.clanTag);
        const lang = sanitizeLang(msg.lang);

        const code = generateRoomCode('TM');
        const humanPlayer: InternalPlayer = {
          id: playerId,
          name: playerName,
          photoUrl,
          score: 0,
          streak: 0,
          ready: true,
          isHost: true,
          connected: true,
          answeredCurrent: false,
          lastAnswerCorrect: null,
          lastAnswerPoints: 0,
          doubleActive: false,
          pvpRating,
          equippedFrame,
          clanTag,
          isBot: false,
          eliminated: false,
          eliminatedRound: null,
          team: 'gold',
          socket: ws,
          answerIndex: null,
          answeredAt: null,
          lastEmoteAt: 0,
        };

        const teamRoom: InternalRoom = {
          code,
          mode: 'team',
          isPublic: false,
          isRanked: false,
          potGold: 320,
          suddenSaveNotice: false,
          hostId: playerId,
          status: 'waiting',
          totalRounds: 8,
          currentRound: 0,
          lang,
          packId: 'all',
          questions: selectMatchQuestions('all', 8),
          players: new Map([[playerId, humanPlayer]]),
          spectators: new Map(),
          roundEndsAt: null,
          roundTimer: null,
          revealTimer: null,
          botTimers: [],
          createdAt: Date.now(),
        };

        fillTeamBots(teamRoom);
        rooms.set(code, teamRoom);
        socketMeta.set(ws, { roomCode: code, playerId });
        advanceToNextRound(teamRoom);
        return;
      }

      if (type === 'join_quick_match') {
        removePlayerFromRoom(ws);
        removeFromQuickQueue(ws, false);
        const playerId = sanitizeText(msg.playerId, 64, `guest_${Math.random().toString(36).slice(2, 9)}`);
        const playerName = sanitizeText(msg.playerName, 40, 'Challenger');
        const photoUrl = sanitizeText(msg.photoUrl, 400, '');
        const pvpRating = sanitizeRating(msg.pvpRating);
        const equippedFrame = sanitizeFrame(msg.equippedFrame);
        const clanTag = sanitizeClanTag(msg.clanTag);
        const lang = sanitizeLang(msg.lang);

        for (let i = quickMatchQueue.length - 1; i >= 0; i--) {
          if (quickMatchQueue[i].ws.readyState !== WebSocket.OPEN || quickMatchQueue[i].playerId === playerId) {
            quickMatchQueue.splice(i, 1);
          }
        }

        const opponent = quickMatchQueue.shift();
        if (opponent && opponent.ws.readyState === WebSocket.OPEN) {
          const code = generateRoomCode();
          const p1: InternalPlayer = {
            id: opponent.playerId,
            name: opponent.playerName,
            photoUrl: opponent.photoUrl,
            score: 0,
            streak: 0,
            ready: true,
            isHost: true,
            connected: true,
            answeredCurrent: false,
            lastAnswerCorrect: null,
            lastAnswerPoints: 0,
            doubleActive: false,
            pvpRating: opponent.pvpRating,
            equippedFrame: opponent.equippedFrame,
            clanTag: opponent.clanTag,
            isBot: false,
            eliminated: false,
            eliminatedRound: null,
            socket: opponent.ws,
            answerIndex: null,
            answeredAt: null,
            lastEmoteAt: 0,
          };
          const p2: InternalPlayer = {
            id: playerId,
            name: playerName,
            photoUrl,
            score: 0,
            streak: 0,
            ready: true,
            isHost: false,
            connected: true,
            answeredCurrent: false,
            lastAnswerCorrect: null,
            lastAnswerPoints: 0,
            doubleActive: false,
            pvpRating,
            equippedFrame,
            clanTag,
            isBot: false,
            eliminated: false,
            eliminatedRound: null,
            socket: ws,
            answerIndex: null,
            answeredAt: null,
            lastEmoteAt: 0,
          };

          const rankedRoom: InternalRoom = {
            code,
            mode: 'classic',
            isPublic: false,
            isRanked: true,
            potGold: 0,
            suddenSaveNotice: false,
            hostId: p1.id,
            status: 'waiting',
            totalRounds: 8,
            currentRound: 0,
            lang: opponent.lang,
            packId: 'all',
            questions: selectMatchQuestions('all', 8),
            players: new Map([
              [p1.id, p1],
              [p2.id, p2],
            ]),
            spectators: new Map(),
            roundEndsAt: null,
            roundTimer: null,
            revealTimer: null,
            botTimers: [],
            createdAt: Date.now(),
          };

          rooms.set(code, rankedRoom);
          socketMeta.set(opponent.ws, { roomCode: code, playerId: p1.id });
          socketMeta.set(ws, { roomCode: code, playerId: p2.id });
          opponent.ws.send(JSON.stringify({ type: 'queue:status', inQueue: false, queueSize: quickMatchQueue.length }));
          ws.send(JSON.stringify({ type: 'queue:status', inQueue: false, queueSize: quickMatchQueue.length }));
          broadcastQueueSizes();
          advanceToNextRound(rankedRoom);
          return;
        }

        quickMatchQueue.push({
          ws,
          playerId,
          playerName,
          photoUrl,
          pvpRating,
          equippedFrame,
          clanTag,
          lang,
          joinedAt: Date.now(),
        });
        broadcastQueueSizes();
        return;
      }

      if (type === 'cancel_quick_match') {
        removeFromQuickQueue(ws, true);
        return;
      }

      if (type === 'create_room') {
        removeFromQuickQueue(ws, true);
        removePlayerFromRoom(ws);
        const playerId = sanitizeText(msg.playerId, 64, `guest_${Math.random().toString(36).slice(2, 9)}`);
        const playerName = sanitizeText(msg.playerName, 40, 'Challenger');
        const photoUrl = sanitizeText(msg.photoUrl, 400, '');
        const pvpRating = sanitizeRating(msg.pvpRating);
        const equippedFrame = sanitizeFrame(msg.equippedFrame);
        const clanTag = sanitizeClanTag(msg.clanTag);
        const mode: 'classic' | 'royale' | 'team' | 'host' =
          msg.mode === 'royale'
            ? 'royale'
            : msg.mode === 'team'
              ? 'team'
              : msg.mode === 'host'
                ? 'host'
                : 'classic';
        const customQuestionsRaw = Array.isArray(msg.customQuestions)
          ? (msg.customQuestions as Question[]).slice(0, 15)
          : [];
        const customQuestions: Question[] | undefined =
          customQuestionsRaw.length >= 5
            ? customQuestionsRaw.map((q, idx) => ({
                ...q,
                id: typeof q.id === 'string' && q.id ? q.id : `mc-q-${idx + 1}`,
                packId: typeof q.packId === 'string' ? q.packId : 'custom-host',
                category: sanitizeCategory(q.category),
                difficulty: (q.difficulty === 1 || q.difficulty === 2 || q.difficulty === 3 ? q.difficulty : 1) as 1 | 2 | 3,
                correctIndex: (Number.isInteger(q.correctIndex) && q.correctIndex >= 0 && q.correctIndex <= 3 ? q.correctIndex : 0) as 0 | 1 | 2 | 3,
              }))
            : undefined;
        const totalRounds =
          mode === 'royale'
            ? 12
            : mode === 'team'
              ? 8
              : customQuestions
                ? Math.min(customQuestions.length, typeof msg.totalRounds === 'number' && msg.totalRounds >= 5 ? msg.totalRounds : customQuestions.length)
                : msg.totalRounds === 5 || msg.totalRounds === 10 || msg.totalRounds === 15
                  ? msg.totalRounds
                  : 10;
        const isPublic = Boolean(msg.isPublic);
        const lang = sanitizeLang(msg.lang);
        const packId = sanitizeText(msg.packId, 60, 'all');
        const deckTitle = sanitizeText(msg.deckTitle, 80, '');

        const code = generateRoomCode(
          mode === 'royale' ? 'BR' : mode === 'team' ? 'TM' : mode === 'host' ? 'MC' : ''
        );
        const hostPlayer: InternalPlayer = {
          id: playerId,
          name: playerName,
          photoUrl,
          score: 0,
          streak: 0,
          ready: true,
          isHost: true,
          connected: true,
          answeredCurrent: false,
          lastAnswerCorrect: null,
          lastAnswerPoints: 0,
          doubleActive: false,
          pvpRating,
          equippedFrame,
          clanTag,
          isBot: false,
          eliminated: false,
          eliminatedRound: null,
          team: mode === 'team' ? 'gold' : undefined,
          socket: ws,
          answerIndex: null,
          answeredAt: null,
          lastEmoteAt: 0,
        };

        const room: InternalRoom = {
          code,
          mode,
          isPublic,
          isRanked: false,
          hostControlled: mode === 'host',
          deckTitle: deckTitle || undefined,
          customQuestions,
          potGold: mode === 'royale' ? 500 : mode === 'team' ? 320 : 0,
          suddenSaveNotice: false,
          hostId: playerId,
          status: 'waiting',
          totalRounds,
          currentRound: 0,
          lang,
          packId,
          questions: [],
          players: new Map([[playerId, hostPlayer]]),
          spectators: new Map(),
          roundEndsAt: null,
          roundTimer: null,
          revealTimer: null,
          botTimers: [],
          createdAt: Date.now(),
        };

        rooms.set(code, room);
        socketMeta.set(ws, { roomCode: code, playerId });
        broadcastRoom(room);
        return;
      }

      if (type === 'join_room') {
        removeFromQuickQueue(ws, true);
        removePlayerFromRoom(ws);
        const code = sanitizeText(msg.code, 12, '').toUpperCase();
        const room = rooms.get(code);
        if (!room) {
          sendError(ws, 'ROOM_NOT_FOUND');
          return;
        }

        const playerId = sanitizeText(msg.playerId, 64, `guest_${Math.random().toString(36).slice(2, 9)}`);
        const playerName = sanitizeText(msg.playerName, 40, 'Challenger');
        const photoUrl = sanitizeText(msg.photoUrl, 400, '');
        const pvpRating = sanitizeRating(msg.pvpRating);
        const equippedFrame = sanitizeFrame(msg.equippedFrame);
        const clanTag = sanitizeClanTag(msg.clanTag);

        const existingPlayer = room.players.get(playerId);
        if (existingPlayer) {
          existingPlayer.socket = ws;
          existingPlayer.connected = true;
          existingPlayer.name = playerName;
          existingPlayer.pvpRating = pvpRating;
          existingPlayer.equippedFrame = equippedFrame;
          existingPlayer.clanTag = clanTag;
          socketMeta.set(ws, { roomCode: code, playerId });
          broadcastRoom(room);
          return;
        }

        if (room.status !== 'waiting') {
          sendError(ws, 'MATCH_ALREADY_STARTED');
          return;
        }

        const maxPlayers =
          room.mode === 'royale'
            ? MAX_PLAYERS_ROYALE
            : room.mode === 'team'
              ? MAX_PLAYERS_TEAM
              : room.mode === 'host'
                ? MAX_PLAYERS_HOST
                : MAX_PLAYERS_CLASSIC;
        if (room.players.size >= maxPlayers) {
          sendError(ws, 'ROOM_FULL');
          return;
        }

        const newPlayer: InternalPlayer = {
          id: playerId,
          name: playerName,
          photoUrl,
          score: 0,
          streak: 0,
          ready: false,
          isHost: false,
          connected: true,
          answeredCurrent: false,
          lastAnswerCorrect: null,
          lastAnswerPoints: 0,
          doubleActive: false,
          pvpRating,
          equippedFrame,
          clanTag,
          isBot: false,
          eliminated: false,
          eliminatedRound: null,
          team: room.mode === 'team' ? pickBalancedTeam(room) : undefined,
          socket: ws,
          answerIndex: null,
          answeredAt: null,
          lastEmoteAt: 0,
        };

        room.players.set(playerId, newPlayer);
        socketMeta.set(ws, { roomCode: code, playerId });
        broadcastRoom(room);
        return;
      }

      if (type === 'join_spectator') {
        removeFromQuickQueue(ws, true);
        removePlayerFromRoom(ws);
        const code = sanitizeText(msg.code, 12, '').toUpperCase();
        const room = rooms.get(code);
        if (!room) {
          sendError(ws, 'ROOM_NOT_FOUND');
          return;
        }
        const spectatorId = sanitizeText(
          msg.playerId,
          64,
          `spec_${Math.random().toString(36).slice(2, 9)}`
        );
        const spectatorName = sanitizeText(msg.playerName, 40, 'Spectator');
        if (room.spectators.size >= 25 && !room.spectators.has(spectatorId)) {
          sendError(ws, 'SPECTATOR_LIMIT_REACHED');
          return;
        }
        room.spectators.set(spectatorId, {
          id: spectatorId,
          name: spectatorName,
          socket: ws,
          lastEmoteAt: 0,
        });
        socketMeta.set(ws, { roomCode: code, playerId: spectatorId, isSpectator: true });
        broadcastRoom(room);
        return;
      }

      const meta = socketMeta.get(ws);
      if (!meta) return;
      const room = rooms.get(meta.roomCode);
      if (!room) return;

      if (meta.isSpectator) {
        const spec = room.spectators.get(meta.playerId);
        if (!spec) return;
        if (type === 'send_emote') {
          const emoteId = msg.emoteId as EmoteId;
          const now = Date.now();
          if (!VALID_EMOTES.includes(emoteId) || now - spec.lastEmoteAt < 1100) return;
          spec.lastEmoteAt = now;
          broadcastEmote(room, { id: spec.id, name: `${spec.name} (Spec)` }, emoteId);
          return;
        }
        if (type === 'send_chat') {
          const chatId = msg.chatId as QuickChatId;
          const now = Date.now();
          if (!VALID_QUICK_CHATS.includes(chatId) || now - spec.lastEmoteAt < 1100) return;
          spec.lastEmoteAt = now;
          broadcastChat(room, { id: spec.id, name: `${spec.name} (Spec)` }, chatId);
          return;
        }
        if (type === 'leave_room') {
          removePlayerFromRoom(ws);
          return;
        }
        if (type === 'sync_room') {
          ws.send(JSON.stringify({ type: 'room:state', room: serializeRoom(room) }));
        }
        return;
      }

      const player = room.players.get(meta.playerId);
      if (!player) return;

      if (type === 'send_emote') {
        const emoteId = msg.emoteId as EmoteId;
        const now = Date.now();
        if (!VALID_EMOTES.includes(emoteId) || now - player.lastEmoteAt < 1100) return;
        player.lastEmoteAt = now;
        broadcastEmote(room, player, emoteId);
        return;
      }

      if (type === 'send_chat') {
        const chatId = msg.chatId as QuickChatId;
        const now = Date.now();
        if (!VALID_QUICK_CHATS.includes(chatId) || now - player.lastEmoteAt < 1100) return;
        player.lastEmoteAt = now;
        broadcastChat(room, player, chatId, player.team);
        return;
      }

      if (type === 'switch_team' && room.mode === 'team' && room.status === 'waiting') {
        const targetTeam: TeamSide = player.team === 'gold' ? 'blue' : 'gold';
        const targetCount = Array.from(room.players.values()).filter((p) => p.team === targetTeam).length;
        if (targetCount < 2) {
          player.team = targetTeam;
          broadcastRoom(room);
        }
        return;
      }

      if (type === 'toggle_ready' && room.status === 'waiting') {
        player.ready = !player.ready;
        broadcastRoom(room);
        return;
      }

      if (type === 'start_match' && room.hostId === player.id && (room.status === 'waiting' || room.status === 'finished')) {
        // Remove previous bots before refilling on replay
        for (const [id, p] of room.players.entries()) {
          if (p.isBot) room.players.delete(id);
        }
        room.questions =
          room.customQuestions && room.customQuestions.length >= 5
            ? room.customQuestions.slice(0, room.totalRounds)
            : selectMatchQuestions(room.packId, room.totalRounds);
        room.currentRound = 0;
        room.suddenSaveNotice = false;
        for (const p of room.players.values()) {
          p.score = 0;
          p.streak = 0;
          p.answeredCurrent = false;
          p.lastAnswerCorrect = null;
          p.lastAnswerPoints = 0;
          p.doubleActive = false;
          p.eliminated = false;
          p.eliminatedRound = null;
        }
        if (room.mode === 'royale') {
          fillRoyaleBots(room);
        } else if (room.mode === 'team') {
          fillTeamBots(room);
        }
        advanceToNextRound(room);
        return;
      }

      if (type === 'host_reveal_now' && room.hostId === player.id && room.hostControlled && room.status === 'question') {
        revealCurrentRound(room);
        return;
      }

      if (type === 'host_next_question' && room.hostId === player.id && room.hostControlled && room.status === 'reveal') {
        advanceToNextRound(room);
        return;
      }

      if (type === 'use_double' && room.status === 'question' && !player.answeredCurrent && !player.eliminated) {
        if (room.hostControlled && player.id === room.hostId) return;
        player.doubleActive = true;
        broadcastRoom(room);
        return;
      }

      if (type === 'submit_answer' && room.status === 'question' && !player.answeredCurrent && !player.eliminated) {
        if (room.hostControlled && player.id === room.hostId) return;
        const answerIndex = Number(msg.answerIndex);
        if (!Number.isInteger(answerIndex) || answerIndex < 0 || answerIndex > 3) return;
        player.answerIndex = answerIndex;
        player.answeredAt = Date.now();
        player.answeredCurrent = true;
        broadcastRoom(room);

        const activePlayers = Array.from(room.players.values()).filter(
          (p) => p.connected && !p.eliminated && !(room.hostControlled && p.id === room.hostId)
        );
        if (activePlayers.length > 0 && activePlayers.every((p) => p.answeredCurrent)) {
          revealCurrentRound(room);
        }
        return;
      }

      if (type === 'leave_room') {
        removePlayerFromRoom(ws);
        return;
      }

      if (type === 'sync_room') {
        ws.send(JSON.stringify({ type: 'room:state', room: serializeRoom(room) }));
      }
    });

    ws.on('close', () => {
      removeFromQuickQueue(ws, false);
      removePlayerFromRoom(ws);
    });
  });

  // Periodic cleanup for stale finished rooms (> 2 hours old)
  setInterval(() => {
    const cutoff = Date.now() - 2 * 60 * 60 * 1000;
    for (const [code, room] of rooms.entries()) {
      if (room.createdAt < cutoff && Array.from(room.players.values()).every((p) => !p.connected || p.isBot)) {
        clearRoomTimers(room);
        rooms.delete(code);
      }
    }
  }, 10 * 60 * 1000);

  // Return structured JSON 404 for unknown API paths instead of SPA HTML fallback
  app.all('/api/*', (_req, res) => {
    res.status(404).json({ error: 'API endpoint not found.' });
  });

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        allowedHosts: true,
        ws: { server },
        hmr: process.env.DISABLE_HMR === 'true' ? false : { server },
      },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    const distAssetsPrefix = `${path.join(distPath, 'assets')}${path.sep}`;
    app.use(
      express.static(distPath, {
        setHeaders(res, filePath) {
          if (filePath.startsWith(distAssetsPrefix)) {
            res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
            return;
          }
          if (
            filePath.endsWith('.html') ||
            filePath.endsWith('sw.js') ||
            filePath.endsWith('registerSW.js') ||
            filePath.endsWith('manifest.webmanifest')
          ) {
            res.setHeader('Cache-Control', 'no-cache');
            return;
          }
          res.setHeader('Cache-Control', 'public, max-age=3600');
        },
      })
    );
    app.get('*', (_req, res) => {
      res.setHeader('Cache-Control', 'no-cache');
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  // Final Express error handler — never leak internal stack traces to clients
  app.use(
    (
      err: unknown,
      _req: express.Request,
      res: express.Response,
      _next: express.NextFunction
    ) => {
      const status =
        typeof err === 'object' &&
        err !== null &&
        'status' in err &&
        typeof (err as { status?: unknown }).status === 'number'
          ? (err as { status: number }).status
          : 500;
      const safeMessage =
        status >= 400 && status < 500 && err instanceof Error
          ? err.message
          : 'Internal server error.';
      if (status >= 500) {
        console.error('Unhandled Express error:', err instanceof Error ? err.message : err);
      }
      if (!res.headersSent) {
        res.status(status).json({ error: safeMessage });
      }
    }
  );

  server.listen(PORT, '0.0.0.0', () => {
    console.log(`Millionaire Arena server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
