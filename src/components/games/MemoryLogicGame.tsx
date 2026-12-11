import React, { useCallback, useEffect, useState } from 'react';
import { Cpu, Flame, Gamepad2, Gem, Orbit, RotateCcw, Shield, Sparkles, Trophy, Zap } from 'lucide-react';
import { soundFX } from '../../utils/sound';

interface MemoryLogicGameProps {
  bestScore: number;
  onScoreUpdate: (score: number) => void;
}

interface CardItem {
  uid: number;
  pairId: number;
  flipped: boolean;
  matched: boolean;
}

const ICONS = [
  { id: 0, Icon: Zap, color: 'text-sky-400' },
  { id: 1, Icon: Gem, color: 'text-violet-400' },
  { id: 2, Icon: Flame, color: 'text-emerald-400' },
  { id: 3, Icon: Orbit, color: 'text-cyan-400' },
  { id: 4, Icon: Shield, color: 'text-indigo-400' },
  { id: 5, Icon: Cpu, color: 'text-teal-400' },
  { id: 6, Icon: Gamepad2, color: 'text-fuchsia-400' },
  { id: 7, Icon: Sparkles, color: 'text-amber-400' },
];

function buildDeck(): CardItem[] {
  const doubled = [...ICONS, ...ICONS].map((item, idx) => ({
    uid: idx,
    pairId: item.id,
    flipped: false,
    matched: false,
  }));
  for (let i = doubled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [doubled[i], doubled[j]] = [doubled[j], doubled[i]];
  }
  return doubled;
}

export const MemoryLogicGame: React.FC<MemoryLogicGameProps> = ({ bestScore, onScoreUpdate }) => {
  const [cards, setCards] = useState<CardItem[]>(() => buildDeck());
  const [selected, setSelected] = useState<number[]>([]);
  const [moves, setMoves] = useState(0);
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [locked, setLocked] = useState(false);

  const matchedCount = cards.filter((c) => c.matched).length;
  const allMatched = matchedCount === cards.length;

  const restart = useCallback(() => {
    soundFX.click();
    setCards(buildDeck());
    setSelected([]);
    setMoves(0);
    setScore(0);
    setStreak(0);
    setLocked(false);
  }, []);

  useEffect(() => {
    if (allMatched && score > 0) {
      soundFX.win();
      onScoreUpdate(score);
    }
  }, [allMatched, score, onScoreUpdate]);

  const handleCardClick = (uid: number) => {
    if (locked) return;
    const card = cards.find((c) => c.uid === uid);
    if (!card || card.flipped || card.matched) return;

    soundFX.move();
    const updated = cards.map((c) => (c.uid === uid ? { ...c, flipped: true } : c));
    setCards(updated);

    const nextSelected = [...selected, uid];
    setSelected(nextSelected);

    if (nextSelected.length === 2) {
      setMoves((m) => m + 1);
      setLocked(true);
      const [firstUid, secondUid] = nextSelected;
      const firstCard = updated.find((c) => c.uid === firstUid)!;
      const secondCard = updated.find((c) => c.uid === secondUid)!;

      if (firstCard.pairId === secondCard.pairId) {
        window.setTimeout(() => {
          soundFX.score();
          setCards((prev) =>
            prev.map((c) =>
              c.uid === firstUid || c.uid === secondUid ? { ...c, matched: true } : c
            )
          );
          setStreak((st) => {
            const nextSt = st + 1;
            setScore((sc) => sc + 25 + nextSt * 5);
            return nextSt;
          });
          setSelected([]);
          setLocked(false);
        }, 240);
      } else {
        window.setTimeout(() => {
          setCards((prev) =>
            prev.map((c) =>
              c.uid === firstUid || c.uid === secondUid ? { ...c, flipped: false } : c
            )
          );
          setStreak(0);
          setSelected([]);
          setLocked(false);
        }, 650);
      }
    }
  };

  return (
    <div className="flex flex-col lg:flex-row gap-8 items-center lg:items-start justify-center w-full">
      <div className="grid grid-cols-4 gap-3 p-4 rounded-2xl bg-slate-200/70 dark:bg-[#0D131F] border border-slate-300 dark:border-white/10 shadow-xl">
        {cards.map((card) => {
          const entry = ICONS[card.pairId];
          const IconComp = entry.Icon;
          const revealed = card.flipped || card.matched;
          return (
            <button
              key={card.uid}
              type="button"
              disabled={revealed || locked}
              onClick={() => handleCardClick(card.uid)}
              aria-label={revealed ? `Ochilgan belgi` : `Yopiq karta`}
              className={`w-16 h-16 sm:w-20 sm:h-20 rounded-xl flex items-center justify-center transition-all duration-150 cursor-pointer disabled:cursor-default ${
                card.matched
                  ? 'bg-emerald-500/20 border-2 border-emerald-400/70'
                  : revealed
                    ? 'bg-slate-800 border-2 border-sky-400'
                    : 'bg-white dark:bg-[#151E2E] border border-slate-300 dark:border-white/10 hover:border-violet-400/60 active:scale-95'
              }`}
            >
              {revealed ? (
                <IconComp className={`w-8 h-8 ${entry.color}`} />
              ) : (
                <span className="w-2.5 h-2.5 rounded-sm bg-slate-300 dark:bg-slate-600" />
              )}
            </button>
          );
        })}
      </div>

      <div className="w-full max-w-xs flex flex-col gap-4">
        <div className="grid grid-cols-2 gap-3">
          <div className="p-3.5 rounded-xl bg-slate-100 dark:bg-[#111827] border border-slate-200 dark:border-white/10">
            <div className="text-xs text-slate-500 dark:text-slate-400">Ochko</div>
            <div className="text-2xl font-bold font-mono-num text-violet-500 dark:text-violet-400 mt-0.5">{score}</div>
          </div>
          <div className="p-3.5 rounded-xl bg-slate-100 dark:bg-[#111827] border border-slate-200 dark:border-white/10">
            <div className="text-xs text-slate-500 dark:text-slate-400">Yurishlar</div>
            <div className="text-2xl font-bold font-mono-num text-sky-500 dark:text-sky-400 mt-0.5">{moves}</div>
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

        {allMatched && (
          <div className="p-4 rounded-xl bg-emerald-500/15 border border-emerald-500/30 text-sm text-slate-800 dark:text-slate-100">
            Barcha 8 juftlik {moves} ta yurishda topildi! Umumiy ball: <strong className="font-mono-num">{score}</strong>
          </div>
        )}

        <button
          type="button"
          onClick={restart}
          className="inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-lg bg-violet-500 hover:bg-violet-400 text-white font-semibold text-sm transition-colors cursor-pointer whitespace-nowrap"
        >
          <RotateCcw className="w-4 h-4" />
          Qayta aralashtirish
        </button>
      </div>
    </div>
  );
};
