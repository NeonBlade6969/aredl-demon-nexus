import { useEffect, useMemo, useState } from 'react';
import { Cookie, Flame, ListOrdered, Sparkles, User } from 'lucide-react';
import {
  fetchAredlClassicLevels,
  fetchAredlPlatformerLevels,
} from './api/aredl';
import { CookieBanner } from './components/CookieBanner';
import { DemonlistView } from './components/DemonlistView';
import { LevelDetailView } from './components/LevelDetailView';
import { ProfileView } from './components/ProfileView';
import { RecommenderView } from './components/RecommenderView';
import { NON_EXTREME_DEMONS } from './data/nonExtremeDemons';
import { DemonLevel, LevelProgressEntry, UserProfile } from './types';
import {
  clearProfileCookies,
  CookieConsentState,
  DEFAULT_PROFILE,
  getCookieConsent,
  loadProfileFromCookies,
  saveProfileToCookies,
  setCookieConsent,
} from './utils/cookies';

type ActiveTab = 'recommender' | 'demonlist' | 'profile';

export function App() {
  const [activeTab, setActiveTab] = useState<ActiveTab>('recommender');
  const [selectedLevel, setSelectedLevel] = useState<DemonLevel | null>(null);
  const [returnTab, setReturnTab] = useState<ActiveTab>('recommender');

  const [classicLevels, setClassicLevels] = useState<DemonLevel[]>([]);
  const [platformerLevels, setPlatformerLevels] = useState<DemonLevel[]>([]);
  const [loading, setLoading] = useState(true);
  const [apiError, setApiError] = useState<string | null>(null);

  const [consent, setConsent] = useState<CookieConsentState>(() => getCookieConsent());
  const [profile, setProfile] = useState<UserProfile>(() => loadProfileFromCookies());

  useEffect(() => {
    let mounted = true;
    setLoading(true);
    Promise.all([fetchAredlClassicLevels(), fetchAredlPlatformerLevels()])
      .then(([classic, plat]) => {
        if (!mounted) return;
        setClassicLevels(classic);
        setPlatformerLevels(plat);
        setLoading(false);
      })
      .catch((err) => {
        if (!mounted) return;
        setApiError(
          err instanceof Error ? err.message : 'Failed to load AREDL API data.'
        );
        setLoading(false);
      });
    return () => {
      mounted = false;
    };
  }, []);

  const allLevels = useMemo(
    () => [...classicLevels, ...platformerLevels, ...NON_EXTREME_DEMONS],
    [classicLevels, platformerLevels]
  );

  const updateProfile = (updater: (prev: UserProfile) => UserProfile) => {
    setProfile((prev) => {
      const next = updater(prev);
      if (consent === 'accepted') {
        saveProfileToCookies(next);
      }
      return next;
    });
  };

  const handleAcceptCookies = () => {
    setCookieConsent('accepted');
    setConsent('accepted');
    saveProfileToCookies(profile);
  };

  const handleDeclineCookies = () => {
    setCookieConsent('declined');
    setConsent('declined');
  };

  const handleSaveLevelProgress = (
    level: DemonLevel,
    update: Partial<LevelProgressEntry>
  ) => {
    const levelKey = `${level.category}:${level.id}`;
    updateProfile((prev) => {
      const existing = prev.entries[levelKey];
      const nextEntry: LevelProgressEntry = {
        levelKey,
        id: level.id,
        level_id: level.level_id,
        name: level.name,
        category: level.category,
        difficultyLabel: level.difficultyLabel,
        position: level.position,
        points: level.points,
        tags: level.tags,
        status: update.status ?? existing?.status ?? 'not_started',
        percent: update.percent ?? existing?.percent ?? 0,
        bestRun: update.bestRun !== undefined ? update.bestRun : existing?.bestRun,
        attempts: update.attempts !== undefined ? update.attempts : existing?.attempts,
        personalEnjoyment:
          update.personalEnjoyment !== undefined
            ? update.personalEnjoyment
            : existing?.personalEnjoyment,
        updatedAt: new Date().toISOString(),
      };
      return {
        ...prev,
        entries: {
          ...prev.entries,
          [levelKey]: nextEntry,
        },
      };
    });
  };

  const handleQuickTag = (
    level: DemonLevel,
    status: LevelProgressEntry['status']
  ) => {
    handleSaveLevelProgress(level, {
      status,
      percent: status === 'beaten' ? 100 : status === 'in_progress' ? 50 : 0,
    });
  };

  const handleSelectLevel = (level: DemonLevel, fromTab: ActiveTab) => {
    setReturnTab(fromTab);
    setSelectedLevel(level);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const trackedCount = useMemo(
    () =>
      Object.values(profile.entries).filter((e) => e.status !== 'not_started')
        .length,
    [profile.entries]
  );

  const backLabel =
    returnTab === 'recommender'
      ? 'Back to Recommendations'
      : returnTab === 'demonlist'
      ? 'Back to Demonlist'
      : 'Back to My Profile';

  return (
    <div className="min-h-screen pb-24">
      <header className="sticky top-0 z-40 border-b border-rose-500/15 bg-[#09050d]/85 backdrop-blur-xl">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3.5 sm:px-6">
          <button
            type="button"
            onClick={() => {
              setSelectedLevel(null);
              setActiveTab('recommender');
            }}
            className="flex items-center gap-2.5 text-left"
          >
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-rose-600 to-purple-600 text-white shadow-lg shadow-rose-950/50">
              <Flame className="h-5 w-5" />
            </div>
            <div>
              <div className="font-display text-base font-extrabold tracking-tight text-white sm:text-lg">
                AREDL <span className="bg-gradient-to-r from-rose-400 to-purple-400 bg-clip-text text-transparent">NEXUS</span>
              </div>
              <div className="hidden text-[10px] text-zinc-400 sm:block">
                Demon Recommender &amp; List Tracker
              </div>
            </div>
          </button>

          <nav className="flex items-center gap-1.5 sm:gap-2">
            <button
              type="button"
              onClick={() => {
                setSelectedLevel(null);
                setActiveTab('recommender');
              }}
              className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-semibold transition sm:px-4 sm:text-sm ${
                activeTab === 'recommender' && !selectedLevel
                  ? 'bg-gradient-to-r from-rose-600/35 to-purple-600/35 text-white border border-rose-400/40'
                  : 'text-zinc-400 hover:bg-white/5 hover:text-white'
              }`}
            >
              <Sparkles className="h-4 w-4 text-rose-400" />
              <span>Recommender</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setSelectedLevel(null);
                setActiveTab('demonlist');
              }}
              className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-semibold transition sm:px-4 sm:text-sm ${
                activeTab === 'demonlist' && !selectedLevel
                  ? 'bg-gradient-to-r from-rose-600/35 to-purple-600/35 text-white border border-purple-400/40'
                  : 'text-zinc-400 hover:bg-white/5 hover:text-white'
              }`}
            >
              <ListOrdered className="h-4 w-4 text-purple-400" />
              <span>Demonlist</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setSelectedLevel(null);
                setActiveTab('profile');
              }}
              className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-semibold transition sm:px-4 sm:text-sm ${
                activeTab === 'profile' && !selectedLevel
                  ? 'bg-gradient-to-r from-rose-600/35 to-purple-600/35 text-white border border-rose-400/40'
                  : 'text-zinc-400 hover:bg-white/5 hover:text-white'
              }`}
            >
              <User className="h-4 w-4 text-rose-300" />
              <span>My Profile</span>
              {trackedCount > 0 && (
                <span className="rounded-full bg-rose-500/25 px-1.5 py-0.5 font-mono text-[10px] text-rose-200">
                  {trackedCount}
                </span>
              )}
            </button>

            {consent === 'declined' && (
              <button
                type="button"
                onClick={handleAcceptCookies}
                title="Accept cookies to save your profile"
                className="hidden items-center gap-1 rounded-xl border border-amber-500/30 bg-amber-500/10 px-2.5 py-2 text-xs text-amber-200 hover:bg-amber-500/20 md:inline-flex"
              >
                <Cookie className="h-3.5 w-3.5" />
                Save Cookies
              </button>
            )}
          </nav>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 pt-6 sm:px-6 sm:pt-8">
        {apiError && (
          <div className="mb-6 rounded-2xl border border-rose-500/40 bg-rose-950/40 p-4 text-sm text-rose-200">
            Could not reach AREDL API ({apiError}). Non-extreme demons are still available.
          </div>
        )}

        {selectedLevel ? (
          <LevelDetailView
            level={selectedLevel}
            backLabel={backLabel}
            onBack={() => {
              setSelectedLevel(null);
              setActiveTab(returnTab);
            }}
            existingEntry={
              profile.entries[`${selectedLevel.category}:${selectedLevel.id}`]
            }
            onSaveProgress={handleSaveLevelProgress}
          />
        ) : activeTab === 'recommender' ? (
          <RecommenderView
            allLevels={allLevels}
            loading={loading}
            userEntries={profile.entries}
            onSelectLevel={(lvl) => handleSelectLevel(lvl, 'recommender')}
            onQuickTag={handleQuickTag}
            onHardestUpdate={(name, attempts) =>
              updateProfile((p) => ({
                ...p,
                hardestName: name,
                hardestAttempts: attempts,
              }))
            }
          />
        ) : activeTab === 'demonlist' ? (
          <DemonlistView
            classicLevels={classicLevels}
            platformerLevels={platformerLevels}
            nonExtremeLevels={NON_EXTREME_DEMONS}
            loading={loading}
            userEntries={profile.entries}
            onSelectLevel={(lvl) => handleSelectLevel(lvl, 'demonlist')}
          />
        ) : (
          <ProfileView
            profile={profile}
            allLevels={allLevels}
            consent={consent}
            onAcceptCookies={handleAcceptCookies}
            onUpdateUsername={(username) =>
              updateProfile((p) => ({ ...p, username }))
            }
            onClearProfile={() => {
              clearProfileCookies();
              setProfile({ ...DEFAULT_PROFILE, entries: {} });
            }}
            onSelectLevel={(lvl) => handleSelectLevel(lvl, 'profile')}
          />
        )}
      </main>

      <CookieBanner
        consent={consent}
        onAccept={handleAcceptCookies}
        onDecline={handleDeclineCookies}
      />
    </div>
  );
}

export default App;
