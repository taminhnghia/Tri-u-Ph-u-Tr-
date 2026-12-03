import React, { useState } from 'react';
import {
  Award,
  Check,
  Coins,
  Lightbulb,
  Lock,
  Shield,
  Snowflake,
  Sparkles,
  Trophy,
} from 'lucide-react';
import { ACHIEVEMENTS, AVATAR_FRAMES, getUnlockedFrames } from '../data/achievements.ts';
import { TRANSLATIONS } from '../data/i18n.ts';
import { EXCLUSIVE_REWARDS, ITEM_SHOP_CATALOG } from '../data/questions.ts';
import { soundEngine } from '../lib/soundEngine.ts';
import type {
  AvatarFrameId,
  ItemType,
  Language,
  RewardDefinition,
  UserProfileData,
} from '../types/game.ts';

interface RewardsShopViewProps {
  lang: Language;
  profile: UserProfileData;
  onClaimReward: (reward: RewardDefinition) => Promise<void>;
  onBuyItem: (item: ItemType, cost: number) => void;
  onEquipFrame: (frame: AvatarFrameId) => void;
}

export const RewardsShopView: React.FC<RewardsShopViewProps> = ({
  lang,
  profile,
  onClaimReward,
  onBuyItem,
  onEquipFrame,
}) => {
  const t = TRANSLATIONS[lang];
  const [claimingId, setClaimingId] = useState<string | null>(null);
  const unlockedFrames = getUnlockedFrames(profile.achievements);

  const itemMeta: Record<
    ItemType,
    { label: string; desc: string; icon: React.ReactNode; owned: number }
  > = {
    timeFreeze: {
      label: t.itemTimeFreeze,
      desc: t.itemTimeFreezeDesc,
      icon: <Snowflake className="w-5 h-5 text-sky-400" />,
      owned: profile.itemTimeFreeze,
    },
    expertHint: {
      label: t.itemExpertHint,
      desc: t.itemExpertHintDesc,
      icon: <Lightbulb className="w-5 h-5 text-amber-400" />,
      owned: profile.itemExpertHint,
    },
    safetyShield: {
      label: t.itemSafetyShield,
      desc: t.itemSafetyShieldDesc,
      icon: <Shield className="w-5 h-5 text-emerald-400" />,
      owned: profile.itemSafetyShield,
    },
    doublePrize: {
      label: t.itemDoublePrize,
      desc: t.itemDoublePrizeDesc,
      icon: <Sparkles className="w-5 h-5 text-[#E5B84B]" />,
      owned: profile.itemDoublePrize,
    },
  };

  const handleClaim = async (reward: RewardDefinition) => {
    setClaimingId(reward.id);
    try {
      await onClaimReward(reward);
      soundEngine.playMilestone();
    } finally {
      setClaimingId(null);
    }
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-6 sm:py-8 space-y-10">
      {/* Header & Gold Balance */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-white/10">
        <div className="space-y-2">
          <h1 className="text-2xl sm:text-3xl font-display font-bold text-white">
            {t.rewardsTitle}
          </h1>
          <p className="text-sm text-slate-400 max-w-2xl">{t.rewardsSubtitle}</p>
        </div>

        <div className="inline-flex items-center gap-2.5 rounded-xl bg-[#0E1A30] border border-[#E5B84B]/35 px-4 py-2.5 shrink-0">
          <Coins className="w-5 h-5 text-[#E5B84B]" />
          <span className="font-mono-num text-lg font-bold text-[#F2C964]">
            {profile.goldCoins.toLocaleString()}
          </span>
        </div>
      </div>

      {/* Prestige Avatar Frames Selector */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="font-display font-bold text-xl text-white">{t.framesTitle}</h2>
          <span className="font-mono-num text-xs text-slate-400">
            {unlockedFrames.length}/{Object.keys(AVATAR_FRAMES).length} {t.unlockedLabel}
          </span>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
          {(Object.keys(AVATAR_FRAMES) as AvatarFrameId[]).map((frameId) => {
            const frame = AVATAR_FRAMES[frameId];
            const isUnlocked = unlockedFrames.includes(frameId);
            const isEquipped = profile.equippedFrame === frameId;
            return (
              <div
                key={frameId}
                className={`rounded-2xl border p-4 flex flex-col items-center text-center gap-3 ${
                  isEquipped
                    ? 'bg-[#132340] border-[#E5B84B]/60'
                    : 'bg-[#0E1A30] border-white/10'
                }`}
              >
                <div
                  className={`w-12 h-12 rounded-full bg-[#060D1C] flex items-center justify-center text-sm font-bold overflow-hidden ${frame.ringClass} ${frame.nameColorClass}`}
                >
                  {profile.photoUrl ? (
                    <img
                      src={profile.photoUrl}
                      alt={profile.displayName}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    profile.displayName.slice(0, 1).toUpperCase()
                  )}
                </div>
                <div className={`text-xs font-semibold ${frame.nameColorClass}`}>
                  {frame.label[lang]}
                </div>
                {isEquipped ? (
                  <span className="text-[11px] font-semibold text-emerald-400 inline-flex items-center gap-1">
                    <Check className="w-3.5 h-3.5" />
                    {t.equippedLabel}
                  </span>
                ) : isUnlocked ? (
                  <button
                    onClick={() => {
                      soundEngine.playClick();
                      onEquipFrame(frameId);
                    }}
                    className="w-full min-h-[34px] rounded-lg bg-[#E5B84B] text-[#060D1C] font-bold text-xs hover:bg-[#F2C964] transition-colors"
                  >
                    {t.equipFrame}
                  </button>
                ) : (
                  <span className="text-[11px] text-slate-500 inline-flex items-center gap-1">
                    <Lock className="w-3 h-3" />
                    {t.locked}
                  </span>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* Achievements Grid */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-end justify-between gap-2">
          <div>
            <h2 className="font-display font-bold text-xl text-white">{t.achievementsTitle}</h2>
            <p className="text-xs sm:text-sm text-slate-400 mt-1">{t.achievementsSubtitle}</p>
          </div>
          <span className="font-mono-num text-xs text-[#F2C964] font-semibold">
            {profile.achievements.length}/{ACHIEVEMENTS.length}
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {ACHIEVEMENTS.map((ach) => {
            const done = profile.achievements.includes(ach.id);
            const linkedFrame = ach.frameReward ? AVATAR_FRAMES[ach.frameReward] : null;
            return (
              <div
                key={ach.id}
                className={`rounded-2xl border p-4 sm:p-5 flex items-start justify-between gap-4 ${
                  done
                    ? 'bg-[#11223D] border-emerald-500/35'
                    : 'bg-[#0E1A30] border-white/10 opacity-85'
                }`}
              >
                <div className="flex items-start gap-3.5 min-w-0">
                  <div
                    className={`w-11 h-11 rounded-xl border flex items-center justify-center shrink-0 ${
                      done
                        ? 'bg-emerald-950/60 border-emerald-400/40 text-emerald-300'
                        : 'bg-[#060D1C] border-white/10 text-slate-500'
                    }`}
                  >
                    <Award className="w-5 h-5" />
                  </div>
                  <div className="space-y-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="font-display font-bold text-sm sm:text-base text-white">
                        {ach.title[lang]}
                      </h3>
                      <span className="font-mono-num text-xs text-[#F2C964]">
                        +{ach.goldReward} Gold
                      </span>
                    </div>
                    <p className="text-xs text-slate-400 leading-relaxed">
                      {ach.description[lang]}
                    </p>
                    {linkedFrame && (
                      <div className={`text-[11px] font-medium ${linkedFrame.nameColorClass}`}>
                        {t.framesTitle}: {linkedFrame.label[lang]}
                      </div>
                    )}
                  </div>
                </div>
                <span
                  className={`text-xs font-semibold shrink-0 inline-flex items-center gap-1 ${
                    done ? 'text-emerald-400' : 'text-slate-500'
                  }`}
                >
                  {done ? <Check className="w-4 h-4" /> : <Lock className="w-3.5 h-3.5" />}
                  {done ? t.unlockedLabel : t.locked}
                </span>
              </div>
            );
          })}
        </div>
      </section>

      {/* Exclusive Top-Player Rewards */}
      <section className="space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {EXCLUSIVE_REWARDS.map((reward) => {
            const isClaimed = profile.unlockedRewards.includes(reward.id);
            const meetsLevel = profile.highestLevel >= reward.minLevel;
            const meetsScore = profile.bestScore >= reward.minScore;
            const isUnlocked = meetsLevel || meetsScore;

            return (
              <div
                key={reward.id}
                className={`rounded-2xl border p-5 flex flex-col justify-between gap-5 ${
                  isClaimed
                    ? 'bg-[#0E1A30] border-emerald-500/35'
                    : isUnlocked
                      ? 'bg-[#132340] border-[#E5B84B]/50'
                      : 'bg-[#0E1A30] border-white/10'
                }`}
              >
                <div className="flex items-start gap-4">
                  <div className="w-20 h-20 rounded-xl bg-[#060D1C] border border-white/10 overflow-hidden flex items-center justify-center shrink-0">
                    {reward.image ? (
                      <img
                        src={reward.image}
                        alt={reward.title[lang]}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <Trophy className="w-8 h-8 text-[#E5B84B]" />
                    )}
                  </div>

                  <div className="space-y-1.5 min-w-0">
                    <div className="text-xs text-slate-400">
                      {reward.tierLabel[lang]} ·{' '}
                      <span className="font-mono-num text-[#F2C964]">
                        +{reward.goldBonus.toLocaleString()} Gold
                      </span>
                    </div>
                    <h2 className="font-display font-bold text-lg text-white">
                      {reward.title[lang]}
                    </h2>
                    <p className="text-xs sm:text-sm text-slate-400 leading-relaxed">
                      {reward.description[lang]}
                    </p>
                  </div>
                </div>

                <div className="flex items-center justify-between gap-3 pt-3 border-t border-white/8">
                  <div className="text-xs text-slate-400 font-mono-num">
                    {t.requirementLabel}: {t.questionLabel} {reward.minLevel}/15 (
                    {Math.min(profile.highestLevel, reward.minLevel)}/{reward.minLevel})
                  </div>

                  {isClaimed ? (
                    <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-400">
                      <Check className="w-4 h-4" />
                      {t.claimed}
                    </span>
                  ) : isUnlocked ? (
                    <button
                      disabled={claimingId === reward.id}
                      onClick={() => void handleClaim(reward)}
                      className="min-h-[42px] px-4 rounded-xl bg-[#E5B84B] text-[#060D1C] font-bold text-xs hover:bg-[#F2C964] transition-colors whitespace-nowrap"
                    >
                      {claimingId === reward.id ? '...' : t.claimReward}
                    </button>
                  ) : (
                    <span className="inline-flex items-center gap-1 text-xs text-slate-500">
                      <Lock className="w-3.5 h-3.5" />
                      {t.locked}
                    </span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Support Items Armory Shop */}
      <section className="space-y-4">
        <h2 className="font-display font-bold text-xl text-white">{t.shopTitle}</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {ITEM_SHOP_CATALOG.map((entry) => {
            const info = itemMeta[entry.type];
            const canAfford = profile.goldCoins >= entry.cost;
            return (
              <div
                key={entry.type}
                className="rounded-2xl bg-[#0E1A30] border border-white/10 p-5 flex flex-col justify-between gap-5"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="w-10 h-10 rounded-xl bg-[#060D1C] border border-white/10 flex items-center justify-center">
                      {info.icon}
                    </div>
                    <span className="font-mono-num text-xs text-slate-400">
                      {t.owned}: <strong className="text-white">{info.owned}</strong>
                    </span>
                  </div>
                  <div>
                    <h3 className="font-display font-bold text-base text-white">{info.label}</h3>
                    <p className="mt-1 text-xs text-slate-400 leading-relaxed">{info.desc}</p>
                  </div>
                </div>

                <button
                  disabled={!canAfford}
                  onClick={() => {
                    soundEngine.playItemUse();
                    onBuyItem(entry.type, entry.cost);
                  }}
                  className="w-full min-h-[44px] rounded-xl border border-[#E5B84B]/50 bg-[#060D1C] text-[#F2C964] font-semibold text-xs hover:bg-[#E5B84B] hover:text-[#060D1C] disabled:opacity-35 disabled:cursor-not-allowed transition-colors font-mono-num"
                >
                  {canAfford ? `${t.buyItem} · ${entry.cost}` : `${t.notEnoughGold} (${entry.cost})`}
                </button>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
};
