import React, { useEffect, useState } from 'react';
import {
  ArrowLeft,
  Award,
  Bookmark,
  CheckCircle2,
  ExternalLink,
  Flame,
  Gauge,
  Music,
  Play,
  Sparkles,
  Tag,
  Trophy,
  Users,
} from 'lucide-react';
import { fetchAredlLevelDetail } from '../api/aredl';
import {
  AredlLevelDetail,
  DemonLevel,
  LevelProgressEntry,
  ProgressStatus,
} from '../types';
import { CopyIdButton } from './CopyIdButton';

interface LevelDetailViewProps {
  level: DemonLevel;
  backLabel: string;
  onBack: () => void;
  existingEntry?: LevelProgressEntry;
  onSaveProgress: (level: DemonLevel, update: Partial<LevelProgressEntry>) => void;
}

const STATUS_OPTIONS: Array<{ value: ProgressStatus; label: string; activeClass: string }> = [
  {
    value: 'not_started',
    label: 'Not Started',
    activeClass: 'bg-zinc-700/60 border-zinc-400 text-white',
  },
  {
    value: 'wishlist',
    label: 'Wishlist',
    activeClass: 'bg-purple-600/30 border-purple-400 text-purple-200',
  },
  {
    value: 'in_progress',
    label: 'In Progress',
    activeClass: 'bg-amber-500/25 border-amber-400 text-amber-200',
  },
  {
    value: 'beaten',
    label: 'Beaten',
    activeClass: 'bg-emerald-500/25 border-emerald-400 text-emerald-200',
  },
  {
    value: 'dropped',
    label: 'Dropped',
    activeClass: 'bg-rose-500/20 border-rose-400 text-rose-200',
  },
];

export const LevelDetailView: React.FC<LevelDetailViewProps> = ({
  level,
  backLabel,
  onBack,
  existingEntry,
  onSaveProgress,
}) => {
  const [detail, setDetail] = useState<AredlLevelDetail>(level);
  const [loading, setLoading] = useState(level.category !== 'non-extreme');

  const [status, setStatus] = useState<ProgressStatus>(
    existingEntry?.status ?? 'not_started'
  );
  const [percent, setPercent] = useState<number>(existingEntry?.percent ?? 0);
  const [bestRun, setBestRun] = useState<string>(existingEntry?.bestRun ?? '');
  const [attempts, setAttempts] = useState<string>(
    existingEntry?.attempts ? String(existingEntry.attempts) : ''
  );
  const [personalEnjoyment, setPersonalEnjoyment] = useState<number>(
    existingEntry?.personalEnjoyment ?? 8
  );
  const [savedFeedback, setSavedFeedback] = useState(false);

  useEffect(() => {
    let active = true;
    setLoading(level.category !== 'non-extreme');
    fetchAredlLevelDetail(level)
      .then((res) => {
        if (active) {
          setDetail(res);
          setLoading(false);
        }
      })
      .catch(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [level]);

  useEffect(() => {
    setStatus(existingEntry?.status ?? 'not_started');
    setPercent(existingEntry?.percent ?? 0);
    setBestRun(existingEntry?.bestRun ?? '');
    setAttempts(existingEntry?.attempts ? String(existingEntry.attempts) : '');
    setPersonalEnjoyment(existingEntry?.personalEnjoyment ?? 8);
  }, [existingEntry, level.id]);

  const handleSave = (nextStatus?: ProgressStatus, nextPercent?: number) => {
    const finalStatus = nextStatus ?? status;
    const finalPercent =
      finalStatus === 'beaten' ? 100 : (nextPercent ?? percent);

    if (nextStatus) setStatus(nextStatus);
    if (finalStatus === 'beaten') setPercent(100);

    onSaveProgress(detail, {
      status: finalStatus,
      percent: finalPercent,
      bestRun: bestRun.trim() || undefined,
      attempts: attempts ? Number(attempts) : undefined,
      personalEnjoyment,
    });
    setSavedFeedback(true);
    setTimeout(() => setSavedFeedback(false), 1800);
  };

  const verificationVideo = detail.verifications?.find((v) => v.video_url)?.video_url;
  const aredlUrl =
    detail.category === 'extreme-platformer'
      ? `https://aredl.net/list/${detail.level_id}`
      : detail.category === 'extreme-classic'
      ? `https://aredl.net/list/${detail.level_id}`
      : null;

  const creatorNames =
    detail.creators && detail.creators.length > 0
      ? detail.creators.map((c) => c.global_name || c.username).join(', ')
      : detail.publisher?.global_name ||
        detail.publisher?.username ||
        detail.creatorName ||
        'Unknown';

  return (
    <div className="space-y-6">
      <button
        type="button"
        onClick={onBack}
        className="inline-flex items-center gap-2 rounded-xl border border-purple-500/30 bg-purple-950/30 px-4 py-2 text-sm font-medium text-purple-200 transition hover:border-rose-400/50 hover:bg-rose-950/30 hover:text-white"
      >
        <ArrowLeft className="h-4 w-4" />
        {backLabel}
      </button>

      <div className="glass-panel rounded-3xl p-6 sm:p-8">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-start lg:justify-between">
          <div className="space-y-3">
            <div className="flex flex-wrap items-center gap-2.5">
              {detail.position !== null ? (
                <span className="inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-rose-600 to-purple-600 px-3.5 py-1 font-mono text-xs font-bold text-white shadow-md shadow-rose-950/50">
                  <Trophy className="h-3.5 w-3.5" />#{detail.position} AREDL
                </span>
              ) : (
                <span className="inline-flex items-center gap-1.5 rounded-full bg-purple-600/30 border border-purple-400/40 px-3.5 py-1 text-xs font-bold text-purple-200">
                  <Award className="h-3.5 w-3.5" />
                  {detail.difficultyLabel}
                </span>
              )}

              <span className="rounded-full border border-rose-500/30 bg-rose-500/10 px-3 py-1 text-xs font-medium text-rose-200">
                {detail.status === 'MainList'
                  ? 'Main List'
                  : detail.status === 'Legacy'
                  ? 'Legacy List'
                  : detail.difficultyLabel}
              </span>

              {detail.nlw_tier && (
                <span className="rounded-full border border-purple-500/30 bg-purple-500/15 px-3 py-1 text-xs font-medium text-purple-200">
                  NLW: {detail.nlw_tier}
                </span>
              )}

              {detail.two_player && (
                <span className="rounded-full border border-amber-500/30 bg-amber-500/15 px-3 py-1 text-xs font-medium text-amber-200">
                  2-Player
                </span>
              )}
            </div>

            <h1 className="font-display text-3xl font-bold tracking-tight text-white sm:text-4xl">
              {detail.name}
            </h1>

            <div className="flex flex-wrap items-center gap-4 text-sm text-zinc-300">
              <span className="inline-flex items-center gap-1.5">
                <Users className="h-4 w-4 text-purple-400" />
                By <strong className="text-white">{creatorNames}</strong>
              </span>
              {detail.song && (
                <span className="inline-flex items-center gap-1.5 font-mono text-xs text-zinc-400">
                  <Music className="h-3.5 w-3.5 text-rose-400" />
                  Song ID: {detail.song}
                </span>
              )}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <CopyIdButton levelId={detail.level_id} />
            {verificationVideo && (
              <a
                href={verificationVideo}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 rounded-lg border border-purple-500/40 bg-purple-600/20 px-3 py-1.5 text-xs font-medium text-purple-200 transition hover:bg-purple-600/35 hover:text-white"
              >
                <Play className="h-3.5 w-3.5" />
                Verification Video
              </a>
            )}
            {aredlUrl && (
              <a
                href={aredlUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-700 bg-zinc-900/70 px-3 py-1.5 text-xs font-medium text-zinc-200 transition hover:border-rose-400/50 hover:text-white"
              >
                <ExternalLink className="h-3.5 w-3.5" />
                AREDL Page
              </a>
            )}
          </div>
        </div>

        <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
          <div className="rounded-2xl border border-rose-500/15 bg-black/30 p-3.5">
            <div className="text-xs text-zinc-400">AREDL Points</div>
            <div className="mt-1 font-mono text-xl font-bold text-rose-300">
              {detail.points > 0 ? detail.points.toLocaleString() : '—'}
            </div>
          </div>
          <div className="rounded-2xl border border-purple-500/15 bg-black/30 p-3.5">
            <div className="text-xs text-zinc-400">EDEL Enjoyment</div>
            <div className="mt-1 flex items-center gap-2">
              <span className="font-mono text-xl font-bold text-purple-300">
                {detail.edel_enjoyment !== null ? `${detail.edel_enjoyment}/100` : 'Pending'}
              </span>
            </div>
          </div>
          <div className="rounded-2xl border border-rose-500/15 bg-black/30 p-3.5">
            <div className="text-xs text-zinc-400">GDDL Tier</div>
            <div className="mt-1 font-mono text-xl font-bold text-zinc-100">
              {detail.gddl_tier !== null ? `Tier ${detail.gddl_tier}` : 'Unrated'}
            </div>
          </div>
          <div className="rounded-2xl border border-purple-500/15 bg-black/30 p-3.5">
            <div className="text-xs text-zinc-400">GD Level ID</div>
            <div className="mt-1 font-mono text-lg font-bold text-zinc-100">
              {detail.level_id}
            </div>
          </div>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <div className="glass-panel rounded-3xl p-6">
            <div className="flex items-center gap-2 text-rose-300">
              <Sparkles className="h-5 w-5" />
              <h2 className="font-display text-lg font-bold text-white">
                What This Level Is Like
              </h2>
            </div>

            {loading ? (
              <div className="mt-4 h-20 animate-pulse rounded-xl bg-purple-950/30" />
            ) : (
              <p className="mt-3 text-sm leading-relaxed text-zinc-200 sm:text-base">
                {detail.description ||
                  'No official AREDL description is available for this level yet. Check the gameplay tags below to see its mechanics and pacing.'}
              </p>
            )}

            <div className="mt-6">
              <div className="mb-3 flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-zinc-400">
                <Tag className="h-3.5 w-3.5 text-purple-400" />
                Gameplay &amp; Skill Tags
              </div>
              {detail.tags.length > 0 ? (
                <div className="flex flex-wrap gap-2">
                  {detail.tags.map((tag) => (
                    <span
                      key={tag}
                      className="rounded-xl border border-purple-500/30 bg-gradient-to-r from-rose-950/50 to-purple-950/60 px-3 py-1.5 text-xs font-medium text-purple-100"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              ) : (
                <p className="text-xs text-zinc-500">No tags listed for this level.</p>
              )}
            </div>

            {detail.edel_enjoyment !== null && (
              <div className="mt-6 rounded-2xl border border-purple-500/20 bg-black/25 p-4">
                <div className="flex items-center justify-between text-xs">
                  <span className="inline-flex items-center gap-1.5 font-medium text-zinc-300">
                    <Gauge className="h-4 w-4 text-rose-400" />
                    Community Enjoyment Rating (EDEL)
                  </span>
                  <span className="font-mono font-bold text-rose-300">
                    {detail.edel_enjoyment}%
                  </span>
                </div>
                <div className="mt-2 h-2.5 w-full overflow-hidden rounded-full bg-zinc-900">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-rose-500 via-fuchsia-500 to-purple-500 transition-all"
                    style={{ width: `${Math.min(100, Math.max(4, detail.edel_enjoyment))}%` }}
                  />
                </div>
              </div>
            )}
          </div>
        </div>

        <div className="glass-panel-purple rounded-3xl p-6">
          <div className="flex items-center justify-between">
            <h2 className="flex items-center gap-2 font-display text-lg font-bold text-white">
              <Flame className="h-5 w-5 text-rose-400" />
              Your Progress
            </h2>
            {savedFeedback && (
              <span className="inline-flex items-center gap-1 text-xs font-medium text-emerald-400">
                <CheckCircle2 className="h-3.5 w-3.5" />
                Saved
              </span>
            )}
          </div>

          <div className="mt-4 space-y-4">
            <div>
              <label className="mb-2 block text-xs font-medium text-zinc-400">
                Status Tag
              </label>
              <div className="flex flex-wrap gap-2">
                {STATUS_OPTIONS.map((opt) => (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => handleSave(opt.value)}
                    className={`rounded-xl border px-3 py-1.5 text-xs font-medium transition ${
                      status === opt.value
                        ? opt.activeClass
                        : 'border-zinc-800 bg-zinc-900/60 text-zinc-400 hover:border-zinc-600 hover:text-zinc-200'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <div className="mb-1.5 flex items-center justify-between text-xs">
                <label className="font-medium text-zinc-400">Progress %</label>
                <span className="font-mono font-bold text-rose-300">
                  {status === 'beaten' ? 100 : percent}%
                </span>
              </div>
              <input
                type="range"
                min={0}
                max={100}
                value={status === 'beaten' ? 100 : percent}
                onChange={(e) => setPercent(Number(e.target.value))}
                className="w-full accent-rose-500"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="mb-1 block text-xs font-medium text-zinc-400">
                  Best Run (e.g. 42-100%)
                </label>
                <input
                  type="text"
                  value={bestRun}
                  onChange={(e) => setBestRun(e.target.value)}
                  placeholder="42-100%"
                  className="w-full rounded-xl border border-zinc-800 bg-black/40 px-3 py-2 text-xs text-white placeholder-zinc-600 focus:border-rose-500 focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-zinc-400">
                  Attempts
                </label>
                <input
                  type="number"
                  min={0}
                  value={attempts}
                  onChange={(e) => setAttempts(e.target.value)}
                  placeholder="2500"
                  className="w-full rounded-xl border border-zinc-800 bg-black/40 px-3 py-2 text-xs text-white placeholder-zinc-600 focus:border-rose-500 focus:outline-none"
                />
              </div>
            </div>

            <div>
              <div className="mb-1.5 flex items-center justify-between text-xs">
                <label className="font-medium text-zinc-400">Personal Enjoyment</label>
                <span className="font-mono font-bold text-purple-300">
                  {personalEnjoyment}/10
                </span>
              </div>
              <input
                type="range"
                min={1}
                max={10}
                value={personalEnjoyment}
                onChange={(e) => setPersonalEnjoyment(Number(e.target.value))}
                className="w-full accent-purple-500"
              />
            </div>

            <button
              type="button"
              onClick={() => handleSave()}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-rose-600 to-purple-600 px-4 py-2.5 text-sm font-semibold text-white shadow-lg shadow-rose-950/50 transition hover:from-rose-500 hover:to-purple-500"
            >
              <Bookmark className="h-4 w-4" />
              Save Progress to Profile
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
