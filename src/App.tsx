import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  Clock,
  Gamepad2,
  Heart,
  Menu,
  Moon,
  Play,
  Search,
  Sun,
  Trophy,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { GameCard } from './components/GameCard';
import { GamePlayerModal } from './components/GamePlayerModal';
import { ProfileView } from './components/ProfileView';
import {
  CATEGORY_NAV_ITEMS,
  GAMES_CATALOG,
  HERO_BANNER_IMAGE,
  getGameById,
} from './data/games';
import { useGameVerseStore } from './hooks/useGameVerseStore';
import { PageId } from './types/game';
import { soundFX } from './utils/sound';

const PRIMARY_NAV_LINKS: Array<{ id: PageId; label: string }> = [
  { id: 'home', label: 'Bosh sahifa' },
  { id: 'all', label: 'O‘yinlar' },
  { id: 'popular', label: 'Mashhurlar' },
  { id: 'favorites', label: 'Sevimlilar' },
  { id: 'profile', label: 'Profil' },
];

export default function App() {
  const {
    state,
    toggleFavorite,
    recordGamePlay,
    toggleSound,
    toggleTheme,
    updateProfile,
    resetProgress,
  } = useGameVerseStore();

  const [activePage, setActivePage] = useState<PageId>('home');
  const [searchQuery, setSearchQuery] = useState('');
  const [activeGameId, setActiveGameId] = useState<string | null>(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const navigateTo = (page: PageId) => {
    soundFX.click();
    setActivePage(page);
    setMobileMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const openGame = (gameId: string) => {
    soundFX.click();
    setActiveGameId(gameId);
    recordGamePlay(gameId);
  };

  const launchQuickPlay = () => {
    const playable = GAMES_CATALOG.filter((g) => g.sourceType === 'internal');
    const chosen = playable[Math.floor(Math.random() * playable.length)] || GAMES_CATALOG[0];
    openGame(chosen.id);
  };

  const activeGame = activeGameId ? getGameById(activeGameId) : undefined;

  const filteredGames = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return GAMES_CATALOG.filter((game) => {
      if (activePage === 'favorites' && !state.favorites.includes(game.id)) {
        return false;
      }
      if (activePage === 'popular' && !game.isPopular) {
        return false;
      }
      if (
        activePage === '2d' ||
        activePage === '3d' ||
        activePage === 'racing' ||
        activePage === 'sport' ||
        activePage === 'logic'
      ) {
        if (!game.categories.includes(activePage)) return false;
      }

      if (q) {
        const hay = `${game.title} ${game.shortDesc} ${game.primaryCategoryLabel}`.toLowerCase();
        return hay.includes(q);
      }
      return true;
    });
  }, [activePage, searchQuery, state.favorites]);

  const popularGames = useMemo(() => GAMES_CATALOG.filter((g) => g.isPopular), []);

  const recentGames = useMemo(() => {
    return state.recentPlays
      .map((entry) => getGameById(entry.gameId))
      .filter((g): g is NonNullable<typeof g> => Boolean(g));
  }, [state.recentPlays]);

  const activeCategoryMeta = CATEGORY_NAV_ITEMS.find((c) => c.id === activePage);

  const pageHeading = useMemo(() => {
    if (activePage === 'favorites') {
      return {
        title: 'Sevimli o‘yinlar',
        subtitle: 'Siz belgilab qo‘ygan va tez-tez qaytadigan o‘yinlar to‘plami.',
      };
    }
    if (activeCategoryMeta) {
      return {
        title: activeCategoryMeta.label,
        subtitle: activeCategoryMeta.description,
      };
    }
    return {
      title: 'Barcha o‘yinlar',
      subtitle: 'Katalogdagi barcha o‘yinlarni qidiring va brauzerda darhol o‘ynang.',
    };
  }, [activePage, activeCategoryMeta]);

  const showCatalogToolbar = activePage !== 'profile';

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900 dark:bg-[#07090E] dark:text-slate-100 transition-colors duration-200">
      {/* 3-Zone Top Navigation Bar */}
      <header className="sticky top-0 z-40 border-b border-slate-200 dark:border-white/10 bg-white/95 dark:bg-[#07090E]/95 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-8">
          {/* Zone 1: Single-line Brand Wordmark */}
          <button
            type="button"
            onClick={() => navigateTo('home')}
            className="text-xl font-extrabold tracking-tight font-display text-slate-900 dark:text-white whitespace-nowrap shrink-0 cursor-pointer"
          >
            Game<span className="text-sky-500">Verse</span>
          </button>

          {/* Zone 2: Concise Single-line Nav Links */}
          <nav className="hidden md:flex items-center gap-6 text-sm font-medium">
            {PRIMARY_NAV_LINKS.map((link) => {
              const isActive =
                activePage === link.id ||
                (link.id === 'all' &&
                  ['2d', '3d', 'racing', 'sport', 'logic'].includes(activePage));
              return (
                <button
                  key={link.id}
                  type="button"
                  onClick={() => navigateTo(link.id)}
                  className={`py-1 border-b-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    isActive
                      ? 'border-sky-500 text-sky-600 dark:text-sky-400 font-semibold'
                      : 'border-transparent text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  {link.label}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: 1 Primary Action + Mobile Menu Trigger */}
          <div className="flex items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={launchQuickPlay}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-sky-500 hover:bg-sky-400 text-slate-950 text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Gamepad2 className="w-4 h-4" />
              Tezkor o‘yin
            </button>

            <button
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              aria-label={mobileMenuOpen ? 'Menyuni yopish' : 'Menyuni ochish'}
              className="md:hidden w-10 h-10 rounded-lg border border-slate-300 dark:border-white/15 flex items-center justify-center text-slate-700 dark:text-slate-200 cursor-pointer"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Slide-down Navigation Drawer */}
        {mobileMenuOpen && (
          <div className="md:hidden border-t border-slate-200 dark:border-white/10 bg-white dark:bg-[#0B0F19] px-4 py-4 space-y-4">
            <div className="grid grid-cols-2 gap-2">
              {PRIMARY_NAV_LINKS.map((link) => (
                <button
                  key={link.id}
                  type="button"
                  onClick={() => navigateTo(link.id)}
                  className={`py-2.5 px-3 rounded-lg text-left text-sm font-medium cursor-pointer ${
                    activePage === link.id
                      ? 'bg-sky-500/15 text-sky-600 dark:text-sky-400 font-semibold'
                      : 'bg-slate-100 dark:bg-white/5 text-slate-700 dark:text-slate-200'
                  }`}
                >
                  {link.label}
                </button>
              ))}
            </div>

            <div>
              <div className="text-xs font-medium text-slate-500 dark:text-slate-400 mb-2">Kategoriyalar</div>
              <div className="flex flex-wrap gap-1.5">
                {CATEGORY_NAV_ITEMS.map((cat) => (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => navigateTo(cat.id)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-medium cursor-pointer ${
                      activePage === cat.id
                        ? 'bg-violet-500 text-white'
                        : 'bg-slate-100 dark:bg-white/5 text-slate-700 dark:text-slate-300'
                    }`}
                  >
                    {cat.label}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-8">
        {/* Catalog Workspace Toolbar (Search, Categories, Sound & Theme Controls) */}
        {showCatalogToolbar && (
          <section
            aria-label="Qidiruv va kategoriyalar paneli"
            className="rounded-2xl bg-white dark:bg-[#0E131D] border border-slate-200 dark:border-white/10 p-3.5 sm:p-4 space-y-3.5"
          >
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
              {/* Search Bar */}
              <div className="relative flex-1">
                <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => {
                    setSearchQuery(e.target.value);
                    if (activePage === 'home' && e.target.value.trim().length > 0) {
                      setActivePage('all');
                    }
                  }}
                  placeholder="O‘yin nomi yoki janr bo‘yicha qidirish..."
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-slate-100 dark:bg-[#141B29] border border-slate-200 dark:border-white/10 text-sm text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:border-sky-500"
                />
              </div>

              {/* Audio & Theme Quick Toggles */}
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={toggleSound}
                  aria-label={state.soundEnabled ? 'Ovoz effektlarini o‘chirish' : 'Ovoz effektlarini yoqish'}
                  className={`inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl border text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                    state.soundEnabled
                      ? 'bg-emerald-500/15 border-emerald-500/30 text-emerald-700 dark:text-emerald-300'
                      : 'bg-slate-100 dark:bg-[#141B29] border-slate-200 dark:border-white/10 text-slate-600 dark:text-slate-400'
                  }`}
                >
                  {state.soundEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
                  <span>{state.soundEnabled ? 'Ovoz: Yoqilgan' : 'Ovoz: O‘chirilgan'}</span>
                </button>

                <button
                  type="button"
                  onClick={toggleTheme}
                  aria-label="Mavzuni almashtirish"
                  className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-slate-100 dark:bg-[#141B29] border border-slate-200 dark:border-white/10 hover:border-sky-500/40 text-xs font-semibold text-slate-700 dark:text-slate-200 transition-colors cursor-pointer whitespace-nowrap"
                >
                  {state.theme === 'dark' ? (
                    <>
                      <Moon className="w-4 h-4 text-sky-400" />
                      <span>Dark</span>
                    </>
                  ) : (
                    <>
                      <Sun className="w-4 h-4 text-amber-500" />
                      <span>Light</span>
                    </>
                  )}
                </button>
              </div>
            </div>

            {/* Category Navigation Tabs */}
            <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
              {CATEGORY_NAV_ITEMS.map((cat) => {
                const isSelected = activePage === cat.id;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => navigateTo(cat.id)}
                    className={`px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      isSelected
                        ? 'bg-sky-500 text-slate-950'
                        : 'bg-slate-100 dark:bg-[#141B29] text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-slate-200 dark:hover:bg-white/10'
                    }`}
                  >
                    {cat.label}
                  </button>
                );
              })}
            </div>
          </section>
        )}

        {/* PAGE: BOSH SAHIFA */}
        {activePage === 'home' && (
          <div className="space-y-10">
            {/* Hero Feature Banner */}
            <section className="relative rounded-2xl overflow-hidden border border-slate-200 dark:border-white/10 bg-[#090D16] min-h-[340px] sm:min-h-[380px] flex items-end">
              <img
                src={HERO_BANNER_IMAGE}
                alt="GameVerse o‘yin arenasi"
                referrerPolicy="no-referrer"
                className="absolute inset-0 w-full h-full object-cover opacity-70"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#07090E] via-[#07090E]/75 to-transparent" />

              <div className="relative z-10 p-6 sm:p-10 max-w-2xl">
                <div className="text-xs font-semibold text-emerald-400 mb-2">
                  2D Arkada · 3D Three.js · Tezkor Brauzer Arena
                </div>
                <h1 className="text-3xl sm:text-5xl font-extrabold text-white tracking-tight text-balance leading-[1.12] mb-3">
                  Brauzer ichidagi haqiqiy o‘yin olami
                </h1>
                <p className="text-sm sm:text-base text-slate-300 leading-relaxed mb-6 max-w-xl">
                  Yuklab olishlarsiz va kutishlarsiz: Neon Ilon, Kiber X va O, Tezkor Zarba hamda 3D Neon Trassa o‘yinlarini kompyuter va telefonda bevosita o‘ynang.
                </p>
                <div className="flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    onClick={() => openGame('turbo-3d')}
                    className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-sm transition-colors cursor-pointer whitespace-nowrap"
                  >
                    <Play className="w-4 h-4 fill-current" />
                    3D Neon Trassa o‘ynash
                  </button>
                  <button
                    type="button"
                    onClick={() => navigateTo('all')}
                    className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-white/10 hover:bg-white/20 text-white font-semibold text-sm border border-white/15 transition-colors cursor-pointer whitespace-nowrap"
                  >
                    Barcha o‘yinlarni ko‘rish
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </section>

            {/* Quick Stats Strip */}
            <section className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="p-4 rounded-xl bg-white dark:bg-[#0E131D] border border-slate-200 dark:border-white/10">
                <div className="text-xs text-slate-500 dark:text-slate-400">Tayyor mini-o‘yinlar</div>
                <div className="text-2xl font-extrabold font-mono-num text-sky-500 mt-1">
                  {GAMES_CATALOG.filter((g) => g.sourceType === 'internal').length} ta
                </div>
              </div>
              <div className="p-4 rounded-xl bg-white dark:bg-[#0E131D] border border-slate-200 dark:border-white/10">
                <div className="text-xs text-slate-500 dark:text-slate-400">Kategoriyalar</div>
                <div className="text-2xl font-extrabold font-mono-num text-violet-500 mt-1">5 ta</div>
              </div>
              <div className="p-4 rounded-xl bg-white dark:bg-[#0E131D] border border-slate-200 dark:border-white/10">
                <div className="text-xs text-slate-500 dark:text-slate-400 flex items-center gap-1">
                  <Trophy className="w-3.5 h-3.5 text-emerald-500" />
                  Qayd etilgan rekordlar
                </div>
                <div className="text-2xl font-extrabold font-mono-num text-emerald-500 mt-1">
                  {Object.keys(state.records).length} ta
                </div>
              </div>
              <div className="p-4 rounded-xl bg-white dark:bg-[#0E131D] border border-slate-200 dark:border-white/10">
                <div className="text-xs text-slate-500 dark:text-slate-400 flex items-center gap-1">
                  <Heart className="w-3.5 h-3.5 text-rose-500" />
                  Sevimlilar
                </div>
                <div className="text-2xl font-extrabold font-mono-num text-rose-500 mt-1">
                  {state.favorites.length} ta
                </div>
              </div>
            </section>

            {/* Popular Games Section */}
            <section className="space-y-4">
              <div className="flex items-end justify-between gap-4">
                <div>
                  <h2 className="text-2xl font-bold text-slate-900 dark:text-white">Mashhur o‘yinlar</h2>
                  <p className="text-sm text-slate-600 dark:text-slate-400">
                    Eng tezkor va ko‘p o‘ynaladigan original brauzer o‘yinlari.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => navigateTo('popular')}
                  className="text-sm font-semibold text-sky-600 dark:text-sky-400 hover:underline whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Barchasi
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
                {popularGames.map((game) => (
                  <GameCard
                    key={game.id}
                    game={game}
                    isFavorite={state.favorites.includes(game.id)}
                    bestScore={state.records[game.id]}
                    onPlay={openGame}
                    onToggleFavorite={toggleFavorite}
                  />
                ))}
              </div>
            </section>

            {/* Recently Played Section */}
            {recentGames.length > 0 && (
              <section className="space-y-4">
                <div className="flex items-center gap-2">
                  <Clock className="w-5 h-5 text-violet-500" />
                  <h2 className="text-2xl font-bold text-slate-900 dark:text-white">Oxirgi o‘ynalgan o‘yinlar</h2>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
                  {recentGames.slice(0, 4).map((game) => (
                    <GameCard
                      key={game.id}
                      game={game}
                      isFavorite={state.favorites.includes(game.id)}
                      bestScore={state.records[game.id]}
                      onPlay={openGame}
                      onToggleFavorite={toggleFavorite}
                    />
                  ))}
                </div>
              </section>
            )}
          </div>
        )}

        {/* PAGES: CATALOG / CATEGORIES / FAVORITES */}
        {activePage !== 'home' && activePage !== 'profile' && (
          <section className="space-y-6">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white">
                  {pageHeading.title}
                </h1>
                <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
                  {pageHeading.subtitle}
                </p>
              </div>
              <div className="text-xs font-mono-num text-slate-500 dark:text-slate-400">
                Topildi: {filteredGames.length} ta o‘yin
              </div>
            </div>

            {filteredGames.length === 0 ? (
              <div className="rounded-2xl bg-white dark:bg-[#0E131D] border border-slate-200 dark:border-white/10 p-12 text-center">
                <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-2">
                  {activePage === 'favorites'
                    ? 'Sevimlilar ro‘yxati hozircha bo‘sh'
                    : 'So‘rov bo‘yicha o‘yin topilmadi'}
                </h3>
                <p className="text-sm text-slate-600 dark:text-slate-400 max-w-md mx-auto mb-5">
                  {activePage === 'favorites'
                    ? 'O‘yin kartalaridagi yurakcha tugmasini bosib sevimli o‘yinlaringizni shu yerga saqlang.'
                    : 'Qidiruv matnini o‘zgartirib ko‘ring yoki barcha o‘yinlar ro‘yxatiga qayting.'}
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setSearchQuery('');
                    navigateTo('all');
                  }}
                  className="px-5 py-2.5 rounded-xl bg-sky-500 hover:bg-sky-400 text-slate-950 font-semibold text-sm cursor-pointer"
                >
                  Barcha o‘yinlarni ko‘rish
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
                {filteredGames.map((game) => (
                  <GameCard
                    key={game.id}
                    game={game}
                    isFavorite={state.favorites.includes(game.id)}
                    bestScore={state.records[game.id]}
                    onPlay={openGame}
                    onToggleFavorite={toggleFavorite}
                  />
                ))}
              </div>
            )}
          </section>
        )}

        {/* PAGE: FOYDALANUVCHI PROFILI */}
        {activePage === 'profile' && (
          <ProfileView
            state={state}
            onUpdateProfile={updateProfile}
            onPlayGame={openGame}
            onToggleSound={toggleSound}
            onToggleTheme={toggleTheme}
            onResetProgress={resetProgress}
          />
        )}
      </main>

      {/* Clean Footer */}
      <footer className="border-t border-slate-200 dark:border-white/10 mt-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 flex flex-wrap items-center justify-between gap-4 text-xs text-slate-500 dark:text-slate-400">
          <div className="font-semibold text-slate-700 dark:text-slate-300">
            GameVerse — Interaktiv Brauzer O‘yinlar Platformasi
          </div>
          <div className="flex flex-wrap items-center gap-4">
            <button type="button" onClick={() => navigateTo('all')} className="hover:text-sky-500 cursor-pointer">
              Barcha o‘yinlar
            </button>
            <button type="button" onClick={() => navigateTo('3d')} className="hover:text-sky-500 cursor-pointer">
              3D o‘yinlar
            </button>
            <button type="button" onClick={() => navigateTo('favorites')} className="hover:text-sky-500 cursor-pointer">
              Sevimlilar
            </button>
            <button type="button" onClick={() => navigateTo('profile')} className="hover:text-sky-500 cursor-pointer">
              Profil
            </button>
          </div>
        </div>
      </footer>

      {/* Active Game Player Modal */}
      {activeGame && (
        <GamePlayerModal
          game={activeGame}
          isFavorite={state.favorites.includes(activeGame.id)}
          bestScore={state.records[activeGame.id] ?? 0}
          soundEnabled={state.soundEnabled}
          onClose={() => setActiveGameId(null)}
          onToggleFavorite={toggleFavorite}
          onToggleSound={toggleSound}
          onScoreUpdate={recordGamePlay}
          onSwitchGame={(nextId) => openGame(nextId)}
        />
      )}
    </div>
  );
}
