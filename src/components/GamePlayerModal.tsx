import React, { Component, ErrorInfo, ReactNode, useEffect } from 'react';
import { AlertTriangle, Heart, Info, Volume2, VolumeX, X } from 'lucide-react';
import { GameDefinition } from '../types/game';
import { soundFX } from '../utils/sound';
import { ClickChallengeGame } from './games/ClickChallengeGame';
import { ExternalGameFrame } from './games/ExternalGameFrame';
import { MemoryLogicGame } from './games/MemoryLogicGame';
import { PenaltyGame } from './games/PenaltyGame';
import { SnakeGame } from './games/SnakeGame';
import { TicTacToeGame } from './games/TicTacToeGame';
import { Turbo3DGame } from './games/Turbo3DGame';

interface ErrorBoundaryState {
  hasError: boolean;
}

class GameErrorBoundary extends Component<{ children: ReactNode; onReset: () => void }, ErrorBoundaryState> {
  state: ErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  componentDidCatch(_error: Error, _info: ErrorInfo) {
    // Handled gracefully in UI
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="w-full min-h-[320px] rounded-2xl bg-[#090D16] border border-rose-500/30 flex flex-col items-center justify-center p-8 text-center">
          <AlertTriangle className="w-10 h-10 text-rose-400 mb-3" />
          <h3 className="text-lg font-bold text-white mb-1">O‘yinni ishga tushirishda xatolik</h3>
          <p className="text-sm text-slate-300 max-w-md mb-5">
            Ushbu o‘yin modulida kutilmagan texnik nosozlik yuz berdi. Qayta yuklab ko‘ring yoki katalogga qayting.
          </p>
          <button
            type="button"
            onClick={() => {
              this.setState({ hasError: false });
              this.props.onReset();
            }}
            className="px-5 py-2.5 rounded-lg bg-sky-500 hover:bg-sky-400 text-slate-950 font-semibold text-sm cursor-pointer"
          >
            Katalogga qaytish
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}

interface GamePlayerModalProps {
  game: GameDefinition;
  isFavorite: boolean;
  bestScore: number;
  soundEnabled: boolean;
  onClose: () => void;
  onToggleFavorite: (gameId: string) => void;
  onToggleSound: () => void;
  onScoreUpdate: (gameId: string, score: number) => void;
  onSwitchGame: (gameId: string) => void;
}

export const GamePlayerModal: React.FC<GamePlayerModalProps> = ({
  game,
  isFavorite,
  bestScore,
  soundEnabled,
  onClose,
  onToggleFavorite,
  onToggleSound,
  onScoreUpdate,
  onSwitchGame,
}) => {
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose]);

  const handleScore = (score: number) => {
    onScoreUpdate(game.id, score);
  };

  const renderGameEngine = () => {
    if (game.sourceType === 'external') {
      return (
        <ExternalGameFrame
          game={game}
          onSwitchToGame={onSwitchGame}
          onBackToCatalog={onClose}
        />
      );
    }

    switch (game.id) {
      case 'snake':
        return <SnakeGame bestScore={bestScore} onScoreUpdate={handleScore} />;
      case 'tictactoe':
        return <TicTacToeGame bestScore={bestScore} onScoreUpdate={handleScore} />;
      case 'clicker':
        return <ClickChallengeGame bestScore={bestScore} onScoreUpdate={handleScore} />;
      case 'turbo-3d':
        return <Turbo3DGame bestScore={bestScore} onScoreUpdate={handleScore} />;
      case 'penalty-sport':
        return <PenaltyGame bestScore={bestScore} onScoreUpdate={handleScore} />;
      case 'memory-logic':
        return <MemoryLogicGame bestScore={bestScore} onScoreUpdate={handleScore} />;
      default:
        return (
          <div className="p-8 text-center rounded-2xl bg-[#090D16] border border-amber-500/30 text-slate-200">
            <AlertTriangle className="w-8 h-8 text-amber-400 mx-auto mb-2" />
            O‘yin dvigateli topilmadi.
          </div>
        );
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-3 sm:p-6 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-label={game.title}
    >
      <div className="w-full max-w-5xl rounded-2xl bg-white dark:bg-[#0B0F19] border border-slate-200 dark:border-white/15 shadow-2xl overflow-hidden my-auto">
        {/* Top Modal Header */}
        <div className="flex flex-wrap items-center justify-between gap-4 px-5 py-4 border-b border-slate-200 dark:border-white/10">
          <div className="min-w-0">
            <div className="text-xs text-sky-600 dark:text-sky-400 font-medium">
              {game.primaryCategoryLabel}
            </div>
            <h2 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white truncate">
              {game.title}
            </h2>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={onToggleSound}
              aria-label={soundEnabled ? 'Ovozni o‘chirish' : 'Ovozni yoqish'}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-300 dark:border-white/15 hover:bg-slate-100 dark:hover:bg-white/10 text-slate-700 dark:text-slate-200 text-xs font-medium cursor-pointer whitespace-nowrap"
            >
              {soundEnabled ? <Volume2 className="w-4 h-4 text-emerald-500" /> : <VolumeX className="w-4 h-4 text-slate-400" />}
              <span className="hidden sm:inline">{soundEnabled ? 'Ovoz yoqilgan' : 'Ovoz o‘chirilgan'}</span>
            </button>

            <button
              type="button"
              onClick={() => onToggleFavorite(game.id)}
              aria-label={isFavorite ? 'Sevimlilardan olib tashlash' : 'Sevimlilarga qo‘shish'}
              className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border text-xs font-medium cursor-pointer whitespace-nowrap ${
                isFavorite
                  ? 'bg-rose-500/15 border-rose-500/40 text-rose-500'
                  : 'border-slate-300 dark:border-white/15 hover:bg-slate-100 dark:hover:bg-white/10 text-slate-700 dark:text-slate-200'
              }`}
            >
              <Heart className={`w-4 h-4 ${isFavorite ? 'fill-current' : ''}`} />
              <span className="hidden sm:inline">{isFavorite ? 'Sevimlida' : 'Sevimlilarga'}</span>
            </button>

            <button
              type="button"
              onClick={() => {
                soundFX.click();
                onClose();
              }}
              aria-label="O‘yinni yopish"
              className="w-10 h-10 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 flex items-center justify-center cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Game Arena Body */}
        <div className="p-4 sm:p-6">
          <GameErrorBoundary key={game.id} onReset={onClose}>
            {renderGameEngine()}
          </GameErrorBoundary>
        </div>

        {/* Bottom Info Footer */}
        <div className="px-5 py-3.5 bg-slate-50 dark:bg-[#070A11] border-t border-slate-200 dark:border-white/10 flex flex-wrap items-center justify-between gap-3 text-xs text-slate-600 dark:text-slate-400">
          <div className="flex items-center gap-2">
            <Info className="w-4 h-4 text-sky-500 shrink-0" />
            <span>{game.controlsHint}</span>
          </div>
          <span className="text-slate-500 dark:text-slate-500">Yopish: ESC</span>
        </div>
      </div>
    </div>
  );
};
