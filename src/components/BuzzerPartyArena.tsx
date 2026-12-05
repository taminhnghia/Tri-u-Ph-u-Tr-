import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Bell,
  Check,
  ChevronRight,
  Download,
  LogOut,
  Mic,
  MicOff,
  Minimize2,
  Monitor,
  RotateCcw,
  Trophy,
  Users,
  X,
  Zap,
} from 'lucide-react';
import { ConfettiBurst } from './ConfettiBurst.tsx';
import { QuestionVisual } from './QuestionVisual.tsx';
import { TRANSLATIONS } from '../data/i18n.ts';
import { soundEngine } from '../lib/soundEngine.ts';
import { voiceNarrator } from '../lib/voiceNarrator.ts';
import { downloadOrShareWinnerCard } from '../lib/winnerCardGenerator.ts';
import type { Language, Question, QuestionCategory } from '../types/game.ts';

interface BuzzerPartyArenaProps {
  lang: Language;
  questionPool: Question[];
  voiceEnabled: boolean;
  onToggleVoice: () => void;
  onFinishParty: (result: {
    winnerName: string;
    winnerScore: number;
    playerCount: number;
    roundsPlayed: number;
    goldEarned: number;
  }) => void;
  onExit: () => void;
}

interface PartyPlayer {
  id: number;
  name: string;
  score: number;
  correct: number;
  colorBg: string;
  colorBorder: string;
  colorText: string;
  keyHint: string;
}

const OPTION_LETTERS = ['A', 'B', 'C', 'D'] as const;
const BUZZ_ANSWER_SEC = 8;

const PLAYER_SLOTS = [
  { keyHint: 'Q', colorBg: 'bg-amber-500/20', colorBorder: 'border-amber-400', colorText: 'text-amber-300' },
  { keyHint: 'P', colorBg: 'bg-sky-500/20', colorBorder: 'border-sky-400', colorText: 'text-sky-300' },
  { keyHint: 'Z', colorBg: 'bg-emerald-500/20', colorBorder: 'border-emerald-400', colorText: 'text-emerald-300' },
  { keyHint: 'M', colorBg: 'bg-rose-500/20', colorBorder: 'border-rose-400', colorText: 'text-rose-300' },
] as const;

const COPY: Record<
  Language,
  {
    title: string;
    subtitle: string;
    playersCount: string;
    roundsCount: string;
    categoryLabel: string;
    allCats: string;
    startParty: string;
    buzzNow: string;
    stealOpen: string;
    answeringTurn: string;
    finalDouble: string;
    skipRound: string;
    nextRound: string;
    championTitle: string;
    sharePng: string;
    rematch: string;
    keyTip: string;
    correctPts: string;
    wrongSteal: string;
    allMissed: string;
  }
> = {
  vi: {
    title: 'Đấu Bấm Chuông Nhóm 2–4 Người',
    subtitle: 'Chơi ngay trên 1 điện thoại, máy tính bảng hoặc laptop! Ai nhanh tay bấm chuông trước giành quyền trả lời — sai bị cướp lượt!',
    playersCount: 'Số người chơi',
    roundsCount: 'Số vòng đấu',
    categoryLabel: 'Chủ đề',
    allCats: 'Tất cả lĩnh vực',
    startParty: 'Bắt đầu Bấm Chuông!',
    buzzNow: 'BẤM CHUÔNG!',
    stealOpen: 'CƯỚP LƯỢT!',
    answeringTurn: 'đang trả lời',
    finalDouble: 'VÒNG CHUNG KẾT ×2 ĐIỂM',
    skipRound: 'Mở đáp án',
    nextRound: 'Câu tiếp theo',
    championTitle: 'Quán Quân Đêm Tiệc Trí Tuệ!',
    sharePng: 'Tải / Chia sẻ Ảnh Quán Quân PNG',
    rematch: 'Đấu lại ván mới',
    keyTip: 'Phím tắt bàn phím: Q · P · Z · M để bấm chuông · 1–4 để chọn đáp án',
    correctPts: 'Chính xác!',
    wrongSteal: 'Chưa đúng! Các người chơi còn lại được bấm chuông cướp lượt!',
    allMissed: 'Không ai trả lời đúng câu này.',
  },
  en: {
    title: 'Couch Party Buzzer Arena (2–4P)',
    subtitle: 'Pass-and-buzz local multiplayer on 1 phone, tablet, or laptop! First to hit the buzzer answers in 8s — wrong answer opens a steal!',
    playersCount: 'Players',
    roundsCount: 'Rounds',
    categoryLabel: 'Category',
    allCats: 'All Topics',
    startParty: 'Start Buzzer Showdown!',
    buzzNow: 'BUZZ IN!',
    stealOpen: 'STEAL!',
    answeringTurn: 'is answering',
    finalDouble: 'FINAL ROUND ×2 POINTS',
    skipRound: 'Reveal Answer',
    nextRound: 'Next Question',
    championTitle: 'Party Arena Champion!',
    sharePng: 'Download / Share Winner Card PNG',
    rematch: 'Play Rematch',
    keyTip: 'Keyboard buzzers: Q · P · Z · M · Keys 1–4 to pick answer',
    correctPts: 'Correct!',
    wrongSteal: 'Wrong! Remaining players can buzz in to steal!',
    allMissed: 'Nobody nailed this round.',
  },
  ja: {
    title: '早押しパーティー（2〜4人対戦）',
    subtitle: '1台のスマホ・タブレット・PCで2〜4人の白熱早押し対戦！誤答したら他プレイヤーに横取りチャンス！',
    playersCount: '参加人数',
    roundsCount: '出題数',
    categoryLabel: 'ジャンル',
    allCats: 'オールジャンル',
    startParty: '早押しバトル開始！',
    buzzNow: '早押し！',
    stealOpen: '横取り！',
    answeringTurn: 'が解答中',
    finalDouble: '最終問題 ×2倍ポイント',
    skipRound: '正解を見る',
    nextRound: '次の問題へ',
    championTitle: 'パーティー優勝者！',
    sharePng: '優勝ポスターPNGを保存・共有',
    rematch: 'もう一戦',
    keyTip: 'キーボード早押し: Q・P・Z・M ／ 解答キー: 1〜4',
    correctPts: '正解！',
    wrongSteal: '不正解！残りのプレイヤーに早押しチャンス！',
    allMissed: '全員不正解でした。',
  },
  es: {
    title: 'Arena de Timbre Local (2–4 Jugadores)',
    subtitle: '¡Multijugador en un solo dispositivo! Quien pulse primero el timbre responde en 8s; si falla, los demás pueden robar los puntos.',
    playersCount: 'Jugadores',
    roundsCount: 'Rondas',
    categoryLabel: 'Categoría',
    allCats: 'Todos los temas',
    startParty: '¡Iniciar Duelo de Timbres!',
    buzzNow: '¡PULSAR!',
    stealOpen: '¡ROBAR!',
    answeringTurn: 'responde',
    finalDouble: 'RONDA FINAL ×2 PUNTOS',
    skipRound: 'Ver respuesta',
    nextRound: 'Siguiente pregunta',
    championTitle: '¡Campeón de la Fiesta!',
    sharePng: 'Descargar / Compartir Póster PNG',
    rematch: 'Revancha',
    keyTip: 'Teclas de timbre: Q · P · Z · M · Teclas 1–4 para responder',
    correctPts: '¡Correcto!',
    wrongSteal: '¡Incorrecto! ¡Los demás pueden pulsar para robar!',
    allMissed: 'Nadie acertó esta pregunta.',
  },
};

export const BuzzerPartyArena: React.FC<BuzzerPartyArenaProps> = ({
  lang,
  questionPool,
  voiceEnabled,
  onToggleVoice,
  onFinishParty,
  onExit,
}) => {
  const t = TRANSLATIONS[lang];
  const c = COPY[lang];

  const [phase, setPhase] = useState<'SETUP' | 'BUZZ_OPEN' | 'ANSWERING' | 'REVEALED' | 'FINISHED'>('SETUP');
  const [playerCount, setPlayerCount] = useState<2 | 3 | 4>(2);
  const [roundCount, setRoundCount] = useState<6 | 10 | 14>(10);
  const [categoryFilter, setCategoryFilter] = useState<QuestionCategory | 'all'>('all');
  const [nameInputs, setNameInputs] = useState<string[]>([
    lang === 'vi' ? 'Người chơi 1' : 'Player 1',
    lang === 'vi' ? 'Người chơi 2' : 'Player 2',
    lang === 'vi' ? 'Người chơi 3' : 'Player 3',
    lang === 'vi' ? 'Người chơi 4' : 'Player 4',
  ]);

  const [players, setPlayers] = useState<PartyPlayer[]>([]);
  const [questions, setQuestions] = useState<Question[]>([]);
  const [roundIdx, setRoundIdx] = useState(0);
  const [activePlayerId, setActivePlayerId] = useState<number | null>(null);
  const [lockedOutIds, setLockedOutIds] = useState<number[]>([]);
  const [answerTimer, setAnswerTimer] = useState(BUZZ_ANSWER_SEC);
  const [bannerMsg, setBannerMsg] = useState('');
  const [winnerOfRound, setWinnerOfRound] = useState<number | null>(null);
  const [broadcastMode, setBroadcastMode] = useState(false);

  useEffect(() => {
    if (!broadcastMode) return;
    const onEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setBroadcastMode(false);
    };
    window.addEventListener('keydown', onEsc);
    return () => window.removeEventListener('keydown', onEsc);
  }, [broadcastMode]);

  const reportedRef = useRef(false);
  const currentQ = questions[roundIdx];
  const isFinalDouble = roundIdx === questions.length - 1 && questions.length > 0;
  const roundBasePts = isFinalDouble ? 400 : currentQ?.difficulty === 3 ? 300 : currentQ?.difficulty === 2 ? 200 : 150;

  const sortedStandings = useMemo(
    () => [...players].sort((a, b) => b.score - a.score || b.correct - a.correct),
    [players]
  );

  const startPartyMatch = () => {
    soundEngine.playClick();
    reportedRef.current = false;
    const filtered =
      categoryFilter === 'all'
        ? questionPool
        : questionPool.filter((q) => q.category === categoryFilter);
    const source = filtered.length >= roundCount ? filtered : questionPool;
    const shuffled = [...source].sort(() => Math.random() - 0.5).slice(0, roundCount);

    const roster: PartyPlayer[] = Array.from({ length: playerCount }, (_, i) => ({
      id: i,
      name: (nameInputs[i] || `Player ${i + 1}`).trim().slice(0, 18) || `P${i + 1}`,
      score: 0,
      correct: 0,
      ...PLAYER_SLOTS[i],
    }));

    setPlayers(roster);
    setQuestions(shuffled);
    setRoundIdx(0);
    setActivePlayerId(null);
    setLockedOutIds([]);
    setWinnerOfRound(null);
    setBannerMsg('');
    setPhase('BUZZ_OPEN');
  };

  useEffect(() => {
    if (phase === 'BUZZ_OPEN' && voiceEnabled && currentQ) {
      voiceNarrator.speakQuestion(currentQ.text[lang], currentQ.options[lang], lang, roundIdx + 1);
    }
  }, [phase, voiceEnabled, currentQ, lang, roundIdx]);

  useEffect(() => {
    if (phase !== 'ANSWERING') return;
    const timer = setInterval(() => {
      setAnswerTimer((prev) => (prev <= 1 ? 0 : prev - 1));
    }, 1000);
    return () => clearInterval(timer);
  }, [phase]);

  useEffect(() => {
    if (phase !== 'ANSWERING') return;
    if (answerTimer === 0 && activePlayerId !== null) {
      handleWrongOrTimeout(activePlayerId);
    } else if (answerTimer <= 3 && answerTimer > 0) {
      soundEngine.playTick(true);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [answerTimer, phase]);

  useEffect(() => {
    return () => voiceNarrator.stop();
  }, []);

  const handleBuzz = (pid: number) => {
    if (phase !== 'BUZZ_OPEN' || lockedOutIds.includes(pid)) return;
    voiceNarrator.stop();
    soundEngine.playBuzzer(pid);
    setActivePlayerId(pid);
    setAnswerTimer(BUZZ_ANSWER_SEC);
    setBannerMsg('');
    setPhase('ANSWERING');
  };

  const handleWrongOrTimeout = (pid: number) => {
    soundEngine.playWrong();
    const penalty = Math.round(roundBasePts / 4);
    setPlayers((prev) =>
      prev.map((p) => (p.id === pid ? { ...p, score: Math.max(0, p.score - penalty) } : p))
    );
    const nextLocked = [...lockedOutIds, pid];
    setLockedOutIds(nextLocked);
    setActivePlayerId(null);

    if (nextLocked.length >= players.length) {
      setBannerMsg(c.allMissed);
      setPhase('REVEALED');
    } else {
      setBannerMsg(c.wrongSteal);
      setPhase('BUZZ_OPEN');
    }
  };

  const handlePickOption = (optIdx: number) => {
    if (phase !== 'ANSWERING' || activePlayerId === null || !currentQ) return;
    if (optIdx === currentQ.correctIndex) {
      soundEngine.playCorrect();
      if (voiceEnabled) voiceNarrator.speakOutcome(true, lang);
      const pid = activePlayerId;
      setPlayers((prev) =>
        prev.map((p) =>
          p.id === pid ? { ...p, score: p.score + roundBasePts, correct: p.correct + 1 } : p
        )
      );
      setWinnerOfRound(pid);
      setBannerMsg(`${players[pid]?.name ?? ''}: ${c.correctPts} +${roundBasePts}`);
      setActivePlayerId(null);
      setPhase('REVEALED');
    } else {
      handleWrongOrTimeout(activePlayerId);
    }
  };

  const handleNextRound = () => {
    soundEngine.playClick();
    if (roundIdx + 1 >= questions.length) {
      setPhase('FINISHED');
      soundEngine.playVictory();
      if (!reportedRef.current) {
        reportedRef.current = true;
        const champ = [...players].sort((a, b) => b.score - a.score)[0];
        onFinishParty({
          winnerName: champ?.name ?? 'Player 1',
          winnerScore: champ?.score ?? 0,
          playerCount: players.length,
          roundsPlayed: questions.length,
          goldEarned: 90 + questions.length * 10,
        });
      }
      return;
    }
    setRoundIdx((r) => r + 1);
    setActivePlayerId(null);
    setLockedOutIds([]);
    setWinnerOfRound(null);
    setBannerMsg('');
    setPhase('BUZZ_OPEN');
  };

  // Keyboard buzzers Q / P / Z / M and answer keys 1-4
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA') return;
      const k = e.key.toUpperCase();
      if (phase === 'BUZZ_OPEN') {
        const slotIdx = PLAYER_SLOTS.findIndex((s) => s.keyHint === k);
        if (slotIdx !== -1 && slotIdx < players.length) {
          handleBuzz(slotIdx);
        }
      } else if (phase === 'ANSWERING') {
        if (k === '1' || k === 'A') handlePickOption(0);
        if (k === '2' || k === 'B') handlePickOption(1);
        if (k === '3' || k === 'C') handlePickOption(2);
        if (k === '4' || k === 'D') handlePickOption(3);
      } else if (phase === 'REVEALED' && (e.key === 'Enter' || e.key === ' ')) {
        e.preventDefault();
        handleNextRound();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  const champion = sortedStandings[0];

  return (
    <div
      className={
        broadcastMode
          ? 'fixed inset-0 z-50 bg-[#060D1C] overflow-y-auto px-5 sm:px-8 py-5 space-y-5'
          : 'mx-auto max-w-5xl px-4 py-5 sm:py-7 space-y-5'
      }
    >
      <ConfettiBurst active={phase === 'FINISHED'} />

      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-white/10">
        <div className="flex items-center gap-3">
          {!broadcastMode && (
            <button
              onClick={onExit}
              className="min-h-[44px] min-w-[44px] rounded-xl border border-white/10 bg-[#0E1A30] text-slate-300 hover:text-white flex items-center justify-center shrink-0"
              aria-label={t.backToMenu}
            >
              <LogOut className="w-4 h-4" />
            </button>
          )}
          <div>
            <h1 className="font-display font-bold text-lg sm:text-xl text-white flex items-center gap-2">
              <Bell className="w-5 h-5 text-[#E5B84B]" />
              {c.title}
            </h1>
            <p className="text-xs text-slate-400">{c.keyTip}</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setBroadcastMode((v) => !v)}
            className={`min-h-[42px] px-3 rounded-xl border text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap ${
              broadcastMode
                ? 'border-cyan-400 bg-cyan-400/20 text-cyan-200'
                : 'border-cyan-400/35 bg-[#0E1A30] text-cyan-200 hover:bg-cyan-500/15'
            }`}
          >
            {broadcastMode ? <Minimize2 className="w-4 h-4" /> : <Monitor className="w-4 h-4" />}
            <span>
              {broadcastMode
                ? lang === 'vi'
                  ? 'Thoát TV (Esc)'
                  : 'Exit TV (Esc)'
                : lang === 'vi'
                  ? 'Sân Khấu TV'
                  : 'TV Stage'}
            </span>
          </button>
          <button
            onClick={onToggleVoice}
            className={`min-h-[42px] px-3 rounded-xl border text-xs font-medium inline-flex items-center gap-1.5 whitespace-nowrap ${
              voiceEnabled
                ? 'border-[#E5B84B]/60 bg-[#E5B84B]/15 text-[#F2C964]'
                : 'border-white/10 bg-[#0E1A30] text-slate-400 hover:text-white'
            }`}
          >
            {voiceEnabled ? <Mic className="w-4 h-4" /> : <MicOff className="w-4 h-4" />}
            <span>{voiceEnabled ? t.voiceOn : t.voiceOff}</span>
          </button>
        </div>
      </div>

      {/* SETUP PHASE */}
      {phase === 'SETUP' && (
        <div className="rounded-2xl bg-[#0E1A30] border border-white/12 p-6 sm:p-8 space-y-6">
          <div className="space-y-1.5">
            <h2 className="font-display font-bold text-2xl text-white">{c.title}</h2>
            <p className="text-sm text-slate-300">{c.subtitle}</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {/* Player count */}
            <div className="space-y-2">
              <div className="text-xs font-semibold text-slate-400">{c.playersCount}</div>
              <div className="grid grid-cols-3 gap-2">
                {([2, 3, 4] as const).map((cnt) => (
                  <button
                    key={cnt}
                    onClick={() => setPlayerCount(cnt)}
                    className={`min-h-[44px] rounded-xl border font-mono-num text-sm font-bold transition-colors ${
                      playerCount === cnt
                        ? 'bg-[#E5B84B] text-[#060D1C] border-[#E5B84B]'
                        : 'bg-[#060D1C] border-white/10 text-slate-300 hover:border-white/30'
                    }`}
                  >
                    {cnt}P
                  </button>
                ))}
              </div>
            </div>

            {/* Round count */}
            <div className="space-y-2">
              <div className="text-xs font-semibold text-slate-400">{c.roundsCount}</div>
              <div className="grid grid-cols-3 gap-2">
                {([6, 10, 14] as const).map((r) => (
                  <button
                    key={r}
                    onClick={() => setRoundCount(r)}
                    className={`min-h-[44px] rounded-xl border font-mono-num text-sm font-bold transition-colors ${
                      roundCount === r
                        ? 'bg-[#E5B84B] text-[#060D1C] border-[#E5B84B]'
                        : 'bg-[#060D1C] border-white/10 text-slate-300 hover:border-white/30'
                    }`}
                  >
                    {r}
                  </button>
                ))}
              </div>
            </div>

            {/* Category */}
            <div className="space-y-2">
              <label className="text-xs font-semibold text-slate-400 block">{c.categoryLabel}</label>
              <select
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value as QuestionCategory | 'all')}
                className="w-full min-h-[44px] rounded-xl bg-[#060D1C] border border-white/15 px-3 text-sm text-white focus:outline-none focus:border-[#E5B84B]"
              >
                <option value="all">{c.allCats}</option>
                {(Object.keys(t.categories) as QuestionCategory[]).map((cat) => (
                  <option key={cat} value={cat}>
                    {t.categories[cat]}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Player Names */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {Array.from({ length: playerCount }, (_, i) => (
              <div
                key={i}
                className={`rounded-xl bg-[#060D1C] border ${PLAYER_SLOTS[i].colorBorder}/45 px-3.5 py-2.5 flex items-center gap-3`}
              >
                <span
                  className={`w-8 h-8 rounded-lg ${PLAYER_SLOTS[i].colorBg} ${PLAYER_SLOTS[i].colorText} font-mono-num text-xs font-bold flex items-center justify-center shrink-0`}
                >
                  {PLAYER_SLOTS[i].keyHint}
                </span>
                <input
                  type="text"
                  value={nameInputs[i]}
                  maxLength={18}
                  onChange={(e) =>
                    setNameInputs((prev) => prev.map((n, idx) => (idx === i ? e.target.value : n)))
                  }
                  className="w-full bg-transparent text-sm font-semibold text-white focus:outline-none"
                />
              </div>
            ))}
          </div>

          <button
            onClick={startPartyMatch}
            className="w-full sm:w-auto min-h-[52px] px-8 rounded-xl bg-[#E5B84B] text-[#060D1C] font-bold text-sm hover:bg-[#F2C964] inline-flex items-center justify-center gap-2 whitespace-nowrap"
          >
            <Users className="w-4 h-4" />
            {c.startParty}
          </button>
        </div>
      )}

      {/* LIVE ARENA */}
      {(phase === 'BUZZ_OPEN' || phase === 'ANSWERING' || phase === 'REVEALED') && currentQ && (
        <div className="space-y-4">
          {/* Scoreboard Strip */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
            {players.map((p) => {
              const isActive = activePlayerId === p.id;
              const isLockedOut = lockedOutIds.includes(p.id);
              return (
                <div
                  key={p.id}
                  className={`rounded-xl border px-3.5 py-2.5 transition-all ${
                    isActive
                      ? `${p.colorBg} ${p.colorBorder}`
                      : isLockedOut
                        ? 'bg-[#060D1C] border-white/5 opacity-45'
                        : 'bg-[#0E1A30] border-white/10'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className={`font-semibold truncate ${p.colorText}`}>{p.name}</span>
                    <span className="font-mono-num text-[10px] text-slate-400">[{p.keyHint}]</span>
                  </div>
                  <div className="font-mono-num text-xl font-extrabold text-white mt-0.5">
                    {p.score.toLocaleString()}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Question Stage */}
          <div className="rounded-2xl bg-[#0E1A30] border border-white/12 p-5 sm:p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-mono-num">
              <span className="text-slate-400">
                {t.questionLabel} {roundIdx + 1}/{questions.length} · {t.categories[currentQ.category]}
              </span>
              <span className="font-bold text-[#F2C964]">
                {isFinalDouble ? c.finalDouble : `+${roundBasePts} PTS`}
              </span>
            </div>

            <h2
              className={`question-text-lg font-display font-bold text-white leading-snug ${
                broadcastMode ? 'text-2xl sm:text-4xl lg:text-5xl py-2' : 'text-lg sm:text-2xl'
              }`}
            >
              {currentQ.text[lang]}
            </h2>

            {currentQ.visual && <QuestionVisual visual={currentQ.visual} lang={lang} />}

            {bannerMsg && (
              <div className="text-xs sm:text-sm font-semibold text-[#F2C964] pt-2 border-t border-white/10">
                {bannerMsg}
              </div>
            )}

            {phase === 'ANSWERING' && activePlayerId !== null && (
              <div className="rounded-xl bg-[#060D1C] border border-[#E5B84B]/50 px-4 py-3 flex items-center justify-between gap-3">
                <div className="text-sm font-bold text-white flex items-center gap-2">
                  <Zap className="w-4 h-4 text-[#E5B84B]" />
                  <span className={players[activePlayerId]?.colorText}>
                    {players[activePlayerId]?.name}
                  </span>
                  <span className="text-slate-300 font-normal">{c.answeringTurn}</span>
                </div>
                <span
                  className={`font-mono-num text-xl font-extrabold ${
                    answerTimer <= 3 ? 'text-rose-400' : 'text-[#F2C964]'
                  }`}
                >
                  {answerTimer}s
                </span>
              </div>
            )}
          </div>

          {/* Options (clickable when someone buzzed in, previewed during buzz open) */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {currentQ.options[lang].map((opt, idx) => {
              const isCorrect = idx === currentQ.correctIndex;
              let cls =
                phase === 'ANSWERING'
                  ? 'bg-[#0E1A30] border-[#E5B84B]/40 text-white hover:bg-[#172A4D] cursor-pointer'
                  : 'bg-[#0B1528] border-white/10 text-slate-300';
              if (phase === 'REVEALED') {
                cls = isCorrect
                  ? 'bg-emerald-950/85 border-emerald-400 text-emerald-50'
                  : 'bg-[#081020] border-white/5 text-slate-500';
              }
              return (
                <button
                  key={idx}
                  disabled={phase !== 'ANSWERING'}
                  onClick={() => handlePickOption(idx)}
                  className={`min-h-[56px] rounded-xl border px-4 py-3 text-left flex items-center justify-between gap-3 transition-colors ${cls}`}
                >
                  <span className="flex items-center gap-3 min-w-0">
                    <span className="w-7 h-7 rounded-lg bg-white/5 text-[#E5B84B] font-mono-num text-sm font-bold flex items-center justify-center shrink-0">
                      {OPTION_LETTERS[idx]}
                    </span>
                    <span className="option-text-lg text-sm sm:text-base font-medium leading-snug">
                      {opt}
                    </span>
                  </span>
                  {phase === 'REVEALED' && isCorrect && (
                    <Check className="w-5 h-5 text-emerald-400 shrink-0" />
                  )}
                </button>
              );
            })}
          </div>

          {/* Giant Touch Buzzer Pads */}
          {phase === 'BUZZ_OPEN' && (
            <div className="space-y-3 pt-1">
              <div className="grid grid-cols-2 gap-3">
                {players.map((p) => {
                  const locked = lockedOutIds.includes(p.id);
                  return (
                    <button
                      key={p.id}
                      disabled={locked}
                      onClick={() => handleBuzz(p.id)}
                      className={`min-h-[84px] sm:min-h-[96px] rounded-2xl border-2 px-4 py-3 flex flex-col items-center justify-center gap-1 transition-transform active:scale-[0.97] disabled:opacity-30 disabled:cursor-not-allowed ${p.colorBg} ${p.colorBorder}`}
                    >
                      <span className={`font-display font-extrabold text-base sm:text-lg ${p.colorText}`}>
                        {p.name}
                      </span>
                      <span className="text-xs font-mono-num font-bold text-white flex items-center gap-1.5">
                        <Bell className="w-3.5 h-3.5" />
                        {lockedOutIds.length > 0 ? c.stealOpen : c.buzzNow} ({p.keyHint})
                      </span>
                    </button>
                  );
                })}
              </div>
              <div className="flex justify-end">
                <button
                  onClick={() => {
                    voiceNarrator.stop();
                    setBannerMsg(c.allMissed);
                    setPhase('REVEALED');
                  }}
                  className="min-h-[40px] px-4 rounded-xl border border-white/15 bg-[#0E1A30] text-xs font-semibold text-slate-300 hover:text-white"
                >
                  {c.skipRound}
                </button>
              </div>
            </div>
          )}

          {/* Reveal Explanation + Next */}
          {phase === 'REVEALED' && (
            <div className="rounded-2xl bg-[#0E1A30] border border-emerald-500/35 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="space-y-1">
                <div className="text-xs font-semibold text-emerald-300 flex items-center gap-1.5">
                  {winnerOfRound !== null ? (
                    <>
                      <Check className="w-4 h-4" />
                      {players[winnerOfRound]?.name} (+{roundBasePts})
                    </>
                  ) : (
                    <>
                      <X className="w-4 h-4 text-rose-400" />
                      <span className="text-rose-300">{c.allMissed}</span>
                    </>
                  )}
                </div>
                <p className="text-sm text-slate-300 leading-relaxed">
                  {currentQ.explanation[lang]}
                </p>
              </div>
              <button
                onClick={handleNextRound}
                className="min-h-[46px] px-6 rounded-xl bg-[#E5B84B] text-[#060D1C] font-bold text-sm hover:bg-[#F2C964] inline-flex items-center justify-center gap-1.5 whitespace-nowrap shrink-0"
              >
                {c.nextRound}
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>
      )}

      {/* PODIUM FINISH */}
      {phase === 'FINISHED' && champion && (
        <div className="rounded-2xl bg-[#0E1A30] border border-[#E5B84B]/45 p-6 sm:p-8 text-center space-y-6">
          <div className="w-16 h-16 mx-auto rounded-2xl bg-[#E5B84B]/15 border border-[#E5B84B]/50 flex items-center justify-center">
            <Trophy className="w-8 h-8 text-[#F2C964]" />
          </div>
          <div className="space-y-1">
            <div className="text-xs font-mono-num text-[#F2C964] uppercase tracking-wider">
              {c.championTitle}
            </div>
            <h2 className="font-display font-extrabold text-3xl text-white">{champion.name}</h2>
            <div className="font-mono-num text-2xl font-bold text-emerald-300">
              {champion.score.toLocaleString()} PTS
            </div>
          </div>

          <div className="max-w-md mx-auto space-y-2 text-left">
            {sortedStandings.map((p, rank) => (
              <div
                key={p.id}
                className={`rounded-xl border px-4 py-3 flex items-center justify-between ${
                  rank === 0
                    ? 'bg-[#E5B84B]/12 border-[#E5B84B]/50'
                    : 'bg-[#060D1C] border-white/10'
                }`}
              >
                <div className="flex items-center gap-3">
                  <span className="font-mono-num text-sm font-bold text-[#F2C964]">#{rank + 1}</span>
                  <span className="font-semibold text-sm text-white">{p.name}</span>
                </div>
                <div className="font-mono-num text-sm font-bold text-slate-200">
                  {p.score.toLocaleString()} pts ({p.correct}✓)
                </div>
              </div>
            ))}
          </div>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
            <button
              onClick={() =>
                void downloadOrShareWinnerCard(
                  {
                    lang,
                    playerName: champion.name,
                    modeTitle: c.title,
                    headline: c.championTitle,
                    scoreValue: `${champion.score.toLocaleString()} PTS`,
                    stats: [
                      { label: c.playersCount, value: `${players.length}P` },
                      { label: c.roundsCount, value: `${questions.length}` },
                      { label: 'Correct', value: `${champion.correct}/${questions.length}` },
                    ],
                  },
                  'trieu-phu-party-buzzer'
                )
              }
              className="w-full sm:w-auto min-h-[46px] px-5 rounded-xl border border-[#E5B84B]/50 bg-[#E5B84B]/12 text-[#F2C964] hover:bg-[#E5B84B]/22 font-semibold text-xs inline-flex items-center justify-center gap-2 whitespace-nowrap"
            >
              <Download className="w-4 h-4" />
              {c.sharePng}
            </button>
            <button
              onClick={() => setPhase('SETUP')}
              className="w-full sm:w-auto min-h-[46px] px-6 rounded-xl bg-[#E5B84B] text-[#060D1C] font-bold text-sm hover:bg-[#F2C964] inline-flex items-center justify-center gap-2 whitespace-nowrap"
            >
              <RotateCcw className="w-4 h-4" />
              {c.rematch}
            </button>
            <button
              onClick={onExit}
              className="w-full sm:w-auto min-h-[46px] px-5 rounded-xl border border-white/15 bg-[#060D1C] text-slate-200 text-sm font-medium hover:border-white/30 whitespace-nowrap"
            >
              {t.backToMenu}
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
