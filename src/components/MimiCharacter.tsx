import React, { useEffect, useState } from 'react';
import type { EquippedAccessories, PetAction, PetMood } from '../game/types';

interface MimiCharacterProps {
  mood: PetMood;
  action: PetAction;
  equipped: EquippedAccessories;
  level: number;
  facing?: 'left' | 'right';
  onTap?: (zone: 'head' | 'belly' | 'paws') => void;
  sizeClass?: string;
}

export const MimiCharacter: React.FC<MimiCharacterProps> = ({
  mood,
  action,
  equipped,
  level,
  facing = 'right',
  onTap,
  sizeClass = 'w-52 h-52 sm:w-60 sm:h-60',
}) => {
  const [blinking, setBlinking] = useState(false);

  useEffect(() => {
    let blinkTimeout: number | undefined;
    const scheduleBlink = () => {
      const delay = 2600 + Math.random() * 2600;
      blinkTimeout = window.setTimeout(() => {
        setBlinking(true);
        window.setTimeout(() => {
          setBlinking(false);
          scheduleBlink();
        }, 160);
      }, delay);
    };
    scheduleBlink();
    return () => {
      if (blinkTimeout) window.clearTimeout(blinkTimeout);
    };
  }, []);

  const isSleeping = action === 'sleep';
  const isHappyAction =
    action === 'eat' || action === 'drink' || action === 'play' || action === 'pet' || action === 'gift';
  const isSitting = action === 'sit' || action === 'sleep' || action === 'bathe' || action === 'care';
  const isSad = mood === 'sad' && !isHappyAction && !isSleeping;
  const isTired = mood === 'tired' && !isHappyAction && !isSleeping;
  const isUnwell = mood === 'unwell' && action !== 'gift' && action !== 'play';

  // Subtle growth scaling as Mimi levels up
  const growthScale = Math.min(1.12, 0.96 + (level - 1) * 0.02);

  let animClass = 'anim-breathe';
  if (action === 'play' || action === 'gift') animClass = 'anim-jump';
  else if (action === 'eat' || action === 'drink') animClass = 'anim-chew';
  else if (action === 'walk') animClass = 'anim-step';
  else if (action === 'pet') animClass = 'anim-pet';
  else if (isSad || isUnwell) animClass = 'anim-sad';

  const clothesFill: Record<string, { main: string; stripe: string }> = {
    'cloth-sweater': { main: '#7CD4B6', stripe: '#FFFFFF' },
    'cloth-dress': { main: '#FFABC5', stripe: '#FFF2A8' },
    'cloth-pajama': { main: '#C4B0F0', stripe: '#FFF2A8' },
    'cloth-cape': { main: '#C9416D', stripe: '#FFF5EB' },
  };
  const activeCloth = equipped.clothes ? clothesFill[equipped.clothes] : null;

  const handleZoneClick = (zone: 'head' | 'belly' | 'paws') => (e: React.MouseEvent) => {
    e.stopPropagation();
    onTap?.(zone);
  };

  return (
    <div
      className={`relative select-none ${sizeClass} transition-transform duration-300`}
      style={{
        transform: `scale(${growthScale}) scaleX(${facing === 'left' ? -1 : 1})`,
      }}
      role="img"
      aria-label={`Mimi the kitten feeling ${mood}`}
    >
      <svg viewBox="0 0 200 220" className="w-full h-full overflow-visible drop-shadow-[0_10px_14px_rgba(110,74,89,0.16)]">
        <defs>
          <radialGradient id="mimi-fur-head" cx="38%" cy="30%" r="72%">
            <stop offset="0%" stopColor="#FFFFFF" />
            <stop offset="68%" stopColor="#FFF5EC" />
            <stop offset="100%" stopColor="#EDD3C2" />
          </radialGradient>
          <radialGradient id="mimi-fur-body" cx="42%" cy="28%" r="75%">
            <stop offset="0%" stopColor="#FFFFFF" />
            <stop offset="70%" stopColor="#FFF2E6" />
            <stop offset="100%" stopColor="#E6C8B4" />
          </radialGradient>
          <radialGradient id="mimi-ear-in" cx="50%" cy="55%" r="60%">
            <stop offset="0%" stopColor="#FFC2D4" />
            <stop offset="100%" stopColor="#EE82A2" />
          </radialGradient>
          <radialGradient id="mimi-belly" cx="50%" cy="40%" r="60%">
            <stop offset="0%" stopColor="#FFFFFF" />
            <stop offset="100%" stopColor="#FFEFE2" />
          </radialGradient>
        </defs>

        {/* Ground contact shadow */}
        <ellipse cx="100" cy="204" rx={isSleeping ? 64 : 52} ry="12" fill="#8C6270" opacity="0.22" />

        <g className={animClass}>
          {/* Animated Tail */}
          <g className={isSleeping ? '' : 'anim-tail'} style={{ transformOrigin: '58px 168px' }}>
            <path
              d="M64 170 Q20 166 22 132 Q24 114 38 118 Q44 120 40 132 Q34 150 66 154"
              fill="url(#mimi-fur-body)"
              stroke="#6E4A59"
              strokeWidth="4.2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <path d="M24 131 Q26 119 36 121" fill="none" stroke="#F5C7A9" strokeWidth="5" strokeLinecap="round" />
          </g>

          {/* Royal Cape Behind Body */}
          {equipped.clothes === 'cloth-cape' && (
            <path
              d="M64 126 Q100 116 136 126 L154 196 Q100 208 46 196 Z"
              fill="#C9416D"
              stroke="#6E4A59"
              strokeWidth="3.5"
              strokeLinejoin="round"
            />
          )}

          {/* Body / Torso */}
          <g onClick={handleZoneClick('belly')} className="cursor-pointer">
            <ellipse
              cx="100"
              cy={isSitting ? 162 : 158}
              rx={isSitting ? 44 : 40}
              ry={isSitting ? 40 : 42}
              fill="url(#mimi-fur-body)"
              stroke="#6E4A59"
              strokeWidth="4.5"
            />
            {/* Soft belly patch */}
            <ellipse cx="100" cy="166" rx="23" ry="26" fill="url(#mimi-belly)" opacity="0.88" />

            {/* Equipped clothes overlay */}
            {activeCloth && equipped.clothes !== 'cloth-cape' && (
              <g>
                <path
                  d={
                    equipped.clothes === 'cloth-dress'
                      ? 'M66 138 Q100 150 134 138 L146 188 Q100 202 54 188 Z'
                      : 'M63 136 Q100 148 137 136 L140 176 Q100 188 60 176 Z'
                  }
                  fill={activeCloth.main}
                  stroke="#6E4A59"
                  strokeWidth="3.5"
                  strokeLinejoin="round"
                />
                {equipped.clothes === 'cloth-sweater' && (
                  <path d="M62 154 Q100 165 138 154" fill="none" stroke={activeCloth.stripe} strokeWidth="6" />
                )}
                {equipped.clothes === 'cloth-dress' && (
                  <>
                    <circle cx="84" cy="166" r="4" fill={activeCloth.stripe} />
                    <circle cx="116" cy="172" r="4" fill={activeCloth.stripe} />
                    <circle cx="100" cy="158" r="3.5" fill="#FFFFFF" />
                  </>
                )}
                {equipped.clothes === 'cloth-pajama' && (
                  <>
                    <circle cx="84" cy="154" r="3" fill={activeCloth.stripe} />
                    <circle cx="114" cy="158" r="3.2" fill={activeCloth.stripe} />
                    <circle cx="96" cy="170" r="2.5" fill="#FFFFFF" />
                  </>
                )}
              </g>
            )}
            {equipped.clothes === 'cloth-cape' && (
              <path
                d="M66 128 Q100 148 134 128 Q138 142 100 144 Q62 142 66 128 Z"
                fill="#FFF8F2"
                stroke="#6E4A59"
                strokeWidth="3"
              />
            )}
          </g>

          {/* Back / Front Paws */}
          <g onClick={handleZoneClick('paws')} className="cursor-pointer">
            <ellipse
              cx={action === 'walk' ? 76 : 78}
              cy={action === 'play' ? 188 : 196}
              rx="15"
              ry="11"
              fill="url(#mimi-fur-head)"
              stroke="#6E4A59"
              strokeWidth="4"
            />
            <ellipse
              cx={action === 'walk' ? 124 : 122}
              cy={action === 'play' ? 184 : 196}
              rx="15"
              ry="11"
              fill="url(#mimi-fur-head)"
              stroke="#6E4A59"
              strokeWidth="4"
            />
            {/* Tiny pink toe beans */}
            <circle cx="78" cy="197" r="3.2" fill="#FFA8C2" opacity="0.7" />
            <circle cx="122" cy="197" r="3.2" fill="#FFA8C2" opacity="0.7" />
          </g>

          {/* Side little arms */}
          <ellipse
            cx={action === 'play' || action === 'gift' ? 54 : 62}
            cy={action === 'play' || action === 'gift' ? 132 : 154}
            rx="12"
            ry="17"
            transform={action === 'play' || action === 'gift' ? 'rotate(-36 54 132)' : 'rotate(18 62 154)'}
            fill="url(#mimi-fur-head)"
            stroke="#6E4A59"
            strokeWidth="3.8"
          />
          <ellipse
            cx={action === 'play' || action === 'gift' ? 146 : 138}
            cy={action === 'play' || action === 'gift' ? 132 : 154}
            rx="12"
            ry="17"
            transform={action === 'play' || action === 'gift' ? 'rotate(36 146 132)' : 'rotate(-18 138 154)'}
            fill="url(#mimi-fur-head)"
            stroke="#6E4A59"
            strokeWidth="3.8"
          />

          {/* Equipped Necklace */}
          {equipped.necklace === 'neck-bell' && (
            <g>
              <path d="M70 130 Q100 144 130 130" fill="none" stroke="#E85D88" strokeWidth="7" strokeLinecap="round" />
              <circle cx="100" cy="144" r="8" fill="#FFD24C" stroke="#6E4A59" strokeWidth="2.8" />
              <circle cx="100" cy="146" r="2" fill="#6E4A59" />
            </g>
          )}
          {equipped.necklace === 'neck-pearl' && (
            <g>
              {[72, 81, 90, 100, 110, 119, 128].map((cx, i) => {
                const cy = 130 + Math.sin((i / 6) * Math.PI) * 10;
                return <circle key={cx} cx={cx} cy={cy} r="4.6" fill="#FFFDF7" stroke="#8C7680" strokeWidth="1.8" />;
              })}
            </g>
          )}
          {equipped.necklace === 'neck-star' && (
            <g>
              <path d="M70 130 Q100 144 130 130" fill="none" stroke="#8364C4" strokeWidth="4.5" strokeLinecap="round" />
              <path d="M100 137 l3.5 6.5 7 1 -5 5 1.5 7 -7 -3.5 -7 3.5 1.5 -7 -5 -5 7 -1z" fill="#FFD24C" stroke="#6E4A59" strokeWidth="2" />
            </g>
          )}

          {/* Head group */}
          <g onClick={handleZoneClick('head')} className="cursor-pointer">
            {/* Ears */}
            <g className={isSad ? '' : 'anim-ear-l'} style={{ transform: isSad ? 'rotate(-16deg)' : undefined, transformOrigin: '62px 72px' }}>
              <path
                d="M52 78 L46 28 Q48 18 58 24 L86 46 Z"
                fill="url(#mimi-fur-head)"
                stroke="#6E4A59"
                strokeWidth="4.4"
                strokeLinejoin="round"
              />
              <path d="M56 68 L54 38 Q55 32 61 36 L78 50 Z" fill="url(#mimi-ear-in)" />
            </g>
            <g className={isSad ? '' : 'anim-ear-r'} style={{ transform: isSad ? 'rotate(16deg)' : undefined, transformOrigin: '138px 72px' }}>
              <path
                d="M148 78 L154 28 Q152 18 142 24 L114 46 Z"
                fill="url(#mimi-fur-head)"
                stroke="#6E4A59"
                strokeWidth="4.4"
                strokeLinejoin="round"
              />
              <path d="M144 68 L146 38 Q145 32 139 36 L122 50 Z" fill="url(#mimi-ear-in)" />
            </g>

            {/* Main plush head */}
            <ellipse
              cx="100"
              cy="92"
              rx="58"
              ry="48"
              fill="url(#mimi-fur-head)"
              stroke="#6E4A59"
              strokeWidth="4.5"
            />
            {/* Soft forehead tabby stripes */}
            <path d="M90 48 Q92 58 90 62 M100 46 V60 M110 48 Q108 58 110 62" stroke="#F0CFB8" strokeWidth="4.5" strokeLinecap="round" opacity="0.85" />
            {/* 3D forehead highlight */}
            <ellipse cx="82" cy="64" rx="18" ry="8" fill="#FFFFFF" opacity="0.65" transform="rotate(-12 82 64)" />

            {/* Soft cheek blushes */}
            <ellipse
              cx="63"
              cy="104"
              rx="11"
              ry="6.5"
              fill={action === 'pet' || isUnwell ? '#FF7EA7' : '#FFAAC2'}
              opacity={action === 'pet' || isUnwell ? 0.72 : 0.48}
            />
            <ellipse
              cx="137"
              cy="104"
              rx="11"
              ry="6.5"
              fill={action === 'pet' || isUnwell ? '#FF7EA7' : '#FFAAC2'}
              opacity={action === 'pet' || isUnwell ? 0.72 : 0.48}
            />

            {/* Whiskers */}
            <g stroke="#8C6B79" strokeWidth="2.4" strokeLinecap="round" opacity="0.7">
              <path d="M52 99 L34 95 M52 106 L34 108" />
              <path d="M148 99 L166 95 M148 106 L166 108" />
            </g>

            {/* Eyes based on mood & action */}
            {isSleeping || action === 'pet' || action === 'eat' ? (
              <g fill="none" stroke="#3B2A34" strokeWidth="4.2" strokeLinecap="round">
                {isSleeping ? (
                  <>
                    <path d="M68 92 Q78 101 88 92" />
                    <path d="M112 92 Q122 101 132 92" />
                  </>
                ) : (
                  <>
                    <path d="M68 94 Q78 82 88 94" />
                    <path d="M112 94 Q122 82 132 94" />
                  </>
                )}
              </g>
            ) : isUnwell ? (
              <g fill="none" stroke="#5E4352" strokeWidth="3.5" strokeLinecap="round">
                <path d="M72 86 L84 98 M84 86 L72 98" />
                <path d="M116 86 L128 98 M128 86 L116 98" />
              </g>
            ) : blinking ? (
              <g stroke="#3B2A34" strokeWidth="4" strokeLinecap="round">
                <line x1="69" y1="92" x2="87" y2="92" />
                <line x1="113" y1="92" x2="131" y2="92" />
              </g>
            ) : (
              <g>
                {/* Left Eye */}
                <ellipse cx="78" cy="90" rx="10.5" ry={isTired ? 6.5 : 11.5} fill="#3B2A34" />
                <circle cx="74" cy={isTired ? 88 : 85} r="4.2" fill="#FFFFFF" />
                <circle cx="82" cy="94" r="1.8" fill="#FFFFFF" opacity="0.7" />
                {/* Right Eye */}
                <ellipse cx="122" cy="90" rx="10.5" ry={isTired ? 6.5 : 11.5} fill="#3B2A34" />
                <circle cx="118" cy={isTired ? 88 : 85} r="4.2" fill="#FFFFFF" />
                <circle cx="126" cy="94" r="1.8" fill="#FFFFFF" opacity="0.7" />
                {/* Sparkle eyes when playing or gifted */}
                {(action === 'play' || action === 'gift') && (
                  <>
                    <path d="M78 82 l2 4 4 1 -3 3 0.5 4 -3.5 -2 -3.5 2 0.5 -4 -3 -3 4 -1z" fill="#FFE873" transform="scale(0.55) translate(68 62)" />
                    <path d="M122 82 l2 4 4 1 -3 3 0.5 4 -3.5 -2 -3.5 2 0.5 -4 -3 -3 4 -1z" fill="#FFE873" transform="scale(0.55) translate(95 62)" />
                  </>
                )}
                {/* Tiny tear drop when sad */}
                {isSad && <path d="M68 100 q-3 7 0 9 q3 -2 0 -9z" fill="#7CC4F2" />}
              </g>
            )}

            {/* Nose */}
            <path d="M94 103 Q100 99 106 103 Q104 109 100 110 Q96 109 94 103 Z" fill="#F285A4" />

            {/* Mouth */}
            {action === 'eat' || action === 'drink' ? (
              <ellipse cx="100" cy="117" rx="6" ry="5.5" fill="#E87292" stroke="#6E4A59" strokeWidth="2.5" />
            ) : isSad || isUnwell ? (
              <path d="M91 120 Q100 112 109 120" fill="none" stroke="#6E4A59" strokeWidth="3.2" strokeLinecap="round" />
            ) : (
              <path d="M89 114 Q95 121 100 114 Q105 121 111 114" fill="none" stroke="#6E4A59" strokeWidth="3.2" strokeLinecap="round" />
            )}

            {/* Forehead Bandage when unwell or during gentle care */}
            {isUnwell && action !== 'care' && (
              <g transform="translate(116 58) rotate(22)">
                <rect x="-12" y="-5" width="24" height="10" rx="3" fill="#FFF0E0" stroke="#9C7A68" strokeWidth="2" />
                <rect x="-4" y="-5" width="8" height="10" fill="#FFD2C2" />
              </g>
            )}

            {/* Equipped Glasses */}
            {equipped.glasses === 'glasses-round' && (
              <g>
                <circle cx="78" cy="90" r="16" fill="#E8F6FF" fillOpacity="0.3" stroke="#C99628" strokeWidth="3.2" />
                <circle cx="122" cy="90" r="16" fill="#E8F6FF" fillOpacity="0.3" stroke="#C99628" strokeWidth="3.2" />
                <line x1="94" y1="90" x2="106" y2="90" stroke="#C99628" strokeWidth="3.2" />
              </g>
            )}
            {equipped.glasses === 'glasses-heart' && (
              <g>
                <path d="M78 103 c-15 -10 -16 -22 -7 -22 c4 0 7 4 7 4 s3 -4 7 -4 c9 0 8 12 -7 22z" fill="#FF7EA7" fillOpacity="0.65" stroke="#6E4A59" strokeWidth="2.5" />
                <path d="M122 103 c-15 -10 -16 -22 -7 -22 c4 0 7 4 7 4 s3 -4 7 -4 c9 0 8 12 -7 22z" fill="#FF7EA7" fillOpacity="0.65" stroke="#6E4A59" strokeWidth="2.5" />
                <line x1="93" y1="90" x2="107" y2="90" stroke="#6E4A59" strokeWidth="2.5" />
              </g>
            )}
            {equipped.glasses === 'glasses-cool' && (
              <g>
                <path d="M58 82 h34 l-4 17 h-25 z" fill="#3B87C4" fillOpacity="0.82" stroke="#2D222B" strokeWidth="2.8" />
                <path d="M108 82 h34 l-5 17 h-25 z" fill="#3B87C4" fillOpacity="0.82" stroke="#2D222B" strokeWidth="2.8" />
                <line x1="92" y1="86" x2="108" y2="86" stroke="#2D222B" strokeWidth="3.5" />
              </g>
            )}

            {/* Equipped Bow */}
            {equipped.bow && (
              <g transform="translate(132 48) rotate(18)">
                {equipped.bow === 'bow-star' ? (
                  <path d="M0 -14 l4 9 10 1 -7 7 2 10 -9 -5 -9 5 2 -10 -7 -7 10 -1z" fill="#FFD24C" stroke="#6E4A59" strokeWidth="2.4" />
                ) : (
                  <>
                    <path
                      d="M0 0 C-13 -13 -24 -2 -17 7 C-12 14 -4 7 0 3 Z"
                      fill={equipped.bow === 'bow-mint' ? '#70D1B1' : '#E85D88'}
                      stroke="#6E4A59"
                      strokeWidth="2.6"
                    />
                    <path
                      d="M0 0 C13 -13 24 -2 17 7 C12 14 4 7 0 3 Z"
                      fill={equipped.bow === 'bow-mint' ? '#70D1B1' : '#E85D88'}
                      stroke="#6E4A59"
                      strokeWidth="2.6"
                    />
                    <circle cx="0" cy="2" r="5.5" fill={equipped.bow === 'bow-mint' ? '#B9F0DE' : '#FFB3CB'} stroke="#6E4A59" strokeWidth="2.4" />
                  </>
                )}
              </g>
            )}

            {/* Equipped Hat */}
            {equipped.hat === 'hat-party' && (
              <g transform="translate(100 32) rotate(-8)">
                <path d="M0 -28 L18 14 H-18 Z" fill="#F2749C" stroke="#6E4A59" strokeWidth="3" strokeLinejoin="round" />
                <path d="M-9 -6 L9 -6 M-14 6 L14 6" stroke="#FFE27A" strokeWidth="4" />
                <circle cx="0" cy="-30" r="6" fill="#7FD8BE" stroke="#6E4A59" strokeWidth="2.5" />
              </g>
            )}
            {equipped.hat === 'hat-beanie' && (
              <g transform="translate(100 42)">
                <circle cx="0" cy="-22" r="7" fill="#EFE4FF" stroke="#6E4A59" strokeWidth="2.6" />
                <path d="M-26 4 a26 24 0 0 1 52 0 z" fill="#A98EDB" stroke="#6E4A59" strokeWidth="3" />
                <rect x="-30" y="0" width="60" height="12" rx="6" fill="#CBB8F2" stroke="#6E4A59" strokeWidth="3" />
              </g>
            )}
            {equipped.hat === 'hat-sun' && (
              <g transform="translate(100 46)">
                <ellipse cx="0" cy="4" rx="44" ry="12" fill="#F4D38B" stroke="#6E4A59" strokeWidth="3" />
                <path d="M-24 2 a24 18 0 0 1 48 0 z" fill="#FADFA0" stroke="#6E4A59" strokeWidth="3" />
                <path d="M-23 -1 q23 5 46 0" fill="none" stroke="#E85D88" strokeWidth="5" />
              </g>
            )}
            {equipped.hat === 'hat-crown' && (
              <g transform="translate(100 34)">
                <path d="M-22 14 L-19 -8 L-9 2 L0 -14 L9 2 L19 -8 L22 14 Z" fill="#FFD24C" stroke="#6E4A59" strokeWidth="2.8" strokeLinejoin="round" />
                <circle cx="0" cy="7" r="3" fill="#E85D88" />
                <circle cx="-12" cy="8" r="2.2" fill="#63C2E8" />
                <circle cx="12" cy="8" r="2.2" fill="#63C2E8" />
              </g>
            )}
          </g>
        </g>

        {/* Bath soap bubbles */}
        {action === 'bathe' && (
          <g className="anim-bubble">
            <circle cx="52" cy="146" r="16" fill="#FFFFFF" fillOpacity="0.9" stroke="#8CCCF7" strokeWidth="2.5" />
            <circle cx="72" cy="166" r="18" fill="#FFFFFF" fillOpacity="0.92" stroke="#8CCCF7" strokeWidth="2.5" />
            <circle cx="146" cy="148" r="15" fill="#FFFFFF" fillOpacity="0.9" stroke="#8CCCF7" strokeWidth="2.5" />
            <circle cx="128" cy="168" r="17" fill="#FFFFFF" fillOpacity="0.92" stroke="#8CCCF7" strokeWidth="2.5" />
            <circle cx="100" cy="40" r="10" fill="#E8F6FF" stroke="#8CCCF7" strokeWidth="2" />
            <circle cx="146" cy="72" r="7" fill="#FFFFFF" stroke="#8CCCF7" strokeWidth="2" />
            <circle cx="56" cy="68" r="8" fill="#FFFFFF" stroke="#8CCCF7" strokeWidth="2" />
          </g>
        )}

        {/* Sleep floating Zzz */}
        {isSleeping && (
          <g fill="#7B629E" fontWeight="800" fontFamily="ui-rounded, sans-serif">
            <text x="142" y="70" fontSize="22" className="anim-sleep-z">
              Z
            </text>
            <text x="158" y="54" fontSize="16" className="anim-sleep-z" style={{ animationDelay: '0.7s' }}>
              z
            </text>
            <text x="170" y="42" fontSize="12" className="anim-sleep-z" style={{ animationDelay: '1.4s' }}>
              z
            </text>
          </g>
        )}
      </svg>
    </div>
  );
};
