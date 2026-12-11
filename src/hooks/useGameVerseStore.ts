import { useCallback, useEffect, useState } from 'react';
import { DEFAULT_AVATAR_IMAGE } from '../data/games';
import { GameVerseState, PlayerProfile } from '../types/game';
import { soundFX } from '../utils/sound';

const STORAGE_KEY = 'gameverse_state_v1';

const DEFAULT_STATE: GameVerseState = {
  favorites: ['snake', 'turbo-3d'],
  records: {},
  recentPlays: [],
  soundEnabled: true,
  theme: 'dark',
  profile: {
    username: 'KiberO‘yinchi',
    title: 'Neon Liga Ishtirokchisi',
    avatarUrl: DEFAULT_AVATAR_IMAGE,
    joinedAt: Date.now(),
    totalSessions: 0,
  },
};

function loadInitialState(): GameVerseState {
  if (typeof window === 'undefined') return DEFAULT_STATE;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_STATE;
    const parsed = JSON.parse(raw) as Partial<GameVerseState>;
    return {
      ...DEFAULT_STATE,
      ...parsed,
      profile: {
        ...DEFAULT_STATE.profile,
        ...(parsed.profile || {}),
      },
      favorites: Array.isArray(parsed.favorites) ? parsed.favorites : DEFAULT_STATE.favorites,
      records: parsed.records && typeof parsed.records === 'object' ? parsed.records : {},
      recentPlays: Array.isArray(parsed.recentPlays) ? parsed.recentPlays : [],
    };
  } catch {
    return DEFAULT_STATE;
  }
}

export function useGameVerseStore() {
  const [state, setState] = useState<GameVerseState>(loadInitialState);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota errors cleanly
    }
  }, [state]);

  useEffect(() => {
    soundFX.setEnabled(state.soundEnabled);
  }, [state.soundEnabled]);

  useEffect(() => {
    const root = document.documentElement;
    if (state.theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [state.theme]);

  const toggleFavorite = useCallback((gameId: string) => {
    soundFX.click();
    setState((prev) => {
      const exists = prev.favorites.includes(gameId);
      const favorites = exists
        ? prev.favorites.filter((id) => id !== gameId)
        : [gameId, ...prev.favorites];
      return { ...prev, favorites };
    });
  }, []);

  const recordGamePlay = useCallback((gameId: string, score?: number) => {
    setState((prev) => {
      const existingBest = prev.records[gameId];
      const nextRecords = { ...prev.records };
      if (typeof score === 'number' && score > 0) {
        if (existingBest === undefined || score > existingBest) {
          nextRecords[gameId] = score;
        }
      }

      const filteredRecent = prev.recentPlays.filter((entry) => entry.gameId !== gameId);
      const nextRecent = [
        {
          gameId,
          playedAt: Date.now(),
          lastScore: typeof score === 'number' ? score : prev.recentPlays.find((r) => r.gameId === gameId)?.lastScore,
        },
        ...filteredRecent,
      ].slice(0, 8);

      return {
        ...prev,
        records: nextRecords,
        recentPlays: nextRecent,
        profile: {
          ...prev.profile,
          totalSessions: score === undefined ? prev.profile.totalSessions + 1 : prev.profile.totalSessions,
        },
      };
    });
  }, []);

  const toggleSound = useCallback(() => {
    setState((prev) => {
      const nextSound = !prev.soundEnabled;
      soundFX.setEnabled(nextSound);
      if (nextSound) soundFX.click();
      return { ...prev, soundEnabled: nextSound };
    });
  }, []);

  const toggleTheme = useCallback(() => {
    soundFX.click();
    setState((prev) => ({
      ...prev,
      theme: prev.theme === 'dark' ? 'light' : 'dark',
    }));
  }, []);

  const updateProfile = useCallback((patch: Partial<PlayerProfile>) => {
    soundFX.click();
    setState((prev) => ({
      ...prev,
      profile: {
        ...prev.profile,
        ...patch,
      },
    }));
  }, []);

  const resetProgress = useCallback(() => {
    soundFX.click();
    setState((prev) => ({
      ...DEFAULT_STATE,
      soundEnabled: prev.soundEnabled,
      theme: prev.theme,
      profile: {
        ...DEFAULT_STATE.profile,
        username: prev.profile.username,
      },
    }));
  }, []);

  return {
    state,
    toggleFavorite,
    recordGamePlay,
    toggleSound,
    toggleTheme,
    updateProfile,
    resetProgress,
  };
}
