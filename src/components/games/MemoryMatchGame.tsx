import React, { useMemo, useState } from 'react';
import { soundEngine } from '../../game/audio';
import type { Difficulty } from '../../game/types';
import { ItemArt } from '../ItemArt';

interface MemoryMatchProps {
  difficulty: Difficulty;
  onFinish: (result: { score: number; won: boolean; coins: number; xp: number }) => void;
  onExit: () => void;
}

const CARD_POOL = [
  'salmon-fillet',
  'fresh-milk',
  'bow-pink',
  'toy-yarn',
  'hat-crown',
  'cream-donut',
  'plant-tulip',
  'pic-cat',
  'strawberry-cupcake',
  'toy-mouse',
];

interface Card {
  uid: number;
  iconId: string;
  flipped: boolean;
  matched: boolean;
}

function buildDeck(pairs: number): Card[] {
  const chosen = CARD_POOL.slice(0, pairs);
  const deck = [...chosen, ...chosen].map((iconId, idx) => ({
    uid: idx,
    iconId,
    flipped: false,
    matched: false,
  }));
  for (let i = deck.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [deck[i], deck[j]] = [deck[j], deck[i]];
  }
  return deck;
}

export const MemoryMatchGame: React.FC<MemoryMatchProps> = ({
  difficulty,
  onFinish,
  onExit,
}) => {
  const pairs = difficulty === 'hard' ? 10 : difficulty === 'normal' ? 8 : 6;
  const cols = difficulty === 'hard' ? 'grid-cols-5' : 'grid-cols-4';
  const maxMoves = difficulty === 'hard' ? 28 : difficulty === 'normal' ? 22 : 18;

  const [cards, setCards] = useState<Card[]>(() => buildDeck(pairs));
  const [selected, setSelected] = useState<number[]>([]);
  const [moves, setMoves] = useState(0);
  const [locked, setLocked] = useState(false);

  const matchedCount = useMemo(() => cards.filter((c) => c.matched).length / 2, [cards]);

  const handleFlip = (index: number) => {
    if (locked || cards[index].flipped || cards[index].matched) return;
    soundEngine.playClick();

    const nextCards = cards.map((c, i) => (i === index ? { ...c, flipped: true } : c));
    const nextSel = [...selected, index];
    setCards(nextCards);
    setSelected(nextSel);

    if (nextSel.length === 2) {
      const nextMoves = moves + 1;
      setMoves(nextMoves);
      setLocked(true);
      const [a, b] = nextSel;
      if (nextCards[a].iconId === nextCards[b].iconId) {
        window.setTimeout(() => {
          const matchedDeck = nextCards.map((c, i) =>
            i === a || i === b ? { ...c, matched: true } : c
          );
          setCards(matchedDeck);
          setSelected([]);
          setLocked(false);
          soundEngine.playMatch();

          if (matchedDeck.every((c) => c.matched)) {
            const mult = difficulty === 'hard' ? 1.5 : difficulty === 'normal' ? 1.2 : 1;
            const score = Math.max(40, Math.round((pairs * 25 + Math.max(0, maxMoves - nextMoves) * 10) * mult));
            const coins = Math.max(25, Math.round(score * 0.25));
            const xp = Math.round(28 * mult);
            soundEngine.playReward();
            onFinish({ score, won: true, coins, xp });
          }
        }, 360);
      } else {
        window.setTimeout(() => {
          const reverted = nextCards.map((c, i) =>
            i === a || i === b ? { ...c, flipped: false } : c
          );
          setCards(reverted);
          setSelected([]);
          setLocked(false);
          soundEngine.playMiss();
          if (nextMoves >= maxMoves) {
            const score = Math.round((matchedCount / pairs) * 60);
            onFinish({ score, won: false, coins: 10, xp: 12 });
          }
        }, 620);
      }
    }
  };

  return (
    <div className="flex flex-col items-center gap-3">
      <div className="w-full max-w-[360px] flex items-center justify-between text-xs font-bold tabular-nums px-1">
        <span>Pairs {matchedCount}/{pairs}</span>
        <span>Moves {moves}/{maxMoves}</span>
      </div>

      <div className={`w-full max-w-[360px] grid ${cols} gap-2`}>
        {cards.map((card, i) => (
          <button
            key={card.uid}
            onClick={() => handleFlip(i)}
            className={`aspect-square rounded-2xl border transition-all duration-200 flex items-center justify-center p-1.5 min-h-[54px] ${
              card.matched
                ? 'bg-[#E7F7F0] border-[#2C9F72]/40 scale-[0.96]'
                : card.flipped
                ? 'bg-white border-[#E85D88]/50 shadow-sm'
                : 'bg-gradient-to-br from-[#F9A8C4] to-[#E85D88] border-[#C9416D]/30 shadow-sm active:scale-95'
            }`}
            aria-label={card.flipped || card.matched ? card.iconId : 'Hidden card'}
          >
            {card.flipped || card.matched ? (
              <ItemArt id={card.iconId} className="w-10 h-10 sm:w-11 sm:h-11 anim-pop" />
            ) : (
              <span className="text-white text-lg font-display font-extrabold">?</span>
            )}
          </button>
        ))}
      </div>

      <button
        onClick={onExit}
        className="px-4 py-2 rounded-xl bg-white border border-[#3B2A34]/12 text-xs font-bold hover:bg-[#FDF4EC] min-h-[40px]"
      >
        Quit Round
      </button>
    </div>
  );
};
