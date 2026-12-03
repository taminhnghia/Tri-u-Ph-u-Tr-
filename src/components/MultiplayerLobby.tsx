import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  Check,
  Copy,
  Crown,
  Eye,
  Globe,
  Lock,
  LogOut,
  Mic,
  MicOff,
  Play,
  RefreshCw,
  Share2,
  Skull,
  Sparkles,
  Swords,
  Users,
  WifiOff,
  X,
} from 'lucide-react';
import {
  AVATAR_FRAMES,
  STUDIO_EMOTES,
  computePvpDivision,
} from '../data/achievements.ts';
import { TRANSLATIONS } from '../data/i18n.ts';
import { QUESTION_PACKS_META } from '../data/questions.ts';
import { soundEngine } from '../lib/soundEngine.ts';
import { voiceNarrator } from '../lib/voiceNarrator.ts';
import type {
  EmoteId,
  ItemType,
  Language,
  MultiplayerRoomState,
  PublicRoomSummary,
  RoomEmoteEvent,
  UserProfileData,
} from '../types/game.ts';

interface MultiplayerLobbyProps {
  lang: Language;
  profile: UserProfileData;
  isOnline: boolean;
  voiceEnabled: boolean;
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
    isRoyale?: boolean
  ) => void;
  onOpenVictoryCard?: () => void;
}

const LETTERS = ['A', 'B', 'C', 'D'] as const;

export const MultiplayerLobby: React.FC<MultiplayerLobbyProps> = ({
  lang,
  profile,
  isOnline,
  voiceEnabled,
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
  const [liveEmotes, setLiveEmotes] = useState<RoomEmoteEvent[]>([]);
  const myDivision = computePvpDivision(profile.pvpRating);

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
    },
  }[lang];

  // Create room options
  const [createMode, setCreateMode] = useState<'classic' | 'royale'>('classic');
  const [createRounds, setCreateRounds] = useState<5 | 10 | 15>(10);
  const [createPublic, setCreatePublic] = useState(true);
  const [createPack, setCreatePack] = useState<string>('all');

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
                const isWinner = incomingRoom.players[0]?.id === profile.uid;
                const isRoyale = incomingRoom.mode === 'royale';
                if (me) {
                  const royalePot = isRoyale && isWinner ? (incomingRoom.potGold ?? 500) : 0;
                  const rankedBonus = incomingRoom.isRanked ? (isWinner ? 220 : 60) : 0;
                  const gold = Math.max(
                    40,
                    Math.round(me.score / 25) + (isWinner && !isRoyale ? 150 : 0) + rankedBonus + royalePot
                  );
                  onMatchReward(
                    gold,
                    me.score * 1000,
                    isWinner,
                    Boolean(incomingRoom.isRanked),
                    isRoyale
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

  // Speak multiplayer question when voiceEnabled is active
  useEffect(() => {
    if (voiceEnabled && room?.status === 'question' && room.currentQuestion) {
      voiceNarrator.speakQuestion(
        room.currentQuestion.text[lang],
        room.currentQuestion.options[lang],
        lang,
        room.currentRound
      );
    }
  }, [voiceEnabled, room?.status, room?.currentRound, room?.currentQuestion, lang]);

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
    sendWs({
      type: 'create_room',
      mode: createMode,
      playerId: profile.uid,
      playerName: profile.displayName,
      photoUrl: profile.photoUrl,
      pvpRating: profile.pvpRating,
      equippedFrame: profile.equippedFrame,
      clanTag: profile.clanTag,
      totalRounds: createMode === 'royale' ? 12 : createRounds,
      isPublic: createPublic,
      lang,
      packId: createPack,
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

  const handleSubmitAnswer = (idx: number) => {
    if (!room || room.status !== 'question' || selectedAnswer !== null) return;
    soundEngine.playLockIn();
    setSelectedAnswer(idx);
    sendWs({ type: 'submit_answer', answerIndex: idx });
  };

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
    const isEliminated = Boolean(me?.eliminated);
    const canAnswer = !isSpectator && !isEliminated;
    const spectatorCount = room.spectatorCount ?? room.spectators?.length ?? 0;
    const maxCap = isRoyale ? 10 : 8;
    const activePlayers = isRoyale ? room.players.filter((p) => !p.eliminated) : room.players;
    const answeredCount = activePlayers.filter((p) => p.answeredCurrent).length;

    return (
      <div className="mx-auto max-w-5xl px-4 py-6 space-y-6">
        {/* Room Header */}
        <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-white/10">
          <div>
            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-400">
              <span className={isRoyale ? 'text-rose-300 font-semibold' : ''}>
                {isRoyale
                  ? t.royaleTitle
                  : room.isRanked
                    ? t.rankedMatchTag
                    : room.isPublic
                      ? t.publicRoom
                      : t.privateRoom}
              </span>
              <span aria-hidden="true">·</span>
              <span className="font-mono-num">
                {room.players.length}/{maxCap} {t.playerCol}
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
                <button
                  onClick={handleCopyInvite}
                  className="min-h-[38px] px-3 rounded-lg border border-white/15 bg-[#0E1A30] text-xs font-medium text-slate-200 hover:border-[#E5B84B] inline-flex items-center gap-1.5 whitespace-nowrap"
                >
                  {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                  {copied ? t.copied : t.copyInvite}
                </button>
              )}
            </div>
          </div>

          <div className="flex items-center gap-2">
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
                        {p.photoUrl ? (
                          <img src={p.photoUrl} alt={p.name} referrerPolicy="no-referrer" className="w-full h-full object-cover" />
                        ) : (
                          p.name.slice(0, 1).toUpperCase()
                        )}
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
                    <span
                      className={`text-xs font-medium ${
                        p.ready || p.isHost ? 'text-emerald-400' : 'text-slate-400'
                      }`}
                    >
                      {p.ready || p.isHost ? t.readyTag : t.waitingTag}
                    </span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="rounded-2xl bg-[#0E1A30] border border-white/10 p-5 space-y-4">
              <div className="space-y-2 text-sm">
                <div className="flex justify-between text-slate-400">
                  <span>{t.roundsLabel}</span>
                  <span className="font-mono-num text-white font-semibold">{room.totalRounds}</span>
                </div>
                <div className="flex justify-between text-slate-400">
                  <span>{t.navPacks}</span>
                  <span className="text-white font-medium">
                    {room.packId === 'all'
                      ? t.allDownloadedPacks
                      : QUESTION_PACKS_META.find((p) => p.id === room.packId)?.title[lang] ?? room.packId}
                  </span>
                </div>
              </div>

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

              <div className="rounded-2xl bg-[#0E1A30] border border-white/10 p-6">
                <h2 className="text-lg sm:text-2xl font-display font-bold text-white leading-snug">
                  {room.currentQuestion.text[lang]}
                </h2>
              </div>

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

              {/* Live Studio Emote Bar */}
              <div className="rounded-xl bg-[#0E1A30] border border-white/10 px-4 py-3 flex flex-wrap items-center justify-between gap-3">
                <span className="text-xs text-slate-400">{t.emotesLabel}</span>
                <div className="flex flex-wrap items-center gap-1.5">
                  {STUDIO_EMOTES.map((em) => (
                    <button
                      key={em.id}
                      type="button"
                      onClick={() => handleSendEmote(em.id)}
                      title={em.label[lang]}
                      className="min-h-[36px] px-2.5 rounded-lg bg-[#060D1C] border border-white/10 hover:border-[#E5B84B]/60 text-sm transition-transform active:scale-95 inline-flex items-center gap-1"
                    >
                      <span>{em.emoji}</span>
                      <span className="hidden sm:inline text-[11px] text-slate-300">
                        {em.label[lang]}
                      </span>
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

        {/* Floating Live Studio Emotes Feed */}
        {liveEmotes.length > 0 && (
          <div className="fixed bottom-20 lg:bottom-6 right-4 z-40 space-y-2 pointer-events-none">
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
          </div>
        )}

        {/* FINISHED PODIUM */}
        {room.status === 'finished' && (
          <div className="rounded-2xl bg-[#0E1A30] border border-[#E5B84B]/30 p-6 space-y-6">
            <div className="text-center space-y-2">
              <Crown className="w-10 h-10 text-[#E5B84B] mx-auto" />
              <h2 className="text-2xl font-display font-bold text-white">{t.matchFinished}</h2>
              {room.players[0] && (
                <p className="text-sm text-[#F2C964]">
                  {t.winnerLabel}: <strong>{room.players[0].name}</strong> ·{' '}
                  <span className="font-mono-num">{room.players[0].score.toLocaleString()} pts</span>
                </p>
              )}
            </div>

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
              {onOpenVictoryCard && !isSpectator && (
                <button
                  onClick={onOpenVictoryCard}
                  className="min-h-[48px] px-5 rounded-xl border border-[#E5B84B]/45 bg-[#060D1C] text-[#F2C964] font-semibold text-sm hover:bg-[#132340] inline-flex items-center gap-2"
                >
                  <Share2 className="w-4 h-4" />
                  {specCopy.shareCard}
                </button>
              )}
              <button
                onClick={handleLeaveRoom}
                className="min-h-[48px] px-6 rounded-xl border border-white/15 bg-[#060D1C] text-slate-200 font-medium text-sm"
              >
                {t.leaveRoom}
              </button>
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

      {/* Featured Arena Modes: Ranked 1v1 + Battle Royale 10-Player Knockout */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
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
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Create Room */}
        <div className="rounded-2xl bg-[#0E1A30] border border-white/10 p-6 space-y-5">
          <h2 className="font-display font-bold text-lg text-white">{t.createRoom}</h2>

          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setCreateMode('classic')}
                className={`min-h-[42px] rounded-xl border text-xs font-semibold transition-colors ${
                  createMode === 'classic'
                    ? 'bg-[#E5B84B] text-[#060D1C] border-[#E5B84B]'
                    : 'bg-[#060D1C] text-slate-300 border-white/10'
                }`}
              >
                {t.createRoom}
              </button>
              <button
                type="button"
                onClick={() => setCreateMode('royale')}
                className={`min-h-[42px] rounded-xl border text-xs font-semibold transition-colors inline-flex items-center justify-center gap-1.5 ${
                  createMode === 'royale'
                    ? 'bg-rose-500 text-white border-rose-400'
                    : 'bg-[#060D1C] text-slate-300 border-white/10'
                }`}
              >
                <Skull className="w-3.5 h-3.5" />
                {t.royaleCreateBtn}
              </button>
            </div>

            {createMode === 'classic' && (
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
