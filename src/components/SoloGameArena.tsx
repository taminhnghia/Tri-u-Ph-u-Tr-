import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AudioLines,
  Check,
  Clock,
  Lightbulb,
  Mic,
  MicOff,
  Music,
  Phone,
  RefreshCw,
  Shield,
  Snowflake,
  Sparkles,
  Trophy,
  Users,
  VolumeX,
  X,
  LogOut,
  ChevronRight,
  ListOrdered,
  Ghost,
  Link2,
  Copy,
  Volume2,
  Download,
  Loader2,
} from 'lucide-react';
import { AiExplainCard } from './AiExplainCard.tsx';
import { QuestionVisual } from './QuestionVisual.tsx';
import { ASSETS, PRIZE_LADDER, build15QuestionRun } from '../data/questions.ts';
import { TRANSLATIONS } from '../data/i18n.ts';
import {
  clearRunCheckpoint,
  loadRecentQuestionIds,
  recordSeenQuestionIds,
  saveRunCheckpoint,
  type SoloRunCheckpoint,
} from '../lib/offlineStorage.ts';
import { auth, publishGhostRunInCloud } from '../lib/firebase.ts';
import { soundEngine } from '../lib/soundEngine.ts';
import { voiceNarrator, type NarratorPlaybackState } from '../lib/voiceNarrator.ts';
import {
  VoiceCommandController,
  isVoiceCommandSupported,
  type VoiceCommand,
} from '../lib/voiceCommandEngine.ts';
import { downloadOrShareWinnerCard } from '../lib/winnerCardGenerator.ts';
import type {
  GhostChallengeRun,
  GhostStepRecord,
  ItemType,
  Language,
  LifelineType,
  PhoneExpertResponse,
  PlayerInventory,
  Question,
  QuestionCategory,
} from '../types/game.ts';

interface SoloGameArenaProps {
  lang: Language;
  mode?: 'solo' | 'daily' | 'practice';
  presetQuestions?: Question[];
  resumeCheckpoint?: SoloRunCheckpoint | null;
  ghostChallenge?: GhostChallengeRun | null;
  playerName?: string;
  playerClanTag?: string;
  questionPool: Question[];
  categoryFilter?: QuestionCategory | 'all';
  inventory: PlayerInventory;
  liteMode: boolean;
  isOnline: boolean;
  voiceEnabled: boolean;
  musicEnabled: boolean;
  onToggleVoice: () => void;
  onToggleMusic: () => void;
  onConsumeItem: (item: ItemType) => void;
  onQuestionResult?: (question: Question, isCorrect: boolean, chosenIndex: number) => void;
  onFinishRun: (result: {
    mode: 'solo' | 'daily' | 'practice';
    prizeAmount: number;
    goldEarned: number;
    levelReached: number;
    wonAll: boolean;
    maxStreak: number;
    speedBonusCount: number;
    usedAnyLifeline: boolean;
  }) => void;
  onExit: () => void;
}

type RoundPhase = 'ANSWERING' | 'LOCKED' | 'REVEALED' | 'ENDED';

const OPTION_LETTERS = ['A', 'B', 'C', 'D'] as const;
const QUESTION_SECONDS = 30;

function formatCurrency(amount: number, lang: Language): string {
  if (lang === 'vi') return `${amount.toLocaleString('vi-VN')} đ`;
  if (lang === 'ja') return `¥${Math.round(amount / 10).toLocaleString('ja-JP')}`;
  if (lang === 'es') return `$${Math.round(amount / 150).toLocaleString('es-ES')}`;
  return `$${Math.round(amount / 150).toLocaleString('en-US')}`;
}

export const SoloGameArena: React.FC<SoloGameArenaProps> = ({
  lang,
  mode = 'solo',
  presetQuestions,
  resumeCheckpoint = null,
  ghostChallenge = null,
  playerName = 'Challenger',
  playerClanTag = '',
  questionPool,
  categoryFilter = 'all',
  inventory,
  liteMode,
  isOnline,
  voiceEnabled,
  musicEnabled,
  onToggleVoice,
  onToggleMusic,
  onConsumeItem,
  onQuestionResult,
  onFinishRun,
  onExit,
}) => {
  const t = TRANSLATIONS[lang];

  const [questions, setQuestions] = useState<Question[]>(() =>
    resumeCheckpoint && resumeCheckpoint.questions.length > 0
      ? resumeCheckpoint.questions.slice(0, 15)
      : presetQuestions && presetQuestions.length > 0
        ? presetQuestions.slice(0, 15)
        : build15QuestionRun(questionPool, loadRecentQuestionIds(), categoryFilter)
  );
  const totalQuestions = Math.max(1, questions.length);
  const [currentIndex, setCurrentIndex] = useState(() =>
    resumeCheckpoint
      ? Math.min(resumeCheckpoint.currentIndex, Math.max(0, resumeCheckpoint.questions.length - 1))
      : 0
  );
  const [phase, setPhase] = useState<RoundPhase>('ANSWERING');
  const [endReason, setEndReason] = useState<'victory' | 'wrong' | 'walkaway' | 'timeout' | null>(null);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [eliminatedOptions, setEliminatedOptions] = useState<number[]>([]);
  const [timeLeft, setTimeLeft] = useState(QUESTION_SECONDS);
  const [timerFrozen, setTimerFrozen] = useState(false);
  const [streak, setStreak] = useState(() => resumeCheckpoint?.streak ?? 0);
  const [maxStreak, setMaxStreak] = useState(() => resumeCheckpoint?.maxStreak ?? 0);
  const [speedBonusGold, setSpeedBonusGold] = useState(() => resumeCheckpoint?.speedBonusGold ?? 0);
  const [speedBonusCount, setSpeedBonusCount] = useState(() => resumeCheckpoint?.speedBonusCount ?? 0);
  const [lastSpeedBonus, setLastSpeedBonus] = useState(false);

  // Lifelines (1 each per run)
  const [usedLifelines, setUsedLifelines] = useState<Record<LifelineType, boolean>>(
    () =>
      resumeCheckpoint?.usedLifelines ?? {
        fiftyFifty: false,
        phoneFriend: false,
        askAudience: false,
        switchQuestion: false,
      }
  );

  // Tactical support items state
  const [shieldActive, setShieldActive] = useState(() => resumeCheckpoint?.shieldActive ?? false);
  const [shieldNotice, setShieldNotice] = useState(false);
  const [doubleActive, setDoubleActive] = useState(() => resumeCheckpoint?.doubleActive ?? false);
  const [hintVisible, setHintVisible] = useState(false);

  // Modals / overlays
  const [audiencePoll, setAudiencePoll] = useState<number[] | null>(null);
  const [handsFreeEnabled, setHandsFreeEnabled] = useState(false);
  const [handsFreeListening, setHandsFreeListening] = useState(false);
  const [handsFreeTranscript, setHandsFreeTranscript] = useState('');
  const [handsFreeFeedback, setHandsFreeFeedback] = useState<string | null>(null);
  const [handsFreeError, setHandsFreeError] = useState<string | null>(null);
  const [pendingVoiceConfirm, setPendingVoiceConfirm] = useState(false);
  const voiceCmdCtrlRef = useRef<VoiceCommandController | null>(null);
  const voiceActionsRef = useRef<((cmd: VoiceCommand, raw: string) => void) | null>(null);
  const voiceCmdSupported = useMemo(() => isVoiceCommandSupported(), []);
  const [phoneModal, setPhoneModal] = useState<{
    dialing: boolean;
    expertName: string;
    expertRole: string;
    message: string;
    confidence: number;
    recommendedIndex: number;
    audioBase64?: string;
    isAiLive?: boolean;
  } | null>(null);
  const [showMobileLadder, setShowMobileLadder] = useState(false);

  // Ghost Challenge tracking & link creation
  const [ghostSteps, setGhostSteps] = useState<GhostStepRecord[]>(() => resumeCheckpoint?.ghostSteps ?? []);
  const [ghostShareUrl, setGhostShareUrl] = useState<string>('');
  const [ghostCreating, setGhostCreating] = useState(false);
  const [ghostCopied, setGhostCopied] = useState(false);

  const [narratorState, setNarratorState] = useState<NarratorPlaybackState>(() =>
    voiceNarrator.getPlaybackState()
  );
  const lockTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const reportedRef = useRef(false);
  const questionStartMsRef = useRef<number>(Date.now());
  const lastSpokenKeyRef = useRef<string>('');

  // Auto-save checkpoint whenever the player advances past question 1 (and clear once ended)
  useEffect(() => {
    if (ghostChallenge) return;
    if (phase === 'ENDED') {
      clearRunCheckpoint('solo');
      return;
    }
    if (currentIndex > 0 && questions.length > 0) {
      saveRunCheckpoint({
        type: 'solo',
        savedAt: Date.now(),
        mode,
        questions,
        currentIndex,
        streak,
        maxStreak,
        speedBonusGold,
        speedBonusCount,
        usedLifelines,
        shieldActive,
        doubleActive,
        ghostSteps,
      });
    }
  }, [
    ghostChallenge,
    phase,
    mode,
    questions,
    currentIndex,
    streak,
    maxStreak,
    speedBonusGold,
    speedBonusCount,
    usedLifelines,
    shieldActive,
    doubleActive,
    ghostSteps,
  ]);

  const currentQuestion = questions[currentIndex];
  const currentLevelInfo = PRIZE_LADDER[Math.min(currentIndex, PRIZE_LADDER.length - 1)];
  const securedPrizeSoFar = currentIndex > 0 ? PRIZE_LADDER[Math.min(currentIndex - 1, PRIZE_LADDER.length - 1)].amount : 0;

  const safeGuaranteedPrize = useMemo(() => {
    if (currentIndex >= 10) return PRIZE_LADDER[9].amount;
    if (currentIndex >= 5) return PRIZE_LADDER[4].amount;
    return 0;
  }, [currentIndex]);

  const finalSummary = useMemo(() => {
    const mult = doubleActive ? 2 : 1;
    const dailyBonus = mode === 'daily' ? 300 : 0;
    if (endReason === 'victory') {
      const topIdx = Math.min(totalQuestions - 1, 14);
      return {
        prize: PRIZE_LADDER[topIdx].amount * mult,
        gold: PRIZE_LADDER[topIdx].goldReward * mult + speedBonusGold + dailyBonus,
        level: totalQuestions,
      };
    }
    if (endReason === 'walkaway') {
      const baseGold = currentIndex > 0 ? PRIZE_LADDER[Math.min(currentIndex - 1, 14)].goldReward : 0;
      return {
        prize: securedPrizeSoFar * mult,
        gold: baseGold * mult + speedBonusGold + (mode === 'daily' && currentIndex >= 5 ? 120 : 0),
        level: currentIndex,
      };
    }
    const safeLevel = currentIndex >= 10 ? 10 : currentIndex >= 5 ? 5 : 0;
    const baseGold = safeLevel > 0 ? PRIZE_LADDER[safeLevel - 1].goldReward : 15;
    return {
      prize: safeGuaranteedPrize * mult,
      gold: baseGold * mult + speedBonusGold + (mode === 'daily' && currentIndex >= 5 ? 120 : 0),
      level: currentIndex,
    };
  }, [doubleActive, endReason, currentIndex, securedPrizeSoFar, safeGuaranteedPrize, speedBonusGold, mode, totalQuestions]);

  const finishMatch = useCallback(
    (
      reason: 'victory' | 'wrong' | 'walkaway' | 'timeout',
      clearedCount: number,
      extraBonusGold = 0,
      finalMaxStreak?: number,
      finalSpeedCount?: number
    ) => {
      voiceNarrator.stop();
      setEndReason(reason);
      setPhase('ENDED');

      if (!reportedRef.current) {
        reportedRef.current = true;
        const mult = doubleActive ? 2 : 1;
        const dailyBonus = mode === 'daily' ? (reason === 'victory' ? 300 : clearedCount >= 5 ? 120 : 0) : 0;
        let prize = 0;
        let gold = 15;
        if (reason === 'victory') {
          const topIdx = Math.min(totalQuestions - 1, 14);
          prize = PRIZE_LADDER[topIdx].amount * mult;
          gold = PRIZE_LADDER[topIdx].goldReward * mult;
        } else if (reason === 'walkaway') {
          prize = (clearedCount > 0 ? PRIZE_LADDER[Math.min(clearedCount - 1, 14)].amount : 0) * mult;
          gold = (clearedCount > 0 ? PRIZE_LADDER[Math.min(clearedCount - 1, 14)].goldReward : 10) * mult;
        } else {
          const safeLvl = clearedCount >= 10 ? 10 : clearedCount >= 5 ? 5 : 0;
          prize = (safeLvl > 0 ? PRIZE_LADDER[safeLvl - 1].amount : 0) * mult;
          gold = (safeLvl > 0 ? PRIZE_LADDER[safeLvl - 1].goldReward : 15) * mult;
        }
        const usedAnyLifeline = Object.values(usedLifelines).some(Boolean);
        onFinishRun({
          mode,
          prizeAmount: mode === 'practice' ? 0 : prize,
          goldEarned: gold + speedBonusGold + extraBonusGold + dailyBonus,
          levelReached: clearedCount,
          wonAll: reason === 'victory' && totalQuestions === 15 && mode !== 'practice',
          maxStreak: finalMaxStreak ?? maxStreak,
          speedBonusCount: finalSpeedCount ?? speedBonusCount,
          usedAnyLifeline,
        });
      }
    },
    [doubleActive, mode, totalQuestions, usedLifelines, onFinishRun, speedBonusGold, maxStreak, speedBonusCount]
  );

  // Countdown Timer (pure state update only)
  useEffect(() => {
    if (phase !== 'ANSWERING' || timerFrozen || audiencePoll || phoneModal) return;

    const timer = setInterval(() => {
      setTimeLeft((prev) => (prev <= 1 ? 0 : prev - 1));
    }, 1000);

    return () => clearInterval(timer);
  }, [phase, timerFrozen, audiencePoll, phoneModal]);

  // Handle countdown tick sounds and timeout outside of state updaters
  useEffect(() => {
    if (phase !== 'ANSWERING' || timerFrozen || audiencePoll || phoneModal) return;

    if (timeLeft === 0) {
      soundEngine.playWrong();
      finishMatch('timeout', currentIndex);
    } else if (timeLeft > 0 && timeLeft <= 9) {
      soundEngine.playTick(timeLeft <= 4);
    }
  }, [timeLeft, phase, timerFrozen, audiencePoll, phoneModal, currentIndex, finishMatch]);

  // Subscribe to live VoiceNarrator state for loading/speaking button feedback
  useEffect(() => voiceNarrator.subscribeState(setNarratorState), []);

  // Reset spoken key when user turns voice off so toggling back ON reads current question once
  useEffect(() => {
    if (!voiceEnabled) {
      lastSpokenKeyRef.current = '';
    }
  }, [voiceEnabled]);

  // Host Voice MC auto-narration once per question (never restarts after closing lifelines)
  useEffect(() => {
    if (phase !== 'ANSWERING' || !voiceEnabled || !currentQuestion || audiencePoll || phoneModal) {
      return;
    }
    const key = `${currentIndex}:${currentQuestion.id}:${lang}`;
    if (lastSpokenKeyRef.current === key) return;
    lastSpokenKeyRef.current = key;
    voiceNarrator.speakQuestion(
      currentQuestion.text[lang],
      currentQuestion.options[lang],
      lang,
      currentIndex + 1,
      eliminatedOptions
    );
  }, [currentQuestion, currentIndex, lang, phase, voiceEnabled, audiencePoll, phoneModal, eliminatedOptions]);

  // 3-tier dynamic studio tension music bed
  useEffect(() => {
    if (phase === 'ANSWERING' && musicEnabled) {
      const tier: 1 | 2 | 3 = currentIndex < 5 ? 1 : currentIndex < 10 ? 2 : 3;
      soundEngine.startTensionMusic(tier);
    } else {
      soundEngine.stopTensionMusic();
    }
  }, [phase, musicEnabled, currentIndex]);

  useEffect(() => {
    return () => {
      voiceNarrator.stop();
      soundEngine.stopTensionMusic();
      voiceCmdCtrlRef.current?.stop();
      if (lockTimeoutRef.current) clearTimeout(lockTimeoutRef.current);
    };
  }, []);

  // Auto-confirm when a spoken command says "Chốt A" / "Final answer B"
  useEffect(() => {
    if (pendingVoiceConfirm && phase === 'ANSWERING' && selectedOption !== null) {
      setPendingVoiceConfirm(false);
      handleConfirmAnswer();
    }
  }, [pendingVoiceConfirm, phase, selectedOption]);

  // Start / stop browser speech recognition for Hands-Free Hot Seat mode
  useEffect(() => {
    if (!handsFreeEnabled) {
      voiceCmdCtrlRef.current?.stop();
      setHandsFreeListening(false);
      setHandsFreeTranscript('');
      return;
    }
    if (!voiceCmdCtrlRef.current) {
      voiceCmdCtrlRef.current = new VoiceCommandController();
    }
    setHandsFreeError(null);
    voiceCmdCtrlRef.current.start({
      lang,
      onTranscript: (text) => setHandsFreeTranscript(text),
      onCommand: (cmd, raw) => voiceActionsRef.current?.(cmd, raw),
      onStatusChange: (listening, err) => {
        setHandsFreeListening(listening);
        if (err === 'permission') {
          setHandsFreeError(
            lang === 'vi'
              ? 'Trình duyệt chưa cấp quyền micro. Hãy cho phép micro rồi bật lại.'
              : 'Microphone permission denied. Please allow mic access and retry.'
          );
          setHandsFreeEnabled(false);
        } else if (err === 'unsupported') {
          setHandsFreeError(
            lang === 'vi'
              ? 'Trình duyệt này chưa hỗ trợ nhận diện giọng nói (Web Speech API).'
              : 'Speech recognition is not supported in this browser.'
          );
          setHandsFreeEnabled(false);
        }
      },
    });
    return () => {
      voiceCmdCtrlRef.current?.stop();
    };
  }, [handsFreeEnabled, lang]);

  const handleSelectOption = (idx: number) => {
    if (phase !== 'ANSWERING' || eliminatedOptions.includes(idx)) return;
    soundEngine.playClick();
    setSelectedOption(idx);
    setShieldNotice(false);
  };

  const handleConfirmAnswer = () => {
    if (phase !== 'ANSWERING' || selectedOption === null || !currentQuestion) return;
    voiceNarrator.stop();
    setPhase('LOCKED');
    soundEngine.playLockIn();
    recordSeenQuestionIds([currentQuestion.id]);

    lockTimeoutRef.current = setTimeout(() => {
      const elapsedSec = Number(
        Math.min(QUESTION_SECONDS, Math.max(0.4, (Date.now() - questionStartMsRef.current) / 1000)).toFixed(1)
      );
      const isCorrect = selectedOption === currentQuestion.correctIndex;
      if (isCorrect) {
        onQuestionResult?.(currentQuestion, true, selectedOption);
        const earnedSpeed = timeLeft >= 18;
        const fastBonus = earnedSpeed ? 15 : 0;
        const nextStreak = streak + 1;
        const nextMaxStreak = Math.max(maxStreak, nextStreak);
        const nextSpeedCount = speedBonusCount + (earnedSpeed ? 1 : 0);
        const cumulativeScore = PRIZE_LADDER[Math.min(currentIndex, PRIZE_LADDER.length - 1)].amount;
        setGhostSteps((prev) => [
          ...prev,
          { questionId: currentQuestion.id, correct: true, elapsedSec, cumulativeScore },
        ]);
        setStreak(nextStreak);
        setMaxStreak(nextMaxStreak);
        setLastSpeedBonus(earnedSpeed);
        if (fastBonus > 0) {
          setSpeedBonusGold((prev) => prev + fastBonus);
          setSpeedBonusCount(nextSpeedCount);
        }

        if (currentIndex === totalQuestions - 1) {
          soundEngine.playVictory();
          if (voiceEnabled) voiceNarrator.speakOutcome(true, lang);
          finishMatch('victory', totalQuestions, fastBonus, nextMaxStreak, nextSpeedCount);
        } else {
          if (currentLevelInfo.safeMilestone) {
            soundEngine.playMilestone();
          } else {
            soundEngine.playCorrect();
          }
          if (voiceEnabled) voiceNarrator.speakOutcome(true, lang, currentQuestion.explanation[lang]);
          setPhase('REVEALED');
        }
      } else if (shieldActive) {
        soundEngine.playItemUse();
        setShieldActive(false);
        setShieldNotice(true);
        setEliminatedOptions((prev) => [...prev, selectedOption]);
        setSelectedOption(null);
        setPhase('ANSWERING');
      } else {
        onQuestionResult?.(currentQuestion, false, selectedOption);
        setGhostSteps((prev) => [
          ...prev,
          { questionId: currentQuestion.id, correct: false, elapsedSec, cumulativeScore: safeGuaranteedPrize },
        ]);
        setStreak(0);
        setLastSpeedBonus(false);
        soundEngine.playWrong();
        if (voiceEnabled) voiceNarrator.speakOutcome(false, lang, currentQuestion.explanation[lang]);
        setPhase('REVEALED');
      }
    }, 750);
  };

  const handleNextOrEnd = () => {
    if (!currentQuestion) return;
    const isCorrect = selectedOption === currentQuestion.correctIndex;
    if (!isCorrect) {
      finishMatch('wrong', currentIndex);
      return;
    }

    setCurrentIndex((prev) => prev + 1);
    setSelectedOption(null);
    setEliminatedOptions([]);
    setTimeLeft(QUESTION_SECONDS);
    setTimerFrozen(false);
    setHintVisible(false);
    setShieldNotice(false);
    setAudiencePoll(null);
    setPhoneModal(null);
    questionStartMsRef.current = Date.now();
    setPhase('ANSWERING');
  };

  const handleWalkAway = () => {
    if (phase !== 'ANSWERING') return;
    soundEngine.playMilestone();
    finishMatch('walkaway', currentIndex);
  };

  const handleRestart = () => {
    voiceNarrator.stop();
    if (lockTimeoutRef.current) clearTimeout(lockTimeoutRef.current);
    reportedRef.current = false;
    setQuestions(
      presetQuestions && presetQuestions.length > 0
        ? presetQuestions.slice(0, 15)
        : build15QuestionRun(questionPool, loadRecentQuestionIds(), categoryFilter)
    );
    setCurrentIndex(0);
    setPhase('ANSWERING');
    setEndReason(null);
    setSelectedOption(null);
    setEliminatedOptions([]);
    setTimeLeft(QUESTION_SECONDS);
    setTimerFrozen(false);
    setStreak(0);
    setMaxStreak(0);
    setSpeedBonusGold(0);
    setSpeedBonusCount(0);
    setLastSpeedBonus(false);
    setUsedLifelines({
      fiftyFifty: false,
      phoneFriend: false,
      askAudience: false,
      switchQuestion: false,
    });
    setShieldActive(false);
    setShieldNotice(false);
    setDoubleActive(false);
    setHintVisible(false);
    setAudiencePoll(null);
    setPhoneModal(null);
    setGhostSteps([]);
    setGhostShareUrl('');
    setGhostCopied(false);
    questionStartMsRef.current = Date.now();
  };

  const handleCreateGhostLink = async () => {
    if (!isOnline || ghostCreating || ghostSteps.length === 0) return;
    setGhostCreating(true);
    try {
      const res = await fetch('/api/ghosts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          creatorName: playerName,
          creatorClanTag: playerClanTag,
          lang,
          questionIds: questions.map((q) => q.id),
          steps: ghostSteps,
          finalPrize: finalSummary.prize,
          levelReached: finalSummary.level,
        }),
      });
      if (!res.ok) throw new Error('Failed to create ghost challenge');
      const data = (await res.json()) as { ghost?: GhostChallengeRun };
      if (data.ghost?.code) {
        if (auth.currentUser) {
          void publishGhostRunInCloud(auth.currentUser, data.ghost);
        }
        const shareUrl = `${window.location.origin}${window.location.pathname}?ghost=${data.ghost.code}`;
        setGhostShareUrl(shareUrl);
        try {
          await navigator.clipboard.writeText(shareUrl);
          setGhostCopied(true);
        } catch {
          setGhostCopied(false);
        }
      }
    } catch (err) {
      console.warn('Ghost link creation failed:', err);
    } finally {
      setGhostCreating(false);
    }
  };

  // --- Lifelines ---
  const trigger5050 = () => {
    if (usedLifelines.fiftyFifty || phase !== 'ANSWERING' || !currentQuestion) return;
    soundEngine.playLifeline();
    const wrongs = [0, 1, 2, 3].filter(
      (i) => i !== currentQuestion.correctIndex && !eliminatedOptions.includes(i)
    );
    const shuffled = [...wrongs].sort(() => Math.random() - 0.5);
    const toEliminate = shuffled.slice(0, 2);
    setEliminatedOptions((prev) => [...prev, ...toEliminate]);
    if (selectedOption !== null && toEliminate.includes(selectedOption)) {
      setSelectedOption(null);
    }
    setUsedLifelines((prev) => ({ ...prev, fiftyFifty: true }));
  };

  const triggerAudience = () => {
    if (usedLifelines.askAudience || phase !== 'ANSWERING' || !currentQuestion) return;
    soundEngine.playLifeline();
    const active = [0, 1, 2, 3].filter((i) => !eliminatedOptions.includes(i));
    const baseCorrect =
      currentQuestion.difficulty === 1 ? 68 : currentQuestion.difficulty === 2 ? 54 : 44;
    const correctPct = Math.min(82, baseCorrect + Math.floor(Math.random() * 14));
    let remainder = 100 - correctPct;
    const poll = [0, 0, 0, 0];
    poll[currentQuestion.correctIndex] = correctPct;

    const others = active.filter((i) => i !== currentQuestion.correctIndex);
    others.forEach((optIdx, idx) => {
      if (idx === others.length - 1) {
        poll[optIdx] = remainder;
      } else {
        const slice = Math.floor(Math.random() * (remainder + 1));
        poll[optIdx] = slice;
        remainder -= slice;
      }
    });

    setAudiencePoll(poll);
    setUsedLifelines((prev) => ({ ...prev, askAudience: true }));
  };

  const triggerPhoneFriend = () => {
    if (usedLifelines.phoneFriend || phase !== 'ANSWERING' || !currentQuestion) return;
    voiceNarrator.unlockSpeaker();
    voiceNarrator.stop();
    soundEngine.playPhoneRing();
    setUsedLifelines((prev) => ({ ...prev, phoneFriend: true }));

    const letter = OPTION_LETTERS[currentQuestion.correctIndex];
    const conf = currentQuestion.difficulty === 1 ? 94 : currentQuestion.difficulty === 2 ? 84 : 76;
    const fallbackByLang: Record<Language, string> = {
      vi: `"Chào bạn! Theo kiến thức của tôi, đáp án chính xác nhiều khả năng là ${letter}. Gợi ý nhỏ: ${currentQuestion.hint.vi} Tôi tự tin khoảng ${conf}%!"`,
      en: `"Hello! Based on my notes, I strongly lean toward option ${letter}. Quick clue: ${currentQuestion.hint.en} I am about ${conf}% confident!"`,
      ja: `「もしもし！私の知識では選択肢 ${letter} が正解だと思います。ヒント：${currentQuestion.hint.ja} 自信度は約${conf}%です！」`,
      es: `"¡Hola! Según mis datos, la respuesta más probable es la ${letter}. Pista clave: ${currentQuestion.hint.es} ¡Estoy un ${conf}% seguro!"`,
    };

    setPhoneModal({
      dialing: true,
      expertName: t.advisorTitle,
      expertRole: lang === 'vi' ? 'Đang kết nối đường dây nóng trường quay...' : 'Connecting live studio hotline...',
      message: t.advisorCalling,
      confidence: conf,
      recommendedIndex: currentQuestion.correctIndex,
    });

    const applyOfflineFallback = () => {
      soundEngine.playLifeline();
      setPhoneModal({
        dialing: false,
        expertName: t.advisorTitle,
        expertRole: lang === 'vi' ? 'Cố vấn trường quay (Ngoại tuyến)' : 'Studio Advisor (Offline)',
        message: fallbackByLang[lang],
        confidence: conf,
        recommendedIndex: currentQuestion.correctIndex,
        isAiLive: false,
      });
    };

    if (!isOnline) {
      setTimeout(applyOfflineFallback, 900);
      return;
    }

    void (async () => {
      try {
        const res = await fetch('/api/ai/phone-expert', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            questionText: currentQuestion.text[lang],
            options: currentQuestion.options[lang],
            correctIndex: currentQuestion.correctIndex,
            category: currentQuestion.category,
            difficulty: currentQuestion.difficulty,
            eliminatedIndices: eliminatedOptions,
            lang,
          }),
        });
        if (!res.ok) throw new Error('Phone expert unavailable');
        const data = (await res.json()) as { expert?: PhoneExpertResponse };
        if (!data.expert) throw new Error('Invalid expert payload');
        soundEngine.playLifeline();
        setPhoneModal({
          dialing: false,
          expertName: data.expert.expertName,
          expertRole: data.expert.expertRole,
          message: data.expert.dialogue,
          confidence: data.expert.confidence,
          recommendedIndex: data.expert.recommendedIndex,
          audioBase64: data.expert.audioBase64,
          isAiLive: true,
        });
        if (data.expert.audioBase64) {
          void voiceNarrator.playBase64Wav(data.expert.audioBase64);
        }
      } catch {
        applyOfflineFallback();
      }
    })();
  };

  const triggerSwitchQuestion = () => {
    if (usedLifelines.switchQuestion || phase !== 'ANSWERING' || !currentQuestion) return;
    soundEngine.playLifeline();
    const usedIds = new Set(questions.map((q) => q.id));
    const replacement =
      questionPool.find((q) => q.difficulty === currentQuestion.difficulty && !usedIds.has(q.id)) ||
      questionPool.find((q) => !usedIds.has(q.id));

    if (replacement) {
      setQuestions((prev) => prev.map((q, idx) => (idx === currentIndex ? replacement : q)));
      setSelectedOption(null);
      setEliminatedOptions([]);
      setTimeLeft(QUESTION_SECONDS);
      setHintVisible(false);
    }
    setUsedLifelines((prev) => ({ ...prev, switchQuestion: true }));
  };

  // --- Support Items ---
  const triggerItem = (item: ItemType) => {
    if (phase !== 'ANSWERING') return;
    if (item === 'timeFreeze') {
      if (inventory.itemTimeFreeze <= 0 || timerFrozen) return;
      onConsumeItem('timeFreeze');
      soundEngine.playItemUse();
      setTimerFrozen(true);
    } else if (item === 'safetyShield') {
      if (inventory.itemSafetyShield <= 0 || shieldActive) return;
      onConsumeItem('safetyShield');
      soundEngine.playItemUse();
      setShieldActive(true);
    } else if (item === 'doublePrize') {
      if (inventory.itemDoublePrize <= 0 || doubleActive) return;
      onConsumeItem('doublePrize');
      soundEngine.playItemUse();
      setDoubleActive(true);
    } else if (item === 'expertHint') {
      if (inventory.itemExpertHint <= 0 || hintVisible) return;
      onConsumeItem('expertHint');
      soundEngine.playItemUse();
      setHintVisible(true);
    }
  };

  // Keyboard shortcuts (1-4 or A-D, Enter/Space to confirm or advance)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA') return;
      if (phase === 'ANSWERING' && !audiencePoll && !phoneModal) {
        const key = e.key.toUpperCase();
        if (key === '1' || key === 'A') handleSelectOption(0);
        if (key === '2' || key === 'B') handleSelectOption(1);
        if (key === '3' || key === 'C') handleSelectOption(2);
        if (key === '4' || key === 'D') handleSelectOption(3);
        if ((key === 'ENTER' || e.key === ' ') && selectedOption !== null) {
          e.preventDefault();
          handleConfirmAnswer();
        }
      } else if (phase === 'REVEALED' && (e.key === 'Enter' || e.key === ' ')) {
        e.preventDefault();
        handleNextOrEnd();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  });

  // Keep latest handlers wired into Hands-Free Voice Command controller
  voiceActionsRef.current = (cmd: VoiceCommand) => {
    const flash = (label: string) => {
      setHandsFreeFeedback(label);
      setTimeout(() => {
        setHandsFreeFeedback((prev) => (prev === label ? null : prev));
      }, 2200);
    };

    if (cmd.type === 'answer' && phase === 'ANSWERING') {
      if (eliminatedOptions.includes(cmd.index)) return;
      handleSelectOption(cmd.index);
      const letter = OPTION_LETTERS[cmd.index];
      if (cmd.immediateConfirm) {
        setPendingVoiceConfirm(true);
        flash(lang === 'vi' ? `Đã chốt đáp án ${letter}` : `Locked in ${letter}`);
      } else {
        flash(lang === 'vi' ? `Đã chọn ${letter} — nói "Chốt" để xác nhận` : `Selected ${letter} — say "Confirm"`);
      }
      return;
    }

    if (cmd.type === 'confirm' && phase === 'ANSWERING' && selectedOption !== null) {
      handleConfirmAnswer();
      flash(lang === 'vi' ? 'Đã chốt đáp án!' : 'Final answer locked!');
      return;
    }

    if (cmd.type === 'next' && phase === 'REVEALED') {
      handleNextOrEnd();
      flash(lang === 'vi' ? 'Chuyển câu tiếp theo' : 'Next question');
      return;
    }

    if (cmd.type === 'walkaway' && phase === 'ANSWERING' && currentIndex > 0) {
      handleWalkAway();
      flash(lang === 'vi' ? 'Dừng cuộc chơi' : 'Walked away');
      return;
    }

    if (cmd.type === 'lifeline' && phase === 'ANSWERING') {
      if (cmd.lifeline === 'fiftyFifty' && !usedLifelines.fiftyFifty) {
        trigger5050();
        flash('50:50');
      } else if (cmd.lifeline === 'phoneFriend' && !usedLifelines.phoneFriend) {
        triggerPhoneFriend();
        flash(t.lifelinePhone);
      } else if (cmd.lifeline === 'askAudience' && !usedLifelines.askAudience) {
        triggerAudience();
        flash(t.lifelineAudience);
      } else if (cmd.lifeline === 'switchQuestion' && !usedLifelines.switchQuestion) {
        triggerSwitchQuestion();
        flash(t.lifelineSwitch);
      }
    }
  };

  if (!currentQuestion) return null;

  const isCorrectRevealed = phase === 'REVEALED' && selectedOption === currentQuestion.correctIndex;
  const timerPct = (timeLeft / QUESTION_SECONDS) * 100;

  return (
    <div className="relative min-h-[calc(100vh-8rem)]">
      {/* Subtle Studio Backdrop (skipped in Lite Mode for older phones) */}
      {!liteMode && (
        <div className="pointer-events-none fixed inset-0 z-0 opacity-20">
          <img
            src={ASSETS.studioStage}
            alt=""
            aria-hidden="true"
            referrerPolicy="no-referrer"
            className="h-full w-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-[#060D1C]/80 via-[#060D1C]/90 to-[#060D1C]" />
        </div>
      )}

      <div className="relative z-10 mx-auto max-w-6xl px-3 sm:px-4 py-2.5 sm:py-6">
        {/* Compact Game HUD */}
        <div className="flex flex-wrap items-center justify-between gap-2 sm:gap-3 pb-2.5 sm:pb-4 border-b border-white/10">
          <div className="flex items-center gap-2 sm:gap-3 text-sm text-slate-300 min-w-0">
            <button
              onClick={onExit}
              className="min-h-[40px] min-w-[40px] sm:min-h-[44px] sm:min-w-[44px] inline-flex items-center justify-center rounded-xl border border-white/10 bg-[#0E1A30] text-slate-300 hover:text-white hover:border-white/25 transition-colors shrink-0"
              aria-label={t.backToMenu}
            >
              <LogOut className="w-4 h-4" />
            </button>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-x-1.5 gap-y-0.5 text-[11px] sm:text-xs text-slate-400">
                {mode === 'daily' && (
                  <>
                    <span className="text-[#F2C964] font-semibold">{t.dailyModeTag}</span>
                    <span aria-hidden="true">·</span>
                  </>
                )}
                {mode === 'practice' && (
                  <>
                    <span className="text-emerald-400 font-semibold">{t.practiceModeTag}</span>
                    <span aria-hidden="true">·</span>
                  </>
                )}
                <span className="truncate max-w-[110px] sm:max-w-none">{t.categories[currentQuestion.category]}</span>
                <span aria-hidden="true">·</span>
                <span className="font-mono-num text-[#F2C964] font-semibold whitespace-nowrap">
                  {t.questionLabel} {currentIndex + 1}/{totalQuestions}
                </span>
                {streak > 1 && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono-num text-amber-300 font-medium whitespace-nowrap">
                      ×{streak}
                    </span>
                  </>
                )}
                {doubleActive && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span className="text-emerald-400 font-medium">{t.doubleActiveTag}</span>
                  </>
                )}
                {shieldActive && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span className="text-sky-400 font-medium">{t.shieldActiveTag}</span>
                  </>
                )}
              </div>
              <div className="text-sm sm:text-lg font-display font-bold text-white font-mono-num">
                {formatCurrency(currentLevelInfo.amount * (doubleActive ? 2 : 1), lang)}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-1.5 sm:gap-2">
            {/* Studio Tension Music Toggle */}
            <button
              onClick={onToggleMusic}
              className={`min-h-[40px] sm:min-h-[44px] px-2.5 sm:px-3 rounded-xl border text-xs font-medium inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-colors ${
                musicEnabled
                  ? 'border-[#E5B84B]/60 bg-[#E5B84B]/15 text-[#F2C964]'
                  : 'border-white/10 bg-[#0E1A30] text-slate-400 hover:text-white'
              }`}
              title={musicEnabled ? t.musicOn : t.musicOff}
            >
              {musicEnabled ? <Music className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
              <span className="hidden md:inline">{musicEnabled ? t.musicOn : t.musicOff}</span>
            </button>

            {/* Host MC Voice Toggle */}
            <button
              onClick={onToggleVoice}
              className={`min-h-[40px] sm:min-h-[44px] px-2.5 sm:px-3 rounded-xl border text-xs font-medium inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-colors ${
                voiceEnabled
                  ? 'border-[#E5B84B]/60 bg-[#E5B84B]/15 text-[#F2C964]'
                  : 'border-white/10 bg-[#0E1A30] text-slate-400 hover:text-white'
              }`}
              title={voiceEnabled ? t.voiceOn : t.voiceOff}
            >
              {voiceEnabled ? <Mic className="w-4 h-4" /> : <MicOff className="w-4 h-4" />}
              <span className="hidden sm:inline">{voiceEnabled ? t.voiceOn : t.voiceOff}</span>
            </button>

            {/* Hands-Free Voice Answer Control */}
            <button
              type="button"
              onClick={() => {
                if (!voiceCmdSupported) {
                  setHandsFreeError(
                    lang === 'vi'
                      ? 'Trình duyệt hiện tại không hỗ trợ nhận diện micro (hãy dùng Chrome/Edge/Safari mới nhất).'
                      : 'Speech recognition is unavailable in this browser (try Chrome/Edge/Safari).'
                  );
                  return;
                }
                soundEngine.playClick();
                setHandsFreeEnabled((prev) => !prev);
              }}
              className={`min-h-[40px] sm:min-h-[44px] px-2.5 sm:px-3 rounded-xl border text-xs font-medium inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-colors ${
                handsFreeEnabled
                  ? 'border-emerald-400/70 bg-emerald-500/15 text-emerald-300'
                  : 'border-white/10 bg-[#0E1A30] text-slate-300 hover:border-emerald-400/40 hover:text-white'
              }`}
              title={
                lang === 'vi'
                  ? 'Chế độ Rảnh Tay: đọc đáp án A/B/C/D, "Chốt", "50:50", "Gọi điện" bằng micro'
                  : 'Hands-Free Mode: speak A/B/C/D, "Confirm", "50:50", or "Next" into mic'
              }
            >
              <AudioLines className="w-4 h-4 shrink-0" />
              <span className="hidden md:inline">
                {lang === 'vi'
                  ? handsFreeEnabled
                    ? 'Mic Rảnh Tay: Bật'
                    : 'Rảnh Tay (Mic)'
                  : handsFreeEnabled
                    ? 'Hands-Free: On'
                    : 'Hands-Free'}
              </span>
            </button>

            {/* Mobile Prize Ladder trigger */}
            <button
              onClick={() => setShowMobileLadder(true)}
              aria-label={t.prizeLadderTitle}
              title={t.prizeLadderTitle}
              className="lg:hidden min-h-[40px] sm:min-h-[44px] px-2.5 sm:px-3 rounded-xl border border-white/10 bg-[#0E1A30] text-xs font-medium text-slate-200 inline-flex items-center gap-1.5 whitespace-nowrap shrink-0"
            >
              <ListOrdered className="w-4 h-4 text-[#E5B84B]" />
              <span className="hidden sm:inline">{t.prizeLadderTitle}</span>
            </button>

            {currentIndex > 0 && phase === 'ANSWERING' && (
              <button
                onClick={handleWalkAway}
                className="min-h-[40px] sm:min-h-[44px] px-2.5 sm:px-4 rounded-xl border border-white/15 bg-[#0E1A30] text-[11px] sm:text-sm font-medium text-slate-200 hover:border-[#E5B84B]/60 hover:text-[#F2C964] transition-colors whitespace-nowrap shrink-0"
              >
                {t.walkAway}
              </button>
            )}
          </div>
        </div>

        <div className="mt-3 sm:mt-5 grid grid-cols-1 lg:grid-cols-[1fr_290px] gap-4 sm:gap-6 items-start">
          {/* Primary Arena Stage */}
          <div className="space-y-3 sm:space-y-5">
            {/* Timer Bar */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-xs">
                <span className="inline-flex items-center gap-1.5 text-slate-400">
                  {timerFrozen ? (
                    <>
                      <Snowflake className="w-3.5 h-3.5 text-sky-400" />
                      <span className="text-sky-300 font-medium">{t.frozenTag}</span>
                    </>
                  ) : (
                    <>
                      <Clock className="w-3.5 h-3.5 text-[#E5B84B]" />
                      <span>{currentLevelInfo.safeMilestone ? t.safeMilestoneTag : t.questionLabel + ' ' + (currentIndex + 1)}</span>
                    </>
                  )}
                </span>
                <span
                  className={`font-mono-num text-sm font-bold ${
                    timerFrozen
                      ? 'text-sky-300'
                      : timeLeft <= 8
                        ? 'text-red-400'
                        : 'text-[#F2C964]'
                  }`}
                >
                  {timeLeft}s
                </span>
              </div>
              <div className="h-2 w-full rounded-full bg-[#0E1A30] overflow-hidden">
                <div
                  className={`h-full transition-transform duration-300 origin-left ${
                    timerFrozen
                      ? 'bg-sky-400'
                      : timeLeft <= 8
                        ? 'bg-red-500'
                        : 'bg-[#E5B84B]'
                  }`}
                  style={{ transform: `scaleX(${timerPct / 100})` }}
                />
              </div>
            </div>

            {/* Ghost Rival Live Comparison HUD */}
            {ghostChallenge && (
              <div className="rounded-xl bg-[#10203A] border border-violet-400/35 px-4 py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs">
                <div className="flex items-center gap-2 text-violet-200 font-semibold">
                  <Ghost className="w-4 h-4 text-violet-300 shrink-0" />
                  <span>
                    Ghost Rival:{' '}
                    {ghostChallenge.creatorClanTag ? `[${ghostChallenge.creatorClanTag}] ` : ''}
                    {ghostChallenge.creatorName}
                  </span>
                </div>
                <div className="flex items-center gap-3 font-mono-num text-slate-300">
                  <span>
                    {lang === 'vi' ? 'Mốc Ghost' : 'Ghost Best'}:{' '}
                    <strong className="text-[#F2C964]">{ghostChallenge.levelReached}/15</strong>
                  </span>
                  {ghostChallenge.steps[currentIndex] && (
                    <>
                      <span className="text-slate-600">·</span>
                      <span>
                        Q{currentIndex + 1}:{' '}
                        <strong
                          className={
                            ghostChallenge.steps[currentIndex].correct
                              ? 'text-emerald-300'
                              : 'text-rose-400'
                          }
                        >
                          {ghostChallenge.steps[currentIndex].correct ? '✓' : '✗'}{' '}
                          {ghostChallenge.steps[currentIndex].elapsedSec}s
                        </strong>
                      </span>
                    </>
                  )}
                </div>
              </div>
            )}

            {/* Hands-Free Live Mic Transcript & Error Banner */}
            {(handsFreeEnabled || handsFreeError) && (
              <div
                className={`rounded-xl border px-4 py-2.5 text-xs flex flex-wrap items-center justify-between gap-2 ${
                  handsFreeError
                    ? 'bg-rose-950/35 border-rose-500/40 text-rose-200'
                    : 'bg-emerald-950/30 border-emerald-400/35 text-emerald-100'
                }`}
              >
                <div className="flex items-center gap-2 min-w-0">
                  <AudioLines className="w-4 h-4 text-emerald-300 shrink-0" />
                  {handsFreeError ? (
                    <span>{handsFreeError}</span>
                  ) : handsFreeFeedback ? (
                    <span className="font-semibold text-[#F2C964]">{handsFreeFeedback}</span>
                  ) : handsFreeTranscript ? (
                    <span className="truncate">
                      {lang === 'vi' ? 'Nghe thấy: ' : 'Heard: '}
                      <strong className="text-white">&ldquo;{handsFreeTranscript}&rdquo;</strong>
                    </span>
                  ) : (
                    <span className="text-emerald-200/90">
                      {lang === 'vi'
                        ? handsFreeListening
                          ? 'Đang nghe micro — nói "Chọn A/B/C/D", "Chốt A", "50:50", "Gọi điện", hoặc "Tiếp theo"'
                          : 'Đang khởi động micro rảnh tay...'
                        : handsFreeListening
                          ? 'Listening — say "Option A/B/C/D", "Final answer B", "50 50", "Phone", or "Next"'
                          : 'Starting hands-free microphone...'}
                    </span>
                  )}
                </div>
                {handsFreeError && (
                  <button
                    type="button"
                    onClick={() => setHandsFreeError(null)}
                    className="text-rose-200 hover:text-white font-semibold whitespace-nowrap"
                  >
                    {t.close}
                  </button>
                )}
              </div>
            )}

            {/* Question Stage Card */}
            <div className="rounded-2xl bg-[#0E1A30] border border-white/10 p-3.5 sm:p-7">
              <div className="flex items-start justify-between gap-2.5 sm:gap-3">
                <h2 className="question-text-lg text-base sm:text-2xl font-display font-bold text-white leading-snug">
                  {currentQuestion.text[lang]}
                </h2>
                <button
                  type="button"
                  onClick={() => {
                    voiceNarrator.unlockSpeaker();
                    if (narratorState === 'speaking' || narratorState === 'loading') {
                      voiceNarrator.stop();
                    } else {
                      voiceNarrator.speakQuestion(
                        currentQuestion.text[lang],
                        currentQuestion.options[lang],
                        lang,
                        currentIndex + 1,
                        eliminatedOptions,
                        true
                      );
                    }
                  }}
                  className={`min-h-[36px] sm:min-h-[40px] px-2.5 sm:px-3 rounded-xl border text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-colors ${
                    narratorState !== 'idle'
                      ? 'border-[#E5B84B]/60 bg-[#E5B84B]/15 text-[#F2C964]'
                      : 'border-white/15 bg-[#060D1C] text-slate-200 hover:border-[#E5B84B]/50 hover:text-[#F2C964]'
                  }`}
                  title={
                    narratorState !== 'idle'
                      ? lang === 'vi'
                        ? 'Dừng đọc câu hỏi'
                        : 'Stop reading'
                      : lang === 'vi'
                        ? 'Đọc lại câu hỏi và đáp án'
                        : 'Read question aloud'
                  }
                >
                  {narratorState === 'loading' ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : narratorState === 'speaking' ? (
                    <VolumeX className="w-4 h-4" />
                  ) : (
                    <Volume2 className="w-4 h-4" />
                  )}
                  <span className="hidden sm:inline">
                    {narratorState === 'loading'
                      ? lang === 'vi'
                        ? 'Đang tải...'
                        : 'Loading...'
                      : narratorState === 'speaking'
                        ? lang === 'vi'
                          ? 'Dừng đọc'
                          : 'Stop'
                        : lang === 'vi'
                          ? 'Đọc lại'
                          : lang === 'ja'
                            ? '読み上げ'
                            : lang === 'es'
                              ? 'Leer'
                              : 'Read'}
                  </span>
                </button>
              </div>

              {currentQuestion.visual && (
                <div className="mt-3 sm:mt-4">
                  <QuestionVisual visual={currentQuestion.visual} lang={lang} />
                </div>
              )}

              {hintVisible && (
                <div className="mt-3 sm:mt-4 pt-3 sm:pt-4 border-t border-white/10 flex items-start gap-2 text-xs sm:text-sm text-[#F8E2A0]">
                  <Lightbulb className="w-4 h-4 text-[#E5B84B] shrink-0 mt-0.5" />
                  <div>
                    <span className="font-semibold">{t.hintTitle}: </span>
                    <span className="text-slate-200">{currentQuestion.hint[lang]}</span>
                  </div>
                </div>
              )}

              {shieldNotice && (
                <div className="mt-3 pt-2.5 border-t border-sky-400/20 flex items-center gap-2 text-xs sm:text-sm text-sky-300">
                  <Shield className="w-4 h-4 shrink-0" />
                  <span>{t.shieldSaved}</span>
                </div>
              )}
            </div>

            {/* 4 Touch-Optimized Answer Buttons */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 sm:gap-3">
              {currentQuestion.options[lang].map((opt, idx) => {
                const isEliminated = eliminatedOptions.includes(idx);
                const isSelected = selectedOption === idx;
                const isCorrectOpt = idx === currentQuestion.correctIndex;

                let stateClasses =
                  'bg-[#0E1A30] border-white/12 text-slate-100 hover:border-[#E5B84B]/60 hover:bg-[#142544]';
                let statusIcon: React.ReactNode = null;

                if (isEliminated) {
                  stateClasses = 'bg-[#091224] border-white/5 text-slate-600 opacity-40 cursor-not-allowed';
                } else if (phase === 'REVEALED') {
                  if (isCorrectOpt) {
                    stateClasses = 'bg-emerald-950/80 border-emerald-400 text-emerald-50';
                    statusIcon = <Check className="w-5 h-5 text-emerald-400 shrink-0" />;
                  } else if (isSelected && !isCorrectOpt) {
                    stateClasses = 'bg-red-950/80 border-red-400 text-red-50';
                    statusIcon = <X className="w-5 h-5 text-red-400 shrink-0" />;
                  } else {
                    stateClasses = 'bg-[#0B1528] border-white/8 text-slate-400';
                  }
                } else if (isSelected) {
                  stateClasses =
                    phase === 'LOCKED'
                      ? 'bg-[#E5B84B] border-[#F7DA82] text-[#060D1C] font-semibold animate-pulse-soft'
                      : 'bg-[#E5B84B]/20 border-[#E5B84B] text-white';
                }

                return (
                  <button
                    key={idx}
                    disabled={isEliminated || phase !== 'ANSWERING'}
                    onClick={() => handleSelectOption(idx)}
                    className={`min-h-[50px] sm:min-h-[60px] w-full rounded-xl border px-3 sm:px-4 py-2.5 sm:py-3.5 text-left flex items-center justify-between gap-2.5 sm:gap-3 transition-colors duration-150 active:scale-[0.99] focus-visible:outline-2 focus-visible:outline-[#E5B84B] ${stateClasses}`}
                  >
                    <span className="flex items-center gap-2.5 sm:gap-3 min-w-0">
                      <span
                        className={`font-mono-num text-xs sm:text-sm font-bold w-6 h-6 sm:w-7 sm:h-7 rounded-lg flex items-center justify-center shrink-0 ${
                          isSelected && phase === 'LOCKED'
                            ? 'bg-[#060D1C] text-[#F2C964]'
                            : isSelected
                              ? 'bg-[#E5B84B] text-[#060D1C]'
                              : 'bg-white/5 text-[#E5B84B]'
                        }`}
                      >
                        {OPTION_LETTERS[idx]}
                      </span>
                      <span
                        aria-hidden="true"
                        className="cb-shape-badge text-xs font-bold text-cyan-300 shrink-0"
                      >
                        {(['●', '▲', '■', '◆'] as const)[idx]}
                      </span>
                      <span className="option-text-lg text-sm sm:text-base font-medium leading-snug">
                        {opt}
                      </span>
                    </span>
                    {statusIcon}
                  </button>
                );
              })}
            </div>

            {/* Confirm / Reveal Action Bar */}
            {phase === 'ANSWERING' && selectedOption !== null && (
              <div className="flex items-center justify-between gap-2.5 sm:gap-3 rounded-2xl bg-[#132340] border border-[#E5B84B]/35 px-3.5 sm:px-5 py-2.5 sm:py-4">
                <p className="text-xs sm:text-sm text-slate-200 min-w-0">
                  {t.finalAnswerPrompt}{' '}
                  <strong className="text-[#F2C964]">
                    {OPTION_LETTERS[selectedOption]}
                  </strong>
                </p>
                <button
                  onClick={handleConfirmAnswer}
                  className="min-h-[42px] sm:min-h-[48px] px-4 sm:px-7 rounded-xl bg-[#E5B84B] text-[#060D1C] font-bold text-xs sm:text-sm hover:bg-[#F2C964] transition-colors whitespace-nowrap shrink-0"
                >
                  {t.confirmFinal}
                </button>
              </div>
            )}

            {phase === 'REVEALED' && (
              <div
                className={`rounded-2xl border p-3.5 sm:p-5 space-y-3 sm:space-y-4 ${
                  isCorrectRevealed
                    ? 'bg-emerald-950/40 border-emerald-500/40'
                    : 'bg-red-950/40 border-red-500/40'
                }`}
              >
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2 font-display font-bold text-base">
                    {isCorrectRevealed ? (
                      <>
                        <Check className="w-5 h-5 text-emerald-400" />
                        <span className="text-emerald-300">{t.correctLabel}</span>
                        {lastSpeedBonus && (
                          <span className="text-xs font-mono-num font-semibold text-[#F2C964] ml-2">
                            +15 {t.speedBonusLabel}
                          </span>
                        )}
                      </>
                    ) : (
                      <>
                        <X className="w-5 h-5 text-red-400" />
                        <span className="text-red-300">{t.wrongLabel}</span>
                      </>
                    )}
                  </div>
                  <button
                    onClick={handleNextOrEnd}
                    className="min-h-[44px] px-5 rounded-xl bg-[#E5B84B] text-[#060D1C] font-bold text-sm inline-flex items-center gap-1.5 hover:bg-[#F2C964] transition-colors whitespace-nowrap shrink-0"
                  >
                    {isCorrectRevealed ? t.continueNext : t.close}
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
                <div className="flex items-start justify-between gap-3">
                  <p className="text-sm text-slate-300 leading-relaxed">
                    <strong className="text-white">{t.explanationLabel}: </strong>
                    {currentQuestion.explanation[lang]}
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      if (narratorState === 'speaking') {
                        voiceNarrator.stop();
                      } else {
                        voiceNarrator.speakExplanation(currentQuestion.explanation[lang], lang, true);
                      }
                    }}
                    className="min-h-[34px] px-2.5 rounded-lg border border-sky-400/35 bg-sky-500/10 text-[11px] font-semibold text-sky-200 hover:bg-sky-500/20 inline-flex items-center gap-1.5 whitespace-nowrap shrink-0"
                    title={lang === 'vi' ? 'Đọc phần giải thích' : 'Read explanation aloud'}
                  >
                    {narratorState === 'loading' ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    ) : narratorState === 'speaking' ? (
                      <VolumeX className="w-3.5 h-3.5" />
                    ) : (
                      <Volume2 className="w-3.5 h-3.5" />
                    )}
                    <span>
                      {narratorState === 'speaking'
                        ? lang === 'vi'
                          ? 'Dừng'
                          : 'Stop'
                        : lang === 'vi'
                          ? 'Đọc giải thích'
                          : lang === 'ja'
                            ? '解説を読む'
                            : lang === 'es'
                              ? 'Leer'
                              : 'Read'}
                    </span>
                  </button>
                </div>
                <AiExplainCard
                  key={`${currentQuestion.id}-${lang}`}
                  question={currentQuestion}
                  lang={lang}
                  isOnline={isOnline}
                />
              </div>
            )}

            {/* Lifelines & Tactical Support Items Row */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 sm:gap-4 pt-1 sm:pt-2">
              {/* Classic Lifelines */}
              <div className="space-y-1.5 sm:space-y-2.5">
                <div className="text-[11px] sm:text-xs font-medium text-slate-400">{t.lifelinesTitle}</div>
                <div className="grid grid-cols-4 md:grid-cols-2 gap-1.5 sm:gap-2">
                  <button
                    disabled={usedLifelines.fiftyFifty || phase !== 'ANSWERING'}
                    onClick={trigger5050}
                    className="min-h-[42px] sm:min-h-[46px] px-2 sm:px-3 rounded-xl border border-white/10 bg-[#0E1A30] text-[11px] sm:text-xs font-medium text-slate-100 hover:border-[#E5B84B]/60 disabled:opacity-35 disabled:cursor-not-allowed flex items-center justify-center gap-1 whitespace-nowrap"
                  >
                    <span className="font-mono-num font-bold text-[#E5B84B]">50:50</span>
                  </button>
                  <button
                    disabled={usedLifelines.phoneFriend || phase !== 'ANSWERING'}
                    onClick={triggerPhoneFriend}
                    title={t.lifelinePhone}
                    className="min-h-[42px] sm:min-h-[46px] px-2 sm:px-3 rounded-xl border border-white/10 bg-[#0E1A30] text-[11px] sm:text-xs font-medium text-slate-100 hover:border-[#E5B84B]/60 disabled:opacity-35 disabled:cursor-not-allowed flex items-center justify-center gap-1 whitespace-nowrap"
                  >
                    <Phone className="w-3.5 h-3.5 text-[#E5B84B] shrink-0" />
                    <span className="hidden sm:inline truncate">{t.lifelinePhone}</span>
                  </button>
                  <button
                    disabled={usedLifelines.askAudience || phase !== 'ANSWERING'}
                    onClick={triggerAudience}
                    title={t.lifelineAudience}
                    className="min-h-[42px] sm:min-h-[46px] px-2 sm:px-3 rounded-xl border border-white/10 bg-[#0E1A30] text-[11px] sm:text-xs font-medium text-slate-100 hover:border-[#E5B84B]/60 disabled:opacity-35 disabled:cursor-not-allowed flex items-center justify-center gap-1 whitespace-nowrap"
                  >
                    <Users className="w-3.5 h-3.5 text-[#E5B84B] shrink-0" />
                    <span className="hidden sm:inline truncate">{t.lifelineAudience}</span>
                  </button>
                  <button
                    disabled={usedLifelines.switchQuestion || phase !== 'ANSWERING'}
                    onClick={triggerSwitchQuestion}
                    title={t.lifelineSwitch}
                    className="min-h-[42px] sm:min-h-[46px] px-2 sm:px-3 rounded-xl border border-white/10 bg-[#0E1A30] text-[11px] sm:text-xs font-medium text-slate-100 hover:border-[#E5B84B]/60 disabled:opacity-35 disabled:cursor-not-allowed flex items-center justify-center gap-1 whitespace-nowrap"
                  >
                    <RefreshCw className="w-3.5 h-3.5 text-[#E5B84B] shrink-0" />
                    <span className="hidden sm:inline truncate">{t.lifelineSwitch}</span>
                  </button>
                </div>
              </div>

              {/* Tactical Support Items */}
              <div className="space-y-1.5 sm:space-y-2.5">
                <div className="text-[11px] sm:text-xs font-medium text-slate-400">{t.itemsTitle}</div>
                <div className="grid grid-cols-2 gap-1.5 sm:gap-2">
                  <button
                    disabled={inventory.itemTimeFreeze <= 0 || timerFrozen || phase !== 'ANSWERING'}
                    onClick={() => triggerItem('timeFreeze')}
                    className="min-h-[40px] sm:min-h-[46px] px-2.5 sm:px-3 rounded-xl border border-white/10 bg-[#0E1A30] text-[11px] sm:text-xs font-medium text-slate-100 hover:border-sky-400/60 disabled:opacity-35 disabled:cursor-not-allowed flex items-center justify-between gap-1.5"
                  >
                    <span className="inline-flex items-center gap-1.5 truncate">
                      <Snowflake className="w-3.5 h-3.5 text-sky-400 shrink-0" />
                      <span className="truncate">{t.itemTimeFreeze}</span>
                    </span>
                    <span className="font-mono-num text-slate-400 shrink-0">×{inventory.itemTimeFreeze}</span>
                  </button>

                  <button
                    disabled={inventory.itemSafetyShield <= 0 || shieldActive || phase !== 'ANSWERING'}
                    onClick={() => triggerItem('safetyShield')}
                    className="min-h-[40px] sm:min-h-[46px] px-2.5 sm:px-3 rounded-xl border border-white/10 bg-[#0E1A30] text-[11px] sm:text-xs font-medium text-slate-100 hover:border-emerald-400/60 disabled:opacity-35 disabled:cursor-not-allowed flex items-center justify-between gap-1.5"
                  >
                    <span className="inline-flex items-center gap-1.5 truncate">
                      <Shield className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                      <span className="truncate">{t.itemSafetyShield}</span>
                    </span>
                    <span className="font-mono-num text-slate-400 shrink-0">×{inventory.itemSafetyShield}</span>
                  </button>

                  <button
                    disabled={inventory.itemDoublePrize <= 0 || doubleActive || phase !== 'ANSWERING'}
                    onClick={() => triggerItem('doublePrize')}
                    className="min-h-[40px] sm:min-h-[46px] px-2.5 sm:px-3 rounded-xl border border-white/10 bg-[#0E1A30] text-[11px] sm:text-xs font-medium text-slate-100 hover:border-[#E5B84B]/60 disabled:opacity-35 disabled:cursor-not-allowed flex items-center justify-between gap-1.5"
                  >
                    <span className="inline-flex items-center gap-1.5 truncate">
                      <Sparkles className="w-3.5 h-3.5 text-[#E5B84B] shrink-0" />
                      <span className="truncate">{t.itemDoublePrize}</span>
                    </span>
                    <span className="font-mono-num text-slate-400 shrink-0">×{inventory.itemDoublePrize}</span>
                  </button>

                  <button
                    disabled={inventory.itemExpertHint <= 0 || hintVisible || phase !== 'ANSWERING'}
                    onClick={() => triggerItem('expertHint')}
                    className="min-h-[40px] sm:min-h-[46px] px-2.5 sm:px-3 rounded-xl border border-white/10 bg-[#0E1A30] text-[11px] sm:text-xs font-medium text-slate-100 hover:border-amber-400/60 disabled:opacity-35 disabled:cursor-not-allowed flex items-center justify-between gap-1.5"
                  >
                    <span className="inline-flex items-center gap-1.5 truncate">
                      <Lightbulb className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                      <span className="truncate">{t.itemExpertHint}</span>
                    </span>
                    <span className="font-mono-num text-slate-400 shrink-0">×{inventory.itemExpertHint}</span>
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Desktop 15-Level Prize Ladder */}
          <aside className="hidden lg:block rounded-2xl bg-[#0E1A30] border border-white/10 p-4">
            <h3 className="text-xs font-medium text-slate-400 pb-3 border-b border-white/10">
              {t.prizeLadderTitle}
            </h3>
            <ol className="mt-2 space-y-1">
              {[...PRIZE_LADDER].reverse().map((step) => {
                const isCurrent = step.level === currentIndex + 1;
                const isCleared = step.level <= currentIndex;
                return (
                  <li
                    key={step.level}
                    className={`flex items-center justify-between px-3 py-1.5 rounded-lg text-xs font-mono-num ${
                      isCurrent
                        ? 'bg-[#E5B84B] text-[#060D1C] font-bold'
                        : isCleared
                          ? 'text-emerald-400'
                          : step.safeMilestone
                            ? 'text-[#F2C964] font-semibold'
                            : 'text-slate-400'
                    }`}
                  >
                    <span>
                      {String(step.level).padStart(2, '0')}
                      {step.safeMilestone ? ' ★' : ''}
                    </span>
                    <span>{formatCurrency(step.amount * (doubleActive ? 2 : 1), lang)}</span>
                  </li>
                );
              })}
            </ol>
          </aside>
        </div>
      </div>

      {/* Audience Poll Modal */}
      {audiencePoll && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4">
          <div className="w-full max-w-md rounded-2xl bg-[#0E1A30] border border-white/15 p-6 space-y-5">
            <div className="flex items-center justify-between">
              <h3 className="font-display font-bold text-base text-white">{t.audienceTitle}</h3>
              <button
                onClick={() => setAudiencePoll(null)}
                className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-lg text-slate-400 hover:text-white"
                aria-label={t.close}
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="grid grid-cols-4 gap-3 items-end h-44 pt-4">
              {audiencePoll.map((pct, idx) => (
                <div key={idx} className="flex flex-col items-center gap-2 h-full justify-end">
                  <span className="font-mono-num text-xs font-bold text-[#F2C964]">{pct}%</span>
                  <div className="w-full bg-[#060D1C] rounded-t-lg h-32 flex items-end overflow-hidden border border-white/10">
                    <div
                      className="w-full bg-[#E5B84B] rounded-t-md transition-transform duration-300"
                      style={{ height: `${Math.max(4, pct)}%` }}
                    />
                  </div>
                  <span className="font-mono-num text-sm font-bold text-white">
                    {OPTION_LETTERS[idx]}
                  </span>
                </div>
              ))}
            </div>
            <button
              onClick={() => setAudiencePoll(null)}
              className="w-full min-h-[44px] rounded-xl bg-[#E5B84B] text-[#060D1C] font-semibold text-sm hover:bg-[#F2C964]"
            >
              {t.close}
            </button>
          </div>
        </div>
      )}

      {/* Phone a Friend Live Spoken Expert Modal */}
      {phoneModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4">
          <div className="w-full max-w-md rounded-2xl bg-[#0E1A30] border border-[#E5B84B]/40 p-6 space-y-5">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-3.5 min-w-0">
                <div className="w-16 h-16 rounded-xl overflow-hidden bg-[#132340] border border-[#E5B84B]/40 shrink-0">
                  <img
                    src={ASSETS.advisorPortrait}
                    alt={phoneModal.expertName}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="min-w-0">
                  <h3 className="font-display font-bold text-base text-white truncate">
                    {phoneModal.expertName}
                  </h3>
                  <p className="text-xs text-slate-400 truncate">{phoneModal.expertRole}</p>
                  <p className="text-xs font-mono-num text-[#F2C964] mt-0.5">
                    {phoneModal.dialing
                      ? t.advisorCalling
                      : `${lang === 'vi' ? 'Gợi ý' : 'Pick'}: ${OPTION_LETTERS[phoneModal.recommendedIndex] ?? 'A'} · ${phoneModal.confidence}%`}
                  </p>
                </div>
              </div>
              {!phoneModal.dialing && phoneModal.audioBase64 && (
                <button
                  onClick={() => void voiceNarrator.playBase64Wav(phoneModal.audioBase64!)}
                  className="min-h-[42px] min-w-[42px] rounded-xl bg-[#E5B84B]/20 border border-[#E5B84B]/50 text-[#F2C964] hover:bg-[#E5B84B]/30 flex items-center justify-center shrink-0"
                  title={lang === 'vi' ? 'Phát lại loa ngoài' : 'Replay on speaker'}
                >
                  <Volume2 className="w-4 h-4" />
                </button>
              )}
            </div>

            {!phoneModal.dialing && (
              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-[11px] text-slate-400">
                  <span>{lang === 'vi' ? 'Độ tự tin của chuyên gia' : 'Expert Confidence'}</span>
                  <span className="font-mono-num font-bold text-emerald-300">{phoneModal.confidence}%</span>
                </div>
                <div className="h-2 rounded-full bg-[#060D1C] overflow-hidden">
                  <div
                    className="h-full bg-emerald-400 rounded-full"
                    style={{ width: `${phoneModal.confidence}%` }}
                  />
                </div>
              </div>
            )}

            <p className="text-sm text-slate-200 leading-relaxed bg-[#060D1C] rounded-xl p-4 border border-white/10">
              {phoneModal.message}
            </p>
            {!phoneModal.dialing && (
              <button
                onClick={() => {
                  voiceNarrator.stop();
                  setPhoneModal(null);
                }}
                className="w-full min-h-[44px] rounded-xl bg-[#E5B84B] text-[#060D1C] font-semibold text-sm hover:bg-[#F2C964]"
              >
                {t.close}
              </button>
            )}
          </div>
        </div>
      )}

      {/* Mobile Bottom Sheet Prize Ladder */}
      {showMobileLadder && (
        <div className="fixed inset-0 z-50 lg:hidden flex items-end bg-black/65">
          <div className="w-full max-h-[80vh] overflow-y-auto rounded-t-3xl bg-[#0E1A30] border-t border-white/15 p-5 space-y-3">
            <div className="w-10 h-1.5 rounded-full bg-slate-600 mx-auto" />
            <div className="flex items-center justify-between">
              <h3 className="font-display font-bold text-base text-white">{t.prizeLadderTitle}</h3>
              <button
                onClick={() => setShowMobileLadder(false)}
                className="min-h-[44px] min-w-[44px] flex items-center justify-center text-slate-400"
                aria-label={t.close}
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <ol className="space-y-1 pb-4">
              {[...PRIZE_LADDER].reverse().map((step) => {
                const isCurrent = step.level === currentIndex + 1;
                const isCleared = step.level <= currentIndex;
                return (
                  <li
                    key={step.level}
                    className={`flex items-center justify-between px-3 py-2 rounded-lg text-sm font-mono-num ${
                      isCurrent
                        ? 'bg-[#E5B84B] text-[#060D1C] font-bold'
                        : isCleared
                          ? 'text-emerald-400'
                          : step.safeMilestone
                            ? 'text-[#F2C964] font-semibold'
                            : 'text-slate-400'
                    }`}
                  >
                    <span>
                      {String(step.level).padStart(2, '0')}
                      {step.safeMilestone ? ' ★' : ''}
                    </span>
                    <span>{formatCurrency(step.amount * (doubleActive ? 2 : 1), lang)}</span>
                  </li>
                );
              })}
            </ol>
          </div>
        </div>
      )}

      {/* Run Summary Modal */}
      {phase === 'ENDED' && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4">
          <div className="w-full max-w-md rounded-2xl bg-[#0E1A30] border border-[#E5B84B]/35 p-6 space-y-5 text-center">
            <div className="w-20 h-20 mx-auto rounded-2xl overflow-hidden border border-[#E5B84B]/40 bg-[#060D1C] flex items-center justify-center">
              {endReason === 'victory' ? (
                <img
                  src={ASSETS.trophyCrown}
                  alt={t.victoryTitle}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
              ) : (
                <Trophy className="w-9 h-9 text-[#E5B84B]" />
              )}
            </div>
            <div>
              <h2 className="text-xl font-display font-bold text-white">
                {endReason === 'victory'
                  ? t.victoryTitle
                  : endReason === 'walkaway'
                    ? t.walkAwayTitle
                    : endReason === 'timeout'
                      ? t.timeUp
                      : t.gameOverTitle}
              </h2>
            </div>

            <div className="grid grid-cols-3 gap-2 py-4 border-y border-white/10 text-center">
              <div>
                <div className="text-xs text-slate-400">{t.prizeWon}</div>
                <div className="mt-1 font-mono-num text-sm sm:text-base font-bold text-[#F2C964]">
                  {formatCurrency(finalSummary.prize, lang)}
                </div>
              </div>
              <div>
                <div className="text-xs text-slate-400">{t.goldEarned}</div>
                <div className="mt-1 font-mono-num text-sm sm:text-base font-bold text-emerald-400">
                  +{finalSummary.gold}
                </div>
              </div>
              <div>
                <div className="text-xs text-slate-400">{t.highestReached}</div>
                <div className="mt-1 font-mono-num text-sm sm:text-base font-bold text-white">
                  {finalSummary.level}/15
                </div>
              </div>
            </div>

            {/* Ghost Duel Result Comparison */}
            {ghostChallenge && (
              <div className="rounded-xl bg-[#060D1C] border border-violet-400/35 px-4 py-3 text-xs space-y-1">
                <div className="font-semibold text-violet-200 flex items-center justify-center gap-1.5">
                  <Ghost className="w-4 h-4" />
                  {finalSummary.level > ghostChallenge.levelReached ||
                  (finalSummary.level === ghostChallenge.levelReached &&
                    finalSummary.prize >= ghostChallenge.prizeAmount)
                    ? lang === 'vi'
                      ? `Bạn đã đánh bại Bóng của ${ghostChallenge.creatorName}!`
                      : `You beat ${ghostChallenge.creatorName}'s Ghost!`
                    : lang === 'vi'
                      ? `Bóng của ${ghostChallenge.creatorName} vẫn dẫn trước (${ghostChallenge.levelReached}/15)!`
                      : `${ghostChallenge.creatorName}'s Ghost stays ahead (${ghostChallenge.levelReached}/15)!`}
                </div>
                <div className="text-slate-400 font-mono-num">
                  {ghostChallenge.creatorName}: {ghostChallenge.levelReached}/15 ·{' '}
                  {formatCurrency(ghostChallenge.prizeAmount, lang)}
                </div>
              </div>
            )}

            {/* Create Async Ghost Challenge Link */}
            {!ghostChallenge && mode === 'solo' && isOnline && ghostSteps.length > 0 && (
              <div className="space-y-2">
                {!ghostShareUrl ? (
                  <button
                    onClick={handleCreateGhostLink}
                    disabled={ghostCreating}
                    className="w-full min-h-[42px] px-4 rounded-xl border border-violet-400/40 bg-violet-500/15 text-violet-200 hover:bg-violet-500/25 text-xs font-semibold inline-flex items-center justify-center gap-2 transition-colors disabled:opacity-50"
                  >
                    <Link2 className="w-4 h-4" />
                    {ghostCreating
                      ? lang === 'vi'
                        ? 'Đang tạo link Đấu Bóng...'
                        : 'Creating Ghost Link...'
                      : lang === 'vi'
                        ? 'Tạo Link Đấu Bóng (?ghost=) thách bạn bè'
                        : 'Create Ghost Duel Link for Friends'}
                  </button>
                ) : (
                  <div className="rounded-xl bg-[#060D1C] border border-violet-400/40 p-3 flex items-center justify-between gap-2 text-left">
                    <span className="text-[11px] font-mono-num text-violet-200 truncate">
                      {ghostShareUrl}
                    </span>
                    <button
                      onClick={async () => {
                        try {
                          await navigator.clipboard.writeText(ghostShareUrl);
                          setGhostCopied(true);
                        } catch {
                          // ignore clipboard error
                        }
                      }}
                      className="min-h-[32px] px-2.5 rounded-lg bg-violet-500/25 text-violet-100 text-[11px] font-semibold inline-flex items-center gap-1 shrink-0"
                    >
                      <Copy className="w-3.5 h-3.5" />
                      {ghostCopied ? (lang === 'vi' ? 'Đã chép' : 'Copied') : 'Copy'}
                    </button>
                  </div>
                )}
              </div>
            )}

            {/* Shareable Winner Card PNG Export */}
            <button
              onClick={() =>
                void downloadOrShareWinnerCard(
                  {
                    lang,
                    playerName,
                    clanTag: playerClanTag,
                    modeTitle: mode === 'daily' ? t.dailyModeTag : t.brandName,
                    headline:
                      endReason === 'victory'
                        ? t.victoryTitle
                        : endReason === 'walkaway'
                          ? t.walkAwayTitle
                          : t.gameOverTitle,
                    scoreValue: formatCurrency(finalSummary.prize, lang),
                    stats: [
                      { label: t.highestReached, value: `${finalSummary.level}/${totalQuestions}` },
                      { label: t.goldEarned, value: `+${finalSummary.gold}G` },
                      { label: t.streakLabel, value: `×${maxStreak}` },
                    ],
                  },
                  'trieu-phu-solo'
                )
              }
              className="w-full min-h-[42px] px-4 rounded-xl border border-[#E5B84B]/45 bg-[#E5B84B]/12 text-[#F2C964] hover:bg-[#E5B84B]/22 text-xs font-semibold inline-flex items-center justify-center gap-2 transition-colors"
            >
              <Download className="w-4 h-4" />
              {lang === 'vi'
                ? 'Tải / Chia sẻ Ảnh Chiến Tích PNG'
                : lang === 'ja'
                  ? '戦績ポスターPNGを保存・共有'
                  : lang === 'es'
                    ? 'Descargar / Compartir Póster PNG'
                    : 'Download / Share Winner Card PNG'}
            </button>

            <div className="flex flex-col sm:flex-row gap-3">
              <button
                onClick={handleRestart}
                className="flex-1 min-h-[48px] rounded-xl bg-[#E5B84B] text-[#060D1C] font-bold text-sm hover:bg-[#F2C964] transition-colors whitespace-nowrap"
              >
                {t.playAgain}
              </button>
              <button
                onClick={onExit}
                className="flex-1 min-h-[48px] rounded-xl border border-white/15 bg-[#060D1C] text-slate-200 font-medium text-sm hover:border-white/30 transition-colors whitespace-nowrap"
              >
                {t.backToMenu}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
