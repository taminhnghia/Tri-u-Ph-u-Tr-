import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Check,
  Copy,
  Crown,
  Download,
  Eye,
  Globe,
  Lock,
  LogOut,
  MessageSquare,
  Mic,
  MicOff,
  Minimize2,
  Monitor,
  Play,
  QrCode,
  Radio,
  RefreshCw,
  Share2,
  Shield,
  SkipForward,
  Skull,
  Sparkles,
  Swords,
  Users,
  Volume2,
  WifiOff,
  X,
} from 'lucide-react';
import { QuestionVisual } from './QuestionVisual.tsx';
import { QrCodeSvg } from './QrCodeSvg.tsx';
import { ConfettiBurst } from './ConfettiBurst.tsx';
import {
  AVATAR_FRAMES,
  STUDIO_EMOTES,
  computePvpDivision,
} from '../data/achievements.ts';
import { TRANSLATIONS } from '../data/i18n.ts';
import { ASSETS, QUESTION_PACKS_META } from '../data/catalogMeta.ts';
import { soundEngine } from '../lib/soundEngine.ts';
import { voiceNarrator } from '../lib/voiceNarrator.ts';
import type {
  EmoteId,
  ItemType,
  Language,
  MultiplayerRoomState,
  PublicRoomSummary,
  QuestionPackFull,
  QuickChatId,
  RoomChatEvent,
  RoomEmoteEvent,
  UserProfileData,
} from '../types/game.ts';

interface MultiplayerLobbyProps {
  lang: Language;
  profile: UserProfileData;
  isOnline: boolean;
  voiceEnabled: boolean;
  offlinePacks?: Record<string, QuestionPackFull>;
  initialRoomCode?: string | null;
  autoStartRoyale?: boolean;
  onConsumedAutoRoyale?: () => void;
  onToggleVoice: () => void;
  onConsumeItem: (item: ItemType) => void;
  onMatchReward: (
    goldEarned: number,
    scoreEarned: number,
    won: boolean,
    isRanked: boolean,
    isRoyale?: boolean,
    isTeam?: boolean
  ) => void;
  onOpenVictoryCard?: () => void;
}

const LETTERS = ['A', 'B', 'C', 'D'] as const;

const QUICK_CHAT_LABELS: Record<QuickChatId, Record<Language, string>> = {
  nice_play: { vi: 'Hay quá!', en: 'Nice play!', ja: 'ナイス！', es: '¡Buena!' },
  so_tense: { vi: 'Căng thật!', en: 'So tense!', ja: '熱い勝負！', es: '¡Qué tensión!' },
  trust_me: { vi: 'Tin tôi đi!', en: 'Trust me!', ja: '任せて！', es: '¡Confía!' },
  good_luck: { vi: 'Chúc may mắn!', en: 'Good luck!', ja: '健闘を祈る！', es: '¡Suerte!' },
  team_go: { vi: 'Cố lên đội mình!', en: 'Let’s go team!', ja: 'チームで行こう！', es: '¡Vamos equipo!' },
  hard_one: { vi: 'Câu này khó ghê!', en: 'Tough one!', ja: '難しいな！', es: '¡Qué difícil!' },
  brilliant: { vi: 'Quá đỉnh!', en: 'Brilliant!', ja: '見事だ！', es: '¡Brillante!' },
  rematch: { vi: 'Tái đấu nhé!', en: 'Rematch?', ja: 'もう一戦！', es: '¿Revancha?' },
};
const QUICK_CHAT_IDS: QuickChatId[] = [
  'nice_play',
  'so_tense',
  'trust_me',
  'team_go',
  'hard_one',
  'brilliant',
  'good_luck',
  'rematch',
];

export const MultiplayerLobby: React.FC<MultiplayerLobbyProps> = ({
  lang,
  profile,
  isOnline,
  voiceEnabled,
  offlinePacks = {},
  initialRoomCode,
  autoStartRoyale = false,
  onConsumedAutoRoyale,
  onToggleVoice,
  onConsumeItem,
  onMatchReward,
  onOpenVictoryCard,
}) => {
  const t = TRANSLATIONS[lang];
  const [wsConnected, setWsConnected] = useState(false);
  const [room, setRoom] = useState<MultiplayerRoomState | null>(null);
  const [publicRooms, setPublicRooms] = useState<PublicRoomSummary[]>([]);
  const [inQueue, setInQueue] = useState(false);
  const [queueSize, setQueueSize] = useState(0);
  const [joinCode, setJoinCode] = useState(initialRoomCode?.toUpperCase() ?? '');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [lastAttemptedCode, setLastAttemptedCode] = useState<string>('');
  const [copied, setCopied] = useState(false);
  const [showQrModal, setShowQrModal] = useState(false);
  const [broadcastMode, setBroadcastMode] = useState(false);
  const [liveEmotes, setLiveEmotes] = useState<RoomEmoteEvent[]>([]);
  const [liveChats, setLiveChats] = useState<RoomChatEvent[]>([]);
  const myDivision = computePvpDivision(profile.pvpRating);

  useEffect(() => {
    if (!broadcastMode) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setBroadcastMode(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [broadcastMode]);

  const specCopy = {
    vi: {
      watchLive: 'Xem trực tiếp',
      spectatorBadge: 'Đang xem chế độ Khán giả',
      spectatorHint: 'Bạn đang theo dõi trận đấu trực tiếp và có thể thả cảm xúc cổ vũ người chơi.',
      spectatorCount: 'khán giả',
      liveNow: 'Đang đấu',
      waitingLobby: 'Đang chờ',
      watchInstead: 'Phòng đã bắt đầu — vào xem trực tiếp?',
      shareCard: 'Thẻ Chiến Thắng',
      teamTitle: 'Đấu Đội 2v2',
      teamSubtitle: 'Chia 2 phe Đội Vàng vs Đội Xanh (tự bù bot nếu thiếu). Tổng điểm đồng đội quyết định thắng bại!',
      teamQuickBtn: 'Đấu 2v2 Ngay',
      teamGold: 'Đội Vàng',
      teamBlue: 'Đội Xanh',
      switchTeam: 'Đổi đội',
      quickChatLabel: 'Chat nhanh',
      teamWins: 'Chiến thắng chung cuộc',
    },
    en: {
      watchLive: 'Watch Live',
      spectatorBadge: 'Spectator Mode Active',
      spectatorHint: 'You are watching live and can send studio emotes to cheer players on.',
      spectatorCount: 'watching',
      liveNow: 'Live',
      waitingLobby: 'Waiting',
      watchInstead: 'Match already started — watch live instead?',
      shareCard: 'Victory Card',
      teamTitle: '2v2 Team Arena',
      teamSubtitle: 'Team Gold vs Team Blue (auto-fills smart bots if needed). Combined team score wins!',
      teamQuickBtn: 'Instant 2v2',
      teamGold: 'Team Gold',
      teamBlue: 'Team Blue',
      switchTeam: 'Switch Team',
      quickChatLabel: 'Quick Chat',
      teamWins: 'Winning Team',
    },
    ja: {
      watchLive: '観戦する',
      spectatorBadge: '観戦モード中',
      spectatorHint: '試合をライブ観戦中です。スタンプでプレイヤーを応援できます。',
      spectatorCount: '人が観戦中',
      liveNow: '対戦中',
      waitingLobby: '待機中',
      watchInstead: '試合は開始済みです — ライブ観戦しますか？',
      shareCard: '勝利カード',
      teamTitle: '2v2 チーム戦',
      teamSubtitle: 'ゴールド隊 vs ブルー隊で合計スコア対決（人数不足時はボットが自動補充）。',
      teamQuickBtn: '即2v2バトル',
      teamGold: 'ゴールド隊',
      teamBlue: 'ブルー隊',
      switchTeam: 'チーム変更',
      quickChatLabel: 'クイックチャット',
      teamWins: '勝利チーム',
    },
    es: {
      watchLive: 'Ver en vivo',
      spectatorBadge: 'Modo Espectador',
      spectatorHint: 'Estás viendo en vivo y puedes enviar reacciones para animar a los jugadores.',
      spectatorCount: 'espectadores',
      liveNow: 'En vivo',
      waitingLobby: 'Esperando',
      watchInstead: 'La partida ya empezó — ¿ver en vivo?',
      shareCard: 'Tarjeta de Victoria',
      teamTitle: 'Arena 2v2 Equipos',
      teamSubtitle: 'Equipo Oro vs Equipo Azul (relleno automático con bots). ¡Gana el puntaje combinado!',
      teamQuickBtn: '2v2 Rápido',
      teamGold: 'Equipo Oro',
      teamBlue: 'Equipo Azul',
      switchTeam: 'Cambiar equipo',
      quickChatLabel: 'Chat rápido',
      teamWins: 'Equipo Ganador',
    },
  }[lang];

  // Create room options
  const [createMode, setCreateMode] = useState<'classic' | 'royale' | 'team' | 'host'>('classic');
  const [createRounds, setCreateRounds] = useState<5 | 10 | 15>(10);
  const [createPublic, setCreatePublic] = useState(true);
  const [createPack, setCreatePack] = useState<string>('all');

  const customSelectablePacks = useMemo(
    () =>
      Object.values(offlinePacks).filter(
        (p) => (p.isCustomAi || p.isStudio) && Array.isArray(p.questions) && p.questions.length >= 5
      ),
    [offlinePacks]
  );

  const mcCopy = {
    vi: {
      modeLabel: 'MC Lớp Học / Party',
      hostRole: 'Chế độ MC Chủ Phòng (40 người)',
      hostBanner: 'Bạn đang điều khiển sân khấu trực tiếp — người chơi quét mã QR hoặc nhập mã phòng để tham gia thi đấu!',
      scanQr: 'Quét QR vào phòng ngay',
      revealNow: 'Khóa & Hiện Đáp Án',
      nextQuestion: 'Sang Câu Tiếp Theo',
      distribution: 'Phân bố lựa chọn trực tiếp',
      contestants: 'thí sinh',
      customDeckGroup: 'Bộ đề AI & Studio của bạn',
    },
    en: {
      modeLabel: 'Live MC / Party',
      hostRole: 'Live MC Host Mode (Up to 40)',
      hostBanner: 'You are hosting the live stage — guests scan the QR code or enter the room code to compete!',
      scanQr: 'Scan QR to Join Live',
      revealNow: 'Lock & Reveal Answer',
      nextQuestion: 'Next Question',
      distribution: 'Live Answer Distribution',
      contestants: 'players',
      customDeckGroup: 'Your AI & Studio Decks',
    },
    ja: {
      modeLabel: 'MCイベント/教室',
      hostRole: 'ライブMC進行モード（最大40名）',
      hostBanner: 'あなたが進行MCです。参加者はQRコードまたはルームコードで即参加できます！',
      scanQr: 'QRスキャンで参加',
      revealNow: '回答締切＆正解発表',
      nextQuestion: '次の問題へ',
      distribution: 'リアルタイム回答分布',
      contestants: '参加者',
      customDeckGroup: 'マイAI＆スタジオ問題集',
    },
    es: {
      modeLabel: 'MC Fiesta / Aula',
      hostRole: 'Modo MC en Vivo (Hasta 40)',
      hostBanner: 'Diriges el escenario en vivo: los jugadores escanean el QR o ingresan el código para competir.',
      scanQr: 'Escanea QR para unirte',
      revealNow: 'Cerrar y Revelar',
      nextQuestion: 'Siguiente Pregunta',
      distribution: 'Distribución de respuestas en vivo',
      contestants: 'jugadores',
      customDeckGroup: 'Tus Mazos IA y Studio',
    },
  }[lang];

  // Local round tracking
  const [selectedAnswer, setSelectedAnswer] = useState<number | null>(null);
  const [remainingSec, setRemainingSec] = useState<number>(20);
  const wsRef = useRef<WebSocket | null>(null);
  const lastRoundRef = useRef<number>(0);
  const rewardedMatchRef = useRef<string>('');
  const autoJoinedRef = useRef(false);
  const autoRoyaleTriggeredRef = useRef(false);

  const fetchPublicRooms = useCallback(async () => {
    if (!isOnline) return;
    try {
      const res = await fetch('/api/rooms');
      if (res.ok) {
        const data = (await res.json()) as { rooms: PublicRoomSummary[]; queueSize?: number };
        setPublicRooms(data.rooms ?? []);
        if (typeof data.queueSize === 'number') setQueueSize(data.queueSize);
      }
    } catch {
      // Offline or transient error
    }
  }, [isOnline]);

  useEffect(() => {
    void fetchPublicRooms();
    const interval = setInterval(() => {
      if (!room) void fetchPublicRooms();
    }, 6000);
    return () => clearInterval(interval);
  }, [fetchPublicRooms, room]);

  // Connect WebSocket with clean reconnect
  useEffect(() => {
    if (!isOnline) {
      setWsConnected(false);
      return;
    }

    let closed = false;
    let reconnectTimer: ReturnType<typeof setTimeout> | null = null;

    const connect = () => {
      const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
      const socket = new WebSocket(`${protocol}//${window.location.host}/ws`);
      wsRef.current = socket;

      socket.onopen = () => {
        setWsConnected(true);
        setErrorMsg(null);
        if (initialRoomCode && !autoJoinedRef.current) {
          autoJoinedRef.current = true;
          socket.send(
            JSON.stringify({
              type: 'join_room',
              code: initialRoomCode.toUpperCase(),
              playerId: profile.uid,
              playerName: profile.displayName,
              photoUrl: profile.photoUrl,
              pvpRating: profile.pvpRating,
              equippedFrame: profile.equippedFrame,
              clanTag: profile.clanTag,
            })
          );
        } else if (autoStartRoyale && !autoRoyaleTriggeredRef.current) {
          autoRoyaleTriggeredRef.current = true;
          socket.send(
            JSON.stringify({
              type: 'start_instant_royale',
              playerId: profile.uid,
              playerName: profile.displayName,
              photoUrl: profile.photoUrl,
              pvpRating: profile.pvpRating,
              equippedFrame: profile.equippedFrame,
              clanTag: profile.clanTag,
              lang,
            })
          );
          onConsumedAutoRoyale?.();
        }
      };

      socket.onmessage = (event) => {
        try {
          const msg = JSON.parse(String(event.data)) as {
            type: string;
            room?: MultiplayerRoomState;
            emote?: RoomEmoteEvent;
            chat?: RoomChatEvent;
            message?: string;
            inQueue?: boolean;
            queueSize?: number;
          };
          if (msg.type === 'queue:status') {
            setInQueue(Boolean(msg.inQueue));
            if (typeof msg.queueSize === 'number') setQueueSize(msg.queueSize);
          } else if (msg.type === 'room:emote' && msg.emote) {
            const incomingEmote = msg.emote;
            soundEngine.playEmote();
            setLiveEmotes((prev) => [...prev.slice(-4), incomingEmote]);
            setTimeout(() => {
              setLiveEmotes((prev) => prev.filter((item) => item.id !== incomingEmote.id));
            }, 3200);
          } else if (msg.type === 'room:chat' && msg.chat) {
            const incomingChat = msg.chat;
            soundEngine.playClick();
            setLiveChats((prev) => [...prev.slice(-4), incomingChat]);
            setTimeout(() => {
              setLiveChats((prev) => prev.filter((item) => item.id !== incomingChat.id));
            }, 4200);
          } else if (msg.type === 'room:state' && msg.room) {
            const incomingRoom = msg.room;
            setInQueue(false);
            setRoom(incomingRoom);
            setErrorMsg(null);
            if (incomingRoom.currentRound !== lastRoundRef.current) {
              lastRoundRef.current = incomingRoom.currentRound;
              setSelectedAnswer(null);
              if (incomingRoom.status === 'question') {
                soundEngine.playClick();
              }
            }
            if (incomingRoom.status === 'reveal') {
              voiceNarrator.stop();
              const me = incomingRoom.players.find((p) => p.id === profile.uid);
              if (me?.lastAnswerCorrect === true) soundEngine.playCorrect();
              else if (me?.lastAnswerCorrect === false) soundEngine.playWrong();
            }
            if (incomingRoom.status === 'finished') {
              voiceNarrator.stop();
              const matchKey = `${incomingRoom.code}_${incomingRoom.currentRound}_${incomingRoom.players[0]?.score ?? 0}`;
              if (rewardedMatchRef.current !== matchKey) {
                rewardedMatchRef.current = matchKey;
                soundEngine.playVictory();
                const me = incomingRoom.players.find((p) => p.id === profile.uid);
                const isRoyale = incomingRoom.mode === 'royale';
                const isTeam = incomingRoom.mode === 'team';
                const winningTeam =
                  isTeam && incomingRoom.teamScores
                    ? incomingRoom.teamScores.gold >= incomingRoom.teamScores.blue
                      ? 'gold'
                      : 'blue'
                    : null;
                const isWinner = isTeam
                  ? Boolean(me && me.team === winningTeam)
                  : incomingRoom.players[0]?.id === profile.uid;
                if (me) {
                  const royalePot = isRoyale && isWinner ? (incomingRoom.potGold ?? 500) : 0;
                  const teamBonus = isTeam && isWinner ? 240 : 0;
                  const rankedBonus = incomingRoom.isRanked ? (isWinner ? 220 : 60) : 0;
                  const gold = Math.max(
                    40,
                    Math.round(me.score / 25) +
                      (isWinner && !isRoyale && !isTeam ? 150 : 0) +
                      rankedBonus +
                      royalePot +
                      teamBonus
                  );
                  onMatchReward(
                    gold,
                    me.score * 1000,
                    isWinner,
                    Boolean(incomingRoom.isRanked),
                    isRoyale,
                    isTeam
                  );
                }
              }
            }
          } else if (msg.type === 'room:error') {
            setErrorMsg(msg.message ?? 'Error');
          }
        } catch {
          // Ignore malformed packet
        }
      };

      socket.onclose = () => {
        setWsConnected(false);
        setInQueue(false);
        if (!closed) {
          reconnectTimer = setTimeout(connect, 2200);
        }
      };
    };

    connect();

    return () => {
      closed = true;
      voiceNarrator.stop();
      if (reconnectTimer) clearTimeout(reconnectTimer);
      if (wsRef.current) {
        wsRef.current.close();
        wsRef.current = null;
      }
    };
  }, [
    isOnline,
    initialRoomCode,
    autoStartRoyale,
    onConsumedAutoRoyale,
    lang,
    profile.uid,
    profile.displayName,
    profile.photoUrl,
    profile.pvpRating,
    profile.equippedFrame,
    profile.clanTag,
    onMatchReward,
  ]);

  const lastSpokenMpKeyRef = useRef<string>('');
  const lastSpokenMpRevealRef = useRef<string>('');

  // Speak multiplayer question once per round (never restarts on WebSocket player/emote updates)
  const mpQuestionId = room?.currentQuestion?.id ?? '';
  useEffect(() => {
    if (!voiceEnabled) {
      lastSpokenMpKeyRef.current = '';
      lastSpokenMpRevealRef.current = '';
      return;
    }
    if (room?.status === 'question' && room.currentQuestion && mpQuestionId) {
      const key = `${room.code}:${room.currentRound}:${mpQuestionId}:${lang}`;
      if (lastSpokenMpKeyRef.current === key) return;
      lastSpokenMpKeyRef.current = key;
      voiceNarrator.speakQuestion(
        room.currentQuestion.text[lang],
        room.currentQuestion.options[lang],
        lang,
        room.currentRound
      );
      return;
    }
    if (
      room?.status === 'reveal' &&
      room.hostControlled &&
      room.revealData?.explanation &&
      voiceNarrator.getReadExplanation()
    ) {
      const revealKey = `${room.code}:${room.currentRound}:reveal:${lang}`;
      if (lastSpokenMpRevealRef.current === revealKey) return;
      lastSpokenMpRevealRef.current = revealKey;
      const expText = room.revealData.explanation[lang] || room.revealData.explanation.vi || '';
      if (expText) {
        voiceNarrator.speakExplanation(expText, lang, false);
      }
    }
  }, [
    voiceEnabled,
    room?.code,
    room?.status,
    room?.currentRound,
    room?.hostControlled,
    room?.revealData,
    mpQuestionId,
    lang,
  ]);

  // Countdown tick based on server roundEndsAt
  useEffect(() => {
    if (!room || !room.roundEndsAt || room.status !== 'question') return;
    const offset = room.serverNow - Date.now();
    const updateClock = () => {
      const serverNowEst = Date.now() + offset;
      const secs = Math.max(0, Math.ceil((room.roundEndsAt! - serverNowEst) / 1000));
      setRemainingSec(secs);
    };
    updateClock();
    const id = setInterval(updateClock, 250);
    return () => clearInterval(id);
  }, [room]);

  const sendWs = (payload: Record<string, unknown>) => {
    if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
      wsRef.current.send(JSON.stringify(payload));
    }
  };

  const handleCreateRoom = () => {
    soundEngine.playClick();
    const chosenCustom = customSelectablePacks.find((p) => p.id === createPack);
    const builtinMeta = QUESTION_PACKS_META.find((p) => p.id === createPack);
    sendWs({
      type: 'create_room',
      mode: createMode,
      playerId: profile.uid,
      playerName: profile.displayName,
      photoUrl: profile.photoUrl,
      pvpRating: profile.pvpRating,
      equippedFrame: profile.equippedFrame,
      clanTag: profile.clanTag,
      totalRounds:
        createMode === 'royale'
          ? 12
          : chosenCustom
            ? Math.min(createRounds, chosenCustom.questions.length)
            : createRounds,
      isPublic: createPublic,
      lang,
      packId: createPack,
      deckTitle: chosenCustom
        ? chosenCustom.title[lang] || chosenCustom.title.en
        : builtinMeta
          ? builtinMeta.title[lang]
          : undefined,
      customQuestions: chosenCustom ? chosenCustom.questions.slice(0, 15) : undefined,
    });
  };

  const handleStartInstantRoyale = () => {
    soundEngine.playClick();
    sendWs({
      type: 'start_instant_royale',
      playerId: profile.uid,
      playerName: profile.displayName,
      photoUrl: profile.photoUrl,
      pvpRating: profile.pvpRating,
      equippedFrame: profile.equippedFrame,
      clanTag: profile.clanTag,
      lang,
    });
  };

  const handleStartInstantTeam = () => {
    soundEngine.playClick();
    sendWs({
      type: 'start_instant_team',
      playerId: profile.uid,
      playerName: profile.displayName,
      photoUrl: profile.photoUrl,
      pvpRating: profile.pvpRating,
      equippedFrame: profile.equippedFrame,
      clanTag: profile.clanTag,
      lang,
    });
  };

  const handleJoinRoom = (code: string) => {
    const clean = code.trim().toUpperCase();
    if (!clean) return;
    setLastAttemptedCode(clean);
    soundEngine.playClick();
    sendWs({
      type: 'join_room',
      code: clean,
      playerId: profile.uid,
      playerName: profile.displayName,
      photoUrl: profile.photoUrl,
      pvpRating: profile.pvpRating,
      equippedFrame: profile.equippedFrame,
      clanTag: profile.clanTag,
    });
  };

  const handleSpectateRoom = (code: string) => {
    const clean = code.trim().toUpperCase();
    if (!clean) return;
    setLastAttemptedCode(clean);
    soundEngine.playClick();
    sendWs({
      type: 'join_spectator',
      code: clean,
      playerId: profile.uid,
      playerName: profile.displayName,
    });
  };

  const handleToggleQuickMatch = () => {
    soundEngine.playClick();
    if (inQueue) {
      sendWs({ type: 'cancel_quick_match' });
    } else {
      sendWs({
        type: 'join_quick_match',
        playerId: profile.uid,
        playerName: profile.displayName,
        photoUrl: profile.photoUrl,
        pvpRating: profile.pvpRating,
        equippedFrame: profile.equippedFrame,
        clanTag: profile.clanTag,
        lang,
      });
    }
  };

  const handleSendEmote = (emoteId: EmoteId) => {
    soundEngine.playClick();
    sendWs({ type: 'send_emote', emoteId });
  };

  const handleSendChat = (chatId: QuickChatId) => {
    soundEngine.playClick();
    sendWs({ type: 'send_chat', chatId });
  };

  const handleCopyInvite = () => {
    if (!room) return;
    const url = `${window.location.origin}${window.location.pathname}?room=${room.code}`;
    void navigator.clipboard?.writeText(url);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleLeaveRoom = () => {
    sendWs({ type: 'leave_room' });
    setRoom(null);
    setSelectedAnswer(null);
    void fetchPublicRooms();
  };

  const handleSubmitAnswer = useCallback(
    (idx: number) => {
      if (!room || room.status !== 'question' || selectedAnswer !== null) return;
      if (room.hostControlled && room.hostId === profile.uid) return;
      soundEngine.playLockIn();
      setSelectedAnswer(idx);
      sendWs({ type: 'submit_answer', answerIndex: idx });
    },
    [room, selectedAnswer, profile.uid]
  );

  // Keyboard shortcuts (1-4 / A-D) for multiplayer players
  useEffect(() => {
    if (!room || room.status !== 'question') return;
    const isMcHost = Boolean(room.hostControlled && room.hostId === profile.uid);
    const me = room.players.find((p) => p.id === profile.uid);
    if (!me || me.eliminated || isMcHost || selectedAnswer !== null) return;
    const onKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA') return;
      const map: Record<string, number> = { '1': 0, '2': 1, '3': 2, '4': 3, a: 0, b: 1, c: 2, d: 3 };
      const key = e.key.toLowerCase();
      if (key in map) {
        e.preventDefault();
        handleSubmitAnswer(map[key]);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [room, profile.uid, selectedAnswer, handleSubmitAnswer]);

  const toggleProjectorFullscreen = useCallback(() => {
    if (typeof document === 'undefined') return;
    if (document.fullscreenElement) {
      void document.exitFullscreen?.().catch(() => {});
    } else {
      void document.documentElement.requestFullscreen?.().catch(() => {});
    }
  }, []);

  // Presenter Hotkeys while Classroom Projector Mode is active (Space/Enter: Reveal or Next, F: Fullscreen, Esc: Exit)
  useEffect(() => {
    if (!broadcastMode || !room) return;
    const isMc = Boolean(room.hostControlled && room.hostId === profile.uid);
    const onPresenterKey = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA') return;
      if (e.key === 'Escape') {
        setBroadcastMode(false);
        if (document.fullscreenElement) {
          void document.exitFullscreen?.().catch(() => {});
        }
        return;
      }
      if (e.key.toLowerCase() === 'f') {
        e.preventDefault();
        toggleProjectorFullscreen();
        return;
      }
      if (isMc && (e.key === ' ' || e.key === 'Enter')) {
        e.preventDefault();
        if (room.status === 'question') {
          sendWs({ type: 'host_reveal_now' });
        } else if (room.status === 'reveal') {
          sendWs({ type: 'host_next_question' });
        }
      }
    };
    window.addEventListener('keydown', onPresenterKey);
    return () => window.removeEventListener('keydown', onPresenterKey);
  }, [broadcastMode, room, profile.uid, toggleProjectorFullscreen]);

  const handleUseDoubleItem = () => {
    if (!room || room.status !== 'question' || profile.itemDoublePrize <= 0) return;
    const me = room.players.find((p) => p.id === profile.uid);
    if (!me || me.doubleActive || me.answeredCurrent) return;
    onConsumeItem('doublePrize');
    soundEngine.playItemUse();
    sendWs({ type: 'use_double' });
  };

  if (!isOnline) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-12 text-center space-y-4">
        <div className="w-14 h-14 mx-auto rounded-2xl bg-[#0E1A30] border border-white/10 flex items-center justify-center">
          <WifiOff className="w-6 h-6 text-[#E5B84B]" />
        </div>
        <h2 className="text-2xl font-display font-bold text-white">{t.multiplayerTitle}</h2>
        <p className="text-sm text-slate-400 max-w-md mx-auto">{t.offlineMode}</p>
      </div>
    );
  }

  // --- Active Room View ---
  if (room) {
    const me = room.players.find((p) => p.id === profile.uid);
    const isSpectator = !me;
    const isHost = !isSpectator && room.hostId === profile.uid;
    const isRoyale = room.mode === 'royale';
    const isTeam = room.mode === 'team';
    const isHostMode = room.mode === 'host' || Boolean(room.hostControlled);
    const isMcHost = isHostMode && isHost;
    const isEliminated = Boolean(me?.eliminated);
    const canAnswer = !isSpectator && !isEliminated && !isMcHost;
    const spectatorCount = room.spectatorCount ?? room.spectators?.length ?? 0;
    const maxCap = isRoyale ? 10 : isTeam ? 4 : isHostMode ? 40 : 8;
    const contestants = isHostMode
      ? room.players.filter((p) => p.id !== room.hostId)
      : room.players;
    const activePlayers = isRoyale ? contestants.filter((p) => !p.eliminated) : contestants;
    const answeredCount = activePlayers.filter((p) => p.answeredCurrent).length;
    const inviteUrl = `${window.location.origin}${window.location.pathname}?room=${room.code}`;

    return (
      <div className="mx-auto max-w-5xl px-4 py-6 space-y-6">
        {/* Room Header */}
        <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-white/10">
          <div>
            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-400">
              <span
                className={
                  isRoyale
                    ? 'text-rose-300 font-semibold'
                    : isTeam
                      ? 'text-sky-300 font-semibold'
                      : isHostMode
                        ? 'text-violet-300 font-semibold'
                        : ''
                }
              >
                {isRoyale
                  ? t.royaleTitle
                  : isTeam
                    ? specCopy.teamTitle
                    : isHostMode
                      ? mcCopy.hostRole
                      : room.isRanked
                        ? t.rankedMatchTag
                        : room.isPublic
                          ? t.publicRoom
                          : t.privateRoom}
              </span>
              <span aria-hidden="true">·</span>
              <span className="font-mono-num">
                {contestants.length}/{maxCap} {isHostMode ? mcCopy.contestants : t.playerCol}
              </span>
              {isRoyale && room.status !== 'waiting' && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="font-mono-num text-emerald-300 font-semibold">
                    {t.royaleAliveLabel}: {room.aliveCount ?? activePlayers.length}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span className="font-mono-num text-[#F2C964] font-semibold">
                    {t.royalePotLabel}: {room.potGold ?? 500} Gold
                  </span>
                </>
              )}
              {spectatorCount > 0 && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="font-mono-num text-sky-300 inline-flex items-center gap-1">
                    <Eye className="w-3.5 h-3.5" />
                    {spectatorCount} {specCopy.spectatorCount}
                  </span>
                </>
              )}
              {room.status !== 'waiting' && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="font-mono-num text-[#F2C964]">
                    {t.roundProgress} {room.currentRound}/{room.totalRounds}
                  </span>
                </>
              )}
            </div>
            <div className="mt-1 flex items-center gap-3">
              <span className="font-mono-num text-2xl font-bold tracking-wider text-[#F2C964]">
                {room.code}
              </span>
              {!room.isRanked && (
                <>
                  <button
                    onClick={handleCopyInvite}
                    className="min-h-[38px] px-3 rounded-lg border border-white/15 bg-[#0E1A30] text-xs font-medium text-slate-200 hover:border-[#E5B84B] inline-flex items-center gap-1.5 whitespace-nowrap"
                  >
                    {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                    {copied ? t.copied : t.copyInvite}
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowQrModal(true)}
                    className="min-h-[38px] px-3 rounded-lg border border-[#E5B84B]/45 bg-[#E5B84B]/12 text-xs font-semibold text-[#F2C964] hover:bg-[#E5B84B]/22 inline-flex items-center gap-1.5 whitespace-nowrap"
                  >
                    <QrCode className="w-3.5 h-3.5" />
                    <span>{lang === 'vi' ? 'Mã QR Phóng To' : 'Projector QR'}</span>
                  </button>
                </>
              )}
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setBroadcastMode((v) => !v)}
              className={`min-h-[44px] px-3 rounded-xl border text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap ${
                broadcastMode
                  ? 'border-cyan-400 bg-cyan-400/20 text-cyan-200'
                  : 'border-cyan-400/35 bg-[#0E1A30] text-cyan-200 hover:bg-cyan-500/15'
              }`}
              title={lang === 'vi' ? 'Chế độ trình chiếu Sân khấu TV toàn màn hình' : 'Full-screen TV Broadcast Stage Mode'}
            >
              <Monitor className="w-4 h-4" />
              <span className="hidden sm:inline">
                {lang === 'vi' ? 'Sân Khấu TV' : lang === 'ja' ? 'TVステージ' : lang === 'es' ? 'Modo TV' : 'TV Stage'}
              </span>
            </button>
            <button
              onClick={onToggleVoice}
              className={`min-h-[44px] px-3 rounded-xl border text-xs font-medium inline-flex items-center gap-1.5 whitespace-nowrap ${
                voiceEnabled
                  ? 'border-[#E5B84B]/60 bg-[#E5B84B]/15 text-[#F2C964]'
                  : 'border-white/15 bg-[#0E1A30] text-slate-300'
              }`}
            >
              {voiceEnabled ? <Mic className="w-4 h-4" /> : <MicOff className="w-4 h-4" />}
              <span className="hidden sm:inline">{voiceEnabled ? t.voiceOn : t.voiceOff}</span>
            </button>
            <button
              onClick={handleLeaveRoom}
              className="min-h-[44px] px-4 rounded-xl border border-white/15 bg-[#0E1A30] text-xs font-medium text-slate-300 hover:text-white inline-flex items-center gap-1.5 whitespace-nowrap"
            >
              <LogOut className="w-4 h-4" />
              {t.leaveRoom}
            </button>
          </div>
        </div>

        {isSpectator && (
          <div className="rounded-xl border border-sky-400/35 bg-sky-950/35 px-4 py-3 text-xs text-sky-100 flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2 font-semibold text-sky-300">
              <Eye className="w-4 h-4 shrink-0" />
              <span>{specCopy.spectatorBadge}</span>
            </div>
            <span className="text-sky-200/80">{specCopy.spectatorHint}</span>
          </div>
        )}

        {/* WAITING LOBBY */}
        {room.status === 'waiting' && (
          <div className="grid grid-cols-1 lg:grid-cols-[1fr_320px] gap-6 items-start">
            <div className="rounded-2xl bg-[#0E1A30] border border-white/10 p-5 space-y-4">
              <h3 className="font-display font-bold text-base text-white">
                {t.playerCol} ({room.players.length})
              </h3>
              <ul className="divide-y divide-white/8">
                {room.players.map((p) => (
                  <li key={p.id} className="py-3 flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <div
                        className={`w-9 h-9 rounded-full bg-[#132340] flex items-center justify-center text-xs font-bold text-[#F2C964] overflow-hidden shrink-0 ${
                          AVATAR_FRAMES[p.equippedFrame ?? 'default'].ringClass
                        }`}
                      >
                        <img
                          src={p.photoUrl || ASSETS.defaultAvatar}
                          alt={p.name}
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover"
                        />
                      </div>
                      <div className="min-w-0">
                        <div
                          className={`text-sm font-medium truncate ${
                            AVATAR_FRAMES[p.equippedFrame ?? 'default'].nameColorClass
                          }`}
                        >
                          {p.clanTag && (
                            <span className="font-mono-num text-xs text-cyan-300 mr-1.5">
                              [{p.clanTag}]
                            </span>
                          )}
                          {p.name} {p.id === profile.uid ? `(${t.youLabel})` : ''}
                          {p.isBot ? ' · BOT' : ''}
                        </div>
                        <div className="text-xs text-slate-400 font-mono-num">
                          {p.isHost ? t.hostLabel : t.playerCol} · {t.pvpDivisions[computePvpDivision(p.pvpRating ?? 1000)]} ({p.pvpRating ?? 1000} RP)
                        </div>
                      </div>
                    </div>
                      <div className="flex items-center gap-2 shrink-0">
                        {isTeam && (
                          <span
                            className={`text-[11px] font-bold ${
                              p.team === 'blue' ? 'text-sky-300' : 'text-[#F2C964]'
                            }`}
                          >
                            {p.team === 'blue' ? specCopy.teamBlue : specCopy.teamGold}
                          </span>
                        )}
                        <span
                          className={`text-xs font-medium ${
                            p.ready || p.isHost ? 'text-emerald-400' : 'text-slate-400'
                          }`}
                        >
                          {p.ready || p.isHost ? t.readyTag : t.waitingTag}
                        </span>
                      </div>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="rounded-2xl bg-[#0E1A30] border border-white/10 p-5 space-y-4">
                {!room.isRanked && (
                  <div className="rounded-xl bg-[#060D1C] border border-[#E5B84B]/25 p-4 flex flex-col items-center gap-2.5 text-center">
                    <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#F2C964]">
                      <QrCode className="w-3.5 h-3.5" />
                      <span>{mcCopy.scanQr}</span>
                    </div>
                    <QrCodeSvg value={inviteUrl} size={136} />
                    <div className="font-mono-num text-sm font-bold tracking-widest text-white">
                      {room.code}
                    </div>
                  </div>
                )}

                <div className="space-y-2 text-sm">
                  <div className="flex justify-between text-slate-400">
                    <span>{t.roundsLabel}</span>
                    <span className="font-mono-num text-white font-semibold">{room.totalRounds}</span>
                  </div>
                  <div className="flex justify-between gap-2 text-slate-400">
                    <span className="shrink-0">{t.navPacks}</span>
                    <span className="text-white font-medium text-right truncate">
                      {room.deckTitle ||
                        (room.packId === 'all'
                          ? t.allDownloadedPacks
                          : QUESTION_PACKS_META.find((p) => p.id === room.packId)?.title[lang] ?? room.packId)}
                    </span>
                  </div>
                </div>

                {isTeam && !isSpectator && (
                  <button
                    type="button"
                    onClick={() => sendWs({ type: 'switch_team' })}
                    className="w-full min-h-[42px] rounded-xl border border-sky-400/40 bg-sky-950/30 text-sky-200 font-semibold text-xs hover:bg-sky-900/40 inline-flex items-center justify-center gap-1.5"
                  >
                    <Shield className="w-4 h-4" />
                    {specCopy.switchTeam} ({me?.team === 'blue' ? specCopy.teamBlue : specCopy.teamGold})
                  </button>
                )}

                {isSpectator ? (
                  <p className="text-xs text-center text-sky-300 py-2">{specCopy.spectatorHint}</p>
                ) : isHost ? (
                  <button
                    onClick={() => sendWs({ type: 'start_match' })}
                    className="w-full min-h-[48px] rounded-xl bg-[#E5B84B] text-[#060D1C] font-bold text-sm hover:bg-[#F2C964] inline-flex items-center justify-center gap-2"
                  >
                    <Play className="w-4 h-4" />
                    {t.startMatch}
                  </button>
                ) : (
                  <div className="space-y-3">
                    <button
                      onClick={() => sendWs({ type: 'toggle_ready' })}
                      className={`w-full min-h-[48px] rounded-xl font-bold text-sm transition-colors ${
                        me?.ready
                          ? 'border border-white/20 bg-[#060D1C] text-slate-200'
                          : 'bg-[#E5B84B] text-[#060D1C]'
                      }`}
                    >
                      {me?.ready ? t.cancelReady : t.readyBtn}
                    </button>
                    <p className="text-xs text-center text-slate-400">{t.waitingHost}</p>
                  </div>
                )}
              </div>
            </div>
          )}

        {/* LIVE QUESTION / REVEAL */}
        {(room.status === 'question' || room.status === 'reveal') && room.currentQuestion && (
          <div className="grid grid-cols-1 lg:grid-cols-[1fr_290px] gap-6 items-start">
            <div className="space-y-4">
              {isRoyale && isEliminated && (
                <div className="rounded-xl border border-rose-500/35 bg-rose-950/35 px-4 py-2.5 text-xs font-medium text-rose-200 flex items-center gap-2">
                  <Skull className="w-4 h-4 shrink-0" />
                  <span>{t.royaleSpectating}</span>
                </div>
              )}

              {isRoyale && room.suddenSaveNotice && room.status === 'reveal' && (
                <div className="rounded-xl border border-amber-400/45 bg-amber-500/15 px-4 py-2.5 text-xs font-semibold text-amber-200">
                  ★ {t.royaleSuddenSave}
                </div>
              )}

              {/* Server Timer + Status */}
              <div className="flex items-center justify-between text-xs text-slate-300">
                <span>
                  {t.categories[room.currentQuestion.category]} · {answeredCount}/{activePlayers.length} {t.answeredCount}
                </span>
                <span className={`font-mono-num text-sm font-bold ${remainingSec <= 5 ? 'text-red-400' : 'text-[#F2C964]'}`}>
                  {room.status === 'question' ? `${remainingSec}s` : t.explanationLabel}
                </span>
              </div>
              <div className="h-2 rounded-full bg-[#0E1A30] overflow-hidden">
                <div
                  className={`h-full transition-transform duration-200 origin-left ${
                    remainingSec <= 5 ? 'bg-red-500' : 'bg-[#E5B84B]'
                  }`}
                  style={{ transform: `scaleX(${room.status === 'question' ? remainingSec / 20 : 1})` }}
                />
              </div>

              {isTeam && room.teamScores && (
                <div className="rounded-xl bg-[#0E1A30] border border-white/10 p-3.5 space-y-2">
                  <div className="flex items-center justify-between text-xs font-bold">
                    <span className="text-[#F2C964] font-mono-num">
                      {specCopy.teamGold}: {room.teamScores.gold.toLocaleString()}
                    </span>
                    <span className="text-sky-300 font-mono-num">
                      {specCopy.teamBlue}: {room.teamScores.blue.toLocaleString()}
                    </span>
                  </div>
                  <div className="h-2.5 rounded-full bg-sky-500/45 overflow-hidden">
                    <div
                      className="h-full bg-[#E5B84B] transition-all duration-300"
                      style={{
                        width: `${
                          room.teamScores.gold === 0 && room.teamScores.blue === 0
                            ? 50
                            : Math.round(
                                (room.teamScores.gold /
                                  Math.max(1, room.teamScores.gold + room.teamScores.blue)) *
                                  100
                              )
                        }%`,
                      }}
                    />
                  </div>
                </div>
              )}

              {isMcHost && (
                <div className="rounded-2xl border border-violet-400/40 bg-violet-950/35 p-4 flex flex-wrap items-center justify-between gap-3">
                  <div className="space-y-0.5">
                    <div className="inline-flex items-center gap-1.5 text-xs font-bold text-violet-200">
                      <Radio className="w-4 h-4 text-violet-300" />
                      <span>{mcCopy.hostRole}</span>
                    </div>
                    <p className="text-xs text-slate-300">{mcCopy.hostBanner}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    {room.status === 'question' ? (
                      <button
                        type="button"
                        onClick={() => sendWs({ type: 'host_reveal_now' })}
                        className="min-h-[42px] px-4 rounded-xl bg-amber-400 text-[#060D1C] font-bold text-xs hover:bg-amber-300 inline-flex items-center gap-1.5 whitespace-nowrap"
                      >
                        <Check className="w-4 h-4" />
                        {mcCopy.revealNow}
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => sendWs({ type: 'host_next_question' })}
                        className="min-h-[42px] px-4 rounded-xl bg-emerald-400 text-[#060D1C] font-bold text-xs hover:bg-emerald-300 inline-flex items-center gap-1.5 whitespace-nowrap"
                      >
                        <SkipForward className="w-4 h-4" />
                        {mcCopy.nextQuestion}
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => {
                        soundEngine.playClick();
                        setBroadcastMode(true);
                      }}
                      className="min-h-[42px] px-3.5 rounded-xl border border-[#E5B84B]/50 bg-[#E5B84B]/15 text-[#F2C964] font-bold text-xs hover:bg-[#E5B84B]/25 inline-flex items-center gap-1.5 whitespace-nowrap"
                    >
                      <Monitor className="w-3.5 h-3.5" />
                      <span>{lang === 'vi' ? 'Màn chiếu lớp học' : 'Classroom Projector'}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        const header = ['Rank', 'Player', 'Clan', 'Score', 'Streak', 'Round'];
                        const rows = room.players.map((p, idx) => [
                          String(idx + 1),
                          `"${(p.name || '').replace(/"/g, '""')}"`,
                          `"${(p.clanTag || '').replace(/"/g, '""')}"`,
                          String(p.score),
                          String(p.streak),
                          `${room.currentRound}/${room.totalRounds}`,
                        ]);
                        const csvContent =
                          '\uFEFF' + [header.join(','), ...rows.map((r) => r.join(','))].join('\n');
                        const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
                        const url = URL.createObjectURL(blob);
                        const a = document.createElement('a');
                        a.href = url;
                        a.download = `trieuphu-live-${room.code}-r${room.currentRound}.csv`;
                        document.body.appendChild(a);
                        a.click();
                        document.body.removeChild(a);
                        URL.revokeObjectURL(url);
                      }}
                      className="min-h-[42px] px-3.5 rounded-xl border border-emerald-400/45 bg-emerald-500/15 text-emerald-200 font-semibold text-xs hover:bg-emerald-500/25 inline-flex items-center gap-1.5 whitespace-nowrap"
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>CSV</span>
                    </button>
                  </div>
                </div>
              )}

              <div className="rounded-2xl bg-[#0E1A30] border border-white/10 p-6 space-y-4">
                <div className="flex items-start justify-between gap-3">
                  <h2 className="question-text-lg text-lg sm:text-2xl font-display font-bold text-white leading-snug">
                    {room.currentQuestion.text[lang]}
                  </h2>
                  <button
                    type="button"
                    onClick={() => {
                      voiceNarrator.unlockSpeaker();
                      voiceNarrator.speakQuestion(
                        room.currentQuestion!.text[lang],
                        room.currentQuestion!.options[lang],
                        lang,
                        room.currentRound,
                        [],
                        true
                      );
                    }}
                    className="min-h-[40px] px-3 rounded-xl border border-white/15 bg-[#060D1C] text-xs font-semibold text-slate-200 hover:border-[#E5B84B]/50 hover:text-[#F2C964] inline-flex items-center gap-1.5 whitespace-nowrap shrink-0"
                    title={lang === 'vi' ? 'Đọc lại câu hỏi' : 'Read question aloud'}
                  >
                    <Volume2 className="w-4 h-4" />
                    <span className="hidden sm:inline">
                      {lang === 'vi' ? 'Đọc lại' : lang === 'ja' ? '読み上げ' : lang === 'es' ? 'Leer' : 'Read'}
                    </span>
                  </button>
                </div>
                {room.currentQuestion.visual && (
                  <QuestionVisual visual={room.currentQuestion.visual} lang={lang} compact />
                )}
              </div>

              {(isMcHost || room.status === 'reveal') && room.answerDistribution && (
                <div className="rounded-xl bg-[#0E1A30] border border-white/10 p-4 space-y-2.5">
                  <div className="flex items-center justify-between text-xs text-slate-400">
                    <span className="font-semibold text-slate-200">{mcCopy.distribution}</span>
                    <span className="font-mono-num">
                      {answeredCount}/{activePlayers.length}
                    </span>
                  </div>
                  <div className="grid grid-cols-4 gap-2">
                    {room.answerDistribution.map((count, i) => {
                      const totalDist = Math.max(
                        1,
                        room.answerDistribution!.reduce((s, n) => s + n, 0)
                      );
                      const pct = Math.round((count / totalDist) * 100);
                      const isCorrectBar = room.status === 'reveal' && room.revealData?.correctIndex === i;
                      return (
                        <div key={i} className="space-y-1 text-center">
                          <div className="h-14 rounded-lg bg-[#060D1C] border border-white/8 flex items-end overflow-hidden p-1">
                            <div
                              className={`w-full rounded-sm transition-all duration-300 ${
                                isCorrectBar ? 'bg-emerald-400' : 'bg-[#E5B84B]/80'
                              }`}
                              style={{ height: `${Math.max(8, pct)}%` }}
                            />
                          </div>
                          <div className="font-mono-num text-xs font-bold text-slate-200">
                            {LETTERS[i]} · {count}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {room.currentQuestion.options[lang].map((opt, idx) => {
                  const isMine = selectedAnswer === idx;
                  const isCorrect = room.revealData?.correctIndex === idx;
                  let cls = 'bg-[#0E1A30] border-white/12 text-slate-100 hover:border-[#E5B84B]/60';
                  if (room.status === 'reveal') {
                    if (isCorrect) cls = 'bg-emerald-950/80 border-emerald-400 text-emerald-50';
                    else if (isMine && !isCorrect) cls = 'bg-red-950/80 border-red-400 text-red-50';
                    else cls = 'bg-[#0B1528] border-white/8 text-slate-400';
                  } else if (isMine) {
                    cls = 'bg-[#E5B84B] border-[#F7DA82] text-[#060D1C] font-semibold';
                  } else if (!canAnswer) {
                    cls = 'bg-[#0B1528] border-white/8 text-slate-500 opacity-65 cursor-not-allowed';
                  }

                  return (
                    <button
                      key={idx}
                      disabled={room.status !== 'question' || selectedAnswer !== null || !canAnswer}
                      onClick={() => handleSubmitAnswer(idx)}
                      className={`min-h-[60px] rounded-xl border px-4 py-3.5 text-left flex items-center justify-between gap-3 transition-colors ${cls}`}
                    >
                      <span className="flex items-center gap-3">
                        <span className="font-mono-num text-sm font-bold w-7 h-7 rounded-lg bg-white/10 flex items-center justify-center shrink-0">
                          {LETTERS[idx]}
                        </span>
                        <span className="text-sm sm:text-base font-medium">{opt}</span>
                      </span>
                      {room.status === 'reveal' && isCorrect && <Check className="w-5 h-5 text-emerald-400 shrink-0" />}
                      {room.status === 'reveal' && isMine && !isCorrect && <X className="w-5 h-5 text-red-400 shrink-0" />}
                    </button>
                  );
                })}
              </div>

              {/* Multiplayer Double Booster */}
              {room.status === 'question' && selectedAnswer === null && canAnswer && (
                <div className="flex justify-end">
                  <button
                    disabled={profile.itemDoublePrize <= 0 || me?.doubleActive}
                    onClick={handleUseDoubleItem}
                    className="min-h-[44px] px-4 rounded-xl border border-white/15 bg-[#0E1A30] text-xs font-medium text-[#F2C964] hover:border-[#E5B84B] disabled:opacity-40 inline-flex items-center gap-2"
                  >
                    <Sparkles className="w-4 h-4" />
                    {me?.doubleActive ? t.doubleActiveTag : `${t.itemDoublePrize} (×${profile.itemDoublePrize})`}
                  </button>
                </div>
              )}

              {room.status === 'reveal' && room.revealData && (
                <div className="rounded-xl bg-[#0E1A30] border border-white/10 p-4 text-sm text-slate-300">
                  <strong className="text-white">{t.explanationLabel}: </strong>
                  {room.revealData.explanation[lang]}
                </div>
              )}

              {/* Live Studio Emotes & Quick Chat Bar */}
              <div className="rounded-xl bg-[#0E1A30] border border-white/10 px-4 py-3 space-y-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs text-slate-400">{t.emotesLabel}</span>
                  <div className="flex flex-wrap items-center gap-1.5">
                    {STUDIO_EMOTES.map((em) => (
                      <button
                        key={em.id}
                        type="button"
                        onClick={() => handleSendEmote(em.id)}
                        title={em.label[lang]}
                        className="min-h-[34px] px-2.5 rounded-lg bg-[#060D1C] border border-white/10 hover:border-[#E5B84B]/60 text-sm transition-transform active:scale-95 inline-flex items-center gap-1"
                      >
                        <span>{em.emoji}</span>
                        <span className="hidden sm:inline text-[11px] text-slate-300">
                          {em.label[lang]}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
                <div className="pt-2 border-t border-white/8 flex flex-wrap items-center gap-1.5">
                  <span className="text-[11px] text-slate-400 inline-flex items-center gap-1 mr-1">
                    <MessageSquare className="w-3.5 h-3.5 text-sky-300" />
                    {specCopy.quickChatLabel}:
                  </span>
                  {QUICK_CHAT_IDS.map((cid) => (
                    <button
                      key={cid}
                      type="button"
                      onClick={() => handleSendChat(cid)}
                      className="min-h-[30px] px-2.5 rounded-lg bg-[#060D1C] border border-white/10 hover:border-sky-400/50 text-[11px] text-slate-200 hover:text-sky-200 transition-colors"
                    >
                      {QUICK_CHAT_LABELS[cid][lang]}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Live Room Scoreboard */}
            <aside className="rounded-2xl bg-[#0E1A30] border border-white/10 p-4 space-y-3">
              <h3 className="text-xs font-medium text-slate-400 pb-2 border-b border-white/10 flex items-center justify-between">
                <span>{t.leaderboardTitle}</span>
                {isRoyale && (
                  <span className="text-emerald-300 font-mono-num">
                    {room.aliveCount ?? activePlayers.length}/{room.players.length}
                  </span>
                )}
              </h3>
              <ul className="space-y-2">
                {room.players.map((p, i) => (
                  <li
                    key={p.id}
                    className={`flex items-center justify-between gap-2 text-xs py-1.5 ${
                      p.eliminated ? 'opacity-45 line-through' : ''
                    }`}
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      <span className="font-mono-num text-slate-500 w-4">{i + 1}.</span>
                      <span className="text-slate-100 font-medium truncate">
                        {p.clanTag ? `[${p.clanTag}] ` : ''}
                        {p.name}
                      </span>
                      {p.eliminated && (
                        <Skull className="w-3.5 h-3.5 text-rose-400 shrink-0" />
                      )}
                      {!p.eliminated && room.status === 'question' && p.answeredCurrent && (
                        <Check className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                      )}
                    </div>
                    <div className="font-mono-num text-right shrink-0">
                      <div className="text-[#F2C964] font-bold">{p.score.toLocaleString()}</div>
                      {room.status === 'reveal' && p.lastAnswerPoints > 0 && (
                        <div className="text-[11px] text-emerald-400">+{p.lastAnswerPoints}</div>
                      )}
                    </div>
                  </li>
                ))}
              </ul>
            </aside>
          </div>
        )}

        {/* Floating Live Studio Emotes & Quick Chat Feed */}
        {(liveEmotes.length > 0 || liveChats.length > 0) && (
          <div className="fixed bottom-20 lg:bottom-6 right-4 z-40 space-y-2 pointer-events-none max-w-xs">
            {liveEmotes.map((ev) => {
              const def = STUDIO_EMOTES.find((e) => e.id === ev.emoteId);
              if (!def) return null;
              return (
                <div
                  key={ev.id}
                  className="rounded-xl bg-[#132340]/95 border border-[#E5B84B]/45 px-3.5 py-2 text-xs text-white shadow-xl flex items-center gap-2"
                >
                  <span className="text-base">{def.emoji}</span>
                  <span className="font-semibold text-[#F2C964]">{ev.playerName}</span>
                  <span className="text-slate-300">{def.label[lang]}</span>
                </div>
              );
            })}
            {liveChats.map((ch) => (
              <div
                key={ch.id}
                className="rounded-xl bg-[#0D1E38]/95 border border-sky-400/45 px-3.5 py-2 text-xs text-white shadow-xl flex items-center gap-2"
              >
                <MessageSquare className="w-3.5 h-3.5 text-sky-300 shrink-0" />
                <span
                  className={`font-semibold shrink-0 ${
                    ch.team === 'blue' ? 'text-sky-300' : 'text-[#F2C964]'
                  }`}
                >
                  {ch.playerName}:
                </span>
                <span className="text-slate-100">{QUICK_CHAT_LABELS[ch.chatId]?.[lang] ?? ch.chatId}</span>
              </div>
            ))}
          </div>
        )}

        {/* FINISHED PODIUM */}
        {room.status === 'finished' && (() => {
          const top3 = room.players.slice(0, 3);
          const podiumOrder = [top3[1], top3[0], top3[2]];
          const exportCsv = () => {
            const header = ['Rank', 'Player', 'Clan', 'Score', 'Streak', 'Status'];
            const rows = room.players.map((p, idx) => [
              String(idx + 1),
              `"${(p.name || '').replace(/"/g, '""')}"`,
              `"${(p.clanTag || '').replace(/"/g, '""')}"`,
              String(p.score),
              String(p.streak),
              p.eliminated ? 'Eliminated' : 'Active',
            ]);
            const csvContent = '\uFEFF' + [header.join(','), ...rows.map((r) => r.join(','))].join('\n');
            const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `trieuphu-room-${room.code}-${new Date().toISOString().slice(0, 10)}.csv`;
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
            URL.revokeObjectURL(url);
          };

          return (
            <div className="rounded-2xl bg-[#0E1A30] border border-[#E5B84B]/30 p-6 space-y-6">
              <ConfettiBurst active={true} />
              <div className="text-center space-y-2">
                <Crown className="w-10 h-10 text-[#E5B84B] mx-auto" />
                <h2 className="text-2xl font-display font-bold text-white">{t.matchFinished}</h2>
                {isTeam && room.teamScores ? (
                  <p className="text-sm text-[#F2C964]">
                    {specCopy.teamWins}:{' '}
                    <strong>
                      {room.teamScores.gold >= room.teamScores.blue
                        ? specCopy.teamGold
                        : specCopy.teamBlue}
                    </strong>{' '}
                    ·{' '}
                    <span className="font-mono-num">
                      {room.teamScores.gold.toLocaleString()} - {room.teamScores.blue.toLocaleString()}
                    </span>
                  </p>
                ) : (
                  room.players[0] && (
                    <p className="text-sm text-[#F2C964]">
                      {t.winnerLabel}: <strong>{room.players[0].name}</strong> ·{' '}
                      <span className="font-mono-num">{room.players[0].score.toLocaleString()} pts</span>
                    </p>
                  )
                )}
              </div>

              {/* Broadcast Top-3 Medal Podium */}
              {top3.length >= 2 && (
                <div className="grid grid-cols-3 gap-2.5 sm:gap-4 items-end max-w-xl mx-auto pt-4">
                  {podiumOrder.map((p, slotIdx) => {
                    if (!p) return <div key={slotIdx} />;
                    const rank = slotIdx === 1 ? 1 : slotIdx === 0 ? 2 : 3;
                    const heightCls = rank === 1 ? 'min-h-[144px]' : rank === 2 ? 'min-h-[116px]' : 'min-h-[96px]';
                    const ringCls =
                      rank === 1
                        ? 'border-[#E5B84B] bg-gradient-to-b from-[#E5B84B]/22 to-[#060D1C]'
                        : rank === 2
                          ? 'border-slate-300/50 bg-gradient-to-b from-slate-300/14 to-[#060D1C]'
                          : 'border-amber-700/60 bg-gradient-to-b from-amber-700/16 to-[#060D1C]';
                    const medalText = rank === 1 ? '🥇 #1' : rank === 2 ? '🥈 #2' : '🥉 #3';
                    return (
                      <div
                        key={p.id}
                        className={`rounded-2xl border p-3 sm:p-4 text-center flex flex-col justify-between ${heightCls} ${ringCls}`}
                      >
                        <div className="text-xs font-mono-num font-extrabold text-[#F2C964]">
                          {medalText}
                        </div>
                        <div className="font-display font-bold text-xs sm:text-sm text-white truncate">
                          {p.name}
                        </div>
                        <div className="font-mono-num text-sm sm:text-base font-extrabold text-white">
                          {p.score.toLocaleString()}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}

              <div className="divide-y divide-white/10">
                {room.players.map((p, idx) => (
                  <div key={p.id} className="py-3 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <span className="font-mono-num text-sm font-bold text-[#E5B84B] w-6">#{idx + 1}</span>
                      <span className="text-sm font-medium text-white">
                        {p.name} {p.id === profile.uid ? `(${t.youLabel})` : ''}
                      </span>
                    </div>
                    <span className="font-mono-num text-sm font-bold text-[#F2C964]">
                      {p.score.toLocaleString()} pts
                    </span>
                  </div>
                ))}
              </div>

              <div className="flex flex-wrap justify-center gap-3">
                {isHost && (
                  <button
                    onClick={() => sendWs({ type: 'start_match' })}
                    className="min-h-[48px] px-6 rounded-xl bg-[#E5B84B] text-[#060D1C] font-bold text-sm hover:bg-[#F2C964]"
                  >
                    {t.playAgain}
                  </button>
                )}
                <button
                  type="button"
                  onClick={exportCsv}
                  className="min-h-[48px] px-5 rounded-xl border border-emerald-400/45 bg-emerald-500/12 text-emerald-200 font-semibold text-sm hover:bg-emerald-500/20 inline-flex items-center gap-2 whitespace-nowrap"
                >
                  <Download className="w-4 h-4" />
                  <span>{lang === 'vi' ? 'Xuất bảng điểm CSV' : 'Export CSV Scores'}</span>
                </button>
                {onOpenVictoryCard && !isSpectator && (
                  <button
                    onClick={onOpenVictoryCard}
                    className="min-h-[48px] px-5 rounded-xl border border-[#E5B84B]/45 bg-[#060D1C] text-[#F2C964] font-semibold text-sm hover:bg-[#132340] inline-flex items-center gap-2 whitespace-nowrap"
                  >
                    <Share2 className="w-4 h-4" />
                    {specCopy.shareCard}
                  </button>
                )}
                <button
                  onClick={handleLeaveRoom}
                  className="min-h-[48px] px-6 rounded-xl border border-white/15 bg-[#060D1C] text-slate-200 font-medium text-sm whitespace-nowrap"
                >
                  {t.leaveRoom}
                </button>
              </div>
            </div>
          );
        })()}

        {/* TV Broadcast / Projector Full-Screen Stage Overlay */}
        {broadcastMode && (
          <div className="fixed inset-0 z-50 bg-[#060D1C] text-white overflow-y-auto p-5 sm:p-8 flex flex-col justify-between gap-6">
            {/* Minimal Stage Header */}
            <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-white/10">
              <div className="flex items-center gap-4">
                <span className="font-mono-num text-2xl sm:text-3xl font-extrabold tracking-widest text-[#F2C964]">
                  {room.code}
                </span>
                <span className="text-sm sm:text-base text-slate-300 font-mono-num">
                  {room.status !== 'waiting'
                    ? `${t.roundProgress} ${room.currentRound}/${room.totalRounds}`
                    : `${contestants.length}/${maxCap} ${t.playerCol}`}
                </span>
              </div>

              <div className="flex items-center gap-2.5">
                {isMcHost && room.status === 'question' && (
                  <button
                    type="button"
                    onClick={() => sendWs({ type: 'host_reveal_now' })}
                    className="min-h-[44px] px-4 rounded-xl bg-amber-400 text-[#060D1C] font-bold text-xs sm:text-sm hover:bg-amber-300 inline-flex items-center gap-1.5 whitespace-nowrap"
                  >
                    <Check className="w-4 h-4" />
                    {mcCopy.revealNow}
                  </button>
                )}
                {isMcHost && room.status === 'reveal' && (
                  <button
                    type="button"
                    onClick={() => sendWs({ type: 'host_next_question' })}
                    className="min-h-[44px] px-4 rounded-xl bg-emerald-400 text-[#060D1C] font-bold text-xs sm:text-sm hover:bg-emerald-300 inline-flex items-center gap-1.5 whitespace-nowrap"
                  >
                    <SkipForward className="w-4 h-4" />
                    {mcCopy.nextQuestion}
                  </button>
                )}
                {!room.isRanked && (
                  <button
                    type="button"
                    onClick={() => setShowQrModal(true)}
                    className="min-h-[44px] px-3.5 rounded-xl border border-[#E5B84B]/45 bg-[#0E1A30] text-[#F2C964] text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap"
                  >
                    <QrCode className="w-4 h-4" />
                    QR
                  </button>
                )}
                <button
                  type="button"
                  onClick={toggleProjectorFullscreen}
                  className="min-h-[44px] px-3.5 rounded-xl border border-cyan-400/40 bg-[#0E1A30] text-cyan-200 hover:text-white text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap"
                >
                  <Monitor className="w-4 h-4" />
                  <span>{lang === 'vi' ? 'Toàn màn hình (F)' : 'Fullscreen (F)'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setBroadcastMode(false);
                    if (document.fullscreenElement) {
                      void document.exitFullscreen?.().catch(() => {});
                    }
                  }}
                  className="min-h-[44px] px-4 rounded-xl border border-white/20 bg-[#0E1A30] text-slate-200 hover:text-white text-xs sm:text-sm font-semibold inline-flex items-center gap-1.5 whitespace-nowrap"
                >
                  <Minimize2 className="w-4 h-4" />
                  {lang === 'vi' ? 'Thoát TV (Esc)' : 'Exit TV (Esc)'}
                </button>
              </div>
            </div>

            {/* Stage Main Body */}
            <div className="flex-1 flex flex-col justify-center max-w-7xl w-full mx-auto">
              {room.status === 'waiting' && (
                <div className="grid grid-cols-1 lg:grid-cols-[360px_1fr] gap-8 items-center">
                  <div className="rounded-3xl bg-[#0E1A30] border border-[#E5B84B]/40 p-6 flex flex-col items-center gap-4 text-center">
                    <QrCodeSvg value={inviteUrl} size={230} label={`ROOM ${room.code}`} />
                    <div className="font-mono-num text-4xl font-extrabold tracking-widest text-[#F2C964]">
                      {room.code}
                    </div>
                    <p className="text-xs text-slate-400 break-all">{inviteUrl}</p>
                    {isHost && (
                      <button
                        type="button"
                        onClick={() => sendWs({ type: 'start_match' })}
                        className="w-full min-h-[52px] rounded-xl bg-[#E5B84B] text-[#060D1C] font-bold text-base hover:bg-[#F2C964] inline-flex items-center justify-center gap-2"
                      >
                        <Play className="w-5 h-5" />
                        {t.startMatch}
                      </button>
                    )}
                  </div>
                  <div className="space-y-4">
                    <h2 className="font-display font-bold text-2xl sm:text-3xl text-white">
                      {t.playerCol} ({room.players.length})
                    </h2>
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                      {room.players.map((p) => (
                        <div
                          key={p.id}
                          className="rounded-2xl bg-[#0E1A30] border border-white/12 px-4 py-3 flex items-center justify-between gap-2"
                        >
                          <span className="font-semibold text-base text-white truncate">{p.name}</span>
                          <span className={`text-xs font-bold ${p.ready || p.isHost ? 'text-emerald-400' : 'text-slate-400'}`}>
                            {p.ready || p.isHost ? '✓' : '...'}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {(room.status === 'question' || room.status === 'reveal') && room.currentQuestion && (
                <div className="grid grid-cols-1 xl:grid-cols-[1fr_320px] gap-6 items-start">
                  <div className="space-y-6">
                    {/* Giant Timer & Bar */}
                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-base sm:text-lg font-semibold text-slate-300">
                          {t.categories[room.currentQuestion.category]} · {answeredCount}/{activePlayers.length} {t.answeredCount}
                        </span>
                        <span
                          className={`font-mono-num text-3xl sm:text-5xl font-extrabold ${
                            remainingSec <= 5 ? 'text-rose-400' : 'text-[#F2C964]'
                          }`}
                        >
                          {room.status === 'question' ? `${remainingSec}s` : '✓'}
                        </span>
                      </div>
                      <div className="h-3.5 rounded-full bg-[#0E1A30] overflow-hidden">
                        <div
                          className={`h-full transition-transform duration-200 origin-left ${
                            remainingSec <= 5 ? 'bg-rose-500' : 'bg-[#E5B84B]'
                          }`}
                          style={{ transform: `scaleX(${room.status === 'question' ? remainingSec / 20 : 1})` }}
                        />
                      </div>
                    </div>

                    {/* Oversized Question Panel */}
                    <div className="rounded-3xl bg-[#0E1A30] border border-[#E5B84B]/30 p-7 sm:p-10 space-y-5">
                      <h2 className="font-display font-extrabold text-2xl sm:text-4xl lg:text-5xl text-white leading-tight">
                        {room.currentQuestion.text[lang]}
                      </h2>
                      {room.currentQuestion.visual && (
                        <div className="flex justify-center">
                          <QuestionVisual visual={room.currentQuestion.visual} lang={lang} />
                        </div>
                      )}
                    </div>

                    {/* Oversized 2x2 Options */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {room.currentQuestion.options[lang].map((opt, idx) => {
                        const isCorrect = room.revealData?.correctIndex === idx;
                        const distCount = room.answerDistribution?.[idx] ?? 0;
                        const cls =
                          room.status === 'reveal'
                            ? isCorrect
                              ? 'bg-emerald-950/90 border-emerald-400 text-emerald-50'
                              : 'bg-[#091326] border-white/8 text-slate-500'
                            : 'bg-[#11203B] border-white/15 text-white';
                        return (
                          <div
                            key={idx}
                            className={`min-h-[82px] rounded-2xl border-2 px-5 py-4 flex items-center justify-between gap-4 ${cls}`}
                          >
                            <div className="flex items-center gap-4 min-w-0">
                              <span className="w-11 h-11 rounded-xl bg-[#060D1C] font-mono-num text-xl font-extrabold text-[#F2C964] flex items-center justify-center shrink-0">
                                {LETTERS[idx]}
                              </span>
                              <span className="text-lg sm:text-2xl font-bold leading-snug">{opt}</span>
                            </div>
                            {room.status === 'reveal' && (
                              <span className="font-mono-num text-lg font-bold shrink-0">
                                {distCount}
                              </span>
                            )}
                          </div>
                        );
                      })}
                    </div>

                    {room.status === 'reveal' && room.revealData && (
                      <div className="rounded-2xl bg-[#0E1A30] border border-emerald-400/35 px-6 py-4 text-base sm:text-lg text-slate-200">
                        <strong className="text-emerald-300">{t.explanationLabel}: </strong>
                        {room.revealData.explanation[lang]}
                      </div>
                    )}
                  </div>

                  {/* Live Stage Sidebar: Top-5 Leaderboard + Persistent Join QR */}
                  <div className="space-y-4">
                    <div className="rounded-3xl bg-[#0E1A30] border border-white/12 p-5 space-y-4">
                      <div className="flex items-center gap-2 text-sm font-bold text-[#F2C964] uppercase tracking-wider">
                        <Crown className="w-4 h-4" />
                        {lang === 'vi' ? 'Bảng Điểm Trực Tiếp' : 'Live Top 5'}
                      </div>
                      <div className="space-y-2.5">
                      {[...room.players]
                        .sort((a, b) => b.score - a.score)
                        .slice(0, 6)
                        .map((p, idx) => (
                          <div
                            key={p.id}
                            className={`rounded-xl px-3.5 py-3 flex items-center justify-between gap-2 border ${
                              idx === 0
                                ? 'bg-[#E5B84B]/15 border-[#E5B84B]/50'
                                : 'bg-[#060D1C] border-white/8'
                            }`}
                          >
                            <div className="flex items-center gap-2.5 min-w-0">
                              <span className="font-mono-num text-sm font-bold text-[#F2C964] w-6">
                                #{idx + 1}
                              </span>
                              <span className="text-base font-semibold text-white truncate">
                                {p.name}
                              </span>
                            </div>
                            <span className="font-mono-num text-base font-extrabold text-[#F2C964] shrink-0">
                              {p.score.toLocaleString()}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>

                    {!room.isRanked && (
                      <div className="rounded-3xl bg-[#0E1A30] border border-[#E5B84B]/30 p-4 flex items-center gap-3.5">
                        <div className="shrink-0 bg-white rounded-xl p-1.5">
                          <QrCodeSvg value={inviteUrl} size={96} />
                        </div>
                        <div className="min-w-0 space-y-1">
                          <div className="text-[11px] font-bold uppercase tracking-wider text-[#F2C964]">
                            {mcCopy.scanQr}
                          </div>
                          <div className="font-mono-num text-2xl font-extrabold tracking-widest text-white">
                            {room.code}
                          </div>
                          <div className="text-[11px] text-slate-400">
                            {lang === 'vi'
                              ? 'Quét để vào phòng ngay'
                              : lang === 'ja'
                                ? 'スキャンして今すぐ参加'
                                : lang === 'es'
                                  ? 'Escanea para unirte'
                                  : 'Scan to join live'}
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {room.status === 'finished' && (
                <div className="max-w-3xl mx-auto w-full text-center space-y-6">
                  <div className="w-20 h-20 mx-auto rounded-3xl bg-[#E5B84B]/15 border border-[#E5B84B]/50 flex items-center justify-center">
                    <Crown className="w-10 h-10 text-[#F2C964]" />
                  </div>
                  <h2 className="font-display font-extrabold text-4xl sm:text-5xl text-white">
                    {room.players[0]?.name || 'Champion'}
                  </h2>
                  <div className="font-mono-num text-3xl font-bold text-[#F2C964]">
                    {(room.players[0]?.score ?? 0).toLocaleString()} PTS
                  </div>
                  <div className="space-y-2.5 text-left">
                    {room.players.slice(0, 5).map((p, idx) => (
                      <div
                        key={p.id}
                        className="rounded-2xl bg-[#0E1A30] border border-white/12 px-5 py-3.5 flex items-center justify-between"
                      >
                        <span className="font-display font-bold text-lg text-white">
                          <span className="font-mono-num text-[#F2C964] mr-3">#{idx + 1}</span>
                          {p.name}
                        </span>
                        <span className="font-mono-num text-xl font-bold text-emerald-300">
                          {p.score.toLocaleString()} pts
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <div className="mt-4 pt-3 border-t border-white/10 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-400">
              <span>
                {lang === 'vi'
                  ? 'Phím trình chiếu (MC): Space / Enter — Mở đáp án hoặc Câu tiếp · F — Toàn màn hình · Esc — Thoát'
                  : lang === 'ja'
                    ? '司会ショートカット: Space / Enter — 解答表示・次へ · F — 全画面 · Esc — 終了'
                    : lang === 'es'
                      ? 'Atajos MC: Space / Enter — Revelar / Siguiente · F — Pantalla completa · Esc — Salir'
                      : 'Presenter hotkeys: Space / Enter — Reveal or Next · F — Fullscreen · Esc — Exit'}
              </span>
              <span className="font-mono-num text-[#F2C964]">
                ROOM {room.code}
              </span>
            </div>
          </div>
        )}

        {/* Full-Screen Projector QR Room Join Modal */}
        {showQrModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/82 p-4">
            <div className="w-full max-w-md rounded-3xl bg-[#0E1A30] border border-[#E5B84B]/50 p-6 sm:p-7 text-center space-y-5 shadow-2xl">
              <div className="flex items-center justify-between">
                <div className="inline-flex items-center gap-2 text-sm font-bold text-[#F2C964]">
                  <QrCode className="w-5 h-5" />
                  <span>{mcCopy.scanQr}</span>
                </div>
                <button
                  type="button"
                  onClick={() => setShowQrModal(false)}
                  className="min-h-[40px] min-w-[40px] rounded-xl bg-[#060D1C] border border-white/10 text-slate-400 hover:text-white flex items-center justify-center"
                  aria-label={t.close}
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="flex justify-center">
                <QrCodeSvg value={inviteUrl} size={236} label={`ROOM ${room.code}`} />
              </div>

              <div className="space-y-1">
                <div className="font-mono-num text-3xl font-extrabold tracking-widest text-[#F2C964]">
                  {room.code}
                </div>
                <p className="text-xs text-slate-300 break-all">{inviteUrl}</p>
              </div>

              <div className="flex justify-center gap-2.5">
                <button
                  type="button"
                  onClick={handleCopyInvite}
                  className="min-h-[44px] px-5 rounded-xl bg-[#E5B84B] text-[#060D1C] font-bold text-xs sm:text-sm hover:bg-[#F2C964] inline-flex items-center gap-2 whitespace-nowrap"
                >
                  {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                  <span>{copied ? t.copied : t.copyInvite}</span>
                </button>
                <button
                  type="button"
                  onClick={() => setShowQrModal(false)}
                  className="min-h-[44px] px-5 rounded-xl border border-white/15 bg-[#060D1C] text-slate-200 font-semibold text-xs sm:text-sm whitespace-nowrap"
                >
                  {t.close}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    );
  }

  // --- Lobby Discovery & Create / Join ---
  return (
    <div className="mx-auto max-w-6xl px-4 py-6 sm:py-8 space-y-8">
      <div className="space-y-2">
        <h1 className="text-2xl sm:text-3xl font-display font-bold text-white">{t.multiplayerTitle}</h1>
        <p className="text-sm text-slate-400 max-w-2xl">{t.multiplayerSubtitle}</p>
      </div>

      {!wsConnected && (
        <div className="rounded-xl border border-amber-500/30 bg-amber-950/30 px-4 py-3 text-xs text-amber-200">
          {t.reconnecting}
        </div>
      )}

      {errorMsg && (
        <div className="rounded-xl border border-red-500/30 bg-red-950/30 px-4 py-3 text-xs text-red-200 flex flex-wrap items-center justify-between gap-3">
          <span>
            {errorMsg === 'MATCH_ALREADY_STARTED' ? specCopy.watchInstead : errorMsg}
          </span>
          {errorMsg === 'MATCH_ALREADY_STARTED' && (lastAttemptedCode || joinCode.trim()) && (
            <button
              onClick={() => handleSpectateRoom(lastAttemptedCode || joinCode.trim())}
              className="min-h-[34px] px-3 rounded-lg bg-sky-500/20 border border-sky-400/50 text-sky-200 font-semibold hover:bg-sky-500/30 inline-flex items-center gap-1.5"
            >
              <Eye className="w-3.5 h-3.5" />
              {specCopy.watchLive}
            </button>
          )}
        </div>
      )}

      {/* Featured Arena Modes: Ranked 1v1 + Battle Royale + 2v2 Team Arena */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <section className="rounded-2xl bg-[#11203B] border border-[#E5B84B]/35 p-5 sm:p-6 flex flex-col justify-between gap-4">
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-300">
              <span className="font-semibold text-[#F2C964] inline-flex items-center gap-1.5">
                <Swords className="w-3.5 h-3.5" />
                {t.rankedMatchTag}
              </span>
              <span aria-hidden="true">·</span>
              <span className="font-mono-num text-emerald-300 font-semibold">
                {t.pvpDivisions[myDivision]} · {profile.pvpRating} RP
              </span>
              <span aria-hidden="true">·</span>
              <span className="font-mono-num text-slate-400">
                {queueSize} {t.queueWaiting}
              </span>
            </div>
            <h2 className="text-lg sm:text-xl font-display font-bold text-white">
              {t.quickMatchTitle}
            </h2>
            <p className="text-xs sm:text-sm text-slate-300">
              {inQueue ? t.searchingOpponent : t.quickMatchSubtitle}
            </p>
          </div>

          <button
            disabled={!wsConnected}
            onClick={handleToggleQuickMatch}
            className={`w-full sm:w-auto self-start min-h-[48px] px-6 rounded-xl font-bold text-sm transition-colors inline-flex items-center justify-center gap-2 whitespace-nowrap disabled:opacity-40 ${
              inQueue
                ? 'border border-red-400/50 bg-red-950/50 text-red-200 hover:bg-red-950/80'
                : 'bg-[#E5B84B] text-[#060D1C] hover:bg-[#F2C964]'
            }`}
          >
            <Swords className={`w-4 h-4 ${inQueue ? 'animate-pulse' : ''}`} />
            {inQueue ? t.cancelSearch : t.findOpponent}
          </button>
        </section>

        <section className="rounded-2xl bg-[#1A1328] border border-rose-400/35 p-5 sm:p-6 flex flex-col justify-between gap-4">
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-300">
              <span className="font-semibold text-rose-300 inline-flex items-center gap-1.5">
                <Skull className="w-3.5 h-3.5" />
                10 Players Knockout
              </span>
              <span aria-hidden="true">·</span>
              <span className="font-mono-num text-[#F2C964] font-semibold">
                {t.royalePotLabel}: 500 Gold
              </span>
            </div>
            <h2 className="text-lg sm:text-xl font-display font-bold text-white">
              {t.royaleTitle}
            </h2>
            <p className="text-xs sm:text-sm text-slate-300">{t.royaleSubtitle}</p>
          </div>

          <button
            disabled={!wsConnected}
            onClick={handleStartInstantRoyale}
            className="w-full sm:w-auto self-start min-h-[48px] px-6 rounded-xl bg-rose-500 text-white font-bold text-sm hover:bg-rose-400 disabled:opacity-40 transition-colors inline-flex items-center justify-center gap-2 whitespace-nowrap"
          >
            <Skull className="w-4 h-4" />
            {t.royaleQuickBtn}
          </button>
        </section>

        <section className="rounded-2xl bg-[#0D1F35] border border-sky-400/35 p-5 sm:p-6 flex flex-col justify-between gap-4">
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-300">
              <span className="font-semibold text-sky-300 inline-flex items-center gap-1.5">
                <Shield className="w-3.5 h-3.5" />
                {specCopy.teamGold} vs {specCopy.teamBlue}
              </span>
              <span aria-hidden="true">·</span>
              <span className="font-mono-num text-[#F2C964] font-semibold">+240 Gold</span>
            </div>
            <h2 className="text-lg sm:text-xl font-display font-bold text-white">
              {specCopy.teamTitle}
            </h2>
            <p className="text-xs sm:text-sm text-slate-300">{specCopy.teamSubtitle}</p>
          </div>

          <button
            disabled={!wsConnected}
            onClick={handleStartInstantTeam}
            className="w-full sm:w-auto self-start min-h-[48px] px-6 rounded-xl bg-sky-400 text-[#060D1C] font-bold text-sm hover:bg-sky-300 disabled:opacity-40 transition-colors inline-flex items-center justify-center gap-2 whitespace-nowrap"
          >
            <Shield className="w-4 h-4" />
            {specCopy.teamQuickBtn}
          </button>
        </section>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Create Room */}
        <div className="rounded-2xl bg-[#0E1A30] border border-white/10 p-6 space-y-5">
          <h2 className="font-display font-bold text-lg text-white">{t.createRoom}</h2>

          <div className="space-y-4">
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              <button
                type="button"
                onClick={() => setCreateMode('classic')}
                className={`min-h-[42px] rounded-xl border text-xs font-semibold transition-colors ${
                  createMode === 'classic'
                    ? 'bg-[#E5B84B] text-[#060D1C] border-[#E5B84B]'
                    : 'bg-[#060D1C] text-slate-300 border-white/10'
                }`}
              >
                Classic
              </button>
              <button
                type="button"
                onClick={() => setCreateMode('host')}
                className={`min-h-[42px] rounded-xl border text-xs font-semibold transition-colors inline-flex items-center justify-center gap-1 ${
                  createMode === 'host'
                    ? 'bg-violet-400 text-[#060D1C] border-violet-300'
                    : 'bg-[#060D1C] text-slate-300 border-white/10'
                }`}
              >
                <Radio className="w-3.5 h-3.5" />
                {mcCopy.modeLabel}
              </button>
              <button
                type="button"
                onClick={() => setCreateMode('team')}
                className={`min-h-[42px] rounded-xl border text-xs font-semibold transition-colors inline-flex items-center justify-center gap-1 ${
                  createMode === 'team'
                    ? 'bg-sky-400 text-[#060D1C] border-sky-300'
                    : 'bg-[#060D1C] text-slate-300 border-white/10'
                }`}
              >
                <Shield className="w-3.5 h-3.5" />
                2v2
              </button>
              <button
                type="button"
                onClick={() => setCreateMode('royale')}
                className={`min-h-[42px] rounded-xl border text-xs font-semibold transition-colors inline-flex items-center justify-center gap-1 ${
                  createMode === 'royale'
                    ? 'bg-rose-500 text-white border-rose-400'
                    : 'bg-[#060D1C] text-slate-300 border-white/10'
                }`}
              >
                <Skull className="w-3.5 h-3.5" />
                Royale
              </button>
            </div>

            {(createMode === 'classic' || createMode === 'host') && (
              <div className="space-y-2">
                <label className="text-xs text-slate-400 block">{t.roundsLabel}</label>
                <div className="grid grid-cols-3 gap-2">
                  {([5, 10, 15] as const).map((n) => (
                    <button
                      key={n}
                      onClick={() => setCreateRounds(n)}
                      className={`min-h-[44px] rounded-xl font-mono-num text-sm font-semibold border transition-colors ${
                        createRounds === n
                          ? 'bg-[#E5B84B] text-[#060D1C] border-[#E5B84B]'
                          : 'bg-[#060D1C] text-slate-300 border-white/10 hover:border-white/25'
                      }`}
                    >
                      {n}
                    </button>
                  ))}
                </div>
              </div>
            )}

            <div className="space-y-2">
              <label className="text-xs text-slate-400 block">{t.navPacks}</label>
              <select
                value={createPack}
                onChange={(e) => setCreatePack(e.target.value)}
                className="w-full min-h-[44px] rounded-xl bg-[#060D1C] border border-white/15 px-3.5 text-sm text-white focus:outline-none focus:border-[#E5B84B]"
              >
                <option value="all">{t.allDownloadedPacks}</option>
                {customSelectablePacks.length > 0 && (
                  <optgroup label={mcCopy.customDeckGroup}>
                    {customSelectablePacks.map((p) => (
                      <option key={p.id} value={p.id}>
                        ★ {p.title[lang] || p.title.en} ({p.questions.length})
                      </option>
                    ))}
                  </optgroup>
                )}
                {QUESTION_PACKS_META.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.title[lang]}
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <button
                onClick={() => setCreatePublic(true)}
                className={`min-h-[44px] rounded-xl border text-xs font-medium inline-flex items-center justify-center gap-1.5 ${
                  createPublic
                    ? 'bg-white/10 border-[#E5B84B] text-[#F2C964]'
                    : 'bg-[#060D1C] border-white/10 text-slate-400'
                }`}
              >
                <Globe className="w-4 h-4" />
                {t.publicRoom}
              </button>
              <button
                onClick={() => setCreatePublic(false)}
                className={`min-h-[44px] rounded-xl border text-xs font-medium inline-flex items-center justify-center gap-1.5 ${
                  !createPublic
                    ? 'bg-white/10 border-[#E5B84B] text-[#F2C964]'
                    : 'bg-[#060D1C] border-white/10 text-slate-400'
                }`}
              >
                <Lock className="w-4 h-4" />
                {t.privateRoom}
              </button>
            </div>
          </div>

          <button
            disabled={!wsConnected}
            onClick={handleCreateRoom}
            className="w-full min-h-[48px] rounded-xl bg-[#E5B84B] text-[#060D1C] font-bold text-sm hover:bg-[#F2C964] disabled:opacity-40 transition-colors"
          >
            {t.createRoom}
          </button>
        </div>

        {/* Join by Code & Open Lobbies */}
        <div className="rounded-2xl bg-[#0E1A30] border border-white/10 p-6 space-y-5">
          <h2 className="font-display font-bold text-lg text-white">{t.joinRoom}</h2>

          <div className="flex flex-wrap sm:flex-nowrap gap-2">
            <input
              type="text"
              value={joinCode}
              onChange={(e) => setJoinCode(e.target.value.toUpperCase().slice(0, 8))}
              placeholder={t.roomCodePlaceholder}
              className="flex-1 min-w-[140px] min-h-[48px] rounded-xl bg-[#060D1C] border border-white/15 px-4 font-mono-num text-sm uppercase tracking-wider text-white placeholder:text-slate-500 focus:outline-none focus:border-[#E5B84B]"
            />
            <button
              disabled={!wsConnected || joinCode.trim().length < 4}
              onClick={() => handleJoinRoom(joinCode)}
              className="min-h-[48px] px-4 rounded-xl bg-[#E5B84B] text-[#060D1C] font-bold text-xs sm:text-sm hover:bg-[#F2C964] disabled:opacity-40 whitespace-nowrap shrink-0"
            >
              {t.joinRoom}
            </button>
            <button
              disabled={!wsConnected || joinCode.trim().length < 4}
              onClick={() => handleSpectateRoom(joinCode)}
              className="min-h-[48px] px-3.5 rounded-xl border border-sky-400/45 bg-sky-950/30 text-sky-200 font-semibold text-xs hover:bg-sky-900/45 disabled:opacity-40 inline-flex items-center gap-1.5 whitespace-nowrap shrink-0"
              title={specCopy.watchLive}
            >
              <Eye className="w-4 h-4" />
              <span className="hidden sm:inline">{specCopy.watchLive}</span>
            </button>
          </div>

          <div className="pt-4 border-t border-white/10 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-medium text-slate-400">{t.publicRooms}</h3>
              <button
                onClick={() => void fetchPublicRooms()}
                className="min-h-[36px] min-w-[36px] flex items-center justify-center rounded-lg text-slate-400 hover:text-white"
                aria-label="Refresh lobbies"
              >
                <RefreshCw className="w-4 h-4" />
              </button>
            </div>

            {publicRooms.length === 0 ? (
              <p className="text-xs text-slate-500 py-4">{t.noPublicRooms}</p>
            ) : (
              <ul className="divide-y divide-white/8">
                {publicRooms.map((r) => {
                  const isLive = r.status !== 'waiting';
                  return (
                    <li key={r.code} className="py-3 flex flex-wrap items-center justify-between gap-3">
                      <div>
                        <div className="text-sm font-medium text-white flex items-center gap-2">
                          <span className="font-mono-num text-[#F2C964]">{r.code}</span>
                          <span className="text-slate-400">·</span>
                          <span>{r.hostName}</span>
                          <span className="text-slate-500">·</span>
                          <span className={`text-xs font-semibold ${isLive ? 'text-rose-300' : 'text-emerald-400'}`}>
                            {isLive ? specCopy.liveNow : specCopy.waitingLobby}
                          </span>
                        </div>
                        <div className="text-xs text-slate-400 font-mono-num mt-0.5 flex items-center gap-2">
                          <span>
                            {r.playerCount}/{r.maxPlayers} · {r.totalRounds} {t.roundsLabel}
                          </span>
                          {(r.spectatorCount ?? 0) > 0 && (
                            <>
                              <span>·</span>
                              <span className="text-sky-300 inline-flex items-center gap-1">
                                <Eye className="w-3 h-3" />
                                {r.spectatorCount}
                              </span>
                            </>
                          )}
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        {!isLive && (
                          <button
                            disabled={!wsConnected}
                            onClick={() => handleJoinRoom(r.code)}
                            className="min-h-[38px] px-3.5 rounded-lg border border-[#E5B84B]/50 text-xs font-semibold text-[#F2C964] hover:bg-[#E5B84B] hover:text-[#060D1C] transition-colors inline-flex items-center gap-1.5 whitespace-nowrap"
                          >
                            <Users className="w-3.5 h-3.5" />
                            {t.joinRoom}
                          </button>
                        )}
                        <button
                          disabled={!wsConnected}
                          onClick={() => handleSpectateRoom(r.code)}
                          className="min-h-[38px] px-3.5 rounded-lg border border-sky-400/45 bg-sky-950/30 text-xs font-semibold text-sky-200 hover:bg-sky-500/25 transition-colors inline-flex items-center gap-1.5 whitespace-nowrap"
                        >
                          <Eye className="w-3.5 h-3.5" />
                          {specCopy.watchLive}
                        </button>
                      </div>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
