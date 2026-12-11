import React, { useEffect, useState } from 'react';
import { AlertCircle, ArrowRight, RefreshCw, WifiOff } from 'lucide-react';
import { GameDefinition } from '../../types/game';
import { getGameById } from '../../data/games';
import { soundFX } from '../../utils/sound';

interface ExternalGameFrameProps {
  game: GameDefinition;
  onSwitchToGame: (gameId: string) => void;
  onBackToCatalog: () => void;
}

export const ExternalGameFrame: React.FC<ExternalGameFrameProps> = ({
  game,
  onSwitchToGame,
  onBackToCatalog,
}) => {
  const [status, setStatus] = useState<'loading' | 'error'>('loading');
  const [attempt, setAttempt] = useState(0);

  const fallbackGame = game.fallbackGameId ? getGameById(game.fallbackGameId) : undefined;

  useEffect(() => {
    setStatus('loading');
    const timer = window.setTimeout(() => {
      // Tashqi demo manba javob bermasa bo'sh ekran o'rniga aniq xato holatini ko'rsatamiz
      setStatus('error');
    }, 900);
    return () => window.clearTimeout(timer);
  }, [game.id, attempt]);

  if (status === 'loading') {
    return (
      <div className="w-full min-h-[360px] rounded-2xl bg-[#090D16] border border-white/10 flex flex-col items-center justify-center p-8 text-center">
        <div className="w-10 h-10 rounded-full border-2 border-sky-400 border-t-transparent animate-spin mb-4" />
        <h3 className="text-lg font-semibold text-white mb-1">{game.title} yuklanmoqda...</h3>
        <p className="text-sm text-slate-400">Tashqi o‘yin serveri bilan ulanish tekshirilmoqda.</p>
      </div>
    );
  }

  return (
    <div className="w-full min-h-[360px] rounded-2xl bg-[#090D16] border border-amber-500/30 flex flex-col items-center justify-center p-8 text-center">
      <div className="w-14 h-14 rounded-2xl bg-amber-500/15 border border-amber-500/30 flex items-center justify-center text-amber-400 mb-4">
        <WifiOff className="w-7 h-7" />
      </div>
      <h3 className="text-xl font-bold text-white mb-2">Tashqi o‘yinni ochib bo‘lmadi</h3>
      <p className="text-sm text-slate-300 max-w-md leading-relaxed mb-6">
        “{game.title}” tashqi serveri hozircha javob bermayapti yoki xavfsizlik cheklovi (CORS/iframe) sababli yuklanmadi. Bo‘sh sahifa o‘rniga GameVerse ichidagi tezkor muqobil o‘yinni sinab ko‘rishingiz mumkin.
      </p>

      <div className="flex flex-wrap items-center justify-center gap-3">
        <button
          type="button"
          onClick={() => {
            soundFX.click();
            setAttempt((a) => a + 1);
          }}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg border border-white/15 hover:bg-white/10 text-slate-200 text-sm font-medium transition-colors cursor-pointer whitespace-nowrap"
        >
          <RefreshCw className="w-4 h-4" />
          Qayta urinish
        </button>

        {fallbackGame && (
          <button
            type="button"
            onClick={() => {
              soundFX.click();
              onSwitchToGame(fallbackGame.id);
            }}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-semibold text-sm transition-colors cursor-pointer whitespace-nowrap"
          >
            <span>{fallbackGame.title} o‘yinini ochish</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        )}

        <button
          type="button"
          onClick={() => {
            soundFX.click();
            onBackToCatalog();
          }}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-white text-sm font-medium transition-colors cursor-pointer whitespace-nowrap"
        >
          <AlertCircle className="w-4 h-4" />
          Katalogga qaytish
        </button>
      </div>
    </div>
  );
};
