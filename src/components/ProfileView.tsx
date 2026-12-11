import React, { useState } from 'react';
import { Award, Check, Clock, Edit3, Heart, Play, RotateCcw, Sun, Moon, Trophy, Volume2, VolumeX } from 'lucide-react';
import { GAMES_CATALOG, getGameById } from '../data/games';
import { GameVerseState, PlayerProfile } from '../types/game';

interface ProfileViewProps {
  state: GameVerseState;
  onUpdateProfile: (patch: Partial<PlayerProfile>) => void;
  onPlayGame: (gameId: string) => void;
  onToggleSound: () => void;
  onToggleTheme: () => void;
  onResetProgress: () => void;
}

const TITLE_PRESETS = [
  'Neon Liga Ishtirokchisi',
  '2D Arkada Ustasi',
  '3D Trassa Chempioni',
  'Mantiqiy Strateg',
];

export const ProfileView: React.FC<ProfileViewProps> = ({
  state,
  onUpdateProfile,
  onPlayGame,
  onToggleSound,
  onToggleTheme,
  onResetProgress,
}) => {
  const [editing, setEditing] = useState(false);
  const [nameInput, setNameInput] = useState(state.profile.username);
  const [titleInput, setTitleInput] = useState(state.profile.title);
  const [confirmReset, setConfirmReset] = useState(false);

  const playableGames = GAMES_CATALOG.filter((g) => g.sourceType === 'internal');
  const totalRecordsCount = Object.keys(state.records).length;
  const totalScoreSum = Object.values(state.records).reduce((acc, v) => acc + v, 0);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = nameInput.trim() || 'KiberO‘yinchi';
    onUpdateProfile({
      username: cleaned,
      title: titleInput,
    });
    setEditing(false);
  };

  return (
    <div className="space-y-8">
      {/* Profile Header Banner */}
      <section className="rounded-2xl bg-white dark:bg-[#0E131D] border border-slate-200 dark:border-white/10 p-6 sm:p-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div className="flex items-center gap-5">
          <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-2xl overflow-hidden border-2 border-sky-500/40 bg-slate-900 shrink-0">
            <img
              src={state.profile.avatarUrl}
              alt={state.profile.username}
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
          </div>

          <div>
            {!editing ? (
              <>
                <div className="text-xs font-medium text-sky-600 dark:text-sky-400 mb-1">
                  {state.profile.title}
                </div>
                <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white">
                  {state.profile.username}
                </h1>
                <div className="mt-2 flex flex-wrap items-center gap-3 text-xs text-slate-500 dark:text-slate-400">
                  <span>O‘yin seanslari: <strong className="font-mono-num text-slate-800 dark:text-slate-200">{state.profile.totalSessions}</strong></span>
                  <span aria-hidden="true">·</span>
                  <span>Sevimlilar: <strong className="font-mono-num text-slate-800 dark:text-slate-200">{state.favorites.length}</strong></span>
                  <span aria-hidden="true">·</span>
                  <span>Rekordlar: <strong className="font-mono-num text-emerald-600 dark:text-emerald-400">{totalRecordsCount}</strong></span>
                </div>
              </>
            ) : (
              <form onSubmit={handleSave} className="space-y-3">
                <div className="flex flex-wrap gap-2.5">
                  <input
                    type="text"
                    maxLength={24}
                    value={nameInput}
                    onChange={(e) => setNameInput(e.target.value)}
                    placeholder="O‘yinchi nomi"
                    className="px-3.5 py-2 rounded-lg bg-slate-100 dark:bg-[#151E2E] border border-slate-300 dark:border-white/15 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-sky-500"
                  />
                  <select
                    value={titleInput}
                    onChange={(e) => setTitleInput(e.target.value)}
                    className="px-3.5 py-2 rounded-lg bg-slate-100 dark:bg-[#151E2E] border border-slate-300 dark:border-white/15 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-sky-500"
                  >
                    {TITLE_PRESETS.map((t) => (
                      <option key={t} value={t}>
                        {t}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="submit"
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-semibold text-xs cursor-pointer"
                  >
                    <Check className="w-3.5 h-3.5" />
                    Saqlash
                  </button>
                  <button
                    type="button"
                    onClick={() => setEditing(false)}
                    className="px-3.5 py-2 rounded-lg border border-slate-300 dark:border-white/15 text-xs text-slate-700 dark:text-slate-300 cursor-pointer"
                  >
                    Bekor qilish
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>

        {!editing && (
          <button
            type="button"
            onClick={() => {
              setNameInput(state.profile.username);
              setTitleInput(state.profile.title);
              setEditing(true);
            }}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-slate-300 dark:border-white/15 hover:bg-slate-100 dark:hover:bg-white/5 text-slate-800 dark:text-slate-100 text-sm font-medium transition-colors cursor-pointer whitespace-nowrap"
          >
            <Edit3 className="w-4 h-4" />
            Profilni tahrirlash
          </button>
        )}
      </section>

      {/* Summary KPI Row */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-4 rounded-xl bg-white dark:bg-[#0E131D] border border-slate-200 dark:border-white/10">
          <div className="text-xs text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
            <Trophy className="w-3.5 h-3.5 text-emerald-500" />
            Umumiy rekord ballari
          </div>
          <div className="text-2xl font-extrabold font-mono-num text-emerald-600 dark:text-emerald-400 mt-1">
            {totalScoreSum}
          </div>
        </div>
        <div className="p-4 rounded-xl bg-white dark:bg-[#0E131D] border border-slate-200 dark:border-white/10">
          <div className="text-xs text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
            <Award className="w-3.5 h-3.5 text-sky-500" />
            O‘zlashtirilgan o‘yinlar
          </div>
          <div className="text-2xl font-extrabold font-mono-num text-sky-600 dark:text-sky-400 mt-1">
            {totalRecordsCount}/{playableGames.length}
          </div>
        </div>
        <div className="p-4 rounded-xl bg-white dark:bg-[#0E131D] border border-slate-200 dark:border-white/10">
          <div className="text-xs text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
            <Heart className="w-3.5 h-3.5 text-rose-500" />
            Sevimli o‘yinlar
          </div>
          <div className="text-2xl font-extrabold font-mono-num text-rose-500 mt-1">
            {state.favorites.length}
          </div>
        </div>
        <div className="p-4 rounded-xl bg-white dark:bg-[#0E131D] border border-slate-200 dark:border-white/10">
          <div className="text-xs text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
            <Clock className="w-3.5 h-3.5 text-violet-500" />
            Oxirgi o‘ynalganlar
          </div>
          <div className="text-2xl font-extrabold font-mono-num text-violet-600 dark:text-violet-400 mt-1">
            {state.recentPlays.length}
          </div>
        </div>
      </section>

      {/* Personal Records & Preferences Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Personal Records Table */}
        <section className="lg:col-span-2 rounded-2xl bg-white dark:bg-[#0E131D] border border-slate-200 dark:border-white/10 p-6">
          <h2 className="text-xl font-bold text-slate-900 dark:text-white mb-4">Shaxsiy rekordlar jadvali</h2>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 dark:border-white/10 text-xs text-slate-500 dark:text-slate-400">
                  <th className="py-2.5 pr-4 font-medium">O‘yin</th>
                  <th className="py-2.5 px-4 font-medium">Kategoriya</th>
                  <th className="py-2.5 px-4 font-medium">Eng yaxshi natija</th>
                  <th className="py-2.5 pl-4 text-right font-medium">Harakat</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-white/5 text-sm">
                {playableGames.map((g) => {
                  const rec = state.records[g.id];
                  return (
                    <tr key={g.id} className="hover:bg-slate-50 dark:hover:bg-white/[0.02]">
                      <td className="py-3 pr-4 font-semibold text-slate-900 dark:text-white">{g.title}</td>
                      <td className="py-3 px-4 text-slate-500 dark:text-slate-400">{g.primaryCategoryLabel}</td>
                      <td className="py-3 px-4 font-mono-num">
                        {rec !== undefined ? (
                          <span className="font-bold text-emerald-600 dark:text-emerald-400">
                            {rec} {g.scoreUnit}
                          </span>
                        ) : (
                          <span className="text-slate-400">Hali o‘ynalmagan</span>
                        )}
                      </td>
                      <td className="py-3 pl-4 text-right">
                        <button
                          type="button"
                          onClick={() => onPlayGame(g.id)}
                          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-sky-500/15 hover:bg-sky-500/25 text-sky-600 dark:text-sky-400 text-xs font-semibold cursor-pointer whitespace-nowrap"
                        >
                          <Play className="w-3 h-3 fill-current" />
                          O‘ynash
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>

        {/* Settings & Recent History */}
        <section className="space-y-6">
          <div className="rounded-2xl bg-white dark:bg-[#0E131D] border border-slate-200 dark:border-white/10 p-6 space-y-4">
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">Sozlamalar</h2>

            <div className="flex items-center justify-between gap-3">
              <div>
                <div className="text-sm font-medium text-slate-900 dark:text-white">Ovoz effektlari</div>
                <div className="text-xs text-slate-500 dark:text-slate-400">O‘yin ichidagi audio signallar</div>
              </div>
              <button
                type="button"
                onClick={onToggleSound}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold cursor-pointer whitespace-nowrap ${
                  state.soundEnabled
                    ? 'bg-emerald-500 text-slate-950'
                    : 'bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-300'
                }`}
              >
                {state.soundEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
                {state.soundEnabled ? 'Yoqilgan' : 'O‘chirilgan'}
              </button>
            </div>

            <div className="flex items-center justify-between gap-3 pt-2 border-t border-slate-100 dark:border-white/5">
              <div>
                <div className="text-sm font-medium text-slate-900 dark:text-white">Interfeys mavzusi</div>
                <div className="text-xs text-slate-500 dark:text-slate-400">Tungi (Dark) yoki kunduzgi rejim</div>
              </div>
              <button
                type="button"
                onClick={onToggleTheme}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-slate-200 dark:bg-slate-800 hover:bg-slate-300 dark:hover:bg-slate-700 text-slate-900 dark:text-white text-xs font-semibold cursor-pointer whitespace-nowrap"
              >
                {state.theme === 'dark' ? <Moon className="w-4 h-4 text-sky-400" /> : <Sun className="w-4 h-4 text-amber-500" />}
                {state.theme === 'dark' ? 'Dark Mode' : 'Light Mode'}
              </button>
            </div>

            <div className="pt-3 border-t border-slate-100 dark:border-white/5">
              {!confirmReset ? (
                <button
                  type="button"
                  onClick={() => setConfirmReset(true)}
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-rose-500 hover:text-rose-400 cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  Rekordlar va tarixni tozalash
                </button>
              ) : (
                <div className="space-y-2">
                  <p className="text-xs text-slate-600 dark:text-slate-300">Barcha rekordlar o‘chirilsinmi?</p>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        onResetProgress();
                        setConfirmReset(false);
                      }}
                      className="px-3 py-1.5 rounded-lg bg-rose-500 text-white text-xs font-semibold cursor-pointer"
                    >
                      Ha, tozalash
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmReset(false)}
                      className="px-3 py-1.5 rounded-lg border border-slate-300 dark:border-white/15 text-xs text-slate-700 dark:text-slate-300 cursor-pointer"
                    >
                      Bekor qilish
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Recent plays list */}
          <div className="rounded-2xl bg-white dark:bg-[#0E131D] border border-slate-200 dark:border-white/10 p-6">
            <h2 className="text-lg font-bold text-slate-900 dark:text-white mb-3">Oxirgi o‘ynalganlar</h2>
            {state.recentPlays.length === 0 ? (
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Hali birorta o‘yin o‘ynamadingiz. O‘yinlarni boshlang va tarixingiz shu yerda saqlanadi.
              </p>
            ) : (
              <ul className="divide-y divide-slate-100 dark:divide-white/5">
                {state.recentPlays.slice(0, 5).map((entry) => {
                  const g = getGameById(entry.gameId);
                  if (!g) return null;
                  return (
                    <li key={entry.gameId} className="py-2.5 flex items-center justify-between gap-3">
                      <div className="min-w-0">
                        <div className="text-sm font-semibold text-slate-900 dark:text-white truncate">{g.title}</div>
                        <div className="text-xs text-slate-500 dark:text-slate-400">
                          {entry.lastScore !== undefined ? `Oxirgi natija: ${entry.lastScore} ${g.scoreUnit}` : g.primaryCategoryLabel}
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => onPlayGame(g.id)}
                        className="px-2.5 py-1 rounded-md bg-slate-100 dark:bg-slate-800 hover:bg-sky-500/20 text-xs font-medium text-slate-800 dark:text-slate-200 cursor-pointer shrink-0"
                      >
                        Ochish
                      </button>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        </section>
      </div>
    </div>
  );
};
