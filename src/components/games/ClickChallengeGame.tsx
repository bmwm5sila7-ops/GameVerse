import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Crosshair, Play, RotateCcw, Trophy, Zap } from 'lucide-react';
import { soundFX } from '../../utils/sound';

interface ClickChallengeGameProps {
  bestScore: number;
  onScoreUpdate: (score: number) => void;
}

type ChallengeMode = 'core' | 'targets';
type Phase = 'READY' | 'PLAYING' | 'FINISHED';

export const ClickChallengeGame: React.FC<ClickChallengeGameProps> = ({ bestScore, onScoreUpdate }) => {
  const [mode, setMode] = useState<ChallengeMode>('core');
  const [durationSec, setDurationSec] = useState<number>(10);
  const [phase, setPhase] = useState<Phase>('READY');
  const [clicks, setClicks] = useState<number>(0);
  const [timeLeftMs, setTimeLeftMs] = useState<number>(10000);
  const [targetPos, setTargetPos] = useState<{ x: number; y: number }>({ x: 50, y: 50 });
  const [pulseScale, setPulseScale] = useState(false);

  const clicksRef = useRef(0);
  const endTimeRef = useRef(0);

  const startGame = useCallback(() => {
    soundFX.click();
    clicksRef.current = 0;
    setClicks(0);
    setTimeLeftMs(durationSec * 1000);
    endTimeRef.current = performance.now() + durationSec * 1000;
    setTargetPos({
      x: 20 + Math.random() * 60,
      y: 20 + Math.random() * 60,
    });
    setPhase('PLAYING');
  }, [durationSec]);

  const resetGame = useCallback(() => {
    soundFX.click();
    clicksRef.current = 0;
    setClicks(0);
    setTimeLeftMs(durationSec * 1000);
    setPhase('READY');
  }, [durationSec]);

  useEffect(() => {
    if (phase !== 'PLAYING') return;

    const timer = window.setInterval(() => {
      const remaining = Math.max(0, endTimeRef.current - performance.now());
      setTimeLeftMs(remaining);
      if (remaining <= 0) {
        window.clearInterval(timer);
        setPhase('FINISHED');
        soundFX.win();
        onScoreUpdate(clicksRef.current);
      }
    }, 50);

    return () => window.clearInterval(timer);
  }, [phase, onScoreUpdate]);

  const handleHit = () => {
    if (phase !== 'PLAYING') return;
    clicksRef.current += 1;
    setClicks(clicksRef.current);
    soundFX.score();

    setPulseScale(true);
    window.setTimeout(() => setPulseScale(false), 80);

    if (mode === 'targets') {
      setTargetPos({
        x: 14 + Math.random() * 72,
        y: 16 + Math.random() * 68,
      });
    }
  };

  const elapsedSec = Math.max(0.1, durationSec - timeLeftMs / 1000);
  const cps = phase === 'READY' ? '0.0' : (clicks / (phase === 'FINISHED' ? durationSec : elapsedSec)).toFixed(1);
  const progressPct = Math.max(0, Math.min(100, (timeLeftMs / (durationSec * 1000)) * 100));

  return (
    <div className="flex flex-col lg:flex-row gap-6 items-center lg:items-start justify-center w-full">
      {/* Interactive Arena */}
      <div className="w-full max-w-md flex flex-col gap-3">
        {/* Progress bar */}
        <div className="w-full h-2.5 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
          <div
            className="h-full bg-gradient-to-r from-sky-400 via-violet-500 to-emerald-400 transition-all duration-75"
            style={{ width: `${progressPct}%` }}
          />
        </div>

        <div className="relative w-full h-80 sm:h-96 rounded-2xl bg-[#090D16] border border-emerald-500/25 overflow-hidden select-none touch-manipulation flex items-center justify-center shadow-xl">
          {phase === 'READY' && (
            <div className="text-center p-6 z-10">
              <h3 className="text-2xl font-bold text-white mb-2">Tezkor Zarba</h3>
              <p className="text-sm text-slate-300 max-w-xs mx-auto mb-5">
                {mode === 'core'
                  ? `${durationSec} soniya ichida markaziy yadroga imkon qadar ko‘proq bosing.`
                  : `${durationSec} soniya ichida maydonda paydo bo‘luvchi nishonlarni tuting.`}
              </p>
              <button
                type="button"
                onClick={startGame}
                className="inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-semibold text-sm transition-colors cursor-pointer whitespace-nowrap"
              >
                <Play className="w-4 h-4" />
                Boshlash
              </button>
            </div>
          )}

          {phase === 'PLAYING' && mode === 'core' && (
            <button
              type="button"
              onPointerDown={handleHit}
              aria-label="Tezkor bosish yadrosi"
              className={`w-44 h-44 sm:w-48 sm:h-48 rounded-full border-4 border-emerald-400 bg-gradient-to-br from-sky-500/25 via-violet-500/20 to-emerald-500/30 flex flex-col items-center justify-center text-white shadow-[0_0_40px_rgba(16,185,129,0.25)] transition-transform duration-75 cursor-pointer ${
                pulseScale ? 'scale-95' : 'scale-100 hover:scale-[1.02]'
              }`}
            >
              <Zap className="w-10 h-10 text-emerald-400 mb-1" />
              <span className="text-3xl font-extrabold font-mono-num">{clicks}</span>
              <span className="text-xs text-slate-300 mt-1">Bosing!</span>
            </button>
          )}

          {phase === 'PLAYING' && mode === 'targets' && (
            <button
              type="button"
              onPointerDown={handleHit}
              aria-label="Nishon"
              style={{
                left: `${targetPos.x}%`,
                top: `${targetPos.y}%`,
                transform: 'translate(-50%, -50%)',
              }}
              className="absolute w-16 h-16 rounded-full bg-emerald-500/25 border-2 border-emerald-400 flex items-center justify-center text-emerald-300 shadow-[0_0_20px_rgba(16,185,129,0.45)] active:scale-90 transition-transform cursor-pointer"
            >
              <Crosshair className="w-7 h-7" />
            </button>
          )}

          {phase === 'FINISHED' && (
            <div className="text-center p-6 z-10">
              <p className="text-xs font-medium text-emerald-400 mb-1">Vaqt tugadi</p>
              <h3 className="text-3xl font-extrabold text-white font-mono-num mb-1">{clicks} zarba</h3>
              <p className="text-sm text-slate-300 mb-5">
                O‘rtacha tezlik: <span className="font-mono-num text-sky-400 font-semibold">{cps} zarba/soniya</span>
              </p>
              <button
                type="button"
                onClick={startGame}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-semibold text-sm transition-colors cursor-pointer whitespace-nowrap"
              >
                <RotateCcw className="w-4 h-4" />
                Qayta o‘ynash
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Metrics & Options */}
      <div className="w-full max-w-xs flex flex-col gap-4">
        <div className="grid grid-cols-2 gap-3">
          <div className="p-3.5 rounded-xl bg-slate-100 dark:bg-[#111827] border border-slate-200 dark:border-white/10">
            <div className="text-xs text-slate-500 dark:text-slate-400">Qolgan vaqt</div>
            <div className="text-2xl font-bold font-mono-num text-sky-500 dark:text-sky-400 mt-0.5">
              {(timeLeftMs / 1000).toFixed(1)}s
            </div>
          </div>
          <div className="p-3.5 rounded-xl bg-slate-100 dark:bg-[#111827] border border-slate-200 dark:border-white/10">
            <div className="text-xs text-slate-500 dark:text-slate-400">Tezlik (CPS)</div>
            <div className="text-2xl font-bold font-mono-num text-violet-500 dark:text-violet-400 mt-0.5">
              {cps}
            </div>
          </div>
        </div>

        <div className="p-3.5 rounded-xl bg-slate-100 dark:bg-[#111827] border border-slate-200 dark:border-white/10 flex items-center justify-between">
          <span className="text-xs text-slate-600 dark:text-slate-300 flex items-center gap-1.5">
            <Trophy className="w-4 h-4 text-emerald-500" />
            Shaxsiy rekord
          </span>
          <span className="text-sm font-bold font-mono-num text-emerald-600 dark:text-emerald-400">
            {Math.max(bestScore, clicks)} zarba
          </span>
        </div>

        <div className="p-3.5 rounded-xl bg-slate-100 dark:bg-[#111827] border border-slate-200 dark:border-white/10 space-y-3">
          <div>
            <div className="text-xs text-slate-500 dark:text-slate-400 mb-2">Rejim</div>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                disabled={phase === 'PLAYING'}
                onClick={() => {
                  soundFX.click();
                  setMode('core');
                }}
                className={`py-2 px-3 rounded-lg text-xs font-medium transition-colors cursor-pointer disabled:opacity-50 whitespace-nowrap ${
                  mode === 'core'
                    ? 'bg-emerald-500 text-slate-950 font-semibold'
                    : 'bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-300'
                }`}
              >
                Tezkor Yadro
              </button>
              <button
                type="button"
                disabled={phase === 'PLAYING'}
                onClick={() => {
                  soundFX.click();
                  setMode('targets');
                }}
                className={`py-2 px-3 rounded-lg text-xs font-medium transition-colors cursor-pointer disabled:opacity-50 whitespace-nowrap ${
                  mode === 'targets'
                    ? 'bg-sky-500 text-slate-950 font-semibold'
                    : 'bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-300'
                }`}
              >
                Nishon Ovchi
              </button>
            </div>
          </div>

          <div>
            <div className="text-xs text-slate-500 dark:text-slate-400 mb-2">Davomiyligi</div>
            <div className="grid grid-cols-3 gap-1.5">
              {[10, 15, 30].map((sec) => (
                <button
                  key={sec}
                  type="button"
                  disabled={phase === 'PLAYING'}
                  onClick={() => {
                    soundFX.click();
                    setDurationSec(sec);
                    setTimeLeftMs(sec * 1000);
                  }}
                  className={`py-1.5 px-2 rounded-md text-xs font-mono-num font-medium transition-colors cursor-pointer disabled:opacity-50 whitespace-nowrap ${
                    durationSec === sec
                      ? 'bg-violet-500 text-white font-semibold'
                      : 'bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-300'
                  }`}
                >
                  {sec}s
                </button>
              ))}
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={phase === 'PLAYING' ? resetGame : startGame}
          className="inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-lg border border-slate-300 dark:border-white/15 hover:bg-slate-200 dark:hover:bg-white/5 text-slate-800 dark:text-slate-100 text-sm font-medium transition-colors cursor-pointer whitespace-nowrap"
        >
          <RotateCcw className="w-4 h-4" />
          {phase === 'PLAYING' ? 'To‘xtatish va qayta' : 'Qayta boshlash'}
        </button>
      </div>
    </div>
  );
};
