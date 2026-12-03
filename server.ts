import 'dotenv/config';
import express from 'express';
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
import { explainQuestionWithAi, generateAiTopicPack } from './src/server/aiPackGenerator.ts';
import type {
  AvatarFrameId,
  EmoteId,
  Language,
  MultiplayerPlayer,
  MultiplayerRoomState,
  PublicRoomSummary,
  Question,
  QuestionCategory,
  QuestionPackFull,
  RoomStatus,
} from './src/types/game.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const PORT = Number(process.env.PORT) || 3000;
const ROUND_DURATION_MS = 20_000;
const ROYALE_ROUND_DURATION_MS = 14_000;
const REVEAL_DURATION_MS = 3_800;
const MAX_PLAYERS_CLASSIC = 8;
const MAX_PLAYERS_ROYALE = 10;

const VALID_EMOTES: EmoteId[] = ['clap', 'fire', 'shock', 'brain', 'sweat', 'crown'];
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
  mode: 'classic' | 'royale';
  isPublic: boolean;
  isRanked?: boolean;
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
const sharedDecksStore = new Map<string, QuestionPackFull>();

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
  } while (rooms.has(code) || sharedDecksStore.has(code));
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

  return {
    code: room.code,
    mode: room.mode,
    isPublic: room.isPublic,
    isRanked: Boolean(room.isRanked),
    potGold: room.potGold,
    aliveCount: sortedPlayers.filter((p) => !p.eliminated).length,
    suddenSaveNotice: room.suddenSaveNotice,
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
  const durationMs = room.mode === 'royale' ? ROYALE_ROUND_DURATION_MS : ROUND_DURATION_MS;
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
  if (room.mode === 'royale' && q) {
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
  const durationMs = room.mode === 'royale' ? ROYALE_ROUND_DURATION_MS : ROUND_DURATION_MS;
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
  room.roundEndsAt = Date.now() + REVEAL_DURATION_MS;
  broadcastRoom(room);

  room.revealTimer = setTimeout(() => {
    advanceToNextRound(room);
  }, REVEAL_DURATION_MS);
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

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '512kb' }));

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true, activeRooms: rooms.size, sharedDecks: sharedDecksStore.size });
  });

  app.get('/api/packs', (_req, res) => {
    res.json({
      currentWeek: 55,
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

  // --- Quiz Studio Shared Decks Registry ---
  app.post('/api/shared-decks', (req, res) => {
    const body = (req.body ?? {}) as { pack?: QuestionPackFull; requestedCode?: unknown };
    const incomingPack = body.pack;
    if (!incomingPack || !Array.isArray(incomingPack.questions) || incomingPack.questions.length < 5) {
      res.status(400).json({ error: 'Deck must contain between 5 and 15 valid questions.' });
      return;
    }

    const reqCode =
      typeof body.requestedCode === 'string'
        ? body.requestedCode.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 8)
        : '';
    const shareCode =
      reqCode.length >= 4 && !sharedDecksStore.has(reqCode) ? reqCode : generateRoomCode('QZ');

    const cleanQuestions = incomingPack.questions.slice(0, 15).map((q, idx) => ({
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
    sharedDecksStore.set(shareCode, storedPack);
    res.json({ shareCode, pack: storedPack });
  });

  app.get('/api/shared-decks/:code', (req, res) => {
    const code = String(req.params.code || '').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 10);
    const pack = sharedDecksStore.get(code);
    if (!pack) {
      res.status(404).json({ error: 'Shared deck code not found.' });
      return;
    }
    res.json({ pack });
  });

  app.get('/api/rooms', (_req, res) => {
    const publicList: PublicRoomSummary[] = [];
    for (const room of rooms.values()) {
      if (room.isPublic && room.status !== 'finished') {
        const host = room.players.get(room.hostId);
        publicList.push({
          code: room.code,
          mode: room.mode,
          hostName: host?.name ?? 'Host',
          playerCount: Array.from(room.players.values()).filter((p) => p.connected).length,
          maxPlayers: room.mode === 'royale' ? MAX_PLAYERS_ROYALE : MAX_PLAYERS_CLASSIC,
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
  const wss = new WebSocketServer({ noServer: true });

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
        const mode = msg.mode === 'royale' ? 'royale' : 'classic';
        const totalRounds =
          mode === 'royale'
            ? 12
            : msg.totalRounds === 5 || msg.totalRounds === 10 || msg.totalRounds === 15
              ? msg.totalRounds
              : 10;
        const isPublic = Boolean(msg.isPublic);
        const lang = sanitizeLang(msg.lang);
        const packId = sanitizeText(msg.packId, 40, 'all');

        const code = generateRoomCode(mode === 'royale' ? 'BR' : '');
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
          potGold: mode === 'royale' ? 500 : 0,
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

        const maxPlayers = room.mode === 'royale' ? MAX_PLAYERS_ROYALE : MAX_PLAYERS_CLASSIC;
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
        room.questions = selectMatchQuestions(room.packId, room.totalRounds);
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
        }
        advanceToNextRound(room);
        return;
      }

      if (type === 'use_double' && room.status === 'question' && !player.answeredCurrent && !player.eliminated) {
        player.doubleActive = true;
        broadcastRoom(room);
        return;
      }

      if (type === 'submit_answer' && room.status === 'question' && !player.answeredCurrent && !player.eliminated) {
        const answerIndex = Number(msg.answerIndex);
        if (!Number.isInteger(answerIndex) || answerIndex < 0 || answerIndex > 3) return;
        player.answerIndex = answerIndex;
        player.answeredAt = Date.now();
        player.answeredCurrent = true;
        broadcastRoom(room);

        const activePlayers = Array.from(room.players.values()).filter(
          (p) => p.connected && !p.eliminated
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
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  server.listen(PORT, '0.0.0.0', () => {
    console.log(`Millionaire Arena server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
