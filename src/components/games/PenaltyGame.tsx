import React, { useState } from 'react';
import { RotateCcw, Trophy } from 'lucide-react';
import { soundFX } from '../../utils/sound';

interface PenaltyGameProps {
  bestScore: number;
  onScoreUpdate: (score: number) => void;
}

const ZONES = [
  { id: 0, label: 'Chap yuqori' },
  { id: 1, label: 'Markaz yuqori' },
  { id: 2, label: 'O‘ng yuqori' },
  { id: 3, label: 'Chap pastki' },
  { id: 4, label: 'Markaz pastki' },
  { id: 5, label: 'O‘ng pastki' },
];

export const PenaltyGame: React.FC<PenaltyGameProps> = ({ bestScore, onScoreUpdate }) => {
  const [round, setRound] = useState(1);
  const [score, setScore] = useState(0);
  const [goals, setGoals] = useState(0);
  const [streak, setStreak] = useState(0);
  const [lastOutcome, setLastOutcome] = useState<'IDLE' | 'GOAL' | 'SAVED'>('IDLE');
  const [keeperZone, setKeeperZone] = useState<number>(4);
  const [shotZone, setShotZone] = useState<number | null>(null);
  const [isAnimating, setIsAnimating] = useState(false);

  const maxRounds = 5;
  const finished = round > maxRounds;

  const resetSeries = () => {
    soundFX.click();
    setRound(1);
    setScore(0);
    setGoals(0);
    setStreak(0);
    setLastOutcome('IDLE');
    setKeeperZone(4);
    setShotZone(null);
    setIsAnimating(false);
  };

  const shootAt = (zoneId: number) => {
    if (isAnimating || finished) return;
    setIsAnimating(true);
    setShotZone(zoneId);
    soundFX.move();

    const dive = Math.floor(Math.random() * 6);
    setKeeperZone(dive);

    window.setTimeout(() => {
      const isGoal = dive !== zoneId;
      let nextScore = score;
      if (isGoal) {
        const nextStreak = streak + 1;
        const pts = 20 + nextStreak * 10;
        nextScore = score + pts;
        setScore(nextScore);
        setGoals((g) => g + 1);
        setStreak(nextStreak);
        setLastOutcome('GOAL');
        soundFX.score();
      } else {
        setStreak(0);
        setLastOutcome('SAVED');
        soundFX.gameOver();
      }

      const nextRound = round + 1;
      setRound(nextRound);
      if (nextRound > maxRounds) {
        onScoreUpdate(nextScore);
      }
      setIsAnimating(false);
    }, 450);
  };

  const keeperX = keeperZone % 3;
  const keeperY = Math.floor(keeperZone / 3);

  return (
    <div className="flex flex-col lg:flex-row gap-6 items-center lg:items-start justify-center w-full">
      <div className="w-full max-w-lg flex flex-col items-center">
        <div className="w-full rounded-2xl bg-[#090D16] border border-emerald-500/30 p-5 shadow-xl">
          <div className="flex items-center justify-between text-xs text-slate-300 mb-3">
            <span>
              Zarba: <span className="font-mono-num font-bold text-white">{Math.min(round, maxRounds)}/{maxRounds}</span>
            </span>
            <span>
              {lastOutcome === 'GOAL' && <strong className="text-emerald-400">GOL! Ajoyib zarba!</strong>}
              {lastOutcome === 'SAVED' && <strong className="text-rose-400">Darvozabon qaytardi!</strong>}
              {lastOutcome === 'IDLE' && <span className="text-slate-400">Nishon hududini bosing</span>}
            </span>
          </div>

          {/* Goal Frame */}
          <div className="relative rounded-xl border-4 border-slate-200/80 border-b-0 bg-gradient-to-b from-emerald-950/50 to-emerald-900/20 p-3">
            <div className="grid grid-cols-3 gap-2.5 relative z-10">
              {ZONES.map((z) => {
                const isKeeperHere = keeperX === z.id % 3 && keeperY === Math.floor(z.id / 3);
                const isBallHere = shotZone === z.id;
                return (
                  <button
                    key={z.id}
                    type="button"
                    disabled={isAnimating || finished}
                    onClick={() => shootAt(z.id)}
                    className={`h-24 sm:h-28 rounded-lg border transition-all flex flex-col items-center justify-center gap-1 cursor-pointer disabled:cursor-default ${
                      isBallHere && lastOutcome === 'GOAL'
                        ? 'bg-emerald-500/30 border-emerald-400'
                        : isBallHere && lastOutcome === 'SAVED'
                          ? 'bg-rose-500/30 border-rose-400'
                          : 'bg-white/5 border-white/10 hover:bg-sky-500/20 hover:border-sky-400/50'
                    }`}
                  >
                    {isKeeperHere && (
                      <span className="px-2 py-0.5 rounded bg-violet-500 text-white text-[11px] font-semibold">
                        Darvozabon
                      </span>
                    )}
                    {isBallHere && <span className="text-lg font-bold text-emerald-300">TO‘P</span>}
                    {!isKeeperHere && !isBallHere && (
                      <span className="text-xs text-slate-400">{z.label}</span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>
          <div className="h-3 rounded-b-lg bg-emerald-600/40 border-t border-emerald-400/30" />
        </div>
      </div>

      {/* Stats & Controls */}
      <div className="w-full max-w-xs flex flex-col gap-4">
        <div className="grid grid-cols-2 gap-3">
          <div className="p-3.5 rounded-xl bg-slate-100 dark:bg-[#111827] border border-slate-200 dark:border-white/10">
            <div className="text-xs text-slate-500 dark:text-slate-400">Ochko</div>
            <div className="text-2xl font-bold font-mono-num text-emerald-500 mt-0.5">{score}</div>
          </div>
          <div className="p-3.5 rounded-xl bg-slate-100 dark:bg-[#111827] border border-slate-200 dark:border-white/10">
            <div className="text-xs text-slate-500 dark:text-slate-400">Gollar</div>
            <div className="text-2xl font-bold font-mono-num text-sky-500 mt-0.5">{goals}/{maxRounds}</div>
          </div>
        </div>

        <div className="p-3.5 rounded-xl bg-slate-100 dark:bg-[#111827] border border-slate-200 dark:border-white/10 flex items-center justify-between">
          <span className="text-xs text-slate-600 dark:text-slate-300 flex items-center gap-1.5">
            <Trophy className="w-4 h-4 text-emerald-500" />
            Shaxsiy rekord
          </span>
          <span className="text-sm font-bold font-mono-num text-emerald-600 dark:text-emerald-400">
            {Math.max(bestScore, score)} ochko
          </span>
        </div>

        {finished && (
          <div className="p-4 rounded-xl bg-emerald-500/15 border border-emerald-500/30 text-sm text-slate-800 dark:text-slate-100">
            Seriya yakunlandi! Siz 5 ta zarbadan <strong className="font-mono-num">{goals}</strong> tasini golga aylantirdingiz.
          </div>
        )}

        <button
          type="button"
          onClick={resetSeries}
          className="inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-semibold text-sm transition-colors cursor-pointer whitespace-nowrap"
        >
          <RotateCcw className="w-4 h-4" />
          {finished ? 'Yangi seriya boshlash' : 'Qayta boshlash'}
        </button>
      </div>
    </div>
  );
};
