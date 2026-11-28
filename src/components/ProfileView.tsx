import React, { useMemo, useState } from 'react';
import {
  Award,
  CheckCircle2,
  Compass,
  Cookie,
  Download,
  Flame,
  Heart,
  Trash2,
  Trophy,
  User,
} from 'lucide-react';
import { DemonLevel, LevelProgressEntry, UserProfile } from '../types';
import { CookieConsentState } from '../utils/cookies';
import { CopyIdButton } from './CopyIdButton';

interface ProfileViewProps {
  profile: UserProfile;
  allLevels: DemonLevel[];
  consent: CookieConsentState;
  onAcceptCookies: () => void;
  onUpdateUsername: (name: string) => void;
  onClearProfile: () => void;
  onSelectLevel: (level: DemonLevel) => void;
}

export const ProfileView: React.FC<ProfileViewProps> = ({
  profile,
  allLevels,
  consent,
  onAcceptCookies,
  onUpdateUsername,
  onClearProfile,
  onSelectLevel,
}) => {
  const [filterTab, setFilterTab] = useState<'beaten' | 'in_progress' | 'wishlist' | 'all'>(
    'beaten'
  );
  const [editingName, setEditingName] = useState(profile.username);

  const entriesList = useMemo(
    () =>
      Object.values(profile.entries)
        .filter((e) => e.status !== 'not_started')
        .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt)),
    [profile.entries]
  );

  const beaten = useMemo(
    () => entriesList.filter((e) => e.status === 'beaten'),
    [entriesList]
  );
  const inProgress = useMemo(
    () => entriesList.filter((e) => e.status === 'in_progress'),
    [entriesList]
  );
  const wishlist = useMemo(
    () => entriesList.filter((e) => e.status === 'wishlist'),
    [entriesList]
  );

  const totalPoints = useMemo(
    () => beaten.reduce((sum, e) => sum + (e.points || 0), 0),
    [beaten]
  );

  const totalAttempts = useMemo(
    () => entriesList.reduce((sum, e) => sum + (e.attempts || 0), 0),
    [entriesList]
  );

  const avgEnjoyment = useMemo(() => {
    const rated = entriesList.filter((e) => typeof e.personalEnjoyment === 'number');
    if (rated.length === 0) return null;
    const sum = rated.reduce((s, e) => s + (e.personalEnjoyment || 0), 0);
    return (sum / rated.length).toFixed(1);
  }, [entriesList]);

  const hardestBeaten = useMemo(() => {
    const ranked = beaten
      .filter((e) => e.position !== null)
      .sort((a, b) => (a.position ?? 99999) - (b.position ?? 99999));
    if (ranked.length > 0) return `#${ranked[0].position} ${ranked[0].name}`;
    if (profile.hardestName) return profile.hardestName;
    if (beaten.length > 0) return beaten[0].name;
    return 'Not set yet';
  }, [beaten, profile.hardestName]);

  const topTags = useMemo(() => {
    const counts: Record<string, number> = {};
    [...beaten, ...inProgress].forEach((e) => {
      (e.tags || []).forEach((t) => {
        counts[t] = (counts[t] || 0) + 1;
      });
    });
    return Object.entries(counts)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 6);
  }, [beaten, inProgress]);

  const displayedEntries = useMemo(() => {
    if (filterTab === 'beaten') return beaten;
    if (filterTab === 'in_progress') return inProgress;
    if (filterTab === 'wishlist') return wishlist;
    return entriesList;
  }, [filterTab, beaten, inProgress, wishlist, entriesList]);

  const handleOpenEntry = (entry: LevelProgressEntry) => {
    const found = allLevels.find(
      (l) => l.id === entry.id && l.category === entry.category
    );
    if (found) {
      onSelectLevel(found);
      return;
    }
    onSelectLevel({
      id: entry.id,
      name: entry.name,
      position: entry.position,
      points: entry.points,
      status: entry.category === 'non-extreme' ? 'NonExtreme' : 'MainList',
      level_id: entry.level_id,
      two_player: false,
      tags: entry.tags,
      description: null,
      song: null,
      edel_enjoyment: null,
      gddl_tier: null,
      nlw_tier: null,
      category: entry.category,
      difficultyLabel: entry.difficultyLabel,
    });
  };

  const handleExport = () => {
    const blob = new Blob([JSON.stringify(profile, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `aredl-profile-${profile.username}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      {consent !== 'accepted' && (
        <div className="flex flex-col gap-3 rounded-2xl border border-amber-500/40 bg-amber-950/30 p-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3 text-xs text-amber-200 sm:text-sm">
            <Cookie className="h-5 w-5 shrink-0 text-amber-400" />
            <span>
              Cookies are currently disabled. Your stats are only kept for this session and will reset on refresh.
            </span>
          </div>
          <button
            type="button"
            onClick={onAcceptCookies}
            className="shrink-0 rounded-xl bg-gradient-to-r from-rose-600 to-purple-600 px-4 py-2 text-xs font-semibold text-white"
          >
            Enable Cookie Storage
          </button>
        </div>
      )}

      <div className="glass-panel rounded-3xl p-6 sm:p-8">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-4">
            <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-rose-600 to-purple-700 text-white shadow-lg shadow-rose-950/50">
              <User className="h-8 w-8" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  value={editingName}
                  onChange={(e) => setEditingName(e.target.value)}
                  onBlur={() => onUpdateUsername(editingName.trim() || 'DemonSlayer')}
                  className="bg-transparent font-display text-2xl font-bold text-white border-b border-transparent focus:border-rose-500 focus:outline-none"
                />
              </div>
              <p className="mt-1 text-xs text-zinc-400">
                Hardest: <span className="text-rose-300 font-semibold">{hardestBeaten}</span>
                {consent === 'accepted' && (
                  <span className="ml-2 rounded-full bg-emerald-500/15 px-2 py-0.5 text-[10px] text-emerald-300">
                    Saved in Cookies
                  </span>
                )}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={handleExport}
              className="inline-flex items-center gap-1.5 rounded-xl border border-purple-500/30 bg-purple-950/40 px-3.5 py-2 text-xs font-medium text-purple-200 hover:border-purple-400 hover:text-white"
            >
              <Download className="h-3.5 w-3.5" />
              Export JSON
            </button>
            <button
              type="button"
              onClick={onClearProfile}
              className="inline-flex items-center gap-1.5 rounded-xl border border-rose-500/30 bg-rose-950/30 px-3.5 py-2 text-xs font-medium text-rose-200 hover:bg-rose-900/40"
            >
              <Trash2 className="h-3.5 w-3.5" />
              Clear Data
            </button>
          </div>
        </div>

        <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
          <div className="rounded-2xl border border-emerald-500/20 bg-black/35 p-3.5">
            <div className="flex items-center gap-1.5 text-xs text-zinc-400">
              <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />
              Beaten
            </div>
            <div className="mt-1 font-mono text-2xl font-bold text-emerald-300">
              {beaten.length}
            </div>
          </div>

          <div className="rounded-2xl border border-amber-500/20 bg-black/35 p-3.5">
            <div className="flex items-center gap-1.5 text-xs text-zinc-400">
              <Compass className="h-3.5 w-3.5 text-amber-400" />
              In Progress
            </div>
            <div className="mt-1 font-mono text-2xl font-bold text-amber-300">
              {inProgress.length}
            </div>
          </div>

          <div className="rounded-2xl border border-purple-500/20 bg-black/35 p-3.5">
            <div className="flex items-center gap-1.5 text-xs text-zinc-400">
              <Heart className="h-3.5 w-3.5 text-purple-400" />
              Wishlist
            </div>
            <div className="mt-1 font-mono text-2xl font-bold text-purple-300">
              {wishlist.length}
            </div>
          </div>

          <div className="rounded-2xl border border-rose-500/20 bg-black/35 p-3.5">
            <div className="flex items-center gap-1.5 text-xs text-zinc-400">
              <Trophy className="h-3.5 w-3.5 text-rose-400" />
              AREDL Points
            </div>
            <div className="mt-1 font-mono text-2xl font-bold text-rose-300">
              {totalPoints.toLocaleString()}
            </div>
          </div>

          <div className="rounded-2xl border border-purple-500/20 bg-black/35 p-3.5">
            <div className="flex items-center gap-1.5 text-xs text-zinc-400">
              <Flame className="h-3.5 w-3.5 text-rose-400" />
              Logged Atts
            </div>
            <div className="mt-1 font-mono text-2xl font-bold text-white">
              {totalAttempts.toLocaleString()}
            </div>
          </div>

          <div className="rounded-2xl border border-rose-500/20 bg-black/35 p-3.5">
            <div className="flex items-center gap-1.5 text-xs text-zinc-400">
              <Award className="h-3.5 w-3.5 text-purple-400" />
              Avg Enjoyment
            </div>
            <div className="mt-1 font-mono text-2xl font-bold text-purple-200">
              {avgEnjoyment ? `${avgEnjoyment}/10` : '—'}
            </div>
          </div>
        </div>

        {topTags.length > 0 && (
          <div className="mt-5 border-t border-zinc-800/80 pt-4">
            <div className="mb-2 text-xs font-medium text-zinc-400">
              Your Most-Played Gameplay Styles
            </div>
            <div className="flex flex-wrap gap-2">
              {topTags.map(([tag, count]) => (
                <span
                  key={tag}
                  className="rounded-xl border border-purple-500/30 bg-purple-950/40 px-3 py-1 text-xs text-purple-200"
                >
                  {tag} <span className="ml-1 font-mono text-rose-300">×{count}</span>
                </span>
              ))}
            </div>
          </div>
        )}
      </div>

      <div className="space-y-4">
        <div className="flex flex-wrap gap-2">
          {[
            { id: 'beaten', label: `Beaten (${beaten.length})` },
            { id: 'in_progress', label: `In Progress (${inProgress.length})` },
            { id: 'wishlist', label: `Wishlist (${wishlist.length})` },
            { id: 'all', label: `All Tagged (${entriesList.length})` },
          ].map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setFilterTab(t.id as typeof filterTab)}
              className={`rounded-xl border px-4 py-2 text-xs font-semibold transition ${
                filterTab === t.id
                  ? 'border-rose-400 bg-gradient-to-r from-rose-600/40 to-purple-600/40 text-white'
                  : 'border-zinc-800 bg-zinc-950/70 text-zinc-400 hover:text-white'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        {displayedEntries.length === 0 ? (
          <div className="glass-panel rounded-2xl p-8 text-center text-sm text-zinc-400">
            No levels tagged in this category yet. Click any demon from the Recommender or Demonlist to tag your progress!
          </div>
        ) : (
          <div className="grid gap-3 sm:grid-cols-2">
            {displayedEntries.map((entry) => (
              <div
                key={entry.levelKey}
                onClick={() => handleOpenEntry(entry)}
                className="glass-panel-purple group flex cursor-pointer items-center justify-between gap-3 rounded-2xl p-4 transition hover:border-rose-400/50"
              >
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-xs font-bold text-rose-300">
                      {entry.position !== null ? `#${entry.position}` : entry.difficultyLabel}
                    </span>
                    <h4 className="font-display text-base font-bold text-white group-hover:text-rose-200">
                      {entry.name}
                    </h4>
                  </div>
                  <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-zinc-400">
                    <span className="font-mono text-amber-300">{entry.percent}%</span>
                    {entry.bestRun && <span>• Run: {entry.bestRun}</span>}
                    {entry.attempts && (
                      <span>• {entry.attempts.toLocaleString()} atts</span>
                    )}
                    {entry.personalEnjoyment && (
                      <span>• {entry.personalEnjoyment}/10</span>
                    )}
                  </div>
                </div>
                <CopyIdButton levelId={entry.level_id} compact />
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
