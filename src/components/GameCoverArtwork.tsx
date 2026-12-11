import React, { useState } from 'react';
import { Car, Cpu, Gamepad2, Globe, ShieldAlert, Trophy } from 'lucide-react';
import { GameDefinition } from '../types/game';

interface GameCoverArtworkProps {
  game: GameDefinition;
}

export const GameCoverArtwork: React.FC<GameCoverArtworkProps> = ({ game }) => {
  const [imgError, setImgError] = useState(false);

  if (game.thumbnail && !imgError) {
    return (
      <img
        src={game.thumbnail}
        alt={`${game.title} o‘yini muqovasi`}
        referrerPolicy="no-referrer"
        onError={() => setImgError(true)}
        className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
      />
    );
  }

  // Bespoke vector & geometric fallback artwork for secondary or failed-image cards
  if (game.artworkVariant === 'penalty') {
    return (
      <div className="w-full h-full bg-gradient-to-br from-[#071512] via-[#0C241E] to-[#0A1320] flex items-center justify-center relative overflow-hidden">
        <svg viewBox="0 0 320 240" className="w-full h-full" aria-hidden="true">
          <defs>
            <linearGradient id="goalGlow" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#10B981" stopOpacity="0.45" />
              <stop offset="100%" stopColor="#38BDF8" stopOpacity="0.15" />
            </linearGradient>
          </defs>
          <rect x="0" y="175" width="320" height="65" fill="#064E3B" fillOpacity="0.35" />
          <path d="M60 175 L60 55 L260 55 L260 175" fill="url(#goalGlow)" stroke="#34D399" strokeWidth="4" />
          <line x1="126" y1="55" x2="126" y2="175" stroke="#34D399" strokeOpacity="0.22" strokeWidth="1.5" />
          <line x1="194" y1="55" x2="194" y2="175" stroke="#34D399" strokeOpacity="0.22" strokeWidth="1.5" />
          <line x1="60" y1="115" x2="260" y2="115" stroke="#34D399" strokeOpacity="0.22" strokeWidth="1.5" />
          <circle cx="218" cy="92" r="16" fill="#0F172A" stroke="#38BDF8" strokeWidth="3" />
          <path d="M115 162 Q165 110 210 95" fill="none" stroke="#38BDF8" strokeWidth="2.5" strokeDasharray="5 5" />
        </svg>
        <Trophy className="w-8 h-8 text-emerald-400/70 absolute bottom-4 right-4" />
      </div>
    );
  }

  if (game.artworkVariant === 'memory') {
    return (
      <div className="w-full h-full bg-gradient-to-br from-[#120D24] via-[#1B1236] to-[#0B1120] flex items-center justify-center relative overflow-hidden p-6">
        <div className="grid grid-cols-3 gap-2.5 w-44">
          {[0, 1, 2, 3, 4, 5].map((idx) => (
            <div
              key={idx}
              className={`h-12 rounded-lg border flex items-center justify-center ${
                idx === 1 || idx === 4
                  ? 'bg-violet-500/25 border-violet-400 text-violet-300'
                  : 'bg-white/5 border-white/10 text-slate-500'
              }`}
            >
              {idx === 1 || idx === 4 ? <Cpu className="w-5 h-5" /> : <span className="w-2 h-2 rounded-sm bg-white/20" />}
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (game.artworkVariant === 'external-rally') {
    return (
      <div className="w-full h-full bg-gradient-to-br from-[#0A1428] via-[#101C36] to-[#070B14] flex flex-col items-center justify-center p-6 text-center">
        <div className="w-12 h-12 rounded-xl bg-sky-500/15 border border-sky-400/30 flex items-center justify-center text-sky-400 mb-3">
          <Car className="w-6 h-6" />
        </div>
        <span className="text-xs font-medium text-sky-300/80 flex items-center gap-1.5">
          <Globe className="w-3.5 h-3.5" />
          Tashqi server moduli
        </span>
      </div>
    );
  }

  if (game.artworkVariant === 'external-stadium') {
    return (
      <div className="w-full h-full bg-gradient-to-br from-[#140F29] via-[#1A1336] to-[#080B14] flex flex-col items-center justify-center p-6 text-center">
        <div className="w-12 h-12 rounded-xl bg-violet-500/15 border border-violet-400/30 flex items-center justify-center text-violet-400 mb-3">
          <ShieldAlert className="w-6 h-6" />
        </div>
        <span className="text-xs font-medium text-violet-300/80 flex items-center gap-1.5">
          <Globe className="w-3.5 h-3.5" />
          Tashqi server moduli
        </span>
      </div>
    );
  }

  return (
    <div className="w-full h-full bg-gradient-to-br from-[#0C1322] to-[#111B30] flex flex-col items-center justify-center p-6 text-center">
      <Gamepad2 className="w-10 h-10 text-sky-400 mb-2" />
      <span className="text-sm font-semibold text-slate-200">{game.title}</span>
    </div>
  );
};
