import React, { useEffect, useRef, useState } from 'react';
import { soundEngine } from '../../game/audio';
import type { Difficulty } from '../../game/types';

interface FishCatcherProps {
  difficulty: Difficulty;
  onFinish: (result: { score: number; won: boolean; coins: number; xp: number }) => void;
  onExit: () => void;
}

interface DropItem {
  x: number;
  y: number;
  vy: number;
  kind: 'fish' | 'gold' | 'pink' | 'boot' | 'cactus';
  r: number;
}

export const FishCatcherGame: React.FC<FishCatcherProps> = ({
  difficulty,
  onFinish,
  onExit,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const cfg =
    difficulty === 'hard'
      ? { duration: 40, spawnMs: 520, speed: 3.1, target: 160 }
      : difficulty === 'normal'
      ? { duration: 40, spawnMs: 680, speed: 2.35, target: 110 }
      : { duration: 40, spawnMs: 850, speed: 1.75, target: 70 };

  const [score, setScore] = useState(0);
  const [lives, setLives] = useState(3);
  const [timeLeft, setTimeLeft] = useState(cfg.duration);
  const [combo, setCombo] = useState(0);
  const [done, setDone] = useState(false);

  const stateRef = useRef({
    basketX: 160,
    drops: [] as DropItem[],
    score: 0,
    lives: 3,
    combo: 0,
    timeLeft: cfg.duration,
    ended: false,
    lastSpawn: 0,
    lastTick: 0,
  });

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const W = 320;
    const H = 380;
    canvas.width = W;
    canvas.height = H;

    let rafId = 0;
    let lastShownSec = cfg.duration;
    stateRef.current.lastTick = performance.now();
    stateRef.current.lastSpawn = performance.now();

    const finishGame = () => {
      if (stateRef.current.ended) return;
      stateRef.current.ended = true;
      setDone(true);
      const finalScore = stateRef.current.score;
      const won = finalScore >= cfg.target;
      const mult = difficulty === 'hard' ? 1.5 : difficulty === 'normal' ? 1.2 : 1;
      const coins = Math.max(10, Math.round((finalScore * 0.45 + (won ? 28 : 8)) * mult));
      const xp = Math.max(12, Math.round((won ? 30 : 14) * mult));
      if (won) soundEngine.playReward();
      onFinish({ score: finalScore, won, coins, xp });
    };

    const drawFish = (x: number, y: number, color: string, gold = false) => {
      ctx.save();
      ctx.translate(x, y);
      ctx.fillStyle = color;
      ctx.strokeStyle = '#3B2A34';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(0, -14);
      ctx.quadraticCurveTo(14, -4, 0, 12);
      ctx.quadraticCurveTo(-14, -4, 0, -14);
      ctx.fill();
      ctx.stroke();
      // Tail
      ctx.beginPath();
      ctx.moveTo(0, -12);
      ctx.lineTo(-8, -22);
      ctx.lineTo(8, -22);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // Eye
      ctx.fillStyle = gold ? '#FFFFFF' : '#3B2A34';
      ctx.beginPath();
      ctx.arc(-4, 2, 2.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    };

    const drawHazard = (x: number, y: number, kind: 'boot' | 'cactus') => {
      ctx.save();
      ctx.translate(x, y);
      if (kind === 'boot') {
        ctx.fillStyle = '#7A6760';
        ctx.strokeStyle = '#3B2A34';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.roundRect(-8, -14, 14, 22, 4);
        ctx.fill();
        ctx.stroke();
        ctx.beginPath();
        ctx.roundRect(-8, 2, 22, 10, 4);
        ctx.fill();
        ctx.stroke();
      } else {
        ctx.fillStyle = '#539463';
        ctx.strokeStyle = '#2B4C34';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(0, 0, 12, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#FF7EA7';
        ctx.beginPath();
        ctx.arc(0, -12, 4, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    };

    const loop = (now: number) => {
      const s = stateRef.current;
      if (s.ended) return;
      const dt = Math.min(48, now - s.lastTick);
      s.lastTick = now;

      s.timeLeft = Math.max(0, s.timeLeft - dt / 1000);
      const nextSec = Math.ceil(s.timeLeft);
      if (nextSec !== lastShownSec) {
        lastShownSec = nextSec;
        setTimeLeft(nextSec);
      }

      if (now - s.lastSpawn > cfg.spawnMs) {
        s.lastSpawn = now;
        const r = Math.random();
        let kind: DropItem['kind'] = 'fish';
        if (r > 0.86) kind = 'cactus';
        else if (r > 0.72) kind = 'boot';
        else if (r > 0.6) kind = 'gold';
        else if (r > 0.4) kind = 'pink';
        s.drops.push({
          x: 24 + Math.random() * (W - 48),
          y: -22,
          vy: cfg.speed + Math.random() * 0.9,
          kind,
          r: 16,
        });
      }

      // Draw sky backdrop
      const grad = ctx.createLinearGradient(0, 0, 0, H);
      grad.addColorStop(0, '#D7F0FF');
      grad.addColorStop(0.76, '#F2FAFF');
      grad.addColorStop(0.77, '#A8E0C0');
      grad.addColorStop(1, '#7BC79E');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, W, H);

      // Soft clouds
      ctx.fillStyle = 'rgba(255,255,255,0.8)';
      ctx.beginPath();
      ctx.arc(62, 66, 20, 0, Math.PI * 2);
      ctx.arc(84, 62, 24, 0, Math.PI * 2);
      ctx.arc(108, 68, 18, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(236, 98, 18, 0, Math.PI * 2);
      ctx.arc(258, 94, 22, 0, Math.PI * 2);
      ctx.fill();

      // Update & draw drops
      const basketTop = H - 56;
      const basketW = 68;
      for (let i = s.drops.length - 1; i >= 0; i--) {
        const d = s.drops[i];
        d.y += d.vy * (dt / 16.6);
        if (d.kind === 'fish') drawFish(d.x, d.y, '#6EC2F5');
        else if (d.kind === 'pink') drawFish(d.x, d.y, '#FF8EB2');
        else if (d.kind === 'gold') drawFish(d.x, d.y, '#FFD24C', true);
        else drawHazard(d.x, d.y, d.kind);

        const hitX = Math.abs(d.x - s.basketX) < basketW * 0.56;
        const hitY = d.y >= basketTop - 10 && d.y <= basketTop + 26;
        if (hitX && hitY) {
          s.drops.splice(i, 1);
          if (d.kind === 'boot' || d.kind === 'cactus') {
            s.lives -= 1;
            s.combo = 0;
            setLives(s.lives);
            setCombo(0);
            soundEngine.playMiss();
            if (s.lives <= 0) {
              finishGame();
              return;
            }
          } else {
            const pts = d.kind === 'gold' ? 25 : d.kind === 'pink' ? 15 : 10;
            s.combo += 1;
            const bonus = Math.min(10, Math.floor(s.combo / 3) * 5);
            s.score += pts + bonus;
            setScore(s.score);
            setCombo(s.combo);
            soundEngine.playCoin();
          }
          continue;
        }
        if (d.y > H + 30) {
          s.drops.splice(i, 1);
        }
      }

      // Draw Mimi holding woven basket
      ctx.save();
      ctx.translate(s.basketX, H - 36);
      // Cat ears behind basket
      ctx.fillStyle = '#FFF5EC';
      ctx.strokeStyle = '#6E4A59';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(0, -2, 20, Math.PI, 0);
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(-16, -12);
      ctx.lineTo(-20, -26);
      ctx.lineTo(-6, -18);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(16, -12);
      ctx.lineTo(20, -26);
      ctx.lineTo(6, -18);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // Basket front
      ctx.fillStyle = '#E0A46B';
      ctx.beginPath();
      ctx.roundRect(-34, -18, 68, 28, 10);
      ctx.fill();
      ctx.stroke();
      ctx.strokeStyle = '#B87D4B';
      ctx.beginPath();
      ctx.moveTo(-28, -8);
      ctx.lineTo(28, -8);
      ctx.moveTo(-26, 2);
      ctx.lineTo(26, 2);
      ctx.stroke();
      ctx.restore();

      if (s.timeLeft <= 0) {
        finishGame();
        return;
      }

      rafId = window.requestAnimationFrame(loop);
    };

    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft') {
        stateRef.current.basketX = Math.max(38, stateRef.current.basketX - 24);
      } else if (e.key === 'ArrowRight') {
        stateRef.current.basketX = Math.min(W - 38, stateRef.current.basketX + 24);
      }
    };
    window.addEventListener('keydown', onKey);
    rafId = window.requestAnimationFrame(loop);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('keydown', onKey);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [difficulty]);

  const moveBasketToPointer = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 320;
    stateRef.current.basketX = Math.max(38, Math.min(282, x));
  };

  return (
    <div className="flex flex-col items-center gap-3">
      <div className="w-full max-w-[340px] flex items-center justify-between text-xs font-bold tabular-nums px-1">
        <span>Score {score}/{cfg.target}</span>
        <span>Time {timeLeft}s</span>
        <span className="text-[#E85D88]">Lives {'♥'.repeat(Math.max(0, lives))}</span>
      </div>

      <canvas
        ref={canvasRef}
        onPointerDown={moveBasketToPointer}
        onPointerMove={(e) => {
          if (e.buttons === 1 || e.pointerType === 'touch') moveBasketToPointer(e);
        }}
        className="w-full max-w-[340px] aspect-[320/380] rounded-3xl border border-[#3B2A34]/12 shadow-md touch-none bg-[#D7F0FF]"
      />

      <div className="w-full max-w-[340px] flex items-center justify-between gap-2 text-xs text-[#7B626F]">
        <span>Drag basket to catch fish · avoid boots &amp; cacti</span>
        {combo >= 3 && <span className="font-bold text-[#D99414]">{combo}x combo!</span>}
      </div>

      {!done && (
        <button
          onClick={onExit}
          className="px-4 py-2 rounded-xl bg-white border border-[#3B2A34]/12 text-xs font-bold hover:bg-[#FDF4EC] min-h-[40px]"
        >
          Quit Round
        </button>
      )}
    </div>
  );
};
