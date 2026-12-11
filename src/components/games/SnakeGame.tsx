import React, { useCallback, useEffect, useRef, useState } from 'react';
import { ArrowDown, ArrowLeft, ArrowRight, ArrowUp, Pause, Play, RotateCcw, Trophy } from 'lucide-react';
import { soundFX } from '../../utils/sound';

interface SnakeGameProps {
  bestScore: number;
  onScoreUpdate: (score: number) => void;
}

type Point = { x: number; y: number };
type Direction = 'UP' | 'DOWN' | 'LEFT' | 'RIGHT';
type GamePhase = 'READY' | 'PLAYING' | 'PAUSED' | 'GAME_OVER';
type SpeedMode = 'normal' | 'fast' | 'turbo';

const GRID_SIZE = 18;
const SPEED_MS: Record<SpeedMode, number> = {
  normal: 135,
  fast: 100,
  turbo: 72,
};

function randomFreeCell(occupied: Point[]): Point {
  const occupiedSet = new Set(occupied.map((p) => `${p.x},${p.y}`));
  const free: Point[] = [];
  for (let x = 0; x < GRID_SIZE; x++) {
    for (let y = 0; y < GRID_SIZE; y++) {
      if (!occupiedSet.has(`${x},${y}`)) {
        free.push({ x, y });
      }
    }
  }
  if (free.length === 0) return { x: 0, y: 0 };
  return free[Math.floor(Math.random() * free.length)];
}

export const SnakeGame: React.FC<SnakeGameProps> = ({ bestScore, onScoreUpdate }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const touchStartRef = useRef<{ x: number; y: number } | null>(null);

  const [phase, setPhase] = useState<GamePhase>('READY');
  const [speedMode, setSpeedMode] = useState<SpeedMode>('normal');
  const [score, setScore] = useState(0);
  const [lengthCount, setLengthCount] = useState(3);

  const snakeRef = useRef<Point[]>([
    { x: 9, y: 9 },
    { x: 8, y: 9 },
    { x: 7, y: 9 },
  ]);
  const dirRef = useRef<Direction>('RIGHT');
  const nextDirRef = useRef<Direction>('RIGHT');
  const foodRef = useRef<Point>({ x: 13, y: 9 });
  const bonusFoodRef = useRef<Point | null>(null);
  const bonusTimerRef = useRef<number>(0);
  const scoreRef = useRef<number>(0);
  const phaseRef = useRef<GamePhase>('READY');

  useEffect(() => {
    phaseRef.current = phase;
  }, [phase]);

  const drawBoard = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const size = canvas.width;
    const cell = size / GRID_SIZE;

    // Background
    ctx.fillStyle = '#090D16';
    ctx.fillRect(0, 0, size, size);

    // Subtle grid lines
    ctx.strokeStyle = 'rgba(56, 189, 248, 0.08)';
    ctx.lineWidth = 1;
    for (let i = 0; i <= GRID_SIZE; i++) {
      const pos = Math.floor(i * cell) + 0.5;
      ctx.beginPath();
      ctx.moveTo(pos, 0);
      ctx.lineTo(pos, size);
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(0, pos);
      ctx.lineTo(size, pos);
      ctx.stroke();
    }

    // Normal food (emerald orb)
    const food = foodRef.current;
    const fx = food.x * cell + cell / 2;
    const fy = food.y * cell + cell / 2;
    ctx.save();
    ctx.shadowColor = '#10B981';
    ctx.shadowBlur = 12;
    ctx.fillStyle = '#22C55E';
    ctx.beginPath();
    ctx.arc(fx, fy, cell * 0.34, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#DCFCE7';
    ctx.beginPath();
    ctx.arc(fx - cell * 0.08, fy - cell * 0.08, cell * 0.11, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // Bonus food (violet diamond)
    if (bonusFoodRef.current) {
      const bf = bonusFoodRef.current;
      const bx = bf.x * cell + cell / 2;
      const by = bf.y * cell + cell / 2;
      ctx.save();
      ctx.shadowColor = '#A855F7';
      ctx.shadowBlur = 14;
      ctx.fillStyle = '#C084FC';
      ctx.beginPath();
      ctx.moveTo(bx, by - cell * 0.36);
      ctx.lineTo(bx + cell * 0.36, by);
      ctx.lineTo(bx, by + cell * 0.36);
      ctx.lineTo(bx - cell * 0.36, by);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }

    // Snake segments
    const snake = snakeRef.current;
    snake.forEach((seg, idx) => {
      const isHead = idx === 0;
      const pad = isHead ? 1.5 : 2.5;
      const rx = seg.x * cell + pad;
      const ry = seg.y * cell + pad;
      const rw = cell - pad * 2;
      const rh = cell - pad * 2;

      ctx.save();
      if (isHead) {
        ctx.shadowColor = '#38BDF8';
        ctx.shadowBlur = 10;
        ctx.fillStyle = '#38BDF8';
      } else {
        const ratio = 1 - idx / Math.max(snake.length + 2, 10);
        ctx.fillStyle = `rgba(16, 185, 129, ${Math.max(0.38, ratio)})`;
      }

      const radius = isHead ? 6 : 4;
      ctx.beginPath();
      ctx.roundRect(rx, ry, rw, rh, radius);
      ctx.fill();

      // Head eyes
      if (isHead) {
        ctx.fillStyle = '#07090E';
        const eyeR = Math.max(1.8, cell * 0.08);
        const cx = seg.x * cell + cell / 2;
        const cy = seg.y * cell + cell / 2;
        const offset = cell * 0.18;
        if (dirRef.current === 'RIGHT' || dirRef.current === 'LEFT') {
          const ex = dirRef.current === 'RIGHT' ? cx + offset * 0.8 : cx - offset * 0.8;
          ctx.beginPath();
          ctx.arc(ex, cy - offset, eyeR, 0, Math.PI * 2);
          ctx.arc(ex, cy + offset, eyeR, 0, Math.PI * 2);
          ctx.fill();
        } else {
          const ey = dirRef.current === 'DOWN' ? cy + offset * 0.8 : cy - offset * 0.8;
          ctx.beginPath();
          ctx.arc(cx - offset, ey, eyeR, 0, Math.PI * 2);
          ctx.arc(cx + offset, ey, eyeR, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      ctx.restore();
    });
  }, []);

  const resetGame = useCallback(
    (autoStart = false) => {
      const initialSnake: Point[] = [
        { x: 9, y: 9 },
        { x: 8, y: 9 },
        { x: 7, y: 9 },
      ];
      snakeRef.current = initialSnake;
      dirRef.current = 'RIGHT';
      nextDirRef.current = 'RIGHT';
      foodRef.current = randomFreeCell(initialSnake);
      bonusFoodRef.current = null;
      bonusTimerRef.current = 0;
      scoreRef.current = 0;
      setScore(0);
      setLengthCount(3);
      setPhase(autoStart ? 'PLAYING' : 'READY');
      soundFX.click();
      requestAnimationFrame(drawBoard);
    },
    [drawBoard]
  );

  const changeDirection = useCallback((newDir: Direction) => {
    const cur = dirRef.current;
    if (
      (newDir === 'UP' && cur === 'DOWN') ||
      (newDir === 'DOWN' && cur === 'UP') ||
      (newDir === 'LEFT' && cur === 'RIGHT') ||
      (newDir === 'RIGHT' && cur === 'LEFT')
    ) {
      return;
    }
    nextDirRef.current = newDir;
    if (phaseRef.current === 'READY') {
      setPhase('PLAYING');
    }
  }, []);

  // Keyboard controls
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const key = e.key.toLowerCase();
      if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', ' '].includes(key)) {
        e.preventDefault();
      }
      if (key === 'arrowup' || key === 'w') changeDirection('UP');
      else if (key === 'arrowdown' || key === 's') changeDirection('DOWN');
      else if (key === 'arrowleft' || key === 'a') changeDirection('LEFT');
      else if (key === 'arrowright' || key === 'd') changeDirection('RIGHT');
      else if (key === ' ') {
        if (phaseRef.current === 'PLAYING') setPhase('PAUSED');
        else if (phaseRef.current === 'PAUSED' || phaseRef.current === 'READY') setPhase('PLAYING');
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [changeDirection]);

  // Initial draw
  useEffect(() => {
    drawBoard();
  }, [drawBoard]);

  // Main game tick
  useEffect(() => {
    if (phase !== 'PLAYING') return;

    const interval = window.setInterval(() => {
      const snake = snakeRef.current;
      const dir = nextDirRef.current;
      dirRef.current = dir;

      const head = snake[0];
      const nextHead: Point = {
        x: head.x + (dir === 'RIGHT' ? 1 : dir === 'LEFT' ? -1 : 0),
        y: head.y + (dir === 'DOWN' ? 1 : dir === 'UP' ? -1 : 0),
      };

      // Wall collision
      if (
        nextHead.x < 0 ||
        nextHead.x >= GRID_SIZE ||
        nextHead.y < 0 ||
        nextHead.y >= GRID_SIZE
      ) {
        soundFX.gameOver();
        setPhase('GAME_OVER');
        onScoreUpdate(scoreRef.current);
        return;
      }

      const eatingNormal = nextHead.x === foodRef.current.x && nextHead.y === foodRef.current.y;
      const eatingBonus =
        bonusFoodRef.current !== null &&
        nextHead.x === bonusFoodRef.current.x &&
        nextHead.y === bonusFoodRef.current.y;

      const bodyToCheck = eatingNormal || eatingBonus ? snake : snake.slice(0, -1);
      if (bodyToCheck.some((seg) => seg.x === nextHead.x && seg.y === nextHead.y)) {
        soundFX.gameOver();
        setPhase('GAME_OVER');
        onScoreUpdate(scoreRef.current);
        return;
      }

      const nextSnake = [nextHead, ...snake];
      if (!eatingNormal && !eatingBonus) {
        nextSnake.pop();
      }
      snakeRef.current = nextSnake;

      if (eatingNormal) {
        scoreRef.current += 10;
        setScore(scoreRef.current);
        setLengthCount(nextSnake.length);
        soundFX.score();
        const occupied = bonusFoodRef.current ? [...nextSnake, bonusFoodRef.current] : nextSnake;
        foodRef.current = randomFreeCell(occupied);

        // Occasionally spawn bonus diamond
        if (!bonusFoodRef.current && Math.random() < 0.28) {
          bonusFoodRef.current = randomFreeCell([...nextSnake, foodRef.current]);
          bonusTimerRef.current = 45;
        }
      }

      if (eatingBonus) {
        scoreRef.current += 30;
        setScore(scoreRef.current);
        setLengthCount(nextSnake.length);
        soundFX.bonus();
        bonusFoodRef.current = null;
        bonusTimerRef.current = 0;
      } else if (bonusFoodRef.current) {
        bonusTimerRef.current -= 1;
        if (bonusTimerRef.current <= 0) {
          bonusFoodRef.current = null;
        }
      }

      drawBoard();
    }, SPEED_MS[speedMode]);

    return () => window.clearInterval(interval);
  }, [phase, speedMode, drawBoard, onScoreUpdate]);

  const handleTouchStart = (e: React.TouchEvent) => {
    const t = e.touches[0];
    touchStartRef.current = { x: t.clientX, y: t.clientY };
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (!touchStartRef.current) return;
    const t = e.changedTouches[0];
    const dx = t.clientX - touchStartRef.current.x;
    const dy = t.clientY - touchStartRef.current.y;
    touchStartRef.current = null;

    if (Math.abs(dx) < 18 && Math.abs(dy) < 18) return;
    if (Math.abs(dx) > Math.abs(dy)) {
      changeDirection(dx > 0 ? 'RIGHT' : 'LEFT');
    } else {
      changeDirection(dy > 0 ? 'DOWN' : 'UP');
    }
  };

  return (
    <div className="flex flex-col lg:flex-row gap-6 items-center lg:items-start justify-center w-full">
      {/* Arena Canvas */}
      <div className="relative flex flex-col items-center">
        <div
          className="relative rounded-xl overflow-hidden border border-sky-500/25 bg-[#090D16] shadow-xl"
          onTouchStart={handleTouchStart}
          onTouchEnd={handleTouchEnd}
        >
          <canvas
            ref={canvasRef}
            width={432}
            height={432}
            className="block w-[min(86vw,432px)] h-[min(86vw,432px)] touch-none"
          />

          {phase === 'READY' && (
            <div className="absolute inset-0 bg-[#07090E]/80 flex flex-col items-center justify-center p-6 text-center">
              <h3 className="text-2xl font-bold text-white mb-2">Neon Ilon</h3>
              <p className="text-sm text-slate-300 max-w-xs mb-5">
                Yashil sharlarni (+10) va binafsha kristallarni (+30) yig‘ing. Devorga yoki o‘zingizga urilmang.
              </p>
              <button
                type="button"
                onClick={() => {
                  soundFX.click();
                  setPhase('PLAYING');
                }}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-semibold text-sm transition-colors cursor-pointer whitespace-nowrap"
              >
                <Play className="w-4 h-4" />
                Boshlash
              </button>
            </div>
          )}

          {phase === 'PAUSED' && (
            <div className="absolute inset-0 bg-[#07090E]/80 flex flex-col items-center justify-center p-6 text-center">
              <h3 className="text-2xl font-bold text-white mb-4">Tanaffus</h3>
              <button
                type="button"
                onClick={() => {
                  soundFX.click();
                  setPhase('PLAYING');
                }}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-sky-500 hover:bg-sky-400 text-slate-950 font-semibold text-sm transition-colors cursor-pointer whitespace-nowrap"
              >
                <Play className="w-4 h-4" />
                Davom ettirish
              </button>
            </div>
          )}

          {phase === 'GAME_OVER' && (
            <div className="absolute inset-0 bg-[#07090E]/85 flex flex-col items-center justify-center p-6 text-center">
              <p className="text-xs font-medium text-rose-400 mb-1">O‘yin tugadi</p>
              <h3 className="text-2xl font-bold text-white mb-2">Natija: {score} ball</h3>
              <p className="text-sm text-slate-300 mb-5">
                Eng yaxshi rekord: <span className="font-mono-num text-emerald-400 font-semibold">{Math.max(bestScore, score)}</span>
              </p>
              <button
                type="button"
                onClick={() => resetGame(true)}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-semibold text-sm transition-colors cursor-pointer whitespace-nowrap"
              >
                <RotateCcw className="w-4 h-4" />
                Qayta boshlash
              </button>
            </div>
          )}
        </div>

        {/* Mobile Touch D-Pad */}
        <div className="mt-4 grid grid-cols-3 gap-2 w-48 lg:hidden" aria-label="Sensorli boshqaruv">
          <div />
          <button
            type="button"
            onClick={() => changeDirection('UP')}
            aria-label="Yuqoriga"
            className="h-12 rounded-lg bg-slate-200 dark:bg-slate-800 hover:bg-sky-500/20 border border-slate-300 dark:border-slate-700 flex items-center justify-center text-slate-900 dark:text-white active:scale-95 transition-transform"
          >
            <ArrowUp className="w-5 h-5" />
          </button>
          <div />
          <button
            type="button"
            onClick={() => changeDirection('LEFT')}
            aria-label="Chapga"
            className="h-12 rounded-lg bg-slate-200 dark:bg-slate-800 hover:bg-sky-500/20 border border-slate-300 dark:border-slate-700 flex items-center justify-center text-slate-900 dark:text-white active:scale-95 transition-transform"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <button
            type="button"
            onClick={() => changeDirection('DOWN')}
            aria-label="Pastga"
            className="h-12 rounded-lg bg-slate-200 dark:bg-slate-800 hover:bg-sky-500/20 border border-slate-300 dark:border-slate-700 flex items-center justify-center text-slate-900 dark:text-white active:scale-95 transition-transform"
          >
            <ArrowDown className="w-5 h-5" />
          </button>
          <button
            type="button"
            onClick={() => changeDirection('RIGHT')}
            aria-label="O‘ngga"
            className="h-12 rounded-lg bg-slate-200 dark:bg-slate-800 hover:bg-sky-500/20 border border-slate-300 dark:border-slate-700 flex items-center justify-center text-slate-900 dark:text-white active:scale-95 transition-transform"
          >
            <ArrowRight className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Side Controls & Live Metrics */}
      <div className="w-full max-w-xs flex flex-col gap-4">
        <div className="grid grid-cols-2 gap-3">
          <div className="p-3.5 rounded-xl bg-slate-100 dark:bg-[#111827] border border-slate-200 dark:border-white/10">
            <div className="text-xs text-slate-500 dark:text-slate-400">Joriy ochko</div>
            <div className="text-2xl font-bold font-mono-num text-sky-500 dark:text-sky-400 mt-0.5">{score}</div>
          </div>
          <div className="p-3.5 rounded-xl bg-slate-100 dark:bg-[#111827] border border-slate-200 dark:border-white/10">
            <div className="text-xs text-slate-500 dark:text-slate-400 flex items-center gap-1">
              <Trophy className="w-3.5 h-3.5 text-emerald-500" />
              Rekord
            </div>
            <div className="text-2xl font-bold font-mono-num text-emerald-600 dark:text-emerald-400 mt-0.5">
              {Math.max(bestScore, score)}
            </div>
          </div>
        </div>

        <div className="p-3.5 rounded-xl bg-slate-100 dark:bg-[#111827] border border-slate-200 dark:border-white/10">
          <div className="flex items-center justify-between text-xs text-slate-600 dark:text-slate-300 mb-2">
            <span>Ilon uzunligi</span>
            <span className="font-mono-num font-semibold">{lengthCount} bo‘g‘in</span>
          </div>
          <div className="text-xs text-slate-600 dark:text-slate-300 mb-2">Tezlik darajasi</div>
          <div className="grid grid-cols-3 gap-1.5">
            {(['normal', 'fast', 'turbo'] as SpeedMode[]).map((mode) => (
              <button
                key={mode}
                type="button"
                onClick={() => {
                  soundFX.click();
                  setSpeedMode(mode);
                }}
                className={`py-1.5 px-2 rounded-md text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                  speedMode === mode
                    ? 'bg-sky-500 text-slate-950 font-semibold'
                    : 'bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-300 dark:hover:bg-slate-700'
                }`}
              >
                {mode === 'normal' ? 'O‘rta' : mode === 'fast' ? 'Tez' : 'Turbo'}
              </button>
            ))}
          </div>
        </div>

        <div className="flex items-center gap-2.5">
          {phase === 'PLAYING' ? (
            <button
              type="button"
              onClick={() => {
                soundFX.click();
                setPhase('PAUSED');
              }}
              className="flex-1 inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-lg bg-slate-200 dark:bg-slate-800 hover:bg-slate-300 dark:hover:bg-slate-700 text-slate-900 dark:text-white text-sm font-medium transition-colors cursor-pointer whitespace-nowrap"
            >
              <Pause className="w-4 h-4" />
              Pauza
            </button>
          ) : (
            <button
              type="button"
              onClick={() => {
                soundFX.click();
                if (phase === 'GAME_OVER') resetGame(true);
                else setPhase('PLAYING');
              }}
              className="flex-1 inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap"
            >
              <Play className="w-4 h-4" />
              {phase === 'PAUSED' ? 'Davom etish' : 'Boshlash'}
            </button>
          )}
          <button
            type="button"
            onClick={() => resetGame(false)}
            className="inline-flex items-center justify-center gap-1.5 py-2.5 px-4 rounded-lg border border-slate-300 dark:border-white/15 hover:bg-slate-200 dark:hover:bg-white/5 text-slate-700 dark:text-slate-200 text-sm font-medium transition-colors cursor-pointer whitespace-nowrap"
          >
            <RotateCcw className="w-4 h-4" />
            Qayta
          </button>
        </div>

        <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
          Kompyuterda <span className="font-semibold text-slate-700 dark:text-slate-200">WASD</span> yoki strelkalar, telefonda ekranni surish yoki pastdagi tugmalardan foydalaning.
        </p>
      </div>
    </div>
  );
};
