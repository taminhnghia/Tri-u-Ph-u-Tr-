import React, { useState } from 'react';
import {
  Award,
  Check,
  Coins,
  Crown,
  Lightbulb,
  Lock,
  Palette,
  ReceiptText,
  Shield,
  ShieldCheck,
  Snowflake,
  Sparkles,
  Trophy,
} from 'lucide-react';
import { ACHIEVEMENTS, AVATAR_FRAMES, getUnlockedFrames } from '../data/achievements.ts';
import { TRANSLATIONS } from '../data/i18n.ts';
import {
  PLAYER_TITLES,
  SEASON_PASS_TIERS,
  STUDIO_THEMES,
  XP_PER_SEASON_LEVEL,
  computeSeasonLevel,
  getUnlockedTitles,
} from '../data/progression.ts';
import { ASSETS, EXCLUSIVE_REWARDS, ITEM_SHOP_CATALOG } from '../data/catalogMeta.ts';
import { soundEngine } from '../lib/soundEngine.ts';
import type {
  AvatarFrameId,
  ItemType,
  Language,
  PlayerTitleId,
  RewardDefinition,
  SeasonPassTier,
  StudioThemeId,
  TransactionRecord,
  UserProfileData,
} from '../types/game.ts';

interface RewardsShopViewProps {
  lang: Language;
  profile: UserProfileData;
  transactions: TransactionRecord[];
  onClaimReward: (reward: RewardDefinition) => Promise<void>;
  onBuyItem: (item: ItemType, cost: number) => void;
  onEquipFrame: (frame: AvatarFrameId) => void;
  onBuyOrEquipTheme: (themeId: StudioThemeId) => void;
  onEquipTitle: (titleId: PlayerTitleId) => void;
  onClaimSeasonTier: (tier: SeasonPassTier) => void;
}

const LABELS: Record<
  Language,
  {
    tabShopPass: string;
    tabAwards: string;
    tabLedger: string;
    ledgerTitle: string;
    ledgerLockNote: string;
    ledgerEmpty: string;
    balanceAfterLabel: string;
    seasonPassTitle: string;
    seasonLevelLabel: string;
    themesTitle: string;
    themesSub: string;
    titlesTitle: string;
    titlesSub: string;
    equipBtn: string;
    unlockBtn: string;
    claimTier: string;
    xpUnit: string;
  }
> = {
  vi: {
    tabShopPass: 'Mùa giải & Tùy biến',
    tabAwards: 'Thành tựu & Quà độc quyền',
    tabLedger: 'Lịch sử giao dịch',
    ledgerTitle: 'Sổ Giao Dịch Bất Biến (Đã Khóa)',
    ledgerLockNote:
      'Mọi giao dịch Gold, mua vật phẩm, mở khóa chủ đề và nhận thưởng đều được khóa bảo vệ vĩnh viễn trên Cloud — cập nhật tính năng mới không làm mất dữ liệu.',
    ledgerEmpty: 'Chưa có giao dịch nào được ghi nhận. Hãy chơi trận đầu tiên hoặc mua vật phẩm để ghi sổ.',
    balanceAfterLabel: 'Số dư sau GD',
    seasonPassTitle: 'Season Pass Mùa Giải (15 Cấp)',
    seasonLevelLabel: 'Cấp mùa giải',
    themesTitle: 'Chủ Đề Ánh Sáng Trường Quay',
    themesSub: 'Thay đổi không khí ánh sáng sân khấu và Thẻ Chiến Tích của bạn.',
    titlesTitle: 'Danh Hiệu Cá Nhân',
    titlesSub: 'Hiển thị nổi bật dưới tên trên Bảng Xếp Hạng và Phòng Đấu.',
    equipBtn: 'Trang bị',
    unlockBtn: 'Mở khóa',
    claimTier: 'Nhận mốc',
    xpUnit: 'XP',
  },
  en: {
    tabShopPass: 'Season Pass & Armory',
    tabAwards: 'Achievements & Exclusives',
    tabLedger: 'Transactions',
    ledgerTitle: 'Immutable Transaction Ledger (Locked)',
    ledgerLockNote:
      'All Gold rewards, shop purchases, unlocked themes, and claims are permanently locked in Cloud storage — future feature updates will never erase your data.',
    ledgerEmpty: 'No transactions recorded yet. Finish a match or purchase an item to see your ledger.',
    balanceAfterLabel: 'Balance',
    seasonPassTitle: 'Season Pass Track (15 Tiers)',
    seasonLevelLabel: 'Season Level',
    themesTitle: 'Studio Lighting Themes',
    themesSub: 'Customize your live arena lighting and Shareable Victory Card palette.',
    titlesTitle: 'Player Titles',
    titlesSub: 'Displayed beneath your name on Leaderboards and Multiplayer rooms.',
    equipBtn: 'Equip',
    unlockBtn: 'Unlock',
    claimTier: 'Claim',
    xpUnit: 'XP',
  },
  ja: {
    tabShopPass: 'シーズンパス＆ショップ',
    tabAwards: '実績＆限定報酬',
    tabLedger: '取引履歴',
    ledgerTitle: '不変の取引台帳（保護ロック済）',
    ledgerLockNote:
      'ゴールド獲得・ショップ購入・テーマ解放の履歴はクラウドに永続ロックされ、今後のアップデートでも保持されます。',
    ledgerEmpty: 'まだ取引履歴がありません。対戦やショップ購入で記録されます。',
    balanceAfterLabel: '残高',
    seasonPassTitle: 'シーズンパス（全15ティア）',
    seasonLevelLabel: 'シーズンLv',
    themesTitle: 'スタジオ照明テーマ',
    themesSub: 'スタジオの雰囲気と戦績カードのデザインを切り替えられます。',
    titlesTitle: 'プレイヤー称号',
    titlesSub: 'ランキングや対戦ルームで名前の下に表示されます。',
    equipBtn: '装備',
    unlockBtn: '解放',
    claimTier: '受取',
    xpUnit: 'XP',
  },
  es: {
    tabShopPass: 'Pase y Tienda',
    tabAwards: 'Logros y Exclusivos',
    tabLedger: 'Historial',
    ledgerTitle: 'Registro Inmutable de Transacciones',
    ledgerLockNote:
      'Todas tus compras, desbloqueos y recompensas de Gold quedan bloqueadas de forma permanente en la nube aunque actualicemos funciones.',
    ledgerEmpty: 'Aún no hay transacciones registradas. Juega o compra un objeto para verlo aquí.',
    balanceAfterLabel: 'Saldo',
    seasonPassTitle: 'Pase de Temporada (15 Niveles)',
    seasonLevelLabel: 'Nivel Temporada',
    themesTitle: 'Temas de Plató',
    themesSub: 'Personaliza la iluminación de la arena y tu Tarjeta de Victoria.',
    titlesTitle: 'Títulos Personales',
    titlesSub: 'Se muestran junto a tu nombre en el Ranking y salas multijugador.',
    equipBtn: 'Equipar',
    unlockBtn: 'Desbloquear',
    claimTier: 'Reclamar',
    xpUnit: 'XP',
  },
};

export const RewardsShopView: React.FC<RewardsShopViewProps> = ({
  lang,
  profile,
  transactions,
  onClaimReward,
  onBuyItem,
  onEquipFrame,
  onBuyOrEquipTheme,
  onEquipTitle,
  onClaimSeasonTier,
}) => {
  const t = TRANSLATIONS[lang];
  const l = LABELS[lang];
  const [activeTab, setActiveTab] = useState<'shop' | 'awards' | 'ledger'>('shop');
  const [claimingId, setClaimingId] = useState<string | null>(null);
  const unlockedFrames = getUnlockedFrames(profile.achievements);
  const unlockedTitles = getUnlockedTitles(profile);

  const seasonXp = profile.seasonXp ?? 0;
  const seasonLevel = computeSeasonLevel(seasonXp);
  const currentLevelBaseXp = (seasonLevel - 1) * XP_PER_SEASON_LEVEL;
  const levelProgressPct =
    seasonLevel >= 15
      ? 100
      : Math.min(100, Math.round(((seasonXp - currentLevelBaseXp) / XP_PER_SEASON_LEVEL) * 100));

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
    <div className="mx-auto max-w-6xl px-3 sm:px-4 py-4 sm:py-8 space-y-5 sm:space-y-8">
      {/* Header & Gold Balance */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 sm:gap-4 pb-4 sm:pb-6 border-b border-white/10">
        <div className="flex items-start justify-between gap-3 sm:block space-y-0 sm:space-y-2">
          <div className="space-y-1 min-w-0">
            <h1 className="text-xl sm:text-3xl font-display font-bold text-white">
              {t.rewardsTitle}
            </h1>
            <p className="text-xs sm:text-sm text-slate-400 max-w-2xl line-clamp-2 sm:line-clamp-none">
              {t.rewardsSubtitle}
            </p>
          </div>

          <div className="sm:hidden inline-flex items-center gap-1.5 rounded-xl bg-[#0E1A30] border border-[#E5B84B]/35 px-3 py-2 shrink-0">
            <Coins className="w-4 h-4 text-[#E5B84B]" />
            <span className="font-mono-num text-sm font-bold text-[#F2C964]">
              {profile.goldCoins.toLocaleString()}
            </span>
          </div>
        </div>

        <div className="flex items-center gap-3 shrink-0 min-w-0">
          <div className="flex flex-nowrap overflow-x-auto no-scrollbar items-center p-1 rounded-xl bg-[#0E1A30] border border-white/10 w-full sm:w-auto">
            <button
              onClick={() => setActiveTab('shop')}
              className={`min-h-[36px] sm:min-h-[38px] px-3 sm:px-3.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                activeTab === 'shop'
                  ? 'bg-[#E5B84B] text-[#060D1C]'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              {l.tabShopPass}
            </button>
            <button
              onClick={() => setActiveTab('awards')}
              className={`min-h-[36px] sm:min-h-[38px] px-3 sm:px-3.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                activeTab === 'awards'
                  ? 'bg-[#E5B84B] text-[#060D1C]'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              {l.tabAwards}
            </button>
            <button
              onClick={() => setActiveTab('ledger')}
              className={`min-h-[36px] sm:min-h-[38px] px-3 sm:px-3.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 inline-flex items-center gap-1.5 ${
                activeTab === 'ledger'
                  ? 'bg-[#E5B84B] text-[#060D1C]'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              <ReceiptText className="w-3.5 h-3.5" />
              {l.tabLedger}
            </button>
          </div>

          <div className="hidden sm:inline-flex items-center gap-2.5 rounded-xl bg-[#0E1A30] border border-[#E5B84B]/35 px-4 py-2.5 shrink-0">
            <Coins className="w-5 h-5 text-[#E5B84B]" />
            <span className="font-mono-num text-lg font-bold text-[#F2C964]">
              {profile.goldCoins.toLocaleString()}
            </span>
          </div>
        </div>
      </div>

      {activeTab === 'shop' ? (
        <div className="space-y-10">
          {/* Season Pass 15-Tier Track */}
          <section className="rounded-2xl bg-[#0E1A30] border border-white/10 p-5 sm:p-6 space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="space-y-1">
                <h2 className="font-display font-bold text-xl text-white flex items-center gap-2">
                  <Crown className="w-5 h-5 text-[#E5B84B]" />
                  {l.seasonPassTitle}
                </h2>
                <div className="text-xs text-slate-400">
                  {l.seasonLevelLabel}{' '}
                  <strong className="font-mono-num text-[#F2C964]">{seasonLevel}/15</strong> ·{' '}
                  <span className="font-mono-num text-slate-300">
                    {seasonXp.toLocaleString()} {l.xpUnit}
                  </span>
                </div>
              </div>
              <div className="w-full sm:w-64 space-y-1.5">
                <div className="flex items-center justify-between text-[11px] font-mono-num text-slate-400">
                  <span>Lv.{seasonLevel}</span>
                  <span>{seasonLevel >= 15 ? 'MAX' : `${levelProgressPct}%`}</span>
                </div>
                <div className="h-2 rounded-full bg-[#060D1C] overflow-hidden">
                  <div
                    className="h-full bg-[#E5B84B] transition-all duration-300"
                    style={{ width: `${levelProgressPct}%` }}
                  />
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
              {SEASON_PASS_TIERS.map((tier) => {
                const reached = seasonXp >= tier.xpRequired;
                const claimed = (profile.claimedSeasonTiers ?? []).includes(tier.level);
                return (
                  <div
                    key={tier.level}
                    className={`rounded-xl border p-3.5 flex flex-col justify-between gap-3 ${
                      claimed
                        ? 'bg-[#060D1C]/80 border-emerald-500/35'
                        : reached
                          ? 'bg-[#132340] border-[#E5B84B]/60'
                          : 'bg-[#060D1C]/50 border-white/8 opacity-80'
                    }`}
                  >
                    <div className="space-y-1">
                      <div className="flex items-center justify-between text-[11px] font-mono-num">
                        <span className="font-bold text-[#F2C964]">Lv.{tier.level}</span>
                        <span className="text-slate-400">{tier.xpRequired} XP</span>
                      </div>
                      <div className="text-xs font-semibold text-white leading-snug">
                        {tier.label[lang]}
                      </div>
                      <div className="text-[11px] text-slate-300 font-mono-num">
                        +{tier.goldReward} Gold
                        {tier.bonusItem ? ` · +${tier.bonusItemCount ?? 1} Item` : ''}
                        {tier.titleReward ? ` · ${PLAYER_TITLES[tier.titleReward].label[lang]}` : ''}
                      </div>
                    </div>

                    {claimed ? (
                      <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-400">
                        <Check className="w-3.5 h-3.5" />
                        {t.claimed}
                      </span>
                    ) : reached ? (
                      <button
                        onClick={() => {
                          soundEngine.playMilestone();
                          onClaimSeasonTier(tier);
                        }}
                        className="w-full min-h-[34px] rounded-lg bg-[#E5B84B] text-[#060D1C] font-bold text-xs hover:bg-[#F2C964] transition-colors"
                      >
                        {l.claimTier}
                      </button>
                    ) : (
                      <span className="inline-flex items-center gap-1 text-[11px] text-slate-500">
                        <Lock className="w-3 h-3" />
                        {t.locked}
                      </span>
                    )}
                  </div>
                );
              })}
            </div>
          </section>

          {/* Studio Lighting Themes */}
          <section className="space-y-4">
            <div>
              <h2 className="font-display font-bold text-xl text-white flex items-center gap-2">
                <Palette className="w-5 h-5 text-[#E5B84B]" />
                {l.themesTitle}
              </h2>
              <p className="text-xs sm:text-sm text-slate-400 mt-1">{l.themesSub}</p>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {(Object.keys(STUDIO_THEMES) as StudioThemeId[]).map((themeId) => {
                const theme = STUDIO_THEMES[themeId];
                const isUnlocked =
                  theme.cost === 0 || (profile.unlockedThemes ?? ['classic_gold']).includes(themeId);
                const isEquipped = (profile.equippedTheme ?? 'classic_gold') === themeId;
                const canAfford = profile.goldCoins >= theme.cost;

                return (
                  <div
                    key={themeId}
                    className={`rounded-2xl border p-4 flex flex-col justify-between gap-4 ${
                      isEquipped
                        ? 'bg-[#132340] border-[#E5B84B]/60'
                        : 'bg-[#0E1A30] border-white/10'
                    }`}
                  >
                    <div className="space-y-3">
                      <div
                        className="h-20 rounded-xl border border-white/10 flex items-end p-3"
                        style={{ background: theme.previewGradient }}
                      >
                        <span
                          className="text-xs font-mono-num font-bold"
                          style={{ color: theme.accentHex }}
                        >
                          {theme.title[lang]}
                        </span>
                      </div>
                      <p className="text-xs text-slate-400 leading-relaxed">
                        {theme.description[lang]}
                      </p>
                    </div>

                    {isEquipped ? (
                      <div className="min-h-[40px] flex items-center justify-center gap-1.5 text-xs font-semibold text-emerald-400">
                        <Check className="w-4 h-4" />
                        {t.equippedLabel}
                      </div>
                    ) : isUnlocked ? (
                      <button
                        onClick={() => {
                          soundEngine.playClick();
                          onBuyOrEquipTheme(themeId);
                        }}
                        className="w-full min-h-[40px] rounded-xl bg-[#E5B84B] text-[#060D1C] font-bold text-xs hover:bg-[#F2C964] transition-colors"
                      >
                        {l.equipBtn}
                      </button>
                    ) : (
                      <button
                        disabled={!canAfford}
                        onClick={() => {
                          soundEngine.playItemUse();
                          onBuyOrEquipTheme(themeId);
                        }}
                        className="w-full min-h-[40px] rounded-xl border border-[#E5B84B]/50 bg-[#060D1C] text-[#F2C964] font-semibold text-xs hover:bg-[#E5B84B] hover:text-[#060D1C] disabled:opacity-35 disabled:cursor-not-allowed transition-colors font-mono-num"
                      >
                        {l.unlockBtn} · {theme.cost} Gold
                      </button>
                    )}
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
                        <h3 className="font-display font-bold text-base text-white">
                          {info.label}
                        </h3>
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
                      {canAfford
                        ? `${t.buyItem} · ${entry.cost}`
                        : `${t.notEnoughGold} (${entry.cost})`}
                    </button>
                  </div>
                );
              })}
            </div>
          </section>

          {/* Player Titles & Prestige Avatar Frames */}
          <section className="space-y-4">
            <div>
              <h2 className="font-display font-bold text-xl text-white">{l.titlesTitle}</h2>
              <p className="text-xs sm:text-sm text-slate-400 mt-1">{l.titlesSub}</p>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              {(Object.keys(PLAYER_TITLES) as PlayerTitleId[]).map((titleId) => {
                const cfg = PLAYER_TITLES[titleId];
                const isUnlocked = unlockedTitles.includes(titleId);
                const isEquipped = (profile.equippedTitle ?? 'none') === titleId;
                return (
                  <div
                    key={titleId}
                    className={`rounded-xl border p-4 flex flex-col justify-between gap-3 ${
                      isEquipped
                        ? 'bg-[#132340] border-[#E5B84B]/60'
                        : 'bg-[#0E1A30] border-white/10'
                    }`}
                  >
                    <div className="space-y-1">
                      <div className={`text-sm font-bold ${cfg.colorClass}`}>
                        {cfg.label[lang]}
                      </div>
                      <div className="text-xs text-slate-400">{cfg.unlockHint[lang]}</div>
                    </div>
                    {isEquipped ? (
                      <span className="text-xs font-semibold text-emerald-400 inline-flex items-center gap-1">
                        <Check className="w-3.5 h-3.5" />
                        {t.equippedLabel}
                      </span>
                    ) : isUnlocked ? (
                      <button
                        onClick={() => {
                          soundEngine.playClick();
                          onEquipTitle(titleId);
                        }}
                        className="w-full min-h-[36px] rounded-lg bg-[#E5B84B] text-[#060D1C] font-bold text-xs hover:bg-[#F2C964] transition-colors"
                      >
                        {l.equipBtn}
                      </button>
                    ) : (
                      <span className="text-xs text-slate-500 inline-flex items-center gap-1">
                        <Lock className="w-3 h-3" />
                        {t.locked}
                      </span>
                    )}
                  </div>
                );
              })}
            </div>
          </section>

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
                      <img
                        src={profile.photoUrl || ASSETS.defaultAvatar}
                        alt={profile.displayName}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover"
                      />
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
        </div>
      ) : activeTab === 'awards' ? (
        <div className="space-y-10">
          {/* Achievements Grid */}
          <section className="space-y-4">
            <div className="flex flex-wrap items-end justify-between gap-2">
              <div>
                <h2 className="font-display font-bold text-xl text-white">
                  {t.achievementsTitle}
                </h2>
                <p className="text-xs sm:text-sm text-slate-400 mt-1">
                  {t.achievementsSubtitle}
                </p>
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
        </div>
      ) : (
        <section className="rounded-2xl bg-[#0E1A30] border border-white/10 p-5 sm:p-6 space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3 pb-4 border-b border-white/10">
            <div className="space-y-1">
              <h2 className="font-display font-bold text-xl text-white flex items-center gap-2">
                <ShieldCheck className="w-5 h-5 text-emerald-400" />
                {l.ledgerTitle}
              </h2>
              <p className="text-xs sm:text-sm text-slate-400 max-w-2xl leading-relaxed">
                {l.ledgerLockNote}
              </p>
            </div>
            <span className="font-mono-num text-xs text-emerald-300 shrink-0 inline-flex items-center gap-1.5 rounded-lg border border-emerald-400/30 bg-emerald-950/40 px-3 py-1.5">
              <Lock className="w-3.5 h-3.5" />
              {transactions.length}
            </span>
          </div>

          {transactions.length === 0 ? (
            <div className="rounded-xl bg-[#060D1C]/60 border border-white/8 p-8 text-center text-sm text-slate-400">
              {l.ledgerEmpty}
            </div>
          ) : (
            <div className="divide-y divide-white/8 rounded-xl border border-white/10 bg-[#060D1C]/50 overflow-hidden">
              {transactions.map((tx) => {
                const isGain = tx.goldDelta >= 0;
                const formattedDate = (() => {
                  try {
                    return new Date(tx.createdAt).toLocaleString(
                      lang === 'vi' ? 'vi-VN' : lang === 'ja' ? 'ja-JP' : lang === 'es' ? 'es-ES' : 'en-US',
                      { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' }
                    );
                  } catch {
                    return tx.createdAt.slice(0, 16);
                  }
                })();
                return (
                  <div
                    key={tx.txId}
                    className="px-4 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2 hover:bg-white/[0.02] transition-colors"
                  >
                    <div className="min-w-0 space-y-0.5">
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-semibold text-white truncate">{tx.label}</span>
                      </div>
                      <div className="text-[11px] font-mono-num text-slate-400">
                        {formattedDate} · {tx.type.replace(/_/g, ' ')}
                      </div>
                    </div>
                    <div className="flex items-center sm:flex-col sm:items-end justify-between gap-1 shrink-0">
                      <span
                        className={`font-mono-num text-sm font-bold ${
                          isGain ? 'text-emerald-400' : 'text-rose-400'
                        }`}
                      >
                        {isGain ? `+${tx.goldDelta.toLocaleString()}` : tx.goldDelta.toLocaleString()} Gold
                      </span>
                      <span className="text-[11px] font-mono-num text-slate-400">
                        {l.balanceAfterLabel}: {tx.balanceAfter.toLocaleString()}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      )}
    </div>
  );
};
