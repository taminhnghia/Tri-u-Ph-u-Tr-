import React, { useEffect, useMemo, useState } from 'react';
import {
  Award,
  Check,
  Cloud,
  Crown,
  Edit3,
  Flame,
  Gift,
  Infinity as InfinityIcon,
  Loader2,
  LogOut,
  Mountain,
  PlusCircle,
  Shield,
  Skull,
  Swords,
  Trophy,
  Users,
  X,
  Zap,
} from 'lucide-react';
import {
  AVATAR_FRAMES,
  computePvpDivision,
  getCurrentWeekKey,
} from '../data/achievements.ts';
import { ASSETS } from '../data/catalogMeta.ts';
import { TRANSLATIONS } from '../data/i18n.ts';
import { PLAYER_TITLES } from '../data/progression.ts';
import { subscribeClans, subscribeLeaderboard } from '../lib/firebase.ts';
import type {
  ClanData,
  Language,
  LeaderboardEntryData,
  UserProfileData,
} from '../types/game.ts';

interface LeaderboardViewProps {
  lang: Language;
  currentUid: string;
  profile: UserProfileData;
  isAuthenticated: boolean;
  isSigningIn?: boolean;
  onSignIn: () => void;
  onCreateClan: (name: string, tag: string, description: string) => Promise<void>;
  onJoinClan: (clan: ClanData) => Promise<void>;
  onLeaveClan: () => Promise<void>;
  onClaimClanChest: () => void;
  onUpdateProfileIdentity?: (displayName: string, battleCry: string) => void;
}

type HallOfFameMetric =
  | 'bestScore'
  | 'pvpRating'
  | 'tournamentCups'
  | 'summitBestScore'
  | 'endlessBestStreak'
  | 'blitzBestScore'
  | 'royaleWins';

const CLAN_CHEST_GOAL = 2500;

function formatScore(score: number, lang: Language): string {
  if (lang === 'vi') return `${score.toLocaleString('vi-VN')} đ`;
  if (lang === 'ja') return `¥${Math.round(score / 10).toLocaleString('ja-JP')}`;
  return `$${Math.round(score / 150).toLocaleString('en-US')}`;
}

export const LeaderboardView: React.FC<LeaderboardViewProps> = ({
  lang,
  currentUid,
  profile,
  isAuthenticated,
  isSigningIn = false,
  onSignIn,
  onCreateClan,
  onJoinClan,
  onLeaveClan,
  onClaimClanChest,
  onUpdateProfileIdentity,
}) => {
  const t = TRANSLATIONS[lang];
  const [subTab, setSubTab] = useState<'global' | 'clans'>('global');
  const [metricTab, setMetricTab] = useState<HallOfFameMetric>('bestScore');
  const [entries, setEntries] = useState<LeaderboardEntryData[]>([]);
  const [clans, setClans] = useState<ClanData[]>([]);
  const [loading, setLoading] = useState(false);
  const [selectedRival, setSelectedRival] = useState<LeaderboardEntryData | null>(null);

  // Inline Profile Identity Customizer
  const [editingIdentity, setEditingIdentity] = useState(false);
  const [draftName, setDraftName] = useState(profile.displayName);
  const [draftCry, setDraftCry] = useState(profile.battleCry ?? '');
  const [identitySaved, setIdentitySaved] = useState(false);

  useEffect(() => {
    setDraftName(profile.displayName);
    setDraftCry(profile.battleCry ?? '');
  }, [profile.displayName, profile.battleCry]);

  // Create Clan form state
  const [clanName, setClanName] = useState('');
  const [clanTag, setClanTag] = useState('');
  const [clanDesc, setClanDesc] = useState('');
  const [clanBusy, setClanBusy] = useState(false);
  const [clanError, setClanError] = useState<string | null>(null);

  useEffect(() => {
    if (!isAuthenticated) {
      setEntries([]);
      setClans([]);
      return;
    }

    setLoading(true);
    const unsubLb = subscribeLeaderboard(
      (data) => {
        setEntries(data);
        setLoading(false);
      },
      () => {
        setLoading(false);
      }
    );

    const unsubClans = subscribeClans(
      (data) => {
        setClans(data);
      },
      () => {
        // Ignore transient clan list errors
      }
    );

    return () => {
      unsubLb();
      unsubClans();
    };
  }, [isAuthenticated]);

  const currentWeek = getCurrentWeekKey();
  const myClan = clans.find((c) => c.clanId === profile.clanId) ?? null;
  const chestClaimedThisWeek = profile.lastClanChestWeek === currentWeek;
  const clanWeeklyPts = myClan ? myClan.weeklyPoints : 0;
  const chestPct = Math.min(100, Math.round((clanWeeklyPts / CLAN_CHEST_GOAL) * 100));
  const canClaimChest = Boolean(myClan) && clanWeeklyPts >= CLAN_CHEST_GOAL && !chestClaimedThisWeek;

  const hofCopy = {
    vi: {
      editIdentity: 'Tùy chỉnh Danh Tính',
      nameLabel: 'Tên hiển thị',
      cryLabel: 'Khẩu hiệu chiến đấu (Battle Cry)',
      cryPlaceholder: 'VD: Tri thức là sức mạnh tối thượng!',
      saveBtn: 'Lưu hồ sơ',
      saved: 'Đã lưu!',
      rivalTitle: 'So Sánh Đối Thủ Trực Diện',
      clickHint: 'Nhấn vào bất kỳ tuyển thủ nào để so sánh chỉ số đối đầu trực diện.',
      youCol: 'Bạn',
      rivalCol: 'Đối thủ',
      tabs: {
        bestScore: 'Tiền Thưởng',
        pvpRating: 'PvP Elo',
        tournamentCups: 'Cúp 8P',
        summitBestScore: 'Lên Đỉnh',
        endlessBestStreak: 'Vô Tận',
        blitzBestScore: 'Tốc Chiến',
        royaleWins: 'Sinh Tồn',
      } as Record<HallOfFameMetric, string>,
    },
    en: {
      editIdentity: 'Customize Profile',
      nameLabel: 'Display Name',
      cryLabel: 'Battle Cry Motto',
      cryPlaceholder: 'e.g. Knowledge conquers all!',
      saveBtn: 'Save Profile',
      saved: 'Saved!',
      rivalTitle: 'Head-to-Head Rival Comparison',
      clickHint: 'Click any player card or row to inspect a head-to-head stat comparison.',
      youCol: 'You',
      rivalCol: 'Rival',
      tabs: {
        bestScore: 'Prize Money',
        pvpRating: 'PvP Elo',
        tournamentCups: '8P Cups',
        summitBestScore: 'Summit 4R',
        endlessBestStreak: 'Endless',
        blitzBestScore: '60s Blitz',
        royaleWins: 'Royale Wins',
      } as Record<HallOfFameMetric, string>,
    },
    ja: {
      editIdentity: 'プロフィール編集',
      nameLabel: '表示名',
      cryLabel: 'バトルクライ（一言）',
      cryPlaceholder: '例：知識は最強の武器！',
      saveBtn: '保存',
      saved: '保存完了',
      rivalTitle: 'ライバル直接対決ステータス比較',
      clickHint: 'プレイヤーをクリックすると直接比較モーダルが開きます。',
      youCol: 'あなた',
      rivalCol: 'ライバル',
      tabs: {
        bestScore: '最高賞金',
        pvpRating: 'PvPレート',
        tournamentCups: '8人杯',
        summitBestScore: '頂上4R',
        endlessBestStreak: 'エンドレス',
        blitzBestScore: '60秒連戦',
        royaleWins: 'バトロワ勝',
      } as Record<HallOfFameMetric, string>,
    },
    es: {
      editIdentity: 'Personalizar Perfil',
      nameLabel: 'Nombre visible',
      cryLabel: 'Lema de Batalla',
      cryPlaceholder: 'Ej. ¡El saber es poder!',
      saveBtn: 'Guardar',
      saved: '¡Guardado!',
      rivalTitle: 'Comparación Cara a Cara',
      clickHint: 'Haz clic en cualquier jugador para comparar sus estadísticas frente a ti.',
      youCol: 'Tú',
      rivalCol: 'Rival',
      tabs: {
        bestScore: 'Premio Máx',
        pvpRating: 'Elo PvP',
        tournamentCups: 'Copas 8P',
        summitBestScore: 'Cumbre 4R',
        endlessBestStreak: 'Infinito',
        blitzBestScore: 'Relámpago',
        royaleWins: 'Royale',
      } as Record<HallOfFameMetric, string>,
    },
  }[lang];

  const getMetricValue = (entry: LeaderboardEntryData, key: HallOfFameMetric): number => {
    if (key === 'bestScore') return entry.bestScore ?? 0;
    if (key === 'pvpRating') return entry.pvpRating ?? 1000;
    if (key === 'tournamentCups') return entry.tournamentCups ?? 0;
    if (key === 'summitBestScore') return entry.summitBestScore ?? 0;
    if (key === 'endlessBestStreak') return entry.endlessBestStreak ?? 0;
    if (key === 'blitzBestScore') return entry.blitzBestScore ?? 0;
    return entry.royaleWins ?? 0;
  };

  const formatMetricValue = (val: number, key: HallOfFameMetric): string => {
    if (key === 'bestScore') return formatScore(val, lang);
    if (key === 'pvpRating') return `${val} RP`;
    if (key === 'tournamentCups') return `${val} 🏆`;
    if (key === 'summitBestScore') return `${val} pts`;
    if (key === 'endlessBestStreak') return `×${val}`;
    if (key === 'blitzBestScore') return `${val.toLocaleString()} pts`;
    return `${val} ★`;
  };

  const sortedEntries = useMemo(() => {
    return [...entries].sort((a, b) => {
      const diff = getMetricValue(b, metricTab) - getMetricValue(a, metricTab);
      if (diff !== 0) return diff;
      return (b.bestScore ?? 0) - (a.bestScore ?? 0);
    });
  }, [entries, metricTab]);

  const handleSaveIdentity = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanName = draftName.trim().slice(0, 36);
    if (cleanName.length < 2 || !onUpdateProfileIdentity) return;
    onUpdateProfileIdentity(cleanName, draftCry.trim().slice(0, 60));
    setIdentitySaved(true);
    setTimeout(() => {
      setIdentitySaved(false);
      setEditingIdentity(false);
    }, 900);
  };

  const handleCreateSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (clanBusy) return;
    setClanError(null);
    setClanBusy(true);
    try {
      await onCreateClan(clanName, clanTag, clanDesc);
      setClanName('');
      setClanTag('');
      setClanDesc('');
    } catch (err) {
      setClanError(err instanceof Error ? err.message : 'Unable to create Clan.');
    } finally {
      setClanBusy(false);
    }
  };

  const handleJoinClick = async (clan: ClanData) => {
    if (clanBusy) return;
    setClanError(null);
    setClanBusy(true);
    try {
      await onJoinClan(clan);
    } catch (err) {
      setClanError(err instanceof Error ? err.message : 'Unable to join Clan.');
    } finally {
      setClanBusy(false);
    }
  };

  const handleLeaveClick = async () => {
    if (clanBusy) return;
    setClanError(null);
    setClanBusy(true);
    try {
      await onLeaveClan();
    } catch (err) {
      setClanError(err instanceof Error ? err.message : 'Unable to leave Clan.');
    } finally {
      setClanBusy(false);
    }
  };

  return (
    <div className="mx-auto max-w-6xl px-3 sm:px-4 py-4 sm:py-8 space-y-5 sm:space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 sm:gap-4 pb-4 sm:pb-6 border-b border-white/10">
        <div className="space-y-1 sm:space-y-2">
          <h1 className="text-xl sm:text-3xl font-display font-bold text-white">
            {subTab === 'global' ? t.leaderboardTitle : t.clanTitle}
          </h1>
          <p className="text-xs sm:text-sm text-slate-400 max-w-2xl line-clamp-2 sm:line-clamp-none">
            {subTab === 'global' ? t.leaderboardSubtitle : t.clanSubtitle}
          </p>
        </div>

        {/* Clean Segmented Sub-Tab Switcher */}
        <div className="grid grid-cols-2 sm:inline-flex rounded-xl bg-[#0E1A30] border border-white/10 p-1 w-full sm:w-auto">
          <button
            type="button"
            onClick={() => setSubTab('global')}
            className={`min-h-[38px] sm:min-h-[40px] px-3 sm:px-4 rounded-lg text-xs sm:text-sm font-semibold transition-colors inline-flex items-center justify-center gap-1.5 sm:gap-2 whitespace-nowrap ${
              subTab === 'global'
                ? 'bg-[#E5B84B] text-[#060D1C]'
                : 'text-slate-300 hover:text-white'
            }`}
          >
            <Trophy className="w-4 h-4 shrink-0" />
            <span className="truncate">{t.globalTabLabel}</span>
          </button>
          <button
            type="button"
            onClick={() => setSubTab('clans')}
            className={`min-h-[38px] sm:min-h-[40px] px-3 sm:px-4 rounded-lg text-xs sm:text-sm font-semibold transition-colors inline-flex items-center justify-center gap-1.5 sm:gap-2 whitespace-nowrap ${
              subTab === 'clans'
                ? 'bg-[#E5B84B] text-[#060D1C]'
                : 'text-slate-300 hover:text-white'
            }`}
          >
            <Shield className="w-4 h-4 shrink-0" />
            <span className="truncate">{t.clanTabLabel}</span>
          </button>
        </div>
      </div>

      {!isAuthenticated ? (
        <div className="rounded-2xl bg-[#0E1A30] border border-white/10 p-8 text-center space-y-4 max-w-xl mx-auto">
          <Cloud className="w-10 h-10 text-[#E5B84B] mx-auto" />
          <p className="text-sm text-slate-300 leading-relaxed">
            {subTab === 'global' ? t.signInForLeaderboard : t.clanSignInNote}
          </p>
          <button
            onClick={onSignIn}
            disabled={isSigningIn}
            className="min-h-[48px] px-6 rounded-xl bg-[#E5B84B] text-[#060D1C] font-bold text-sm hover:bg-[#F2C964] disabled:opacity-50 transition-colors inline-flex items-center justify-center gap-2"
          >
            {isSigningIn && <Loader2 className="w-4 h-4 animate-spin" />}
            {t.signIn}
          </button>
        </div>
      ) : subTab === 'global' ? (
        loading ? (
          <div className="space-y-3">
            {[1, 2, 3, 4, 5].map((n) => (
              <div
                key={n}
                className="h-16 rounded-xl bg-[#0E1A30] border border-white/8 animate-pulse"
              />
            ))}
          </div>
        ) : entries.length === 0 ? (
          <div className="rounded-2xl bg-[#0E1A30] border border-white/10 p-8 text-center space-y-3">
            <Trophy className="w-9 h-9 text-[#E5B84B] mx-auto" />
            <p className="text-sm text-slate-300">{t.emptyLeaderboard}</p>
          </div>
        ) : (
          <div className="space-y-6">
            {/* Hall of Fame 7-Category Filter Bar + Profile Identity Trigger */}
            <div className="flex flex-col sm:flex-row sm:flex-wrap sm:items-center justify-between gap-2.5 sm:gap-3">
              <div className="flex flex-nowrap overflow-x-auto no-scrollbar sm:flex-wrap items-center gap-1.5 -mx-1 px-1 pb-0.5">
                {(
                  [
                    { id: 'bestScore', icon: Trophy },
                    { id: 'pvpRating', icon: Swords },
                    { id: 'tournamentCups', icon: Crown },
                    { id: 'summitBestScore', icon: Mountain },
                    { id: 'endlessBestStreak', icon: InfinityIcon },
                    { id: 'blitzBestScore', icon: Zap },
                    { id: 'royaleWins', icon: Skull },
                  ] as const
                ).map(({ id, icon: Icon }) => (
                  <button
                    key={id}
                    type="button"
                    onClick={() => setMetricTab(id)}
                    className={`min-h-[34px] sm:min-h-[36px] px-2.5 sm:px-3 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-colors ${
                      metricTab === id
                        ? 'bg-[#E5B84B] text-[#060D1C]'
                        : 'bg-[#0E1A30] border border-white/10 text-slate-300 hover:border-white/25 hover:text-white'
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5" />
                    {hofCopy.tabs[id]}
                  </button>
                ))}
              </div>

              {onUpdateProfileIdentity && (
                <button
                  type="button"
                  onClick={() => setEditingIdentity((v) => !v)}
                  className="self-start sm:self-auto min-h-[36px] px-3.5 rounded-xl bg-[#0E1A30] border border-[#E5B84B]/40 text-xs font-semibold text-[#F2C964] hover:border-[#E5B84B] inline-flex items-center gap-1.5 whitespace-nowrap shrink-0"
                >
                  <Edit3 className="w-3.5 h-3.5" />
                  {hofCopy.editIdentity}
                </button>
              )}
            </div>

            {/* Inline Profile Identity Customizer */}
            {editingIdentity && onUpdateProfileIdentity && (
              <form
                onSubmit={handleSaveIdentity}
                className="rounded-2xl bg-[#11203B] border border-[#E5B84B]/40 p-4 sm:p-5 grid grid-cols-1 md:grid-cols-12 gap-3 items-end"
              >
                <div className="md:col-span-4 space-y-1">
                  <label className="text-xs text-slate-300 font-medium">{hofCopy.nameLabel}</label>
                  <input
                    type="text"
                    value={draftName}
                    onChange={(e) => setDraftName(e.target.value.slice(0, 36))}
                    minLength={2}
                    maxLength={36}
                    required
                    className="w-full min-h-[42px] rounded-xl bg-[#060D1C] border border-white/15 px-3 text-sm text-white focus:outline-none focus:border-[#E5B84B]"
                  />
                </div>
                <div className="md:col-span-6 space-y-1">
                  <label className="text-xs text-slate-300 font-medium">{hofCopy.cryLabel}</label>
                  <input
                    type="text"
                    value={draftCry}
                    onChange={(e) => setDraftCry(e.target.value.slice(0, 60))}
                    maxLength={60}
                    placeholder={hofCopy.cryPlaceholder}
                    className="w-full min-h-[42px] rounded-xl bg-[#060D1C] border border-white/15 px-3 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-[#E5B84B]"
                  />
                </div>
                <div className="md:col-span-2 flex gap-2">
                  <button
                    type="submit"
                    disabled={draftName.trim().length < 2}
                    className="flex-1 min-h-[42px] px-3 rounded-xl bg-[#E5B84B] text-[#060D1C] font-bold text-xs hover:bg-[#F2C964] disabled:opacity-40 inline-flex items-center justify-center gap-1.5 whitespace-nowrap"
                  >
                    {identitySaved ? <Check className="w-4 h-4" /> : null}
                    {identitySaved ? hofCopy.saved : hofCopy.saveBtn}
                  </button>
                </div>
              </form>
            )}

            <p className="text-xs text-slate-400">{hofCopy.clickHint}</p>

            {/* Top 3 Highlight Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {sortedEntries.slice(0, 3).map((entry, idx) => {
                const frame = AVATAR_FRAMES[entry.equippedFrame ?? 'default'];
                const division = computePvpDivision(entry.pvpRating ?? 1000);
                return (
                  <button
                    type="button"
                    key={entry.userId}
                    onClick={() => setSelectedRival(entry)}
                    className={`text-left rounded-2xl border p-5 space-y-3 transition-colors hover:border-[#E5B84B]/70 ${
                      idx === 0
                        ? 'bg-[#132340] border-[#E5B84B]/50'
                        : 'bg-[#0E1A30] border-white/10'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-mono-num text-sm font-bold text-[#F2C964]">
                        #{idx + 1}
                      </span>
                      {idx === 0 ? (
                        <Crown className="w-5 h-5 text-[#E5B84B]" />
                      ) : (
                        <Award className="w-4 h-4 text-slate-400" />
                      )}
                    </div>
                    <div className="flex items-center gap-3">
                      <div
                        className={`w-11 h-11 rounded-full bg-[#060D1C] overflow-hidden flex items-center justify-center text-sm font-bold text-[#F2C964] shrink-0 ${frame.ringClass}`}
                      >
                        <img
                          src={entry.photoUrl || ASSETS.defaultAvatar}
                          alt={entry.displayName}
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover"
                        />
                      </div>
                      <div className="min-w-0">
                        <div className={`font-display font-bold text-base truncate ${frame.nameColorClass}`}>
                          {entry.clanTag ? `[${entry.clanTag}] ` : ''}
                          {entry.displayName}
                          {entry.userId === currentUid ? ` (${t.youLabel})` : ''}
                        </div>
                        <div className="text-xs text-slate-400 truncate">
                          {entry.equippedTitle && entry.equippedTitle !== 'none' ? (
                            <span className="text-[#F2C964] font-medium">
                              {PLAYER_TITLES[entry.equippedTitle].label[lang]} ·{' '}
                            </span>
                          ) : null}
                          S-Lv.{entry.seasonLevel ?? 1} · {t.tiers[entry.rankTier]} · {t.pvpDivisions[division]}
                        </div>
                        {entry.battleCry && (
                          <div className="text-[11px] italic text-amber-200/80 truncate mt-0.5">
                            “{entry.battleCry}”
                          </div>
                        )}
                      </div>
                    </div>
                    <div className="pt-2 border-t border-white/8 flex items-center justify-between">
                      <span className="font-mono-num text-lg font-bold text-[#F2C964]">
                        {formatMetricValue(getMetricValue(entry, metricTab), metricTab)}
                      </span>
                      <span className="font-mono-num text-xs text-slate-400">
                        {t.questionLabel} {entry.highestLevel}/15
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Full Standings Table */}
            <div className="rounded-2xl bg-[#0E1A30] border border-white/10 overflow-x-auto">
              <table className="w-full text-left border-collapse min-w-[680px]">
                <thead>
                  <tr className="border-b border-white/10 text-xs text-slate-400">
                    <th className="py-3.5 px-4 font-medium">{t.rankCol}</th>
                    <th className="py-3.5 px-4 font-medium">{t.playerCol}</th>
                    <th className="py-3.5 px-4 font-medium">{t.tierCol}</th>
                    <th className="py-3.5 px-4 font-medium text-right">{t.rankedMatchTag}</th>
                    <th className="py-3.5 px-4 font-medium text-right">{hofCopy.tabs.summitBestScore}</th>
                    <th className="py-3.5 px-4 font-medium text-right">{t.levelCol}</th>
                    <th className="py-3.5 px-4 font-medium text-right text-[#F2C964]">
                      {hofCopy.tabs[metricTab]}
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/8 text-sm">
                  {sortedEntries.map((entry, idx) => {
                    const isMe = entry.userId === currentUid;
                    const frame = AVATAR_FRAMES[entry.equippedFrame ?? 'default'];
                    const division = computePvpDivision(entry.pvpRating ?? 1000);
                    return (
                      <tr
                        key={entry.userId}
                        onClick={() => setSelectedRival(entry)}
                        className={`cursor-pointer transition-colors ${
                          isMe ? 'bg-[#E5B84B]/10 hover:bg-[#E5B84B]/15' : 'hover:bg-white/[0.04]'
                        }`}
                      >
                        <td className="py-3.5 px-4 font-mono-num font-bold text-slate-300">
                          {String(idx + 1).padStart(2, '0')}
                        </td>
                        <td className="py-3.5 px-4">
                          <div className="flex items-center gap-3">
                            <div
                              className={`w-8 h-8 rounded-full bg-[#060D1C] overflow-hidden flex items-center justify-center text-xs font-bold text-[#F2C964] shrink-0 ${frame.ringClass}`}
                            >
                              <img
                                src={entry.photoUrl || ASSETS.defaultAvatar}
                                alt={entry.displayName}
                                referrerPolicy="no-referrer"
                                className="w-full h-full object-cover"
                              />
                            </div>
                            <div className="min-w-0">
                              <div className={`font-medium truncate ${frame.nameColorClass}`}>
                                {entry.clanTag && (
                                  <span className="font-mono-num text-xs text-cyan-300 mr-1.5">
                                    [{entry.clanTag}]
                                  </span>
                                )}
                                {entry.displayName}
                                {isMe ? ` (${t.youLabel})` : ''}
                              </div>
                              <div className="text-[11px] text-slate-400 truncate max-w-[240px]">
                                {entry.equippedTitle && entry.equippedTitle !== 'none'
                                  ? `${PLAYER_TITLES[entry.equippedTitle].label[lang]} · `
                                  : ''}
                                <span className="font-mono-num text-sky-300">S-Lv.{entry.seasonLevel ?? 1}</span>
                                {entry.battleCry ? ` · “${entry.battleCry}”` : ''}
                              </div>
                            </div>
                          </div>
                        </td>
                        <td className="py-3.5 px-4 text-xs text-slate-300">
                          {t.tiers[entry.rankTier]}
                        </td>
                        <td className="py-3.5 px-4 text-right font-mono-num text-xs text-emerald-300">
                          {t.pvpDivisions[division]} · {entry.pvpRating ?? 1000}
                        </td>
                        <td className="py-3.5 px-4 text-right font-mono-num text-xs text-amber-300">
                          {(entry.summitBestScore ?? 0) > 0
                            ? `${entry.summitBestScore} pts`
                            : '—'}
                        </td>
                        <td className="py-3.5 px-4 text-right font-mono-num text-slate-300">
                          {entry.highestLevel}/15
                        </td>
                        <td className="py-3.5 px-4 text-right font-mono-num font-bold text-[#F2C964]">
                          {formatMetricValue(getMetricValue(entry, metricTab), metricTab)}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )
      ) : (
        /* CLANS & WEEKLY CUP TAB */
        <div className="space-y-6">
          {clanError && (
            <div className="rounded-xl border border-rose-500/35 bg-rose-950/30 px-4 py-3 text-xs text-rose-200">
              {clanError}
            </div>
          )}

          {myClan ? (
            <section className="rounded-2xl bg-[#11203B] border border-[#E5B84B]/40 p-6 space-y-5">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div className="space-y-1">
                  <div className="flex items-center gap-2 text-xs text-cyan-300 font-mono-num font-semibold">
                    <span>[{myClan.tag}]</span>
                    <span aria-hidden="true">·</span>
                    <span>{currentWeek}</span>
                    <span aria-hidden="true">·</span>
                    <span>
                      {myClan.memberCount} {t.clanMembersLabel}
                    </span>
                  </div>
                  <h2 className="text-xl sm:text-2xl font-display font-bold text-white">
                    {myClan.name}
                  </h2>
                  {myClan.description && (
                    <p className="text-sm text-slate-300">{myClan.description}</p>
                  )}
                </div>

                <button
                  type="button"
                  disabled={clanBusy}
                  onClick={() => void handleLeaveClick()}
                  className="min-h-[42px] px-4 rounded-xl border border-white/15 bg-[#060D1C] text-xs font-medium text-slate-300 hover:text-rose-300 hover:border-rose-400/40 inline-flex items-center gap-1.5"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  {t.clanLeaveBtn}
                </button>
              </div>

              {/* Weekly Clan Reward Chest */}
              <div className="rounded-xl bg-[#060D1C]/80 border border-white/10 p-4 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <div className="text-sm font-bold text-white flex items-center gap-2">
                      <Gift className="w-4 h-4 text-[#F2C964]" />
                      {t.clanChestTitle}
                    </div>
                    <div className="text-xs text-slate-400 mt-0.5 font-mono-num">
                      {clanWeeklyPts.toLocaleString()} / {CLAN_CHEST_GOAL.toLocaleString()} {t.clanWeeklyPts} ({t.clanChestGoal})
                    </div>
                  </div>
                  <button
                    type="button"
                    disabled={!canClaimChest}
                    onClick={onClaimClanChest}
                    className={`min-h-[42px] px-4 rounded-xl text-xs font-bold transition-colors whitespace-nowrap ${
                      chestClaimedThisWeek
                        ? 'bg-emerald-950/40 border border-emerald-500/35 text-emerald-300 cursor-default'
                        : canClaimChest
                          ? 'bg-[#E5B84B] text-[#060D1C] hover:bg-[#F2C964]'
                          : 'bg-white/5 border border-white/10 text-slate-400 cursor-not-allowed'
                    }`}
                  >
                    {chestClaimedThisWeek ? t.clanChestClaimed : t.clanChestClaim}
                  </button>
                </div>
                <div className="h-2.5 rounded-full bg-white/10 overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-[#E5B84B] to-emerald-400 transition-all duration-300"
                    style={{ width: `${chestPct}%` }}
                  />
                </div>
              </div>
            </section>
          ) : (
            <section className="rounded-2xl bg-[#0E1A30] border border-[#E5B84B]/30 p-6 space-y-4">
              <div className="flex items-center gap-2 text-base font-display font-bold text-white">
                <PlusCircle className="w-5 h-5 text-[#F2C964]" />
                <span>{t.clanCreateBtn}</span>
              </div>
              <form onSubmit={(e) => void handleCreateSubmit(e)} className="grid grid-cols-1 md:grid-cols-12 gap-3">
                <input
                  type="text"
                  value={clanName}
                  onChange={(e) => setClanName(e.target.value.slice(0, 40))}
                  placeholder={t.clanNamePlaceholder}
                  required
                  className="md:col-span-5 min-h-[44px] rounded-xl bg-[#060D1C] border border-white/15 px-3.5 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-[#E5B84B]"
                />
                <input
                  type="text"
                  value={clanTag}
                  onChange={(e) =>
                    setClanTag(e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 5))
                  }
                  placeholder={t.clanTagPlaceholder}
                  required
                  className="md:col-span-2 min-h-[44px] rounded-xl bg-[#060D1C] border border-white/15 px-3.5 font-mono-num text-sm uppercase text-white placeholder:text-slate-500 focus:outline-none focus:border-[#E5B84B]"
                />
                <input
                  type="text"
                  value={clanDesc}
                  onChange={(e) => setClanDesc(e.target.value.slice(0, 140))}
                  placeholder={t.clanDescPlaceholder}
                  className="md:col-span-3 min-h-[44px] rounded-xl bg-[#060D1C] border border-white/15 px-3.5 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-[#E5B84B]"
                />
                <button
                  type="submit"
                  disabled={clanBusy || clanName.trim().length < 2 || clanTag.trim().length < 2}
                  className="md:col-span-2 min-h-[44px] rounded-xl bg-[#E5B84B] text-[#060D1C] font-bold text-sm hover:bg-[#F2C964] disabled:opacity-40 inline-flex items-center justify-center gap-1.5"
                >
                  {clanBusy ? <Loader2 className="w-4 h-4 animate-spin" /> : t.clanCreateBtn}
                </button>
              </form>
            </section>
          )}

          {/* Weekly Clan Cup Leaderboard */}
          <div className="rounded-2xl bg-[#0E1A30] border border-white/10 overflow-x-auto">
            <table className="w-full text-left border-collapse min-w-[560px]">
              <thead>
                <tr className="border-b border-white/10 text-xs text-slate-400">
                  <th className="py-3.5 px-4 font-medium">{t.rankCol}</th>
                  <th className="py-3.5 px-4 font-medium">{t.clanTitle}</th>
                  <th className="py-3.5 px-4 font-medium text-right">{t.clanMembersLabel}</th>
                  <th className="py-3.5 px-4 font-medium text-right">{t.clanWeeklyPts}</th>
                  <th className="py-3.5 px-4 font-medium text-right" />
                </tr>
              </thead>
              <tbody className="divide-y divide-white/8 text-sm">
                {clans.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="py-8 px-4 text-center text-slate-400 text-sm">
                      {t.clanSubtitle}
                    </td>
                  </tr>
                ) : (
                  clans.map((clan, idx) => {
                    const isMine = clan.clanId === profile.clanId;
                    return (
                      <tr key={clan.clanId} className={isMine ? 'bg-[#E5B84B]/10' : 'hover:bg-white/[0.02]'}>
                        <td className="py-3.5 px-4 font-mono-num font-bold text-[#F2C964]">
                          {String(idx + 1).padStart(2, '0')}
                        </td>
                        <td className="py-3.5 px-4">
                          <div className="font-semibold text-white">
                            <span className="font-mono-num text-cyan-300 mr-2">[{clan.tag}]</span>
                            {clan.name}
                          </div>
                          {clan.description && (
                            <div className="text-xs text-slate-400 truncate max-w-md">
                              {clan.description}
                            </div>
                          )}
                        </td>
                        <td className="py-3.5 px-4 text-right font-mono-num text-slate-300">
                          <span className="inline-flex items-center gap-1">
                            <Users className="w-3.5 h-3.5 text-slate-400" />
                            {clan.memberCount}
                          </span>
                        </td>
                        <td className="py-3.5 px-4 text-right font-mono-num font-bold text-[#F2C964]">
                          {clan.weeklyPoints.toLocaleString()}
                        </td>
                        <td className="py-3.5 px-4 text-right">
                          {isMine ? (
                            <span className="text-xs font-semibold text-emerald-300">{t.youLabel}</span>
                          ) : !profile.clanId ? (
                            <button
                              type="button"
                              disabled={clanBusy}
                              onClick={() => void handleJoinClick(clan)}
                              className="min-h-[36px] px-3.5 rounded-lg border border-[#E5B84B]/50 text-xs font-semibold text-[#F2C964] hover:bg-[#E5B84B] hover:text-[#060D1C] transition-colors"
                            >
                              {t.clanJoinBtn}
                            </button>
                          ) : null}
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Head-to-Head Rival Profile Comparison Modal */}
      {selectedRival && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4"
          onClick={() => setSelectedRival(null)}
        >
          <div
            className="w-full max-w-xl rounded-2xl bg-[#0E1A30] border border-[#E5B84B]/40 p-5 sm:p-6 space-y-5 max-h-[90vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3 pb-4 border-b border-white/10">
              <div className="flex items-center gap-3 min-w-0">
                <div
                  className={`w-12 h-12 rounded-full bg-[#060D1C] overflow-hidden flex items-center justify-center text-base font-bold text-[#F2C964] shrink-0 ${
                    AVATAR_FRAMES[selectedRival.equippedFrame ?? 'default'].ringClass
                  }`}
                >
                  <img
                    src={selectedRival.photoUrl || ASSETS.defaultAvatar}
                    alt={selectedRival.displayName}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="min-w-0">
                  <div className="text-xs text-[#F2C964] font-semibold flex items-center gap-1.5">
                    <Flame className="w-3.5 h-3.5" />
                    {hofCopy.rivalTitle}
                  </div>
                  <h3 className="font-display font-bold text-lg text-white truncate">
                    {selectedRival.clanTag ? `[${selectedRival.clanTag}] ` : ''}
                    {selectedRival.displayName}
                  </h3>
                  {selectedRival.battleCry && (
                    <p className="text-xs italic text-amber-200/90 truncate">
                      “{selectedRival.battleCry}”
                    </p>
                  )}
                </div>
              </div>
              <button
                type="button"
                onClick={() => setSelectedRival(null)}
                className="min-h-[38px] min-w-[38px] rounded-xl bg-[#060D1C] border border-white/10 text-slate-400 hover:text-white flex items-center justify-center shrink-0"
                aria-label={t.close}
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="flex items-center justify-between text-xs font-semibold px-1">
              <span className="text-sky-300">
                {hofCopy.youCol}: {profile.displayName}
              </span>
              <span className="text-[#F2C964]">
                {hofCopy.rivalCol}: {selectedRival.displayName}
              </span>
            </div>

            <div className="space-y-3">
              {(
                [
                  { key: 'bestScore', myVal: profile.bestScore, rivalVal: selectedRival.bestScore },
                  { key: 'pvpRating', myVal: profile.pvpRating, rivalVal: selectedRival.pvpRating },
                  { key: 'tournamentCups', myVal: profile.tournamentCups ?? 0, rivalVal: selectedRival.tournamentCups ?? 0 },
                  { key: 'summitBestScore', myVal: profile.summitBestScore ?? 0, rivalVal: selectedRival.summitBestScore ?? 0 },
                  { key: 'endlessBestStreak', myVal: profile.endlessBestStreak ?? 0, rivalVal: selectedRival.endlessBestStreak ?? 0 },
                  { key: 'blitzBestScore', myVal: profile.blitzBestScore ?? 0, rivalVal: selectedRival.blitzBestScore ?? 0 },
                  { key: 'royaleWins', myVal: profile.royaleWins ?? 0, rivalVal: selectedRival.royaleWins ?? 0 },
                ] as { key: HallOfFameMetric; myVal: number; rivalVal: number }[]
              ).map((row) => {
                const total = Math.max(1, row.myVal + row.rivalVal);
                const myPct = Math.round((row.myVal / total) * 100);
                const youLead = row.myVal >= row.rivalVal;
                return (
                  <div key={row.key} className="rounded-xl bg-[#060D1C] border border-white/10 p-3 space-y-1.5">
                    <div className="flex items-center justify-between text-xs">
                      <span className={`font-mono-num font-bold ${youLead ? 'text-emerald-300' : 'text-slate-300'}`}>
                        {formatMetricValue(row.myVal, row.key)}
                      </span>
                      <span className="text-slate-400 font-medium">{hofCopy.tabs[row.key]}</span>
                      <span className={`font-mono-num font-bold ${!youLead ? 'text-[#F2C964]' : 'text-slate-300'}`}>
                        {formatMetricValue(row.rivalVal, row.key)}
                      </span>
                    </div>
                    <div className="h-2 rounded-full bg-white/10 overflow-hidden flex">
                      <div
                        className="h-full bg-sky-400 transition-all"
                        style={{ width: `${row.myVal === 0 && row.rivalVal === 0 ? 50 : myPct}%` }}
                      />
                      <div className="h-full bg-[#E5B84B] flex-1" />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
