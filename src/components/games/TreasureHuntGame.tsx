import React, { useEffect, useState } from 'react';
import { soundEngine } from '../../game/audio';
import type { Difficulty } from '../../game/types';

interface TreasureHuntProps {
  difficulty: Difficulty;
  onFinish: (result: { score: number; won: boolean; coins: number; xp: number }) => void;
  onExit: () => void;
}

const SPOTS = [
  { id: 0, label: 'Pink Cushion', color: '#FFBFD4' },
  { id: 1, label: 'Flower Pot', color: '#BCE8CE' },
  { id: 2, label: 'Tea Box', color: '#FFE4A3' },
  { id: 3, label: 'Book Stack', color: '#C8E1FF' },
  { id: 4, label: 'Gift Crate', color: '#E6D6FA' },
  { id: 5, label: 'Wicker Basket', color: '#F0CFB3' },
  { id: 6, label: 'Cozy Hat', color: '#FFC9B5' },
  { id: 7, label: 'Glass Jar', color: '#C9F0F0' },
  { id: 8, label: 'Velvet Pouch', color: '#E8BFD6' },
  { id: 9, label: 'Toy Chest', color: '#FFE0B8' },
  { id: 10, label: 'Lantern Nook', color: '#FFF0AD' },
  { id: 11, label: 'Secret Rug', color: '#CBE5CE' },
];

type LootType = 'gem' | 'coin' | 'empty';

function generateBoard(spotCount: number, treasureCount: number): LootType[] {
  const arr: LootType[] = Array.from({ length: spotCount }, () => 'empty');
  const indices = Array.from({ length: spotCount }, (_, i) => i);
  for (let i = indices.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [indices[i], indices[j]] = [indices[j], indices[i]];
  }
  indices.slice(0, treasureCount).forEach((idx) => {
    arr[idx] = 'gem';
  });
  indices.slice(treasureCount, treasureCount + 2).forEach((idx) => {
    arr[idx] = 'coin';
  });
  return arr;
}

export const TreasureHuntGame: React.FC<TreasureHuntProps> = ({
  difficulty,
  onFinish,
  onExit,
}) => {
  const cfg =
    difficulty === 'hard'
      ? { spots: 12, treasures: 4, tries: 7, time: 30 }
      : difficulty === 'normal'
      ? { spots: 12, treasures: 3, tries: 7, time: 35 }
      : { spots: 9, treasures: 3, tries: 7, time: 40 };

  const [board] = useState<LootType[]>(() => generateBoard(cfg.spots, cfg.treasures));
  const [opened, setOpened] = useState<number[]>([]);
  const [triesLeft, setTriesLeft] = useState(cfg.tries);
  const [timeLeft, setTimeLeft] = useState(cfg.time);
  const [hint, setHint] = useState('Tap any hiding spot to find gems!');
  const [ended, setEnded] = useState(false);

  const foundGems = opened.filter((i) => board[i] === 'gem').length;
  const foundCoins = opened.filter((i) => board[i] === 'coin').length;

  const complete = (nextOpened: number[], nextTries: number) => {
    if (ended) return;
    setEnded(true);
    const g = nextOpened.filter((i) => board[i] === 'gem').length;
    const c = nextOpened.filter((i) => board[i] === 'coin').length;
    const won = g >= cfg.treasures;
    const mult = difficulty === 'hard' ? 1.5 : difficulty === 'normal' ? 1.2 : 1;
    const score = Math.round((g * 40 + c * 20 + nextTries * 12) * mult);
    const coins = Math.max(15, Math.round((g * 16 + c * 10 + (won ? 28 : 5)) * mult));
    const xp = Math.round((won ? 32 : 14) * mult);
    if (won) soundEngine.playReward();
    window.setTimeout(() => onFinish({ score, won, coins, xp }), 500);
  };

  useEffect(() => {
    if (ended) return;
    const timer = window.setInterval(() => {
      setTimeLeft((t) => {
        if (t <= 1) {
          complete(opened, triesLeft);
          return 0;
        }
        return t - 1;
      });
    }, 1000);
    return () => window.clearInterval(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ended, opened, triesLeft]);

  const handleOpen = (idx: number) => {
    if (ended || opened.includes(idx) || triesLeft <= 0) return;
    const nextOpened = [...opened, idx];
    const nextTries = triesLeft - 1;
    setOpened(nextOpened);
    setTriesLeft(nextTries);

    const loot = board[idx];
    const g = nextOpened.filter((i) => board[i] === 'gem').length;

    if (loot === 'gem') {
      soundEngine.playMatch();
      setHint('Sparkle! You found a hidden gem!');
    } else if (loot === 'coin') {
      soundEngine.playCoin();
      setHint('Nice! Bonus coin pouch uncovered!');
    } else {
      soundEngine.playClick();
      // Give a warm/cold distance clue to nearest unfound gem
      const unfound = board
        .map((val, i) => (val === 'gem' && !nextOpened.includes(i) ? i : -1))
        .filter((i) => i >= 0);
      const cols = 3;
      const dists = unfound.map((u) => {
        const dr = Math.abs(Math.floor(u / cols) - Math.floor(idx / cols));
        const dc = Math.abs((u % cols) - (idx % cols));
        return dr + dc;
      });
      const minD = dists.length ? Math.min(...dists) : 9;
      setHint(minD <= 1 ? 'Very warm! A gem is right next door!' : minD === 2 ? 'Warm! Keep searching nearby.' : 'Cool spot — try another area!');
    }

    if (g >= cfg.treasures || nextTries <= 0) {
      complete(nextOpened, nextTries);
    }
  };

  return (
    <div className="flex flex-col items-center gap-3">
      <div className="w-full max-w-[350px] flex items-center justify-between text-xs font-bold tabular-nums px-1">
        <span>Gems {foundGems}/{cfg.treasures}</span>
        <span>Checks {triesLeft}</span>
        <span>Time {timeLeft}s</span>
      </div>

      <div className="w-full max-w-[350px] text-center text-xs font-semibold text-[#9C6A08] bg-[#FEF5E2] rounded-xl py-2 px-3 border border-[#D99414]/20">
        {hint}
      </div>

      <div className="w-full max-w-[350px] grid grid-cols-3 gap-2.5">
        {SPOTS.slice(0, cfg.spots).map((spot) => {
          const isOpen = opened.includes(spot.id);
          const loot = board[spot.id];
          return (
            <button
              key={spot.id}
              onClick={() => handleOpen(spot.id)}
              disabled={isOpen || ended}
              style={{ backgroundColor: isOpen ? '#FFFFFF' : spot.color }}
              className={`rounded-2xl border p-3 min-h-[76px] flex flex-col items-center justify-center gap-1 transition-all active:scale-95 ${
                isOpen
                  ? loot === 'gem'
                    ? 'border-[#D99414] bg-[#FFFBEB]'
                    : loot === 'coin'
                    ? 'border-[#2C9F72] bg-[#F2FBF6]'
                    : 'border-[#3B2A34]/10 opacity-75'
                  : 'border-[#3B2A34]/12 shadow-sm hover:-translate-y-0.5'
              }`}
            >
              {isOpen ? (
                loot === 'gem' ? (
                  <>
                    <span className="text-2xl font-bold text-[#D99414] anim-pop">◆</span>
                    <span className="text-[11px] font-bold text-[#9C6A08]">Gem!</span>
                  </>
                ) : loot === 'coin' ? (
                  <>
                    <span className="text-xl font-extrabold text-[#2C9F72] anim-pop">●</span>
                    <span className="text-[11px] font-bold text-[#2C9F72]">Coins</span>
                  </>
                ) : (
                  <span className="text-xs font-semibold text-[#7B626F]">Empty</span>
                )
              ) : (
                <>
                  <span className="w-6 h-6 rounded-full bg-white/75 flex items-center justify-center text-xs font-bold text-[#3B2A34]">
                    ?
                  </span>
                  <span className="text-[11px] font-semibold text-[#3B2A34] leading-tight text-center">
                    {spot.label}
                  </span>
                </>
              )}
            </button>
          );
        })}
      </div>

      <div className="text-xs text-[#7B626F]">Bonus pouches found: {foundCoins}</div>

      <button
        onClick={onExit}
        className="px-4 py-2 rounded-xl bg-white border border-[#3B2A34]/12 text-xs font-bold hover:bg-[#FDF4EC] min-h-[40px]"
      >
        Quit Round
      </button>
    </div>
  );
};
