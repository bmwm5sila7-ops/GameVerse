export type PageId =
  | 'home'
  | 'all'
  | '2d'
  | '3d'
  | 'racing'
  | 'sport'
  | 'logic'
  | 'popular'
  | 'favorites'
  | 'profile';

export type GameCategory = '2d' | '3d' | 'racing' | 'sport' | 'logic';

export type GameSourceType = 'internal' | 'external';

export interface GameDefinition {
  id: string;
  title: string;
  shortDesc: string;
  fullDesc: string;
  categories: GameCategory[];
  primaryCategoryLabel: string;
  isPopular: boolean;
  sourceType: GameSourceType;
  externalUrl?: string;
  fallbackGameId?: string;
  thumbnail?: string;
  artworkVariant?: 'penalty' | 'memory' | 'external-rally' | 'external-stadium';
  accentColor: 'blue' | 'violet' | 'emerald';
  controlsHint: string;
  scoreUnit: string;
  higherIsBetter: boolean;
}

export interface RecentPlayEntry {
  gameId: string;
  playedAt: number;
  lastScore?: number;
}

export interface PlayerProfile {
  username: string;
  title: string;
  avatarUrl: string;
  joinedAt: number;
  totalSessions: number;
}

export interface GameVerseState {
  favorites: string[];
  records: Record<string, number>;
  recentPlays: RecentPlayEntry[];
  soundEnabled: boolean;
  theme: 'dark' | 'light';
  profile: PlayerProfile;
}
