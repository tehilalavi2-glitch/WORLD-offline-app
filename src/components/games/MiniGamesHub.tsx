import React, { useState } from 'react';
import { Award, ChevronLeft, Play, RotateCcw, Trophy } from 'lucide-react';
import { soundEngine } from '../../game/audio';
import { MINI_GAMES_META } from '../../game/catalog';
import type { Difficulty, MiniGameId } from '../../game/types';
import { BallCatchGame } from './BallCatchGame';
import { ColorPuzzleGame } from './ColorPuzzleGame';
import { FishCatcherGame } from './FishCatcherGame';
import { MemoryMatchGame } from './MemoryMatchGame';
import { TreasureHuntGame } from './TreasureHuntGame';

interface MiniGamesHubProps {
  level: number;
  highScores: Record<MiniGameId, Record<Difficulty, number>>;
  onGameComplete: (
    gameId: MiniGameId,
    difficulty: Difficulty,
    result: { score: number; won: boolean; coins: number; xp: number }
  ) => void;
}

interface ResultBanner {
  gameId: MiniGameId;
  difficulty: Difficulty;
  score: number;
  won: boolean;
  coins: number;
  xp: number;
}

export const MiniGamesHub: React.FC<MiniGamesHubProps> = ({
  level,
  highScores,
  onGameComplete,
}) => {
  const [difficulty, setDifficulty] = useState<Difficulty>('easy');
  const [activeGame, setActiveGame] = useState<MiniGameId | null>(null);
  const [roundKey, setRoundKey] = useState(1);
  const [summary, setSummary] = useState<ResultBanner | null>(null);

  const launchGame = (id: MiniGameId) => {
    soundEngine.playClick();
    setSummary(null);
    setActiveGame(id);
    setRoundKey((k) => k + 1);
  };

  const handleFinish = (
    gameId: MiniGameId,
    result: { score: number; won: boolean; coins: number; xp: number }
  ) => {
    onGameComplete(gameId, difficulty, result);
    setSummary({ gameId, difficulty, ...result });
  };

  const meta = MINI_GAMES_META.find((g) => g.id === activeGame);

  if (activeGame && meta) {
    return (
      <div className="flex flex-col gap-4 anim-pop">
        <div className="flex items-center justify-between gap-2">
          <button
            onClick={() => {
              soundEngine.playClick();
              setActiveGame(null);
              setSummary(null);
            }}
            className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white border border-[#3B2A34]/12 text-xs font-bold min-h-[40px]"
          >
            <ChevronLeft className="w-4 h-4" />
            All Games
          </button>
          <div className="text-right">
            <h2 className="font-display font-extrabold text-base leading-tight">{meta.title}</h2>
            <p className="text-xs text-[#7B626F] capitalize">
              {difficulty} · Best {highScores[activeGame][difficulty]}
            </p>
          </div>
        </div>

        <div className="bg-white rounded-3xl border border-[#3B2A34]/10 p-4 shadow-sm">
          {summary ? (
            <div className="flex flex-col items-center text-center py-6 gap-4 anim-pop">
              <div
                className="w-16 h-16 rounded-2xl flex items-center justify-center"
                style={{ backgroundColor: summary.won ? '#FEF5E2' : '#F8E9DD' }}
              >
                {summary.won ? (
                  <Trophy className="w-8 h-8 text-[#D99414]" />
                ) : (
                  <Award className="w-8 h-8 text-[#7B626F]" />
                )}
              </div>
              <div>
                <h3 className="font-display font-extrabold text-2xl">
                  {summary.won ? 'Round Complete!' : 'Good Try!'}
                </h3>
                <p className="text-sm text-[#7B626F] mt-1 tabular-nums">
                  Score {summary.score} · Earned +{summary.coins} coins · +{summary.xp} XP
                </p>
              </div>
              <div className="flex items-center gap-2.5">
                <button
                  onClick={() => launchGame(summary.gameId)}
                  className="flex items-center gap-2 px-5 py-2.5 rounded-2xl bg-[#E85D88] text-white text-sm font-bold min-h-[44px] active:scale-95 transition-transform"
                >
                  <RotateCcw className="w-4 h-4" />
                  Play Again
                </button>
                <button
                  onClick={() => {
                    setActiveGame(null);
                    setSummary(null);
                  }}
                  className="px-4 py-2.5 rounded-2xl bg-[#F8E9DD] text-[#3B2A34] text-sm font-bold min-h-[44px]"
                >
                  Back to Arcade
                </button>
              </div>
            </div>
          ) : activeGame === 'fish-catcher' ? (
            <FishCatcherGame
              key={roundKey}
              difficulty={difficulty}
              onFinish={(r) => handleFinish('fish-catcher', r)}
              onExit={() => setActiveGame(null)}
            />
          ) : activeGame === 'memory-match' ? (
            <MemoryMatchGame
              key={roundKey}
              difficulty={difficulty}
              onFinish={(r) => handleFinish('memory-match', r)}
              onExit={() => setActiveGame(null)}
            />
          ) : activeGame === 'color-puzzle' ? (
            <ColorPuzzleGame
              key={roundKey}
              difficulty={difficulty}
              onFinish={(r) => handleFinish('color-puzzle', r)}
              onExit={() => setActiveGame(null)}
            />
          ) : activeGame === 'ball-catch' ? (
            <BallCatchGame
              key={roundKey}
              difficulty={difficulty}
              onFinish={(r) => handleFinish('ball-catch', r)}
              onExit={() => setActiveGame(null)}
            />
          ) : (
            <TreasureHuntGame
              key={roundKey}
              difficulty={difficulty}
              onFinish={(r) => handleFinish('treasure-hunt', r)}
              onExit={() => setActiveGame(null)}
            />
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="font-display font-extrabold text-xl">Mini-Games</h2>
          <p className="text-xs text-[#7B626F]">Play rounds to earn coins, XP, and cheer up Mimi</p>
        </div>

        {/* Difficulty segmented control */}
        <div className="flex items-center gap-1 p-1 rounded-xl bg-[#F3E4D7]">
          {(['easy', 'normal', 'hard'] as Difficulty[]).map((d) => {
            const locked = d === 'hard' && level < 3;
            return (
              <button
                key={d}
                disabled={locked}
                onClick={() => {
                  soundEngine.playClick();
                  setDifficulty(d);
                }}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold capitalize whitespace-nowrap min-h-[36px] transition-colors ${
                  difficulty === d
                    ? 'bg-white text-[#3B2A34] shadow-xs'
                    : locked
                    ? 'text-[#7B626F]/50 cursor-not-allowed'
                    : 'text-[#7B626F] hover:text-[#3B2A34]'
                }`}
              >
                {locked ? 'Hard (Lv 3)' : d}
              </button>
            );
          })}
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {MINI_GAMES_META.map((game) => (
          <button
            key={game.id}
            onClick={() => launchGame(game.id)}
            style={{ backgroundColor: game.bg }}
            className="text-left rounded-3xl p-4 border border-[#3B2A34]/10 shadow-xs hover:shadow-md active:scale-[0.98] transition-all flex items-center justify-between gap-3 min-h-[88px]"
          >
            <div className="min-w-0">
              <h3 className="font-display font-extrabold text-base text-[#3B2A34] truncate">
                {game.title}
              </h3>
              <p className="text-xs text-[#5E4A55] mt-0.5">{game.subtitle}</p>
              <p className="text-xs font-semibold text-[#7B626F] mt-1.5 tabular-nums">
                Best ({difficulty}): {highScores[game.id][difficulty]}
              </p>
            </div>
            <div
              className="w-11 h-11 rounded-2xl shrink-0 flex items-center justify-center text-white shadow-sm"
              style={{ backgroundColor: game.accent }}
            >
              <Play className="w-5 h-5 fill-current ml-0.5" />
            </div>
          </button>
        ))}
      </div>
    </div>
  );
};
