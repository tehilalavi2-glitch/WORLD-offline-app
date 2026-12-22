import React, { useState } from 'react';
import { Check, Gift, HeartPulse, Sparkles, X } from 'lucide-react';
import { soundEngine } from '../game/audio';
import { DAILY_LOGIN_REWARDS, getFoodById } from '../game/catalog';
import { ItemArt } from './ItemArt';

interface GentleCareModalProps {
  petName: string;
  onComplete: () => void;
  onClose: () => void;
}

const CARE_STEPS = [
  { id: 'tea', title: 'Warm Herbal Tea', detail: 'Give Mimi a soothing sip to calm her tummy.' },
  { id: 'cloth', title: 'Cool Forehead Cloth', detail: 'Gently refresh her warm forehead.' },
  { id: 'rest', title: 'Cozy Paw Check & Hug', detail: 'Place a soft bandage and give a gentle cuddle.' },
];

export const GentleCareModal: React.FC<GentleCareModalProps> = ({
  petName,
  onComplete,
  onClose,
}) => {
  const [doneSteps, setDoneSteps] = useState<string[]>([]);

  const handleStep = (id: string) => {
    if (doneSteps.includes(id)) return;
    soundEngine.playCare();
    const next = [...doneSteps, id];
    setDoneSteps(next);
    if (next.length === CARE_STEPS.length) {
      window.setTimeout(() => {
        onComplete();
      }, 450);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#3B2A34]/45 backdrop-blur-xs p-4">
      <div className="w-full max-w-sm bg-white rounded-3xl border border-[#3B2A34]/12 p-5 shadow-xl anim-pop">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-2xl bg-[#FDECF2] text-[#E85D88] flex items-center justify-center">
              <HeartPulse className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-display font-extrabold text-lg">Gentle Care</h3>
              <p className="text-xs text-[#7B626F]">Help {petName} feel better step by step</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-9 h-9 rounded-xl bg-[#FDF4EC] flex items-center justify-center text-[#7B626F]"
            aria-label="Close care activity"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="mt-4 flex flex-col gap-2.5">
          {CARE_STEPS.map((step, idx) => {
            const done = doneSteps.includes(step.id);
            return (
              <button
                key={step.id}
                onClick={() => handleStep(step.id)}
                disabled={done}
                className={`text-left rounded-2xl p-3.5 border flex items-center justify-between gap-3 min-h-[64px] transition-all ${
                  done
                    ? 'bg-[#E7F7F0] border-[#2C9F72]/35'
                    : 'bg-[#FDF4EC] border-[#3B2A34]/10 hover:border-[#E85D88]/50 active:scale-[0.98]'
                }`}
              >
                <div>
                  <p className="font-bold text-sm text-[#3B2A34]">
                    {idx + 1}. {step.title}
                  </p>
                  <p className="text-xs text-[#7B626F] mt-0.5">{step.detail}</p>
                </div>
                <div
                  className={`w-8 h-8 rounded-full shrink-0 flex items-center justify-center ${
                    done ? 'bg-[#2C9F72] text-white' : 'bg-white border border-[#3B2A34]/15 text-[#7B626F]'
                  }`}
                >
                  {done ? <Check className="w-4 h-4" /> : <span className="text-xs font-bold">Tap</span>}
                </div>
              </button>
            );
          })}
        </div>

        <p className="text-xs text-center text-[#7B626F] mt-4">
          Progress {doneSteps.length}/{CARE_STEPS.length} · Restores Health, Happiness &amp; +20 XP
        </p>
      </div>
    </div>
  );
};

interface DailyRewardModalProps {
  streak: number;
  claimedToday: boolean;
  onClaim: () => void;
  onClose: () => void;
}

export const DailyRewardModal: React.FC<DailyRewardModalProps> = ({
  streak,
  claimedToday,
  onClaim,
  onClose,
}) => {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#3B2A34]/45 backdrop-blur-xs p-4">
      <div className="w-full max-w-md bg-white rounded-3xl border border-[#3B2A34]/12 p-5 shadow-xl anim-pop">
        <div className="flex items-start justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-2xl bg-[#FEF5E2] text-[#D99414] flex items-center justify-center">
              <Gift className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-display font-extrabold text-lg">Daily Login Rewards</h3>
              <p className="text-xs text-[#7B626F]">Visit every day · Streak Day {streak}</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-9 h-9 rounded-xl bg-[#FDF4EC] flex items-center justify-center text-[#7B626F]"
            aria-label="Close daily rewards"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="mt-4 grid grid-cols-4 gap-2">
          {DAILY_LOGIN_REWARDS.map((r) => {
            const food = getFoodById(r.foodId);
            const isToday = r.day === streak;
            const past = r.day < streak || (isToday && claimedToday);
            return (
              <div
                key={r.day}
                className={`rounded-2xl p-2 border flex flex-col items-center text-center gap-1 ${
                  r.day === 7 ? 'col-span-2' : ''
                } ${
                  isToday && !claimedToday
                    ? 'bg-[#FEF5E2] border-[#D99414] ring-2 ring-[#D99414]/30'
                    : past
                    ? 'bg-[#E7F7F0] border-[#2C9F72]/30 opacity-85'
                    : 'bg-[#FDF4EC] border-[#3B2A34]/10'
                }`}
              >
                <span className="text-[11px] font-bold text-[#7B626F]">{r.label}</span>
                <ItemArt id={r.foodId} className="w-10 h-10" />
                <span className="text-xs font-extrabold text-[#3B2A34] tabular-nums">+{r.coins}</span>
                <span className="text-[10px] text-[#7B626F] leading-tight">
                  {food?.name} ×{r.foodQty}
                </span>
              </div>
            );
          })}
        </div>

        <button
          onClick={() => {
            if (!claimedToday) {
              soundEngine.playReward();
              onClaim();
            } else {
              onClose();
            }
          }}
          className={`mt-4 w-full py-3 rounded-2xl text-sm font-extrabold min-h-[46px] transition-transform active:scale-[0.98] ${
            claimedToday
              ? 'bg-[#F3E4D7] text-[#7B626F]'
              : 'bg-[#E85D88] text-white shadow-sm'
          }`}
        >
          {claimedToday ? 'Claimed Today — Come Back Tomorrow!' : `Claim Day ${streak} Gift`}
        </button>
      </div>
    </div>
  );
};

interface LevelUpModalProps {
  level: number;
  bonusCoins: number;
  onClose: () => void;
}

export const LevelUpModal: React.FC<LevelUpModalProps> = ({ level, bonusCoins, onClose }) => {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#3B2A34]/45 backdrop-blur-xs p-4">
      <div className="w-full max-w-xs bg-white rounded-3xl border border-[#3B2A34]/12 p-6 text-center shadow-xl anim-pop">
        <div className="w-16 h-16 mx-auto rounded-2xl bg-[#FEF5E2] text-[#D99414] flex items-center justify-center">
          <Sparkles className="w-8 h-8" />
        </div>
        <h3 className="font-display font-extrabold text-2xl mt-3">Level {level}!</h3>
        <p className="text-sm text-[#7B626F] mt-1">
          Mimi is growing up! You earned <strong className="text-[#D99414]">+{bonusCoins} bonus coins</strong> and unlocked new surprises.
        </p>
        <button
          onClick={() => {
            soundEngine.playClick();
            onClose();
          }}
          className="mt-5 w-full py-3 rounded-2xl bg-[#E85D88] text-white text-sm font-extrabold min-h-[44px]"
        >
          Yay!
        </button>
      </div>
    </div>
  );
};
