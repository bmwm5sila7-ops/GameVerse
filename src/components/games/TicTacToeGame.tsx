import React, { useCallback, useEffect, useState } from 'react';
import { Bot, RotateCcw, Trophy, Users } from 'lucide-react';
import { soundFX } from '../../utils/sound';

interface TicTacToeGameProps {
  bestScore: number;
  onScoreUpdate: (score: number) => void;
}

type CellValue = 'X' | 'O' | null;
type OpponentMode = 'ai' | 'pvp';
type Difficulty = 'easy' | 'medium' | 'hard';

const WIN_LINES = [
  [0, 1, 2],
  [3, 4, 5],
  [6, 7, 8],
  [0, 3, 6],
  [1, 4, 7],
  [2, 5, 8],
  [0, 4, 8],
  [2, 4, 6],
];

function evaluateWinner(board: CellValue[]): { winner: 'X' | 'O' | 'DRAW' | null; line: number[] | null } {
  for (const line of WIN_LINES) {
    const [a, b, c] = line;
    if (board[a] && board[a] === board[b] && board[a] === board[c]) {
      return { winner: board[a], line };
    }
  }
  if (board.every((cell) => cell !== null)) {
    return { winner: 'DRAW', line: null };
  }
  return { winner: null, line: null };
}

function minimax(board: CellValue[], depth: number, isMaximizing: boolean): number {
  const { winner } = evaluateWinner(board);
  if (winner === 'O') return 10 - depth;
  if (winner === 'X') return depth - 10;
  if (winner === 'DRAW') return 0;

  if (isMaximizing) {
    let best = -Infinity;
    for (let i = 0; i < 9; i++) {
      if (board[i] === null) {
        board[i] = 'O';
        best = Math.max(best, minimax(board, depth + 1, false));
        board[i] = null;
      }
    }
    return best;
  } else {
    let best = Infinity;
    for (let i = 0; i < 9; i++) {
      if (board[i] === null) {
        board[i] = 'X';
        best = Math.min(best, minimax(board, depth + 1, true));
        board[i] = null;
      }
    }
    return best;
  }
}

function pickBotMove(board: CellValue[], difficulty: Difficulty): number {
  const emptyIndices = board
    .map((val, idx) => (val === null ? idx : -1))
    .filter((idx) => idx !== -1);
  if (emptyIndices.length === 0) return -1;

  if (difficulty === 'easy') {
    return emptyIndices[Math.floor(Math.random() * emptyIndices.length)];
  }
  if (difficulty === 'medium' && Math.random() < 0.45) {
    return emptyIndices[Math.floor(Math.random() * emptyIndices.length)];
  }

  let bestScore = -Infinity;
  let move = emptyIndices[0];
  for (const idx of emptyIndices) {
    const copy = [...board];
    copy[idx] = 'O';
    const score = minimax(copy, 0, false);
    if (score > bestScore) {
      bestScore = score;
      move = idx;
    }
  }
  return move;
}

export const TicTacToeGame: React.FC<TicTacToeGameProps> = ({ bestScore, onScoreUpdate }) => {
  const [board, setBoard] = useState<CellValue[]>(Array(9).fill(null));
  const [turn, setTurn] = useState<'X' | 'O'>('X');
  const [mode, setMode] = useState<OpponentMode>('ai');
  const [difficulty, setDifficulty] = useState<Difficulty>('medium');
  const [stats, setStats] = useState({ wins: 0, draws: 0, losses: 0 });
  const [botThinking, setBotThinking] = useState(false);

  const { winner, line: winLine } = evaluateWinner(board);

  const startNewRound = useCallback(() => {
    soundFX.click();
    setBoard(Array(9).fill(null));
    setTurn('X');
    setBotThinking(false);
  }, []);

  const handleCellClick = (index: number) => {
    if (board[index] !== null || winner !== null || botThinking) return;
    if (mode === 'ai' && turn === 'O') return;

    const nextBoard = [...board];
    nextBoard[index] = turn;
    setBoard(nextBoard);
    soundFX.move();

    const result = evaluateWinner(nextBoard);
    if (result.winner) {
      if (result.winner === 'X') {
        soundFX.win();
        setStats((s) => {
          const nextWins = s.wins + 1;
          onScoreUpdate(nextWins);
          return { ...s, wins: nextWins };
        });
      } else if (result.winner === 'O') {
        soundFX.gameOver();
        setStats((s) => ({ ...s, losses: s.losses + 1 }));
      } else {
        soundFX.click();
        setStats((s) => ({ ...s, draws: s.draws + 1 }));
      }
      return;
    }

    setTurn(turn === 'X' ? 'O' : 'X');
  };

  // Bot turn effect
  useEffect(() => {
    if (mode !== 'ai' || turn !== 'O' || winner !== null) return;
    setBotThinking(true);

    const timer = window.setTimeout(() => {
      const move = pickBotMove(board, difficulty);
      if (move === -1) {
        setBotThinking(false);
        return;
      }
      const nextBoard = [...board];
      nextBoard[move] = 'O';
      setBoard(nextBoard);
      setBotThinking(false);
      soundFX.move();

      const result = evaluateWinner(nextBoard);
      if (result.winner) {
        if (result.winner === 'O') {
          soundFX.gameOver();
          setStats((s) => ({ ...s, losses: s.losses + 1 }));
        } else if (result.winner === 'DRAW') {
          soundFX.click();
          setStats((s) => ({ ...s, draws: s.draws + 1 }));
        }
      } else {
        setTurn('X');
      }
    }, 420);

    return () => window.clearTimeout(timer);
  }, [mode, turn, winner, board, difficulty]);

  const statusText = (() => {
    if (winner === 'X') return mode === 'ai' ? 'Tabriklaymiz! Siz (X) g‘alaba qozondingiz' : '1-o‘yinchi (X) g‘olib bo‘ldi!';
    if (winner === 'O') return mode === 'ai' ? 'Bot (O) g‘alaba qozondi' : '2-o‘yinchi (O) g‘olib bo‘ldi!';
    if (winner === 'DRAW') return 'Durrang natija!';
    if (botThinking) return 'Bot navbati (o‘ylamoqda...)';
    return turn === 'X' ? 'Navbat: X (Siz)' : mode === 'ai' ? 'Navbat: O (Bot)' : 'Navbat: O (2-o‘yinchi)';
  })();

  return (
    <div className="flex flex-col lg:flex-row gap-8 items-center lg:items-start justify-center w-full">
      {/* 3x3 Board */}
      <div className="flex flex-col items-center">
        <div
          className={`mb-4 px-4 py-2 rounded-lg text-sm font-semibold border ${
            winner === 'X'
              ? 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-300 border-emerald-500/30'
              : winner === 'O'
                ? 'bg-violet-500/15 text-violet-600 dark:text-violet-300 border-violet-500/30'
                : 'bg-slate-100 dark:bg-[#111827] text-slate-800 dark:text-slate-200 border-slate-200 dark:border-white/10'
          }`}
        >
          {statusText}
        </div>

        <div className="grid grid-cols-3 gap-3 p-4 rounded-2xl bg-slate-200/70 dark:bg-[#0D131F] border border-slate-300 dark:border-white/10 shadow-xl">
          {board.map((cell, idx) => {
            const isWinCell = winLine?.includes(idx) ?? false;
            return (
              <button
                key={idx}
                type="button"
                disabled={cell !== null || winner !== null || botThinking}
                onClick={() => handleCellClick(idx)}
                aria-label={`Katak ${idx + 1}: ${cell ?? 'bo‘sh'}`}
                className={`w-24 h-24 sm:w-28 sm:h-28 rounded-xl flex items-center justify-center text-4xl sm:text-5xl font-extrabold font-display transition-all duration-150 cursor-pointer disabled:cursor-default ${
                  isWinCell
                    ? 'bg-emerald-500/20 border-2 border-emerald-400 scale-[1.03]'
                    : 'bg-white dark:bg-[#151E2E] border border-slate-200 dark:border-white/10 hover:border-sky-400/60 active:scale-95'
                }`}
              >
                {cell === 'X' && <span className="text-sky-500 dark:text-sky-400 drop-shadow">X</span>}
                {cell === 'O' && <span className="text-violet-600 dark:text-violet-400 drop-shadow">O</span>}
              </button>
            );
          })}
        </div>
      </div>

      {/* Controls & Scoreboard */}
      <div className="w-full max-w-xs flex flex-col gap-4">
        <div className="grid grid-cols-3 gap-2.5">
          <div className="p-3 rounded-xl bg-slate-100 dark:bg-[#111827] border border-slate-200 dark:border-white/10 text-center">
            <div className="text-xs text-slate-500 dark:text-slate-400">G‘alaba (X)</div>
            <div className="text-xl font-bold font-mono-num text-sky-500 dark:text-sky-400 mt-0.5">{stats.wins}</div>
          </div>
          <div className="p-3 rounded-xl bg-slate-100 dark:bg-[#111827] border border-slate-200 dark:border-white/10 text-center">
            <div className="text-xs text-slate-500 dark:text-slate-400">Durrang</div>
            <div className="text-xl font-bold font-mono-num text-slate-700 dark:text-slate-300 mt-0.5">{stats.draws}</div>
          </div>
          <div className="p-3 rounded-xl bg-slate-100 dark:bg-[#111827] border border-slate-200 dark:border-white/10 text-center">
            <div className="text-xs text-slate-500 dark:text-slate-400">Raqib (O)</div>
            <div className="text-xl font-bold font-mono-num text-violet-500 dark:text-violet-400 mt-0.5">{stats.losses}</div>
          </div>
        </div>

        <div className="p-3.5 rounded-xl bg-slate-100 dark:bg-[#111827] border border-slate-200 dark:border-white/10 flex items-center justify-between">
          <span className="text-xs text-slate-600 dark:text-slate-300 flex items-center gap-1.5">
            <Trophy className="w-4 h-4 text-emerald-500" />
            Shaxsiy rekord
          </span>
          <span className="text-sm font-bold font-mono-num text-emerald-600 dark:text-emerald-400">
            {Math.max(bestScore, stats.wins)} g‘alaba
          </span>
        </div>

        <div className="p-3.5 rounded-xl bg-slate-100 dark:bg-[#111827] border border-slate-200 dark:border-white/10 space-y-3">
          <div>
            <div className="text-xs text-slate-500 dark:text-slate-400 mb-2">O‘yin rejimi</div>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => {
                  setMode('ai');
                  startNewRound();
                }}
                className={`inline-flex items-center justify-center gap-1.5 py-2 px-3 rounded-lg text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                  mode === 'ai'
                    ? 'bg-sky-500 text-slate-950 font-semibold'
                    : 'bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-300'
                }`}
              >
                <Bot className="w-3.5 h-3.5" />
                Bot bilan
              </button>
              <button
                type="button"
                onClick={() => {
                  setMode('pvp');
                  startNewRound();
                }}
                className={`inline-flex items-center justify-center gap-1.5 py-2 px-3 rounded-lg text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                  mode === 'pvp'
                    ? 'bg-violet-500 text-white font-semibold'
                    : 'bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-300'
                }`}
              >
                <Users className="w-3.5 h-3.5" />
                2 O‘yinchi
              </button>
            </div>
          </div>

          {mode === 'ai' && (
            <div>
              <div className="text-xs text-slate-500 dark:text-slate-400 mb-2">Bot darajasi</div>
              <div className="grid grid-cols-3 gap-1.5">
                {(['easy', 'medium', 'hard'] as Difficulty[]).map((lvl) => (
                  <button
                    key={lvl}
                    type="button"
                    onClick={() => {
                      setDifficulty(lvl);
                      startNewRound();
                    }}
                    className={`py-1.5 px-2 rounded-md text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                      difficulty === lvl
                        ? 'bg-emerald-500 text-slate-950 font-semibold'
                        : 'bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-300'
                    }`}
                  >
                    {lvl === 'easy' ? 'Oson' : lvl === 'medium' ? 'O‘rta' : 'Qiyin'}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        <button
          type="button"
          onClick={startNewRound}
          className="inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-lg bg-sky-500 hover:bg-sky-400 text-slate-950 text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap"
        >
          <RotateCcw className="w-4 h-4" />
          Yangi raund boshlash
        </button>
      </div>
    </div>
  );
};
