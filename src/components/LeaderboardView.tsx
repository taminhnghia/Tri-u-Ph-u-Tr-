import React, { useEffect, useState } from 'react';
import {
  Award,
  Cloud,
  Crown,
  Gift,
  Loader2,
  LogOut,
  PlusCircle,
  Shield,
  Trophy,
  Users,
} from 'lucide-react';
import {
  AVATAR_FRAMES,
  computePvpDivision,
  getCurrentWeekKey,
} from '../data/achievements.ts';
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
}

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
}) => {
  const t = TRANSLATIONS[lang];
  const [subTab, setSubTab] = useState<'global' | 'clans'>('global');
  const [entries, setEntries] = useState<LeaderboardEntryData[]>([]);
  const [clans, setClans] = useState<ClanData[]>([]);
  const [loading, setLoading] = useState(false);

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
    <div className="mx-auto max-w-6xl px-4 py-6 sm:py-8 space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-white/10">
        <div className="space-y-2">
          <h1 className="text-2xl sm:text-3xl font-display font-bold text-white">
            {subTab === 'global' ? t.leaderboardTitle : t.clanTitle}
          </h1>
          <p className="text-sm text-slate-400 max-w-2xl">
            {subTab === 'global' ? t.leaderboardSubtitle : t.clanSubtitle}
          </p>
        </div>

        {/* Clean Segmented Sub-Tab Switcher */}
        <div className="inline-flex rounded-xl bg-[#0E1A30] border border-white/10 p-1 self-start sm:self-auto">
          <button
            type="button"
            onClick={() => setSubTab('global')}
            className={`min-h-[40px] px-4 rounded-lg text-xs sm:text-sm font-semibold transition-colors inline-flex items-center gap-2 whitespace-nowrap ${
              subTab === 'global'
                ? 'bg-[#E5B84B] text-[#060D1C]'
                : 'text-slate-300 hover:text-white'
            }`}
          >
            <Trophy className="w-4 h-4" />
            {t.globalTabLabel}
          </button>
          <button
            type="button"
            onClick={() => setSubTab('clans')}
            className={`min-h-[40px] px-4 rounded-lg text-xs sm:text-sm font-semibold transition-colors inline-flex items-center gap-2 whitespace-nowrap ${
              subTab === 'clans'
                ? 'bg-[#E5B84B] text-[#060D1C]'
                : 'text-slate-300 hover:text-white'
            }`}
          >
            <Shield className="w-4 h-4" />
            {t.clanTabLabel}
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
            {/* Top 3 Highlight Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {entries.slice(0, 3).map((entry, idx) => {
                const frame = AVATAR_FRAMES[entry.equippedFrame ?? 'default'];
                const division = computePvpDivision(entry.pvpRating ?? 1000);
                return (
                  <div
                    key={entry.userId}
                    className={`rounded-2xl border p-5 space-y-3 ${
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
                        {entry.photoUrl ? (
                          <img
                            src={entry.photoUrl}
                            alt={entry.displayName}
                            referrerPolicy="no-referrer"
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          entry.displayName.slice(0, 1).toUpperCase()
                        )}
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
                          S-Lv.{entry.seasonLevel ?? 1} · {t.tiers[entry.rankTier]} · {t.pvpDivisions[division]} ({entry.pvpRating ?? 1000} RP)
                        </div>
                      </div>
                    </div>
                    <div className="pt-2 border-t border-white/8 flex items-center justify-between">
                      <span className="font-mono-num text-lg font-bold text-[#F2C964]">
                        {formatScore(entry.bestScore, lang)}
                      </span>
                      <span className="font-mono-num text-xs text-slate-400">
                        {t.questionLabel} {entry.highestLevel}/15
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Full Standings Table */}
            <div className="rounded-2xl bg-[#0E1A30] border border-white/10 overflow-x-auto">
              <table className="w-full text-left border-collapse min-w-[640px]">
                <thead>
                  <tr className="border-b border-white/10 text-xs text-slate-400">
                    <th className="py-3.5 px-4 font-medium">{t.rankCol}</th>
                    <th className="py-3.5 px-4 font-medium">{t.playerCol}</th>
                    <th className="py-3.5 px-4 font-medium">{t.tierCol}</th>
                    <th className="py-3.5 px-4 font-medium text-right">{t.rankedMatchTag}</th>
                    <th className="py-3.5 px-4 font-medium text-right">{t.blitzBestLabel}</th>
                    <th className="py-3.5 px-4 font-medium text-right">{t.levelCol}</th>
                    <th className="py-3.5 px-4 font-medium text-right">{t.scoreCol}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/8 text-sm">
                  {entries.map((entry, idx) => {
                    const isMe = entry.userId === currentUid;
                    const frame = AVATAR_FRAMES[entry.equippedFrame ?? 'default'];
                    const division = computePvpDivision(entry.pvpRating ?? 1000);
                    return (
                      <tr
                        key={entry.userId}
                        className={isMe ? 'bg-[#E5B84B]/10' : 'hover:bg-white/[0.02]'}
                      >
                        <td className="py-3.5 px-4 font-mono-num font-bold text-slate-300">
                          {String(idx + 1).padStart(2, '0')}
                        </td>
                        <td className="py-3.5 px-4">
                          <div className="flex items-center gap-3">
                            <div
                              className={`w-8 h-8 rounded-full bg-[#060D1C] overflow-hidden flex items-center justify-center text-xs font-bold text-[#F2C964] shrink-0 ${frame.ringClass}`}
                            >
                              {entry.photoUrl ? (
                                <img
                                  src={entry.photoUrl}
                                  alt={entry.displayName}
                                  referrerPolicy="no-referrer"
                                  className="w-full h-full object-cover"
                                />
                              ) : (
                                entry.displayName.slice(0, 1).toUpperCase()
                              )}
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
                              {(entry.equippedTitle && entry.equippedTitle !== 'none') || (entry.seasonLevel ?? 1) > 1 ? (
                                <div className="text-[11px] text-slate-400 truncate">
                                  {entry.equippedTitle && entry.equippedTitle !== 'none'
                                    ? `${PLAYER_TITLES[entry.equippedTitle].label[lang]} · `
                                    : ''}
                                  <span className="font-mono-num text-sky-300">S-Lv.{entry.seasonLevel ?? 1}</span>
                                </div>
                              ) : null}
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
                          {(entry.blitzBestScore ?? 0) > 0
                            ? `${entry.blitzBestScore.toLocaleString()} pts`
                            : '—'}
                        </td>
                        <td className="py-3.5 px-4 text-right font-mono-num text-slate-300">
                          {entry.highestLevel}/15
                        </td>
                        <td className="py-3.5 px-4 text-right font-mono-num font-bold text-[#F2C964]">
                          {formatScore(entry.bestScore, lang)}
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
    </div>
  );
};
