import React from 'react';
import {
  Award,
  Compass,
  Crown,
  Flame,
  Grid3X3,
  Infinity as InfinityIcon,
  Mountain,
  Shield,
  Sparkles,
  Star,
  Swords,
  Trophy,
  X,
} from 'lucide-react';
import { ACHIEVEMENTS } from '../data/achievements.ts';
import { KNOWLEDGE_BOSSES } from '../data/progression.ts';
import type { Language, UserProfileData } from '../types/game.ts';

interface TrophyCaseModalProps {
  lang: Language;
  profile: UserProfileData;
  onClose: () => void;
}

export const TrophyCaseModal: React.FC<TrophyCaseModalProps> = ({
  lang,
  profile,
  onClose,
}) => {
  const trophies = [
    {
      id: 'millionaire',
      icon: Crown,
      accent: 'text-[#F2C964] border-[#E5B84B]/50 bg-[#E5B84B]/10',
      earned: profile.highestLevel >= 15 || profile.bestScore >= 150000000,
      title: lang === 'vi' ? 'Vương Miện Triệu Phú' : 'Millionaire Crown',
      value: `${(profile.bestScore / 1_000_000).toFixed(1)}M`,
      sub: lang === 'vi' ? `Đỉnh câu ${profile.highestLevel}/15` : `Peak Q${profile.highestLevel}/15`,
    },
    {
      id: 'worldtour',
      icon: Compass,
      accent: 'text-sky-300 border-sky-400/45 bg-sky-500/10',
      earned: profile.worldTourStars >= 10,
      title: lang === 'vi' ? 'Sao Du Hành Thế Giới' : 'World Tour Stars',
      value: `${profile.worldTourStars} / 30 ★`,
      sub: lang === 'vi' ? '10 chặng vòng quanh thế giới' : '10 global campaign stops',
    },
    {
      id: 'jeopardy',
      icon: Grid3X3,
      accent: 'text-violet-300 border-violet-400/45 bg-violet-500/10',
      earned: profile.jeopardyBestScore >= 1500,
      title: lang === 'vi' ? 'Vua Cược Jeopardy 5×5' : 'Jeopardy 5×5 Master',
      value: `${profile.jeopardyBestScore.toLocaleString()} pts`,
      sub: lang === 'vi' ? 'Điểm cược cao nhất' : 'Highest wager score',
    },
    {
      id: 'summit',
      icon: Mountain,
      accent: 'text-amber-300 border-amber-400/45 bg-amber-500/10',
      earned: profile.summitBestScore >= 200,
      title: lang === 'vi' ? 'Vòng Nguyệt Quế Đỉnh Cao' : 'Summit Laurel',
      value: `${profile.summitBestScore} pts`,
      sub: lang === 'vi' ? '4 vòng Leo Đỉnh Tri Thức' : '4-round Summit Arena',
    },
    {
      id: 'tournament',
      icon: Trophy,
      accent: 'text-[#F2C964] border-[#E5B84B]/45 bg-[#E5B84B]/10',
      earned: profile.tournamentCups > 0,
      title: lang === 'vi' ? 'Cúp Giải Đấu 8P' : '8P Knockout Cups',
      value: `${profile.tournamentCups}`,
      sub: lang === 'vi' ? 'Chức vô địch loại trực tiếp' : 'Bracket championships',
    },
    {
      id: 'bosses',
      icon: Shield,
      accent: 'text-rose-300 border-rose-400/45 bg-rose-500/10',
      earned: profile.defeatedBosses.length > 0,
      title: lang === 'vi' ? 'Huy Chương Diệt Boss' : 'Boss Slayer Medals',
      value: `${profile.defeatedBosses.length} / ${KNOWLEDGE_BOSSES.length}`,
      sub: lang === 'vi' ? 'Thủ lĩnh tri thức đã hạ' : 'Knowledge bosses defeated',
    },
    {
      id: 'endless',
      icon: InfinityIcon,
      accent: 'text-cyan-300 border-cyan-400/45 bg-cyan-500/10',
      earned: profile.endlessBestStreak >= 10,
      title: lang === 'vi' ? 'Chuỗi Bất Tận (Endless)' : 'Endless Marathon',
      value: `${profile.endlessBestStreak}`,
      sub: lang === 'vi' ? 'Chuỗi đúng dài nhất' : 'Longest streak',
    },
    {
      id: 'royale',
      icon: Swords,
      accent: 'text-emerald-300 border-emerald-400/45 bg-emerald-500/10',
      earned: profile.royaleWins > 0,
      title: lang === 'vi' ? 'Chiến Thắng Battle Royale' : 'Royale Victories',
      value: `${profile.royaleWins}`,
      sub: `Elo ${profile.pvpRating}`,
    },
    {
      id: 'streak',
      icon: Flame,
      accent: 'text-orange-300 border-orange-400/45 bg-orange-500/10',
      earned: profile.loginStreak >= 3,
      title: lang === 'vi' ? 'Chuỗi Điểm Danh' : 'Daily Check-In',
      value: `${profile.loginStreak}d`,
      sub: `${profile.achievements.length}/${ACHIEVEMENTS.length} ${lang === 'vi' ? 'danh hiệu' : 'badges'}`,
    },
  ];

  const unlockedCount = trophies.filter((t) => t.earned).length;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-3 sm:p-6"
      role="dialog"
      aria-modal="true"
    >
      <div className="w-full max-w-4xl max-h-[90vh] overflow-y-auto rounded-3xl bg-[#0E1A30] border border-[#E5B84B]/35 p-5 sm:p-7 space-y-6">
        <div className="flex items-start justify-between gap-4 pb-4 border-b border-white/10">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#F2C964]">
              <Award className="w-4 h-4" />
              <span>{lang === 'vi' ? 'Phòng Truyền Thống' : 'Hall of Honors'}</span>
            </div>
            <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-white">
              {lang === 'vi'
                ? 'Tủ Cúp & Kỷ Lục Vinh Danh'
                : lang === 'ja'
                  ? 'トロフィーケース＆栄誉記録'
                  : lang === 'es'
                    ? 'Vitrina de Trofeos y Récords'
                    : 'Trophy Case & Career Records'}
            </h2>
            <p className="text-xs sm:text-sm text-slate-400">
              {profile.displayName} ·{' '}
              <span className="font-mono-num text-[#F2C964] font-semibold">
                {unlockedCount}/{trophies.length} {lang === 'vi' ? 'cúp sáng đèn' : 'trophies lit'}
              </span>
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="min-h-[42px] min-w-[42px] rounded-xl bg-[#060D1C] border border-white/10 text-slate-400 hover:text-white flex items-center justify-center shrink-0"
            aria-label="Close"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Trophy Shelf Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {trophies.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.id}
                className={`rounded-2xl border p-4 transition-all flex flex-col justify-between gap-3 ${
                  item.earned
                    ? item.accent
                    : 'border-white/10 bg-[#060D1C]/70 text-slate-400 opacity-75'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="w-10 h-10 rounded-xl bg-[#060D1C]/80 border border-white/10 flex items-center justify-center">
                    <Icon className="w-5 h-5" />
                  </div>
                  {item.earned ? (
                    <span className="inline-flex items-center gap-1 text-[11px] font-bold text-[#F2C964]">
                      <Sparkles className="w-3.5 h-3.5" />
                      {lang === 'vi' ? 'Đã mở' : 'Lit'}
                    </span>
                  ) : (
                    <span className="text-[11px] text-slate-500">
                      {lang === 'vi' ? 'Chưa đạt' : 'Locked'}
                    </span>
                  )}
                </div>

                <div>
                  <div className="font-display font-bold text-sm text-white">{item.title}</div>
                  <div className="font-mono-num text-2xl font-extrabold text-white mt-1">
                    {item.value}
                  </div>
                  <div className="text-xs text-slate-300/80 mt-0.5">{item.sub}</div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Defeated Boss Medals Row */}
        <div className="rounded-2xl border border-white/10 bg-[#060D1C]/85 p-4 space-y-3">
          <div className="flex items-center justify-between text-xs font-bold uppercase tracking-wider text-slate-300">
            <span className="inline-flex items-center gap-1.5">
              <Star className="w-4 h-4 text-[#E5B84B]" />
              {lang === 'vi' ? 'Huy Hiệu Thủ Lĩnh Tri Thức' : 'Defeated Boss Crests'}
            </span>
            <span className="font-mono-num text-[#F2C964]">
              {profile.defeatedBosses.length}/{KNOWLEDGE_BOSSES.length}
            </span>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
            {KNOWLEDGE_BOSSES.map((boss) => {
              const beaten = profile.defeatedBosses.includes(boss.id);
              return (
                <div
                  key={boss.id}
                  className={`rounded-xl border p-2.5 text-center space-y-1 ${
                    beaten
                      ? 'border-[#E5B84B]/50 bg-[#E5B84B]/10'
                      : 'border-white/8 bg-[#0E1A30]/50 opacity-50'
                  }`}
                >
                  <div
                    className="w-8 h-8 rounded-full mx-auto flex items-center justify-center text-xs font-bold text-[#060D1C]"
                    style={{ backgroundColor: beaten ? boss.accentHex : '#334155' }}
                  >
                    {boss.badgeText.slice(0, 2)}
                  </div>
                  <div className="text-xs font-bold text-white truncate">{boss.name[lang]}</div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
