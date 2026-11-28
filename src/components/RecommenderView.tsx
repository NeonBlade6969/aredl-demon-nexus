import React, { useMemo, useState } from 'react';
import {
  CheckCircle2,
  Compass,
  Flame,
  Heart,
  Search,
  Sliders,
  Sparkles,
  Target,
  Trophy,
  Zap,
} from 'lucide-react';
import {
  DemonLevel,
  GoalPacing,
  LevelProgressEntry,
  NonExtremeTier,
  RecommendedResult,
  RecommenderInput,
} from '../types';
import {
  computeRecommendations,
  GAMEMODE_TAGS,
  GAMEPLAY_TAGS,
  LENGTH_TAGS,
} from '../utils/recommender';
import { CopyIdButton } from './CopyIdButton';

interface RecommenderViewProps {
  allLevels: DemonLevel[];
  loading: boolean;
  userEntries: Record<string, LevelProgressEntry>;
  onSelectLevel: (level: DemonLevel) => void;
  onQuickTag: (level: DemonLevel, status: LevelProgressEntry['status']) => void;
  onHardestUpdate?: (name: string, attempts: number) => void;
}

const PACING_OPTIONS: Array<{ value: GoalPacing; label: string; desc: string }> = [
  { value: 'comfort', label: 'Comfort', desc: 'Slightly easier, build consistency' },
  { value: 'slight_step', label: 'Slight Step-Up', desc: 'Smooth progression' },
  { value: 'new_hardest', label: 'New Hardest', desc: 'Meaningful skill push' },
  { value: 'big_jump', label: 'Big Jump', desc: 'Ambitious rank leap' },
];

const NON_EXTREME_TIERS: Array<'None' | NonExtremeTier> = [
  'None',
  'Easy Demon',
  'Medium Demon',
  'Hard Demon',
  'Insane Demon',
];

const AVOID_CANDIDATES = ['Chokepoints', 'Unbalanced', 'Memory', '2P', 'NONG', 'Circles', 'Learny'];

export const RecommenderView: React.FC<RecommenderViewProps> = ({
  allLevels,
  loading,
  userEntries,
  onSelectLevel,
  onQuickTag,
  onHardestUpdate,
}) => {
  const [input, setInput] = useState<RecommenderInput>({
    mode: 'extreme-classic',
    hardestType: 'aredl',
    hardestLevelId: null,
    hardestNonExtremeTier: 'Insane Demon',
    hardestAttempts: 4500,
    goalPacing: 'slight_step',
    targetNonExtremeTier: 'Any',
    desiredTags: ['Wave', 'Nerve Control'],
    avoidTags: [],
    minEnjoyment: 0,
    excludeTwoPlayer: true,
    excludeLegacy: false,
  });

  const [hardestQuery, setHardestQuery] = useState('');
  const [showDropdown, setShowDropdown] = useState(false);
  const [results, setResults] = useState<RecommendedResult[] | null>(null);

  const extremeLevels = useMemo(
    () =>
      allLevels.filter(
        (l) => l.category === 'extreme-classic' || l.category === 'extreme-platformer'
      ),
    [allLevels]
  );

  const selectedHardestLevel = useMemo(
    () => extremeLevels.find((l) => l.id === input.hardestLevelId) ?? null,
    [extremeLevels, input.hardestLevelId]
  );

  const filteredHardestOptions = useMemo(() => {
    const q = hardestQuery.trim().toLowerCase();
    if (!q) return extremeLevels.slice(0, 25);
    return extremeLevels
      .filter(
        (l) =>
          l.name.toLowerCase().includes(q) ||
          String(l.level_id).includes(q) ||
          (l.position !== null && String(l.position) === q)
      )
      .slice(0, 30);
  }, [extremeLevels, hardestQuery]);

  const toggleDesiredTag = (tag: string) => {
    setInput((prev) => ({
      ...prev,
      desiredTags: prev.desiredTags.includes(tag)
        ? prev.desiredTags.filter((t) => t !== tag)
        : [...prev.desiredTags, tag],
      avoidTags: prev.avoidTags.filter((t) => t !== tag),
    }));
  };

  const toggleAvoidTag = (tag: string) => {
    setInput((prev) => ({
      ...prev,
      avoidTags: prev.avoidTags.includes(tag)
        ? prev.avoidTags.filter((t) => t !== tag)
        : [...prev.avoidTags, tag],
      desiredTags: prev.desiredTags.filter((t) => t !== tag),
    }));
  };

  const handleFindRecommendations = (e: React.FormEvent) => {
    e.preventDefault();
    const computed = computeRecommendations(allLevels, input, userEntries);
    setResults(computed);
    if (onHardestUpdate) {
      const hName =
        input.hardestType === 'aredl' && selectedHardestLevel
          ? `${selectedHardestLevel.name} (#${selectedHardestLevel.position})`
          : input.hardestNonExtremeTier;
      onHardestUpdate(hName, input.hardestAttempts);
    }
  };

  const topOne = results && results.length > 0 ? results[0] : null;
  const runners = results && results.length > 1 ? results.slice(1) : [];

  return (
    <div className="space-y-8">
      <div className="glass-panel rounded-3xl p-6 sm:p-8">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full border border-rose-500/30 bg-rose-500/10 px-3 py-1 text-xs font-semibold text-rose-300">
              <Sparkles className="h-3.5 w-3.5" />
              Powered by AREDL Public API v2
            </div>
            <h1 className="mt-3 font-display text-2xl font-bold text-white sm:text-3xl">
              Find Your Next Demon
            </h1>
            <p className="mt-1 text-sm text-zinc-300">
              Enter your hardest demon, attempt count, and preferred gameplay mechanics to get tailored recommendations.
            </p>
          </div>
        </div>

        <form onSubmit={handleFindRecommendations} className="mt-6 space-y-6">
          <div className="grid gap-5 lg:grid-cols-2">
            <div className="rounded-2xl border border-rose-500/20 bg-black/30 p-4 sm:p-5">
              <div className="mb-3 flex items-center justify-between">
                <label className="flex items-center gap-2 text-sm font-semibold text-white">
                  <Trophy className="h-4 w-4 text-rose-400" />
                  Your Current Hardest Demon
                </label>
                <div className="flex rounded-lg border border-zinc-800 bg-zinc-950 p-0.5 text-xs">
                  <button
                    type="button"
                    onClick={() => setInput((p) => ({ ...p, hardestType: 'aredl' }))}
                    className={`rounded-md px-2.5 py-1 font-medium transition ${
                      input.hardestType === 'aredl'
                        ? 'bg-rose-600 text-white'
                        : 'text-zinc-400 hover:text-white'
                    }`}
                  >
                    Extreme (AREDL)
                  </button>
                  <button
                    type="button"
                    onClick={() => setInput((p) => ({ ...p, hardestType: 'non-extreme' }))}
                    className={`rounded-md px-2.5 py-1 font-medium transition ${
                      input.hardestType === 'non-extreme'
                        ? 'bg-purple-600 text-white'
                        : 'text-zinc-400 hover:text-white'
                    }`}
                  >
                    Non-Extreme
                  </button>
                </div>
              </div>

              {input.hardestType === 'aredl' ? (
                <div className="relative">
                  <div className="relative">
                    <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-zinc-500" />
                    <input
                      type="text"
                      value={
                        selectedHardestLevel && !showDropdown
                          ? `#${selectedHardestLevel.position} — ${selectedHardestLevel.name}`
                          : hardestQuery
                      }
                      onFocus={() => {
                        setShowDropdown(true);
                        if (selectedHardestLevel) setHardestQuery('');
                      }}
                      onChange={(e) => {
                        setHardestQuery(e.target.value);
                        setShowDropdown(true);
                      }}
                      placeholder={
                        loading
                          ? 'Loading AREDL levels...'
                          : 'Search hardest extreme (e.g. Bloodbath, Cataclysm, #500)...'
                      }
                      className="w-full rounded-xl border border-zinc-800 bg-zinc-950/90 py-2 pl-9 pr-3 text-sm text-white placeholder-zinc-500 focus:border-rose-500 focus:outline-none"
                    />
                  </div>

                  {showDropdown && (
                    <div className="absolute z-30 mt-1.5 max-h-60 w-full overflow-y-auto rounded-xl border border-purple-500/30 bg-[#12091c] p-1 shadow-2xl">
                      {filteredHardestOptions.length === 0 ? (
                        <div className="px-3 py-2 text-xs text-zinc-500">
                          No matching extreme demons found.
                        </div>
                      ) : (
                        filteredHardestOptions.map((lvl) => (
                          <button
                            key={`${lvl.category}:${lvl.id}`}
                            type="button"
                            onClick={() => {
                              setInput((p) => ({ ...p, hardestLevelId: lvl.id }));
                              setHardestQuery(lvl.name);
                              setShowDropdown(false);
                            }}
                            className="flex w-full items-center justify-between rounded-lg px-3 py-2 text-left text-xs transition hover:bg-rose-500/20"
                          >
                            <span className="font-medium text-white">
                              <span className="mr-2 font-mono text-rose-400">
                                #{lvl.position}
                              </span>
                              {lvl.name}
                            </span>
                            <span className="text-[11px] text-zinc-400">
                              {lvl.category === 'extreme-platformer' ? 'Plat' : 'Classic'}
                            </span>
                          </button>
                        ))
                      )}
                    </div>
                  )}
                </div>
              ) : (
                <div className="flex flex-wrap gap-2">
                  {NON_EXTREME_TIERS.map((tier) => (
                    <button
                      key={tier}
                      type="button"
                      onClick={() =>
                        setInput((p) => ({ ...p, hardestNonExtremeTier: tier }))
                      }
                      className={`rounded-xl border px-3 py-1.5 text-xs font-medium transition ${
                        input.hardestNonExtremeTier === tier
                          ? 'border-purple-400 bg-purple-600/30 text-white'
                          : 'border-zinc-800 bg-zinc-950/70 text-zinc-400 hover:border-zinc-700 hover:text-zinc-200'
                      }`}
                    >
                      {tier}
                    </button>
                  ))}
                </div>
              )}

              <div className="mt-4">
                <div className="mb-2 flex items-center justify-between text-xs">
                  <label className="font-medium text-zinc-300">
                    How many attempts did it take you to beat?
                  </label>
                  <span className="font-mono font-bold text-rose-300">
                    {input.hardestAttempts.toLocaleString()} atts
                  </span>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <input
                    type="number"
                    min={1}
                    max={500000}
                    value={input.hardestAttempts}
                    onChange={(e) =>
                      setInput((p) => ({
                        ...p,
                        hardestAttempts: Math.max(1, Number(e.target.value) || 1),
                      }))
                    }
                    className="w-28 rounded-xl border border-zinc-800 bg-zinc-950/90 px-3 py-1.5 font-mono text-xs text-white focus:border-rose-500 focus:outline-none"
                  />
                  {[1000, 3000, 7500, 15000, 30000].map((preset) => (
                    <button
                      key={preset}
                      type="button"
                      onClick={() => setInput((p) => ({ ...p, hardestAttempts: preset }))}
                      className={`rounded-lg border px-2.5 py-1 font-mono text-[11px] transition ${
                        input.hardestAttempts === preset
                          ? 'border-rose-400 bg-rose-500/20 text-rose-200'
                          : 'border-zinc-800 bg-zinc-950/60 text-zinc-400 hover:text-white'
                      }`}
                    >
                      {preset.toLocaleString()}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="rounded-2xl border border-purple-500/20 bg-black/30 p-4 sm:p-5">
              <label className="mb-3 flex items-center gap-2 text-sm font-semibold text-white">
                <Target className="h-4 w-4 text-purple-400" />
                Target Demon Type &amp; Pacing
              </label>

              <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                {[
                  { id: 'extreme-classic', label: 'Extreme (Classic)' },
                  { id: 'extreme-platformer', label: 'Extreme (Plat)' },
                  { id: 'non-extreme', label: 'Easy–Insane' },
                  { id: 'any', label: 'All Demons' },
                ].map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() =>
                      setInput((p) => ({
                        ...p,
                        mode: m.id as RecommenderInput['mode'],
                      }))
                    }
                    className={`rounded-xl border px-2.5 py-2 text-xs font-medium transition ${
                      input.mode === m.id
                        ? 'border-rose-400 bg-gradient-to-r from-rose-600/30 to-purple-600/30 text-white'
                        : 'border-zinc-800 bg-zinc-950/70 text-zinc-400 hover:text-white'
                    }`}
                  >
                    {m.label}
                  </button>
                ))}
              </div>

              {input.mode === 'non-extreme' && (
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {(['Any', 'Easy Demon', 'Medium Demon', 'Hard Demon', 'Insane Demon'] as const).map(
                    (tier) => (
                      <button
                        key={tier}
                        type="button"
                        onClick={() =>
                          setInput((p) => ({ ...p, targetNonExtremeTier: tier }))
                        }
                        className={`rounded-lg border px-2.5 py-1 text-[11px] font-medium transition ${
                          input.targetNonExtremeTier === tier
                            ? 'border-purple-400 bg-purple-600/30 text-white'
                            : 'border-zinc-800 bg-zinc-950/60 text-zinc-400 hover:text-white'
                        }`}
                      >
                        {tier}
                      </button>
                    )
                  )}
                </div>
              )}

              <div className="mt-4 grid grid-cols-2 gap-2">
                {PACING_OPTIONS.map((opt) => (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => setInput((p) => ({ ...p, goalPacing: opt.value }))}
                    className={`rounded-xl border p-2.5 text-left transition ${
                      input.goalPacing === opt.value
                        ? 'border-purple-400 bg-purple-600/25 text-white'
                        : 'border-zinc-800 bg-zinc-950/60 text-zinc-400 hover:border-zinc-700 hover:text-zinc-200'
                    }`}
                  >
                    <div className="text-xs font-semibold">{opt.label}</div>
                    <div className="text-[11px] text-zinc-400">{opt.desc}</div>
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-purple-500/20 bg-black/30 p-4 sm:p-5 space-y-4">
            <div className="flex items-center gap-2 text-sm font-semibold text-white">
              <Sliders className="h-4 w-4 text-rose-400" />
              What Gameplay &amp; Mechanics Do You Want?
            </div>

            <div>
              <div className="mb-2 text-xs font-medium text-zinc-400">
                Gamemodes &amp; Duals
              </div>
              <div className="flex flex-wrap gap-1.5">
                {GAMEMODE_TAGS.map((tag) => {
                  const active = input.desiredTags.includes(tag);
                  return (
                    <button
                      key={tag}
                      type="button"
                      onClick={() => toggleDesiredTag(tag)}
                      className={`rounded-xl border px-3 py-1.5 text-xs font-medium transition ${
                        active
                          ? 'border-rose-400 bg-rose-600/30 text-rose-100 shadow-sm shadow-rose-900/40'
                          : 'border-zinc-800 bg-zinc-950/70 text-zinc-400 hover:border-zinc-600 hover:text-zinc-200'
                      }`}
                    >
                      {tag}
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <div className="mb-2 text-xs font-medium text-zinc-400">
                Skill &amp; Additional Traits (Nerve Control, High CPS, Flow, Timings...)
              </div>
              <div className="flex flex-wrap gap-1.5">
                {GAMEPLAY_TAGS.map((tag) => {
                  const active = input.desiredTags.includes(tag);
                  return (
                    <button
                      key={tag}
                      type="button"
                      onClick={() => toggleDesiredTag(tag)}
                      className={`rounded-xl border px-3 py-1.5 text-xs font-medium transition ${
                        active
                          ? 'border-purple-400 bg-purple-600/35 text-purple-100 shadow-sm shadow-purple-900/40'
                          : 'border-zinc-800 bg-zinc-950/70 text-zinc-400 hover:border-zinc-600 hover:text-zinc-200'
                      }`}
                    >
                      {tag}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <div className="mb-2 text-xs font-medium text-zinc-400">Level Length</div>
                <div className="flex flex-wrap gap-1.5">
                  {LENGTH_TAGS.map((tag) => {
                    const active = input.desiredTags.includes(tag);
                    return (
                      <button
                        key={tag}
                        type="button"
                        onClick={() => toggleDesiredTag(tag)}
                        className={`rounded-xl border px-3 py-1 text-xs font-medium transition ${
                          active
                            ? 'border-rose-400 bg-rose-600/30 text-white'
                            : 'border-zinc-800 bg-zinc-950/70 text-zinc-400 hover:text-white'
                        }`}
                      >
                        {tag}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <div className="mb-2 text-xs font-medium text-zinc-400">
                  Avoid / Exclude Tags
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {AVOID_CANDIDATES.map((tag) => {
                    const active = input.avoidTags.includes(tag);
                    return (
                      <button
                        key={tag}
                        type="button"
                        onClick={() => toggleAvoidTag(tag)}
                        className={`rounded-xl border px-2.5 py-1 text-xs font-medium transition ${
                          active
                            ? 'border-red-500 bg-red-950/70 text-red-200'
                            : 'border-zinc-800 bg-zinc-950/70 text-zinc-400 hover:text-white'
                        }`}
                      >
                        {active ? `✕ ${tag}` : tag}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-4 border-t border-zinc-800/80 pt-4">
              <div className="flex flex-wrap items-center gap-4 text-xs text-zinc-300">
                <label className="inline-flex cursor-pointer items-center gap-2">
                  <input
                    type="checkbox"
                    checked={input.excludeTwoPlayer}
                    onChange={(e) =>
                      setInput((p) => ({ ...p, excludeTwoPlayer: e.target.checked }))
                    }
                    className="rounded accent-rose-500"
                  />
                  Exclude 2-Player levels
                </label>
                <label className="inline-flex cursor-pointer items-center gap-2">
                  <input
                    type="checkbox"
                    checked={input.excludeLegacy}
                    onChange={(e) =>
                      setInput((p) => ({ ...p, excludeLegacy: e.target.checked }))
                    }
                    className="rounded accent-purple-500"
                  />
                  Main List only (no Legacy)
                </label>
              </div>

              <div className="flex items-center gap-3 text-xs">
                <span className="text-zinc-400">
                  Min EDEL Enjoyment:{' '}
                  <strong className="font-mono text-purple-300">
                    {input.minEnjoyment}%
                  </strong>
                </span>
                <input
                  type="range"
                  min={0}
                  max={90}
                  step={5}
                  value={input.minEnjoyment}
                  onChange={(e) =>
                    setInput((p) => ({ ...p, minEnjoyment: Number(e.target.value) }))
                  }
                  className="w-28 accent-purple-500"
                />
              </div>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="flex w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-rose-600 via-fuchsia-600 to-purple-600 px-6 py-3.5 font-display text-base font-bold text-white shadow-xl shadow-rose-950/50 transition hover:from-rose-500 hover:via-fuchsia-500 hover:to-purple-500 disabled:opacity-50"
          >
            <Zap className="h-5 w-5" />
            {loading ? 'Loading AREDL Database...' : 'Generate Demon Recommendations'}
          </button>
        </form>
      </div>

      {results && (
        <div className="space-y-6">
          {topOne ? (
            <>
              <div
                onClick={() => onSelectLevel(topOne.level)}
                className="group cursor-pointer rounded-3xl border border-rose-500/40 bg-gradient-to-br from-[#230b1d] via-[#150922] to-[#1a0b2e] p-6 sm:p-8 shadow-2xl shadow-rose-950/40 transition hover:border-rose-400/70"
              >
                <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
                  <div className="space-y-3">
                    <div className="flex flex-wrap items-center gap-2.5">
                      <span className="inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-rose-500 to-purple-500 px-3.5 py-1 text-xs font-extrabold uppercase tracking-wider text-white shadow-lg">
                        <Flame className="h-3.5 w-3.5" />
                        TOP 1 Recommended For You
                      </span>
                      <span className="rounded-full border border-emerald-400/40 bg-emerald-500/15 px-3 py-1 font-mono text-xs font-bold text-emerald-300">
                        {topOne.score}% Match
                      </span>
                      {topOne.level.position !== null ? (
                        <span className="rounded-full border border-rose-400/30 bg-rose-500/10 px-3 py-1 font-mono text-xs font-semibold text-rose-200">
                          #{topOne.level.position} AREDL
                        </span>
                      ) : (
                        <span className="rounded-full border border-purple-400/30 bg-purple-500/15 px-3 py-1 text-xs font-semibold text-purple-200">
                          {topOne.level.difficultyLabel}
                        </span>
                      )}
                    </div>

                    <h2 className="font-display text-3xl font-extrabold text-white group-hover:text-rose-200 transition sm:text-4xl">
                      {topOne.level.name}
                    </h2>

                    <p className="max-w-2xl text-sm leading-relaxed text-zinc-300">
                      {topOne.level.description ||
                        'Click to inspect full level details, creator credits, and verification video.'}
                    </p>

                    <div className="flex flex-wrap gap-2 pt-1">
                      {topOne.matchReasons.map((reason, idx) => (
                        <span
                          key={idx}
                          className="rounded-lg border border-purple-500/25 bg-black/35 px-2.5 py-1 text-xs text-purple-200"
                        >
                          ✦ {reason}
                        </span>
                      ))}
                    </div>

                    <div className="flex flex-wrap gap-1.5 pt-1">
                      {topOne.level.tags.slice(0, 8).map((tag) => (
                        <span
                          key={tag}
                          className={`rounded-lg px-2.5 py-1 text-[11px] font-medium ${
                            topOne.matchedTags.includes(tag)
                              ? 'border border-rose-400/50 bg-rose-500/20 text-rose-100'
                              : 'border border-zinc-800 bg-zinc-900/70 text-zinc-400'
                          }`}
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="flex shrink-0 flex-col items-start gap-2.5 lg:items-end">
                    <CopyIdButton levelId={topOne.level.level_id} />
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onQuickTag(topOne.level, 'in_progress');
                        }}
                        className="inline-flex items-center gap-1 rounded-lg border border-amber-500/30 bg-amber-500/10 px-2.5 py-1.5 text-xs font-medium text-amber-200 hover:bg-amber-500/25"
                      >
                        <Compass className="h-3.5 w-3.5" />
                        In Progress
                      </button>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onQuickTag(topOne.level, 'beaten');
                        }}
                        className="inline-flex items-center gap-1 rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-1.5 text-xs font-medium text-emerald-200 hover:bg-emerald-500/25"
                      >
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        Beaten
                      </button>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onQuickTag(topOne.level, 'wishlist');
                        }}
                        className="inline-flex items-center gap-1 rounded-lg border border-purple-500/30 bg-purple-500/10 px-2.5 py-1.5 text-xs font-medium text-purple-200 hover:bg-purple-500/25"
                      >
                        <Heart className="h-3.5 w-3.5" />
                        Wishlist
                      </button>
                    </div>
                    <span className="mt-1 text-xs font-medium text-rose-300 group-hover:underline">
                      Click card to view full level details →
                    </span>
                  </div>
                </div>
              </div>

              {runners.length > 0 && (
                <div>
                  <h3 className="mb-3 font-display text-lg font-bold text-white">
                    More Strong Matches
                  </h3>
                  <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                    {runners.map((res, idx) => (
                      <div
                        key={`${res.level.category}:${res.level.id}`}
                        onClick={() => onSelectLevel(res.level)}
                        className="glass-panel-purple group flex cursor-pointer flex-col justify-between rounded-2xl p-5 transition hover:border-rose-400/50"
                      >
                        <div>
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-mono text-xs font-bold text-purple-300">
                              #{idx + 2} Pick • {res.score}% Match
                            </span>
                            <span className="font-mono text-xs text-rose-300">
                              {res.level.position !== null
                                ? `#${res.level.position}`
                                : res.level.difficultyLabel}
                            </span>
                          </div>
                          <h4 className="mt-2 font-display text-lg font-bold text-white group-hover:text-rose-200">
                            {res.level.name}
                          </h4>
                          <p className="mt-1 line-clamp-2 text-xs text-zinc-400">
                            {res.pacingNote}
                            {res.level.edel_enjoyment !== null
                              ? ` • EDEL ${res.level.edel_enjoyment}/100`
                              : ''}
                          </p>
                          <div className="mt-3 flex flex-wrap gap-1.5">
                            {res.level.tags.slice(0, 5).map((tag) => (
                              <span
                                key={tag}
                                className={`rounded-md px-2 py-0.5 text-[11px] ${
                                  res.matchedTags.includes(tag)
                                    ? 'bg-rose-500/20 text-rose-200 border border-rose-500/30'
                                    : 'bg-zinc-900/80 text-zinc-400'
                                }`}
                              >
                                {tag}
                              </span>
                            ))}
                          </div>
                        </div>

                        <div className="mt-4 flex items-center justify-between border-t border-zinc-800/70 pt-3">
                          <CopyIdButton levelId={res.level.level_id} compact />
                          <span className="text-xs font-medium text-purple-300 group-hover:text-rose-300">
                            Inspect →
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </>
          ) : (
            <div className="glass-panel rounded-2xl p-8 text-center text-sm text-zinc-300">
              No levels matched your exact filters. Try relaxing your Avoid Tags or minimum enjoyment.
            </div>
          )}
        </div>
      )}
    </div>
  );
};
