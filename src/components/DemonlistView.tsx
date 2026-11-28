import React, { useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight, ListFilter, Search, Trophy } from 'lucide-react';
import { DemonCategory, DemonLevel, LevelProgressEntry } from '../types';
import { CopyIdButton } from './CopyIdButton';

interface DemonlistViewProps {
  classicLevels: DemonLevel[];
  platformerLevels: DemonLevel[];
  nonExtremeLevels: DemonLevel[];
  loading: boolean;
  userEntries: Record<string, LevelProgressEntry>;
  onSelectLevel: (level: DemonLevel) => void;
}

const PAGE_SIZE = 50;

export const DemonlistView: React.FC<DemonlistViewProps> = ({
  classicLevels,
  platformerLevels,
  nonExtremeLevels,
  loading,
  userEntries,
  onSelectLevel,
}) => {
  const [listTab, setListTab] = useState<DemonCategory>('extreme-classic');
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'All' | 'MainList' | 'Legacy'>('All');
  const [tagFilter, setTagFilter] = useState<string>('All');
  const [page, setPage] = useState(1);

  const activeSource = useMemo(() => {
    if (listTab === 'extreme-classic') return classicLevels;
    if (listTab === 'extreme-platformer') return platformerLevels;
    return nonExtremeLevels;
  }, [listTab, classicLevels, platformerLevels, nonExtremeLevels]);

  const availableTags = useMemo(() => {
    const set = new Set<string>();
    activeSource.forEach((l) => l.tags.forEach((t) => set.add(t)));
    return ['All', ...Array.from(set).sort()];
  }, [activeSource]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return activeSource.filter((lvl) => {
      if (listTab !== 'non-extreme' && statusFilter !== 'All' && lvl.status !== statusFilter) {
        return false;
      }
      if (tagFilter !== 'All' && !lvl.tags.includes(tagFilter)) {
        return false;
      }
      if (q) {
        const matchName = lvl.name.toLowerCase().includes(q);
        const matchId = String(lvl.level_id).includes(q);
        const matchPos = lvl.position !== null && String(lvl.position) === q;
        const matchDesc = (lvl.description || '').toLowerCase().includes(q);
        if (!matchName && !matchId && !matchPos && !matchDesc) return false;
      }
      return true;
    });
  }, [activeSource, listTab, statusFilter, tagFilter, search]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const pageItems = filtered.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);

  const handleTabChange = (tab: DemonCategory) => {
    setListTab(tab);
    setPage(1);
    setTagFilter('All');
    setStatusFilter('All');
  };

  return (
    <div className="space-y-6">
      <div className="glass-panel rounded-3xl p-6">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <h1 className="flex items-center gap-2 font-display text-2xl font-bold text-white sm:text-3xl">
              <Trophy className="h-6 w-6 text-rose-400" />
              Integrated AREDL Demonlist
            </h1>
            <p className="mt-1 text-sm text-zinc-300">
              Live rankings from <span className="font-mono text-rose-300">api.aredl.net/v2</span> plus curated Easy–Insane Demons. Click any level to inspect details or tag progress.
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            {[
              { id: 'extreme-classic', label: `Classic Extremes (${classicLevels.length})` },
              { id: 'extreme-platformer', label: `Platformer (${platformerLevels.length})` },
              { id: 'non-extreme', label: `Easy–Insane (${nonExtremeLevels.length})` },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => handleTabChange(tab.id as DemonCategory)}
                className={`rounded-xl border px-3.5 py-2 text-xs font-semibold transition ${
                  listTab === tab.id
                    ? 'border-rose-400 bg-gradient-to-r from-rose-600/40 to-purple-600/40 text-white'
                    : 'border-zinc-800 bg-zinc-950/70 text-zinc-400 hover:text-white'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <div className="relative lg:col-span-2">
            <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-zinc-500" />
            <input
              type="text"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              placeholder="Search by name, #rank, or GD Level ID..."
              className="w-full rounded-xl border border-zinc-800 bg-black/40 py-2 pl-9 pr-3 text-sm text-white placeholder-zinc-500 focus:border-rose-500 focus:outline-none"
            />
          </div>

          {listTab !== 'non-extreme' && (
            <select
              value={statusFilter}
              onChange={(e) => {
                setStatusFilter(e.target.value as 'All' | 'MainList' | 'Legacy');
                setPage(1);
              }}
              className="rounded-xl border border-zinc-800 bg-[#12091c] px-3 py-2 text-sm text-zinc-200 focus:border-purple-500 focus:outline-none"
            >
              <option value="All">All Statuses</option>
              <option value="MainList">Main List Only</option>
              <option value="Legacy">Legacy Only</option>
            </select>
          )}

          <div className="relative flex items-center">
            <ListFilter className="pointer-events-none absolute left-3 h-4 w-4 text-zinc-500" />
            <select
              value={tagFilter}
              onChange={(e) => {
                setTagFilter(e.target.value);
                setPage(1);
              }}
              className="w-full rounded-xl border border-zinc-800 bg-[#12091c] py-2 pl-9 pr-3 text-sm text-zinc-200 focus:border-purple-500 focus:outline-none"
            >
              {availableTags.map((t) => (
                <option key={t} value={t}>
                  {t === 'All' ? 'All Gameplay Tags' : t}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {loading && listTab !== 'non-extreme' ? (
        <div className="space-y-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="h-20 animate-pulse rounded-2xl bg-purple-950/25" />
          ))}
        </div>
      ) : (
        <div className="space-y-2.5">
          {pageItems.map((lvl) => {
            const entry = userEntries[`${lvl.category}:${lvl.id}`];
            return (
              <div
                key={`${lvl.category}:${lvl.id}`}
                onClick={() => onSelectLevel(lvl)}
                className="glass-panel-purple group flex cursor-pointer flex-col gap-3 rounded-2xl p-4 transition hover:border-rose-400/50 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="flex items-start gap-4">
                  <div className="flex h-12 w-14 shrink-0 flex-col items-center justify-center rounded-xl border border-rose-500/25 bg-black/40 font-mono">
                    {lvl.position !== null ? (
                      <span className="text-sm font-bold text-rose-300">
                        #{lvl.position}
                      </span>
                    ) : (
                      <span className="text-[10px] font-bold text-purple-300">
                        {lvl.difficultyLabel.split(' ')[0]}
                      </span>
                    )}
                    {lvl.points > 0 && (
                      <span className="text-[10px] text-zinc-500">{lvl.points}pt</span>
                    )}
                  </div>

                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="font-display text-base font-bold text-white group-hover:text-rose-200 sm:text-lg">
                        {lvl.name}
                      </h3>
                      {lvl.status === 'Legacy' && (
                        <span className="rounded-md bg-zinc-800 px-2 py-0.5 text-[10px] font-semibold text-zinc-400">
                          Legacy
                        </span>
                      )}
                      {entry && entry.status !== 'not_started' && (
                        <span
                          className={`rounded-md px-2 py-0.5 text-[10px] font-bold uppercase ${
                            entry.status === 'beaten'
                              ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                              : entry.status === 'in_progress'
                              ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
                              : entry.status === 'wishlist'
                              ? 'bg-purple-500/20 text-purple-300 border border-purple-500/30'
                              : 'bg-rose-500/20 text-rose-300 border border-rose-500/30'
                          }`}
                        >
                          {entry.status === 'in_progress'
                            ? `${entry.percent}%`
                            : entry.status.replace('_', ' ')}
                        </span>
                      )}
                    </div>

                    <div className="mt-1.5 flex flex-wrap gap-1.5">
                      {lvl.tags.slice(0, 6).map((tag) => (
                        <span
                          key={tag}
                          className="rounded-md border border-purple-500/20 bg-black/30 px-2 py-0.5 text-[11px] text-zinc-300"
                        >
                          {tag}
                        </span>
                      ))}
                      {lvl.edel_enjoyment !== null && (
                        <span className="rounded-md bg-rose-500/10 px-2 py-0.5 font-mono text-[11px] text-rose-300">
                          EDEL {lvl.edel_enjoyment}%
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                <div className="flex shrink-0 items-center gap-3 self-end sm:self-center">
                  <CopyIdButton levelId={lvl.level_id} compact />
                  <span className="text-xs font-medium text-purple-300 group-hover:text-rose-300">
                    View →
                  </span>
                </div>
              </div>
            );
          })}

          {pageItems.length === 0 && (
            <div className="glass-panel rounded-2xl p-8 text-center text-sm text-zinc-400">
              No demons matched your search or filter criteria.
            </div>
          )}
        </div>
      )}

      {totalPages > 1 && (
        <div className="flex items-center justify-between rounded-2xl border border-purple-500/20 bg-black/30 px-4 py-3 text-xs text-zinc-300">
          <span>
            Showing {(safePage - 1) * PAGE_SIZE + 1}–
            {Math.min(safePage * PAGE_SIZE, filtered.length)} of {filtered.length} levels
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={safePage <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              className="inline-flex items-center gap-1 rounded-lg border border-zinc-800 bg-zinc-900 px-3 py-1.5 disabled:opacity-40 hover:border-rose-500/40"
            >
              <ChevronLeft className="h-3.5 w-3.5" />
              Prev
            </button>
            <span className="font-mono">
              {safePage} / {totalPages}
            </span>
            <button
              type="button"
              disabled={safePage >= totalPages}
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              className="inline-flex items-center gap-1 rounded-lg border border-zinc-800 bg-zinc-900 px-3 py-1.5 disabled:opacity-40 hover:border-rose-500/40"
            >
              Next
              <ChevronRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
