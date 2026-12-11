import React from 'react';
import { Heart, Play, Trophy } from 'lucide-react';
import { GameDefinition } from '../types/game';
import { GameCoverArtwork } from './GameCoverArtwork';

interface GameCardProps {
  game: GameDefinition;
  isFavorite: boolean;
  bestScore?: number;
  onPlay: (gameId: string) => void;
  onToggleFavorite: (gameId: string) => void;
}

export const GameCard: React.FC<GameCardProps> = ({
  game,
  isFavorite,
  bestScore,
  onPlay,
  onToggleFavorite,
}) => {
  const accentBtnClass =
    game.accentColor === 'emerald'
      ? 'bg-emerald-500 hover:bg-emerald-400 text-slate-950'
      : game.accentColor === 'violet'
        ? 'bg-violet-500 hover:bg-violet-400 text-white'
        : 'bg-sky-500 hover:bg-sky-400 text-slate-950';

  const borderHoverClass =
    game.accentColor === 'emerald'
      ? 'hover:border-emerald-500/50'
      : game.accentColor === 'violet'
        ? 'hover:border-violet-500/50'
        : 'hover:border-sky-500/50';

  return (
    <article
      className={`group flex flex-col rounded-2xl bg-white dark:bg-[#0E131D] border border-slate-200 dark:border-white/10 ${borderHoverClass} overflow-hidden transition-all duration-200 hover:-translate-y-1 shadow-sm dark:shadow-none`}
    >
      {/* 4:3 Media Container */}
      <div
        onClick={() => onPlay(game.id)}
        className="relative aspect-[4/3] w-full overflow-hidden bg-slate-900 cursor-pointer"
      >
        <GameCoverArtwork game={game} />
        <div className="absolute inset-0 bg-gradient-to-t from-black/65 via-transparent to-transparent pointer-events-none" />

        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onToggleFavorite(game.id);
          }}
          aria-label={isFavorite ? `${game.title} sevimlilardan olib tashlash` : `${game.title} sevimlilarga qo‘shish`}
          className={`absolute top-3 right-3 w-10 h-10 rounded-xl flex items-center justify-center border transition-colors cursor-pointer ${
            isFavorite
              ? 'bg-rose-500/90 border-rose-400 text-white'
              : 'bg-black/55 border-white/15 text-slate-200 hover:bg-black/75 hover:text-white'
          }`}
        >
          <Heart className={`w-4 h-4 ${isFavorite ? 'fill-current' : ''}`} />
        </button>
      </div>

      {/* Card Content */}
      <div className="flex flex-col flex-1 p-4 sm:p-5">
        <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400 mb-1.5">
          <span className="font-medium text-sky-600 dark:text-sky-400">{game.primaryCategoryLabel}</span>
          {bestScore !== undefined && bestScore > 0 && (
            <>
              <span aria-hidden="true">·</span>
              <span className="inline-flex items-center gap-1 font-mono-num text-emerald-600 dark:text-emerald-400 font-medium">
                <Trophy className="w-3 h-3" />
                {bestScore} {game.scoreUnit}
              </span>
            </>
          )}
        </div>

        <h3 className="text-lg font-bold text-slate-900 dark:text-white leading-snug mb-1.5">
          {game.title}
        </h3>

        <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed line-clamp-2 mb-5 flex-1">
          {game.shortDesc}
        </p>

        <button
          type="button"
          onClick={() => onPlay(game.id)}
          className={`w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap ${accentBtnClass}`}
        >
          <Play className="w-4 h-4 fill-current" />
          O‘ynash
        </button>
      </div>
    </article>
  );
};
