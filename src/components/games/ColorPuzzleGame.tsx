import React, { useState } from 'react';
import { soundEngine } from '../../game/audio';
import type { Difficulty } from '../../game/types';

interface ColorPuzzleProps {
  difficulty: Difficulty;
  onFinish: (result: { score: number; won: boolean; coins: number; xp: number }) => void;
  onExit: () => void;
}

const SIZE = 6;
const COLORS = [
  { name: 'Rose', bg: '#F2749C', border: '#C9416D', shape: '♥' },
  { name: 'Sky', bg: '#6EC2F5', border: '#2D8FD5', shape: '●' },
  { name: 'Mint', bg: '#6CD1A8', border: '#2C9F72', shape: '◆' },
  { name: 'Honey', bg: '#FFD159', border: '#C98A0C', shape: '★' },
  { name: 'Plum', bg: '#B496EE', border: '#7552B8', shape: '▲' },
];

function randColor(maxColors: number): number {
  return Math.floor(Math.random() * maxColors);
}

function findMatches(grid: number[]): Set<number> {
  const hits = new Set<number>();
  // Horizontal
  for (let r = 0; r < SIZE; r++) {
    let run = 1;
    for (let c = 1; c <= SIZE; c++) {
      if (c < SIZE && grid[r * SIZE + c] === grid[r * SIZE + c - 1]) {
        run++;
      } else {
        if (run >= 3) {
          for (let k = 0; k < run; k++) hits.add(r * SIZE + c - 1 - k);
        }
        run = 1;
      }
    }
  }
  // Vertical
  for (let c = 0; c < SIZE; c++) {
    let run = 1;
    for (let r = 1; r <= SIZE; r++) {
      if (r < SIZE && grid[r * SIZE + c] === grid[(r - 1) * SIZE + c]) {
        run++;
      } else {
        if (run >= 3) {
          for (let k = 0; k < run; k++) hits.add((r - 1 - k) * SIZE + c);
        }
        run = 1;
      }
    }
  }
  return hits;
}

function createInitialGrid(maxColors: number): number[] {
  const grid = Array.from({ length: SIZE * SIZE }, () => randColor(maxColors));
  for (let pass = 0; pass < 8; pass++) {
    const matches = findMatches(grid);
    if (matches.size === 0) break;
    matches.forEach((idx) => {
      grid[idx] = randColor(maxColors);
    });
  }
  return grid;
}

function dropAndRefill(grid: number[], matches: Set<number>, maxColors: number): number[] {
  const next = [...grid];
  for (let c = 0; c < SIZE; c++) {
    const kept: number[] = [];
    for (let r = SIZE - 1; r >= 0; r--) {
      const idx = r * SIZE + c;
      if (!matches.has(idx)) kept.push(next[idx]);
    }
    while (kept.length < SIZE) kept.push(randColor(maxColors));
    for (let r = SIZE - 1; r >= 0; r--) {
      next[r * SIZE + c] = kept[SIZE - 1 - r];
    }
  }
  return next;
}

export const ColorPuzzleGame: React.FC<ColorPuzzleProps> = ({
  difficulty,
  onFinish,
  onExit,
}) => {
  const cfg =
    difficulty === 'hard'
      ? { maxColors: 5, moves: 14, target: 280 }
      : difficulty === 'normal'
      ? { maxColors: 5, moves: 16, target: 200 }
      : { maxColors: 4, moves: 18, target: 150 };

  const [grid, setGrid] = useState<number[]>(() => createInitialGrid(cfg.maxColors));
  const [selected, setSelected] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const [movesLeft, setMovesLeft] = useState(cfg.moves);
  const [comboText, setComboText] = useState('');

  const handleTile = (idx: number) => {
    if (movesLeft <= 0) return;
    if (selected === null) {
      soundEngine.playClick();
      setSelected(idx);
      return;
    }
    if (selected === idx) {
      setSelected(null);
      return;
    }
    const r1 = Math.floor(selected / SIZE);
    const c1 = selected % SIZE;
    const r2 = Math.floor(idx / SIZE);
    const c2 = idx % SIZE;
    const isAdjacent = Math.abs(r1 - r2) + Math.abs(c1 - c2) === 1;
    if (!isAdjacent) {
      setSelected(idx);
      soundEngine.playClick();
      return;
    }

    const swapped = [...grid];
    [swapped[selected], swapped[idx]] = [swapped[idx], swapped[selected]];
    setSelected(null);

    let matches = findMatches(swapped);
    if (matches.size === 0) {
      soundEngine.playMiss();
      return;
    }

    // Resolve cascading matches
    let working = swapped;
    let totalGained = 0;
    let chain = 0;
    while (matches.size > 0 && chain < 6) {
      chain += 1;
      totalGained += matches.size * 10 * chain;
      working = dropAndRefill(working, matches, cfg.maxColors);
      matches = findMatches(working);
    }

    const nextScore = score + totalGained;
    const nextMoves = movesLeft - 1;
    setGrid(working);
    setScore(nextScore);
    setMovesLeft(nextMoves);
    setComboText(chain >= 2 ? `${chain}x Cascade! +${totalGained}` : `+${totalGained}`);
    soundEngine.playMatch();
    window.setTimeout(() => setComboText(''), 900);

    if (nextMoves === 0 || nextScore >= cfg.target) {
      const won = nextScore >= cfg.target;
      const mult = difficulty === 'hard' ? 1.5 : difficulty === 'normal' ? 1.2 : 1;
      const coins = Math.max(15, Math.round((nextScore * 0.2 + (won ? 32 : 8)) * mult));
      const xp = Math.round((won ? 34 : 15) * mult);
      if (won) soundEngine.playReward();
      window.setTimeout(() => onFinish({ score: nextScore, won, coins, xp }), 420);
    }
  };

  return (
    <div className="flex flex-col items-center gap-3">
      <div className="w-full max-w-[340px] flex items-center justify-between text-xs font-bold tabular-nums px-1">
        <span>Goal {score}/{cfg.target}</span>
        <span className="text-[#8364C4] min-w-[90px] text-center">{comboText}</span>
        <span>Moves {movesLeft}</span>
      </div>

      <div className="w-full max-w-[340px] grid grid-cols-6 gap-1.5 p-2.5 rounded-3xl bg-white border border-[#3B2A34]/12 shadow-md">
        {grid.map((colorIdx, i) => {
          const tile = COLORS[colorIdx];
          const isSel = selected === i;
          return (
            <button
              key={i}
              onClick={() => handleTile(i)}
              className={`aspect-square rounded-xl flex items-center justify-center text-white text-lg font-bold transition-transform active:scale-90 min-h-[42px] ${
                isSel ? 'scale-105 ring-3 ring-[#3B2A34]' : ''
              }`}
              style={{
                backgroundColor: tile.bg,
                boxShadow: `inset 0 -3px 0 ${tile.border}`,
              }}
              aria-label={tile.name}
            >
              {tile.shape}
            </button>
          );
        })}
      </div>

      <p className="text-xs text-[#7B626F]">Tap two neighboring tiles to match 3 or more</p>

      <button
        onClick={onExit}
        className="px-4 py-2 rounded-xl bg-white border border-[#3B2A34]/12 text-xs font-bold hover:bg-[#FDF4EC] min-h-[40px]"
      >
        Quit Round
      </button>
    </div>
  );
};
