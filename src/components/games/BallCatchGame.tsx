import React, { useEffect, useRef, useState } from 'react';
import { soundEngine } from '../../game/audio';
import type { Difficulty } from '../../game/types';

interface BallCatchProps {
  difficulty: Difficulty;
  onFinish: (result: { score: number; won: boolean; coins: number; xp: number }) => void;
  onExit: () => void;
}

interface Ball {
  id: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  kind: 'yarn' | 'mint' | 'gold' | 'bomb';
  ttl: number;
}

export const BallCatchGame: React.FC<BallCatchProps> = ({
  difficulty,
  onFinish,
  onExit,
}) => {
  const cfg =
    difficulty === 'hard'
      ? { duration: 30, target: 150, speed: 1.55, spawnMs: 650 }
      : difficulty === 'normal'
      ? { duration: 30, target: 105, speed: 1.15, spawnMs: 820 }
      : { duration: 30, target: 65, speed: 0.85, spawnMs: 1020 };

  const [balls, setBalls] = useState<Ball[]>([]);
  const [score, setScore] = useState(0);
  const [lives, setLives] = useState(3);
  const [timeLeft, setTimeLeft] = useState(cfg.duration);
  const [mimiX, setMimiX] = useState(50);

  const nextId = useRef(1);
  const endedRef = useRef(false);
  const scoreRef = useRef(0);
  const livesRef = useRef(3);

  const finish = () => {
    if (endedRef.current) return;
    endedRef.current = true;
    const s = scoreRef.current;
    const won = s >= cfg.target;
    const mult = difficulty === 'hard' ? 1.5 : difficulty === 'normal' ? 1.2 : 1;
    const coins = Math.max(12, Math.round((s * 0.42 + (won ? 26 : 8)) * mult));
    const xp = Math.round((won ? 28 : 12) * mult);
    if (won) soundEngine.playReward();
    onFinish({ score: s, won, coins, xp });
  };

  useEffect(() => {
    const moveTimer = window.setInterval(() => {
      setBalls((prev) =>
        prev
          .map((b) => {
            let x = b.x + b.vx;
            let y = b.y + b.vy;
            let vx = b.vx;
            let vy = b.vy;
            if (x < 10 || x > 90) {
              vx = -vx;
              x = Math.max(10, Math.min(90, x));
            }
            if (y < 12 || y > 78) {
              vy = -vy;
              y = Math.max(12, Math.min(78, y));
            }
            return { ...b, x, y, vx, vy, ttl: b.ttl - 50 };
          })
          .filter((b) => b.ttl > 0)
      );
    }, 50);

    const spawnTimer = window.setInterval(() => {
      const r = Math.random();
      const kind: Ball['kind'] =
        r > 0.8 ? 'bomb' : r > 0.63 ? 'gold' : r > 0.34 ? 'mint' : 'yarn';
      const angle = Math.random() * Math.PI * 2;
      const spd = (0.9 + Math.random() * 1.1) * cfg.speed;
      setBalls((prev) => [
        ...prev.slice(-7),
        {
          id: nextId.current++,
          x: 16 + Math.random() * 68,
          y: 18 + Math.random() * 52,
          vx: Math.cos(angle) * spd,
          vy: Math.sin(angle) * spd,
          r: kind === 'gold' ? 44 : 50,
          kind,
          ttl: 3400,
        },
      ]);
    }, cfg.spawnMs);

    const clock = window.setInterval(() => {
      setTimeLeft((t) => {
        if (t <= 1) {
          finish();
          return 0;
        }
        return t - 1;
      });
    }, 1000);

    return () => {
      window.clearInterval(moveTimer);
      window.clearInterval(spawnTimer);
      window.clearInterval(clock);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [difficulty]);

  const tapBall = (ball: Ball) => {
    if (endedRef.current) return;
    setMimiX(ball.x);
    setBalls((prev) => prev.filter((b) => b.id !== ball.id));

    if (ball.kind === 'bomb') {
      soundEngine.playMiss();
      livesRef.current -= 1;
      setLives(livesRef.current);
      if (livesRef.current <= 0) finish();
    } else {
      const pts = ball.kind === 'gold' ? 25 : ball.kind === 'mint' ? 15 : 10;
      scoreRef.current += pts;
      setScore(scoreRef.current);
      soundEngine.playJump();
    }
  };

  return (
    <div className="flex flex-col items-center gap-3">
      <div className="w-full max-w-[360px] flex items-center justify-between text-xs font-bold tabular-nums px-1">
        <span>Score {score}/{cfg.target}</span>
        <span>Time {timeLeft}s</span>
        <span className="text-[#E85D88]">Lives {'♥'.repeat(Math.max(0, lives))}</span>
      </div>

      <div className="relative w-full max-w-[360px] h-[340px] rounded-3xl overflow-hidden border border-[#3B2A34]/12 shadow-md bg-gradient-to-b from-[#E5F7EE] via-[#F2FBF6] to-[#BCE8CF]">
        {/* Ground strip */}
        <div className="absolute inset-x-0 bottom-0 h-16 bg-[#8FD1AE] border-t border-[#3B2A34]/10" />

        {/* Bouncing balls */}
        {balls.map((b) => {
          const palette =
            b.kind === 'bomb'
              ? { bg: '#4E434D', ring: '#2B222A', label: '✕' }
              : b.kind === 'gold'
              ? { bg: '#FFD24C', ring: '#C98A0C', label: '★' }
              : b.kind === 'mint'
              ? { bg: '#70D1B1', ring: '#348A6D', label: '≈' }
              : { bg: '#F2749C', ring: '#B83D65', label: '◎' };
          return (
            <button
              key={b.id}
              onClick={() => tapBall(b)}
              style={{
                left: `${b.x}%`,
                top: `${b.y}%`,
                width: `${b.r}px`,
                height: `${b.r}px`,
                transform: 'translate(-50%, -50%)',
                backgroundColor: palette.bg,
                boxShadow: `inset 0 -4px 0 ${palette.ring}, 0 6px 12px rgba(59,42,52,0.16)`,
              }}
              className="absolute rounded-full flex items-center justify-center text-white font-extrabold text-lg active:scale-75 transition-transform"
              aria-label={`Tap ${b.kind} ball`}
            >
              {palette.label}
            </button>
          );
        })}

        {/* Mimi chasing below */}
        <div
          className="absolute bottom-2 -translate-x-1/2 transition-[left] duration-200 pointer-events-none"
          style={{ left: `${mimiX}%` }}
        >
          <svg viewBox="0 0 80 68" className="w-16 h-14">
            <path d="M18 32 L14 8 L32 22 Z" fill="#FFF5EC" stroke="#6E4A59" strokeWidth="3.5" strokeLinejoin="round" />
            <path d="M62 32 L66 8 L48 22 Z" fill="#FFF5EC" stroke="#6E4A59" strokeWidth="3.5" strokeLinejoin="round" />
            <ellipse cx="40" cy="40" rx="26" ry="21" fill="#FFF5EC" stroke="#6E4A59" strokeWidth="3.5" />
            <circle cx="30" cy="38" r="4" fill="#3B2A34" />
            <circle cx="50" cy="38" r="4" fill="#3B2A34" />
            <path d="M34 48 Q40 53 46 48" fill="none" stroke="#6E4A59" strokeWidth="3" strokeLinecap="round" />
          </svg>
        </div>
      </div>

      <p className="text-xs text-[#7B626F]">Tap colored yarn &amp; gold balls · skip dark ✕ bombs</p>

      <button
        onClick={onExit}
        className="px-4 py-2 rounded-xl bg-white border border-[#3B2A34]/12 text-xs font-bold hover:bg-[#FDF4EC] min-h-[40px]"
      >
        Quit Round
      </button>
    </div>
  );
};
