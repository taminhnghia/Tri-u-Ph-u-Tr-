import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  CheckCircle2,
  Compass,
  Download,
  HelpCircle,
  Lock,
  MapPin,
  Sparkles,
  Star,
  Trophy,
  Volume2,
} from 'lucide-react';
import { ALL_QUESTIONS } from '../data/questions.ts';
import { WORLD_TOUR_STAGES } from '../data/questionsWave6.ts';
import { soundEngine } from '../lib/soundEngine.ts';
import { voiceNarrator } from '../lib/voiceNarrator.ts';
import { downloadOrShareWinnerCard } from '../lib/winnerCardGenerator.ts';
import { QuestionVisual } from './QuestionVisual.tsx';
import { ConfettiBurst } from './ConfettiBurst.tsx';
import type { Language, Question, WorldTourStageDef } from '../types/game.ts';

interface WorldTourArenaProps {
  lang: Language;
  playerName?: string;
  stageStarsMap: Record<string, number>;
  liteMode?: boolean;
  onExit: () => void;
  onStageComplete: (result: {
    stageId: string;
    stageNumber: number;
    cityName: string;
    starsEarned: number;
    totalStarsAfter: number;
    correctCount: number;
    totalQuestions: number;
    goldEarned: number;
    xpEarned: number;
  }) => void;
}

const QUESTIONS_PER_STAGE = 6;

function buildStageQuestions(stage: WorldTourStageDef): Question[] {
  const shuffle = <T,>(arr: T[]): T[] => {
    const c = [...arr];
    for (let i = c.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [c[i], c[j]] = [c[j], c[i]];
    }
    return c;
  };

  const catSet = new Set(stage.categories);
  const scored = ALL_QUESTIONS.map((q) => {
    let weight = Math.random();
    if (catSet.has(q.category)) weight += 3;
    if (q.difficulty === stage.difficultyBias) weight += 2;
    if (stage.visualFocus && q.visual) weight += 4;
    return { q, weight };
  }).sort((a, b) => b.weight - a.weight);

  const picked = scored.slice(0, QUESTIONS_PER_STAGE * 2).map((s) => s.q);
  return shuffle(picked).slice(0, QUESTIONS_PER_STAGE);
}

export const WorldTourArena: React.FC<WorldTourArenaProps> = ({
  lang,
  playerName,
  stageStarsMap,
  liteMode = false,
  onExit,
  onStageComplete,
}) => {
  const [phase, setPhase] = useState<'map' | 'play' | 'result'>('map');
  const [selectedStageId, setSelectedStageId] = useState<string>(WORLD_TOUR_STAGES[0].id);
  const [activeStage, setActiveStage] = useState<WorldTourStageDef | null>(null);
  const [questions, setQuestions] = useState<Question[]>([]);
  const [qIndex, setQIndex] = useState(0);
  const [correctCount, setCorrectCount] = useState(0);
  const [selectedOpt, setSelectedOpt] = useState<number | null>(null);
  const [revealed, setRevealed] = useState(false);
  const [timeLeft, setTimeLeft] = useState(18);
  const [showHint, setShowHint] = useState(false);
  const [earnedStars, setEarnedStars] = useState(0);
  const [earnedGold, setEarnedGold] = useState(0);

  const totalStars = useMemo(
    () => WORLD_TOUR_STAGES.reduce((acc, s) => acc + (stageStarsMap[s.id] ?? 0), 0),
    [stageStarsMap]
  );

  const isStageUnlocked = useCallback(
    (stage: WorldTourStageDef): boolean => {
      if (stage.stageNumber === 1) return true;
      const prev = WORLD_TOUR_STAGES.find((s) => s.stageNumber === stage.stageNumber - 1);
      if (!prev) return true;
      return (stageStarsMap[prev.id] ?? 0) >= 1;
    },
    [stageStarsMap]
  );

  const selectedStage = useMemo(
    () => WORLD_TOUR_STAGES.find((s) => s.id === selectedStageId) ?? WORLD_TOUR_STAGES[0],
    [selectedStageId]
  );

  const currentQuestion = questions[qIndex] ?? null;

  const startStage = (stage: WorldTourStageDef) => {
    if (!isStageUnlocked(stage)) return;
    voiceNarrator.unlockSpeaker();
    soundEngine.playClick();
    const qs = buildStageQuestions(stage);
    setActiveStage(stage);
    setQuestions(qs);
    setQIndex(0);
    setCorrectCount(0);
    setSelectedOpt(null);
    setRevealed(false);
    setShowHint(false);
    setTimeLeft(stage.timePerQuestion);
    setPhase('play');
  };

  // Speak question via MC
  useEffect(() => {
    if (phase === 'play' && currentQuestion) {
      voiceNarrator.speakQuestion(
        currentQuestion.text[lang],
        currentQuestion.options[lang],
        lang,
        qIndex + 1
      );
    }
    return () => {
      voiceNarrator.stop();
    };
  }, [phase, currentQuestion, lang, qIndex]);

  const handleAnswer = useCallback(
    (optIdx: number) => {
      if (revealed || !currentQuestion) return;
      setSelectedOpt(optIdx);
      setRevealed(true);
      const isOk = optIdx === currentQuestion.correctIndex;
      if (isOk) {
        setCorrectCount((c) => c + 1);
        soundEngine.playCorrect();
      } else {
        soundEngine.playWrong();
      }
      voiceNarrator.speakOutcome(isOk, lang);
    },
    [revealed, currentQuestion, lang]
  );

  // Timer tick
  useEffect(() => {
    if (phase !== 'play' || revealed) return;
    if (timeLeft <= 0) {
      handleAnswer(-1);
      return;
    }
    const t = setTimeout(() => setTimeLeft((s) => s - 1), 1000);
    return () => clearTimeout(t);
  }, [phase, revealed, timeLeft, handleAnswer]);

  // Keyboard shortcuts
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (phase !== 'play' || revealed) return;
      const k = e.key.toLowerCase();
      const map: Record<string, number> = { '1': 0, a: 0, '2': 1, b: 1, '3': 2, c: 2, '4': 3, d: 3 };
      if (k in map) {
        e.preventDefault();
        handleAnswer(map[k]);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [phase, revealed, handleAnswer]);

  const handleNext = () => {
    if (!activeStage) return;
    voiceNarrator.stop();
    if (qIndex + 1 < questions.length) {
      setQIndex((i) => i + 1);
      setSelectedOpt(null);
      setRevealed(false);
      setShowHint(false);
      setTimeLeft(activeStage.timePerQuestion);
      return;
    }

    const stars = correctCount >= 6 ? 3 : correctCount >= 5 ? 2 : correctCount >= 3 ? 1 : 0;
    const prevBest = stageStarsMap[activeStage.id] ?? 0;
    const newBest = Math.max(prevBest, stars);
    const totalAfter = totalStars - prevBest + newBest;
    const gold =
      stars === 0
        ? 40
        : Math.round(activeStage.goldReward * (stars === 3 ? 1.25 : stars === 2 ? 1.0 : 0.7));
    const xp = stars === 0 ? 40 : Math.round(activeStage.xpReward * (0.6 + stars * 0.2));

    setEarnedStars(stars);
    setEarnedGold(gold);
    setPhase('result');
    if (stars >= 2) soundEngine.playVictory();

    onStageComplete({
      stageId: activeStage.id,
      stageNumber: activeStage.stageNumber,
      cityName: activeStage.city[lang],
      starsEarned: stars,
      totalStarsAfter: totalAfter,
      correctCount,
      totalQuestions: questions.length,
      goldEarned: gold,
      xpEarned: xp,
    });
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-6">
      <ConfettiBurst active={phase === 'result' && earnedStars >= 2} liteMode={liteMode} />

      {/* Top Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => {
            voiceNarrator.stop();
            if (phase === 'map') onExit();
            else setPhase('map');
          }}
          className="min-h-[42px] px-4 rounded-xl border border-white/15 bg-[#0E1A30] hover:bg-white/10 text-sm font-semibold text-slate-200 inline-flex items-center gap-2 whitespace-nowrap shrink-0"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>
            {phase === 'map'
              ? lang === 'vi'
                ? 'Về sảnh chính'
                : 'Back to Hub'
              : lang === 'vi'
                ? 'Về bản đồ hành trình'
                : 'Back to Map'}
          </span>
        </button>

        <div className="flex items-center gap-2.5">
          <Compass className="w-5 h-5 text-[#E5B84B]" />
          <h1 className="font-display text-lg sm:text-2xl font-extrabold text-white">
            {lang === 'vi'
              ? 'Du Hành Tri Thức Thế Giới (10 Chặng)'
              : lang === 'ja'
                ? 'ワールドツアー10都市キャンペーン'
                : lang === 'es'
                  ? 'Gira Mundial de 10 Etapas'
                  : '10-Stage World Tour Campaign'}
          </h1>
        </div>

        <div className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl border border-[#E5B84B]/40 bg-[#0E1A30] font-mono-num text-sm font-bold text-[#F2C964]">
          <Star className="w-4 h-4 fill-[#F2C964] text-[#F2C964]" />
          <span>{totalStars} / 30 ★</span>
        </div>
      </div>

      {/* WORLD MAP VIEW */}
      {phase === 'map' && (
        <div className="space-y-5">
          {/* Interactive SVG World Map */}
          <div className="rounded-3xl border border-white/15 bg-[#081226] p-3 sm:p-5 overflow-hidden">
            <svg viewBox="0 0 800 370" className="w-full h-auto" role="img" aria-label="World Tour Campaign Map">
              <defs>
                <radialGradient id="oceanBg" cx="50%" cy="45%" r="65%">
                  <stop offset="0%" stopColor="#12264C" />
                  <stop offset="100%" stopColor="#050B18" />
                </radialGradient>
              </defs>
              <rect width="800" height="370" rx="18" fill="url(#oceanBg)" />

              {/* Subtle latitude/longitude grid */}
              {[90, 185, 280].map((y) => (
                <line key={y} x1="16" y1={y} x2="784" y2={y} stroke="rgba(148,163,184,0.1)" strokeDasharray="4 4" />
              ))}
              {[200, 400, 600].map((x) => (
                <line key={x} x1={x} y1="16" x2={x} y2="354" stroke="rgba(148,163,184,0.1)" strokeDasharray="4 4" />
              ))}

              {/* Stylized dark-luxury continents */}
              <g fill="#162B52" stroke="#38BDF8" strokeOpacity="0.22" strokeWidth="1.2">
                {/* North America */}
                <path d="M90,78 L218,74 L254,132 L212,188 L156,192 L112,144 Z" />
                {/* South America */}
                <path d="M214,212 L274,224 L302,278 L254,342 L222,318 L208,256 Z" />
                {/* Europe */}
                <path d="M348,86 L448,80 L466,134 L424,158 L360,148 Z" />
                {/* Africa */}
                <path d="M358,166 L456,164 L484,226 L444,312 L396,300 L356,226 Z" />
                {/* Asia */}
                <path d="M466,82 L674,88 L712,164 L640,224 L538,214 L478,164 Z" />
                {/* Australia */}
                <path d="M626,258 L718,262 L726,322 L646,326 Z" />
              </g>

              {/* Connecting Route Line */}
              <polyline
                fill="none"
                stroke="#E5B84B"
                strokeOpacity="0.45"
                strokeWidth="2.2"
                strokeDasharray="6 5"
                points={WORLD_TOUR_STAGES.map((s) => `${s.mapX},${s.mapY}`).join(' ')}
              />

              {/* Stage Nodes */}
              {WORLD_TOUR_STAGES.map((stage) => {
                const unlocked = isStageUnlocked(stage);
                const stars = stageStarsMap[stage.id] ?? 0;
                const isSelected = stage.id === selectedStage.id;
                return (
                  <g
                    key={stage.id}
                    className="cursor-pointer"
                    onClick={() => {
                      soundEngine.playClick();
                      setSelectedStageId(stage.id);
                    }}
                  >
                    {isSelected && (
                      <circle
                        cx={stage.mapX}
                        cy={stage.mapY}
                        r="20"
                        fill="rgba(229,184,75,0.18)"
                        stroke="#F2C964"
                        strokeWidth="2"
                      />
                    )}
                    <circle
                      cx={stage.mapX}
                      cy={stage.mapY}
                      r="12"
                      fill={
                        stars >= 3
                          ? '#10B981'
                          : unlocked
                            ? '#E5B84B'
                            : '#1E293B'
                      }
                      stroke={isSelected ? '#FFFFFF' : '#060D1C'}
                      strokeWidth="2"
                    />
                    <text
                      x={stage.mapX}
                      y={stage.mapY + 4}
                      textAnchor="middle"
                      fill={unlocked ? '#060D1C' : '#94A3B8'}
                      fontSize="10"
                      fontWeight="bold"
                      fontFamily="monospace"
                    >
                      {stage.stageNumber}
                    </text>
                    <text
                      x={stage.mapX}
                      y={stage.mapY + 26}
                      textAnchor="middle"
                      fill={isSelected ? '#F2C964' : '#CBD5E1'}
                      fontSize="10"
                      fontWeight={isSelected ? 'bold' : 'normal'}
                    >
                      {stage.city[lang]}
                    </text>
                  </g>
                );
              })}
            </svg>
          </div>

          {/* Selected Stage Detail + Quick Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            <div className="lg:col-span-5 rounded-3xl border border-[#E5B84B]/40 bg-[#0E1A30] p-6 space-y-4">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <div className="text-xs font-mono-num text-[#F2C964] uppercase tracking-wider">
                    {lang === 'vi' ? `CHẶNG ${selectedStage.stageNumber}/10` : `STAGE ${selectedStage.stageNumber}/10`} ·{' '}
                    {selectedStage.region[lang]}
                  </div>
                  <h2 className="font-display text-2xl font-extrabold text-white mt-0.5 flex items-center gap-2">
                    <MapPin className="w-5 h-5 text-[#E5B84B]" />
                    <span>{selectedStage.city[lang]}</span>
                  </h2>
                </div>
                <div className="flex items-center gap-0.5">
                  {[1, 2, 3].map((s) => (
                    <Star
                      key={s}
                      className={`w-5 h-5 ${
                        (stageStarsMap[selectedStage.id] ?? 0) >= s
                          ? 'fill-[#F2C964] text-[#F2C964]'
                          : 'text-slate-600'
                      }`}
                    />
                  ))}
                </div>
              </div>

              <div className="rounded-2xl border border-white/10 bg-[#060D1C]/80 p-4 space-y-1.5">
                <div className="text-xs font-bold text-sky-300 uppercase tracking-wider">
                  {selectedStage.modifierTitle[lang]}
                </div>
                <p className="text-sm text-slate-300 leading-relaxed">
                  {selectedStage.modifierDesc[lang]}
                </p>
              </div>

              <div className="flex items-center justify-between text-xs text-slate-400 font-mono-num">
                <span>6 {lang === 'vi' ? 'câu hỏi' : 'questions'}</span>
                <span>+{selectedStage.goldReward} Gold · +{selectedStage.xpReward} XP</span>
              </div>

              <button
                type="button"
                disabled={!isStageUnlocked(selectedStage)}
                onClick={() => startStage(selectedStage)}
                className={`w-full min-h-[48px] rounded-2xl font-display font-extrabold text-sm inline-flex items-center justify-center gap-2 transition-colors ${
                  isStageUnlocked(selectedStage)
                    ? 'bg-[#E5B84B] hover:bg-[#F2C964] text-[#060D1C]'
                    : 'bg-white/5 text-slate-500 border border-white/10 cursor-not-allowed'
                }`}
              >
                {isStageUnlocked(selectedStage) ? (
                  <>
                    <Sparkles className="w-4 h-4" />
                    <span>
                      {lang === 'vi'
                        ? `Chinh phục ${selectedStage.city.vi}`
                        : `Play ${selectedStage.city[lang]}`}
                    </span>
                  </>
                ) : (
                  <>
                    <Lock className="w-4 h-4" />
                    <span>
                      {lang === 'vi'
                        ? `Cần ≥1★ ở Chặng ${selectedStage.stageNumber - 1}`
                        : `Earn ≥1★ in Stage ${selectedStage.stageNumber - 1}`}
                    </span>
                  </>
                )}
              </button>
            </div>

            <div className="lg:col-span-7 grid grid-cols-2 sm:grid-cols-5 gap-2.5">
              {WORLD_TOUR_STAGES.map((st) => {
                const unlocked = isStageUnlocked(st);
                const stars = stageStarsMap[st.id] ?? 0;
                const active = st.id === selectedStage.id;
                return (
                  <button
                    key={st.id}
                    type="button"
                    onClick={() => setSelectedStageId(st.id)}
                    className={`rounded-2xl border p-3 text-left transition-all flex flex-col justify-between gap-2 ${
                      active
                        ? 'border-[#E5B84B] bg-[#E5B84B]/12'
                        : unlocked
                          ? 'border-white/10 bg-[#0E1A30]/90 hover:border-white/25'
                          : 'border-white/5 bg-[#060D1C]/60 opacity-65'
                    }`}
                  >
                    <div className="flex items-center justify-between text-xs font-mono-num">
                      <span className="text-slate-400">#{st.stageNumber}</span>
                      {!unlocked ? (
                        <Lock className="w-3.5 h-3.5 text-slate-500" />
                      ) : stars >= 3 ? (
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                      ) : null}
                    </div>
                    <div className="font-bold text-xs text-white truncate">{st.city[lang]}</div>
                    <div className="flex items-center gap-0.5">
                      {[1, 2, 3].map((n) => (
                        <Star
                          key={n}
                          className={`w-3.5 h-3.5 ${
                            stars >= n ? 'fill-[#F2C964] text-[#F2C964]' : 'text-slate-700'
                          }`}
                        />
                      ))}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* STAGE PLAY VIEW */}
      {phase === 'play' && activeStage && currentQuestion && (
        <div className="rounded-3xl border border-white/15 bg-[#0E1A30] p-5 sm:p-8 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2.5 text-sm font-bold text-[#F2C964]">
              <span>
                #{activeStage.stageNumber} {activeStage.city[lang]}
              </span>
              <span className="text-slate-500">·</span>
              <span className="font-mono-num text-white">
                {qIndex + 1}/{questions.length}
              </span>
              <span className="text-slate-500">·</span>
              <span className="text-emerald-300 font-mono-num">
                ✓ {correctCount}
              </span>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() =>
                  voiceNarrator.speakQuestion(
                    currentQuestion.text[lang],
                    currentQuestion.options[lang],
                    lang,
                    qIndex + 1
                  )
                }
                className="min-h-[38px] px-3 rounded-xl border border-white/15 bg-white/5 hover:bg-white/10 text-xs font-semibold text-slate-200 inline-flex items-center gap-1.5"
              >
                <Volume2 className="w-3.5 h-3.5 text-[#E5B84B]" />
                <span>MC</span>
              </button>
              {!activeStage.noHints && (
                <button
                  type="button"
                  onClick={() => setShowHint((h) => !h)}
                  className="min-h-[38px] px-3 rounded-xl border border-white/15 bg-white/5 hover:bg-white/10 text-xs font-semibold text-slate-200 inline-flex items-center gap-1.5"
                >
                  <HelpCircle className="w-3.5 h-3.5 text-sky-400" />
                  <span>{lang === 'vi' ? 'Gợi ý' : 'Hint'}</span>
                </button>
              )}
              <span
                className={`font-mono-num text-sm font-extrabold px-3 py-1.5 rounded-xl border ${
                  timeLeft <= 5
                    ? 'border-rose-500/60 bg-rose-500/15 text-rose-300'
                    : 'border-white/15 bg-[#060D1C] text-white'
                }`}
              >
                {timeLeft}s
              </span>
            </div>
          </div>

          {currentQuestion.visual && <QuestionVisual visual={currentQuestion.visual} lang={lang} />}

          <h2 className="font-display text-xl sm:text-2xl font-bold text-white leading-snug">
            {currentQuestion.text[lang]}
          </h2>

          {showHint && !activeStage.noHints && (
            <div className="rounded-xl border border-sky-400/30 bg-sky-500/10 px-4 py-2.5 text-xs sm:text-sm text-sky-200">
              {currentQuestion.hint[lang]}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {currentQuestion.options[lang].map((opt, idx) => {
              const isCorrect = idx === currentQuestion.correctIndex;
              const isPicked = idx === selectedOpt;
              let cls =
                'border-white/15 bg-[#060D1C]/80 hover:border-[#E5B84B] hover:bg-[#13254A] text-white';
              if (revealed) {
                if (isCorrect) cls = 'border-emerald-400 bg-emerald-500/20 text-emerald-100';
                else if (isPicked) cls = 'border-rose-400 bg-rose-500/20 text-rose-100';
                else cls = 'border-white/10 bg-[#060D1C]/40 text-slate-400';
              }
              return (
                <button
                  key={idx}
                  type="button"
                  disabled={revealed}
                  onClick={() => handleAnswer(idx)}
                  className={`min-h-[54px] px-4 py-3 rounded-2xl border text-left transition-all flex items-center gap-3 ${cls}`}
                >
                  <span className="w-8 h-8 rounded-lg bg-white/10 font-mono-num font-bold text-xs flex items-center justify-center shrink-0">
                    {['A', 'B', 'C', 'D'][idx]}
                  </span>
                  <span className="text-sm sm:text-base font-medium">{opt}</span>
                </button>
              );
            })}
          </div>

          {revealed && (
            <div className="rounded-2xl border border-white/10 bg-[#060D1C]/90 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                {currentQuestion.explanation[lang]}
              </p>
              <button
                type="button"
                onClick={handleNext}
                className="min-h-[44px] px-6 rounded-xl bg-[#E5B84B] hover:bg-[#F2C964] text-[#060D1C] font-bold text-sm whitespace-nowrap shrink-0"
              >
                {qIndex + 1 < questions.length
                  ? lang === 'vi'
                    ? 'Câu tiếp theo'
                    : 'Next Question'
                  : lang === 'vi'
                    ? 'Xem kết quả chặng'
                    : 'Finish Stage'}
              </button>
            </div>
          )}
        </div>
      )}

      {/* STAGE RESULT VIEW */}
      {phase === 'result' && activeStage && (
        <div className="rounded-3xl border border-[#E5B84B]/40 bg-[#0E1A30] p-6 sm:p-8 max-w-xl mx-auto text-center space-y-5">
          <Trophy className="w-12 h-12 text-[#F2C964] mx-auto" />
          <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-white">
            {activeStage.city[lang]} — {correctCount}/{questions.length}
          </h2>
          <div className="flex justify-center gap-2">
            {[1, 2, 3].map((n) => (
              <Star
                key={n}
                className={`w-10 h-10 ${
                  earnedStars >= n ? 'fill-[#F2C964] text-[#F2C964]' : 'text-slate-700'
                }`}
              />
            ))}
          </div>
          <p className="text-sm text-slate-300">
            {earnedStars >= 1
              ? lang === 'vi'
                ? `Xuất sắc! Bạn đã vượt qua chặng ${activeStage.city.vi} và nhận +${earnedGold} vàng!`
                : `Stage cleared! You earned ${earnedStars}★ and +${earnedGold} Gold!`
              : lang === 'vi'
                ? 'Cần trả lời đúng ít nhất 3/6 câu để đạt 1★ và mở khóa chặng tiếp theo.'
                : 'Answer at least 3/6 correctly to earn 1★ and unlock the next city.'}
          </p>
          <div className="flex flex-wrap justify-center gap-3 pt-2">
            <button
              type="button"
              onClick={() => {
                void downloadOrShareWinnerCard({
                  playerName: playerName || (lang === 'vi' ? 'Nhà Du Hành' : 'World Explorer'),
                  modeTitle: lang === 'vi' ? 'DU HÀNH TRI THỨC THẾ GIỚI' : 'WORLD TOUR CAMPAIGN',
                  headline: `${activeStage.city[lang].toUpperCase()} · ${'★'.repeat(earnedStars)}${'☆'.repeat(3 - earnedStars)}`,
                  scoreValue: `${correctCount}/${questions.length} · +${earnedGold}G`,
                  stats: [
                    {
                      label: lang === 'vi' ? 'Chặng' : 'Stage',
                      value: `#${activeStage.stageNumber}/10`,
                    },
                    {
                      label: lang === 'vi' ? 'Sao đạt được' : 'Stars',
                      value: `${earnedStars}/3 ★`,
                    },
                    {
                      label: lang === 'vi' ? 'Tổng sao' : 'Total Stars',
                      value: `${totalStars}/30 ★`,
                    },
                  ],
                  lang,
                  accentHex: '#38BDF8',
                });
              }}
              className="min-h-[44px] px-4 rounded-xl border border-[#E5B84B]/45 bg-[#E5B84B]/10 hover:bg-[#E5B84B]/20 text-[#F2C964] font-bold text-sm inline-flex items-center gap-2 whitespace-nowrap"
            >
              <Download className="w-4 h-4" />
              <span>{lang === 'vi' ? 'Tải Thẻ PNG' : 'Winner Card'}</span>
            </button>
            <button
              type="button"
              onClick={() => startStage(activeStage)}
              className="min-h-[44px] px-5 rounded-xl border border-white/15 bg-white/5 hover:bg-white/10 text-sm font-semibold text-white whitespace-nowrap"
            >
              {lang === 'vi' ? 'Chơi lại chặng này' : 'Replay Stage'}
            </button>
            <button
              type="button"
              onClick={() => setPhase('map')}
              className="min-h-[44px] px-6 rounded-xl bg-[#E5B84B] hover:bg-[#F2C964] text-[#060D1C] font-bold text-sm whitespace-nowrap"
            >
              {lang === 'vi' ? 'Về Bản Đồ Thế Giới' : 'Return to World Map'}
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
