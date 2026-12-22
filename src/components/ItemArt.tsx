import React from 'react';

interface ItemArtProps {
  id: string;
  className?: string;
}

export const ItemArt: React.FC<ItemArtProps> = ({ id, className = 'w-14 h-14' }) => {
  switch (id) {
    // --- FOODS ---
    case 'cat-kibble':
      return (
        <svg viewBox="0 0 80 80" className={className} aria-hidden="true">
          <ellipse cx="40" cy="64" rx="28" ry="8" fill="#E3C8B6" opacity="0.55" />
          <path d="M16 40 h48 l-4 22 q-20 8 -40 0 z" fill="#F294B2" stroke="#6E4A59" strokeWidth="3" strokeLinejoin="round" />
          <ellipse cx="40" cy="40" rx="24" ry="8" fill="#FFD1DF" stroke="#6E4A59" strokeWidth="3" />
          <circle cx="30" cy="38" r="5" fill="#B57444" stroke="#6E4A59" strokeWidth="2" />
          <circle cx="40" cy="35" r="5" fill="#9E5E33" stroke="#6E4A59" strokeWidth="2" />
          <circle cx="50" cy="38" r="5" fill="#C48352" stroke="#6E4A59" strokeWidth="2" />
          <circle cx="36" cy="42" r="4.5" fill="#A6663B" stroke="#6E4A59" strokeWidth="2" />
          <circle cx="45" cy="42" r="4.5" fill="#8C512B" stroke="#6E4A59" strokeWidth="2" />
          <circle cx="40" cy="52" r="5" fill="#FFE8EF" />
        </svg>
      );
    case 'fresh-milk':
      return (
        <svg viewBox="0 0 80 80" className={className} aria-hidden="true">
          <ellipse cx="40" cy="64" rx="24" ry="7" fill="#D5DFE8" opacity="0.6" />
          <rect x="24" y="24" width="32" height="39" rx="10" fill="#FFFFFF" stroke="#6E4A59" strokeWidth="3" />
          <rect x="27" y="16" width="26" height="10" rx="4" fill="#9AD4F5" stroke="#6E4A59" strokeWidth="3" />
          <rect x="26" y="38" width="28" height="16" fill="#D8EFFC" />
          <path d="M36 46 q4 -8 8 0 q-4 5 -8 0z" fill="#6FB9E8" />
          <rect x="30" y="28" width="4" height="26" rx="2" fill="#FFFFFF" opacity="0.85" />
        </svg>
      );
    case 'salmon-fillet':
    case 'golden-sashimi': {
      const gold = id === 'golden-sashimi';
      return (
        <svg viewBox="0 0 80 80" className={className} aria-hidden="true">
          <ellipse cx="40" cy="60" rx="30" ry="10" fill="#F2F6FA" stroke="#6E4A59" strokeWidth="3" />
          <path d="M16 48 q18 -26 48 -14 l-4 18 q-22 10 -44 -4z" fill={gold ? '#FFC94D' : '#FF8C7A'} stroke="#6E4A59" strokeWidth="3" strokeLinejoin="round" />
          <path d="M26 39 q6 6 2 13 M38 35 q6 8 2 17 M50 36 q6 8 2 15" fill="none" stroke={gold ? '#FFF5CC' : '#FFE0DA'} strokeWidth="3" strokeLinecap="round" />
          {gold && <path d="M58 20 l3 6 6 2 -5 4 1 6 -5 -3 -5 3 1 -6 -5 -4 6 -2z" fill="#FFE066" stroke="#A66D05" strokeWidth="1.5" />}
        </svg>
      );
    }
    case 'roast-chicken':
      return (
        <svg viewBox="0 0 80 80" className={className} aria-hidden="true">
          <ellipse cx="40" cy="62" rx="28" ry="8" fill="#E3C8B6" opacity="0.5" />
          <rect x="46" y="42" width="18" height="9" rx="4" transform="rotate(24 46 42)" fill="#FFF5EA" stroke="#6E4A59" strokeWidth="3" />
          <circle cx="63" cy="52" r="5" fill="#FFF5EA" stroke="#6E4A59" strokeWidth="3" />
          <circle cx="59" cy="58" r="5" fill="#FFF5EA" stroke="#6E4A59" strokeWidth="3" />
          <ellipse cx="34" cy="40" rx="20" ry="15" transform="rotate(20 34 40)" fill="#D9823C" stroke="#6E4A59" strokeWidth="3" />
          <ellipse cx="29" cy="34" rx="10" ry="5" transform="rotate(20 29 34)" fill="#F2AE6B" opacity="0.7" />
        </svg>
      );
    case 'tuna-roll':
      return (
        <svg viewBox="0 0 80 80" className={className} aria-hidden="true">
          <ellipse cx="40" cy="62" rx="26" ry="8" fill="#EAE6E1" stroke="#6E4A59" strokeWidth="2.5" />
          <rect x="20" y="34" width="40" height="24" rx="10" fill="#3D5245" stroke="#6E4A59" strokeWidth="3" />
          <ellipse cx="40" cy="34" rx="20" ry="10" fill="#FFFDF7" stroke="#6E4A59" strokeWidth="3" />
          <ellipse cx="40" cy="34" rx="10" ry="5.5" fill="#F06A7B" />
          <ellipse cx="37" cy="33" rx="3" ry="1.5" fill="#FFB3BE" />
        </svg>
      );
    case 'berry-smoothie':
      return (
        <svg viewBox="0 0 80 80" className={className} aria-hidden="true">
          <rect x="44" y="10" width="5" height="26" rx="2" transform="rotate(14 44 10)" fill="#E85D88" stroke="#6E4A59" strokeWidth="2" />
          <path d="M24 28 h32 l-4 34 q-12 6 -24 0 z" fill="#FFBCD1" stroke="#6E4A59" strokeWidth="3" strokeLinejoin="round" />
          <path d="M22 28 q8 -12 18 -8 q10 -12 18 8z" fill="#FFFFFF" stroke="#6E4A59" strokeWidth="3" />
          <circle cx="38" cy="18" r="6" fill="#E85D88" stroke="#6E4A59" strokeWidth="2.5" />
        </svg>
      );
    case 'honey-biscuit':
      return (
        <svg viewBox="0 0 80 80" className={className} aria-hidden="true">
          <ellipse cx="40" cy="46" rx="24" ry="20" fill="#F0B75D" stroke="#6E4A59" strokeWidth="3" />
          <circle cx="40" cy="49" r="8" fill="#B56E38" opacity="0.65" />
          <circle cx="29" cy="39" r="4" fill="#B56E38" opacity="0.65" />
          <circle cx="40" cy="35" r="4" fill="#B56E38" opacity="0.65" />
          <circle cx="51" cy="39" r="4" fill="#B56E38" opacity="0.65" />
          <ellipse cx="32" cy="30" rx="8" ry="3.5" fill="#FFE6A8" opacity="0.7" />
        </svg>
      );
    case 'cream-donut':
      return (
        <svg viewBox="0 0 80 80" className={className} aria-hidden="true">
          <circle cx="40" cy="42" r="24" fill="#E5A96A" stroke="#6E4A59" strokeWidth="3" />
          <path d="M18 40 a22 22 0 1 1 44 0 q-4 8 -9 2 q-5 7 -13 1 q-8 8 -14 0 q-4 4 -8 -3z" fill="#FF92B7" stroke="#6E4A59" strokeWidth="2.5" />
          <circle cx="40" cy="42" r="8.5" fill="#FDF4EC" stroke="#6E4A59" strokeWidth="3" />
          <rect x="27" y="29" width="6" height="2.5" rx="1" transform="rotate(-25 27 29)" fill="#FFE066" />
          <rect x="46" y="26" width="6" height="2.5" rx="1" transform="rotate(30 46 26)" fill="#8CE2C3" />
          <rect x="52" y="38" width="6" height="2.5" rx="1" transform="rotate(80 52 38)" fill="#9BD7FA" />
        </svg>
      );
    case 'strawberry-cupcake':
      return (
        <svg viewBox="0 0 80 80" className={className} aria-hidden="true">
          <path d="M22 44 h36 l-5 20 q-13 5 -26 0 z" fill="#F2C691" stroke="#6E4A59" strokeWidth="3" strokeLinejoin="round" />
          <path d="M18 44 q0 -14 14 -16 q8 -14 20 -4 q12 4 10 20 z" fill="#FFE6EE" stroke="#6E4A59" strokeWidth="3" strokeLinejoin="round" />
          <circle cx="40" cy="21" r="7" fill="#E84D76" stroke="#6E4A59" strokeWidth="2.5" />
          <path d="M38 15 q2 -5 6 -4" fill="none" stroke="#3FA36C" strokeWidth="3" strokeLinecap="round" />
        </svg>
      );
    case 'rainbow-cake':
      return (
        <svg viewBox="0 0 80 80" className={className} aria-hidden="true">
          <ellipse cx="40" cy="64" rx="30" ry="7" fill="#FFF7F0" stroke="#6E4A59" strokeWidth="2.5" />
          <rect x="18" y="34" width="44" height="28" rx="6" fill="#FFE38A" stroke="#6E4A59" strokeWidth="3" />
          <rect x="18" y="42" width="44" height="8" fill="#FF9FC2" />
          <rect x="18" y="50" width="44" height="8" fill="#A6E3CE" />
          <path d="M18 38 q6 8 11 0 q6 8 11 0 q6 8 11 0 q6 8 11 0 v-4 q0 -6 -6 -6 h-32 q-6 0 -6 6z" fill="#FFFFFF" stroke="#6E4A59" strokeWidth="2.5" />
          <rect x="37" y="16" width="6" height="14" rx="2" fill="#8CCCF7" stroke="#6E4A59" strokeWidth="2" />
          <ellipse cx="40" cy="11" rx="3.5" ry="5.5" fill="#FFBA3B" />
        </svg>
      );
    case 'royal-feast':
      return (
        <svg viewBox="0 0 80 80" className={className} aria-hidden="true">
          <ellipse cx="40" cy="58" rx="32" ry="11" fill="#FDE6A8" stroke="#6E4A59" strokeWidth="3" />
          <path d="M22 48 q18 -20 36 0 z" fill="#FF8C7A" stroke="#6E4A59" strokeWidth="3" />
          <circle cx="24" cy="48" r="6" fill="#6EC287" stroke="#6E4A59" strokeWidth="2" />
          <circle cx="56" cy="48" r="6" fill="#FF6B94" stroke="#6E4A59" strokeWidth="2" />
          <path d="M36 22 l4 -8 4 8 6 -3 -2 10 h-16 l-2 -10z" fill="#FFD24C" stroke="#6E4A59" strokeWidth="2" />
        </svg>
      );

    // --- ACCESSORIES ---
    case 'bow-pink':
    case 'bow-mint': {
      const fill = id === 'bow-mint' ? '#70D1B1' : '#F2749C';
      const knot = id === 'bow-mint' ? '#B9F0DE' : '#FFB3CB';
      return (
        <svg viewBox="0 0 80 80" className={className} aria-hidden="true">
          <path d="M40 40 C20 14 4 30 14 46 C24 62 36 48 40 44 Z" fill={fill} stroke="#6E4A59" strokeWidth="3" />
          <path d="M40 40 C60 14 76 30 66 46 C56 62 44 48 40 44 Z" fill={fill} stroke="#6E4A59" strokeWidth="3" />
          <circle cx="40" cy="42" r="9" fill={knot} stroke="#6E4A59" strokeWidth="3" />
        </svg>
      );
    }
    case 'bow-star':
      return (
        <svg viewBox="0 0 80 80" className={className} aria-hidden="true">
          <path d="M40 14 l8 17 19 2 -14 13 4 19 -17 -10 -17 10 4 -19 -14 -13 19 -2z" fill="#FFD24C" stroke="#6E4A59" strokeWidth="3" strokeLinejoin="round" />
          <circle cx="34" cy="34" r="4" fill="#FFF7D1" />
        </svg>
      );
    case 'hat-party':
      return (
        <svg viewBox="0 0 80 80" className={className} aria-hidden="true">
          <path d="M40 16 L62 62 H18 Z" fill="#F2749C" stroke="#6E4A59" strokeWidth="3" strokeLinejoin="round" />
          <path d="M30 37 L50 37 M23 51 L57 51" stroke="#FFE27A" strokeWidth="5" />
          <circle cx="40" cy="14" r="7" fill="#7FD8BE" stroke="#6E4A59" strokeWidth="3" />
        </svg>
      );
    case 'hat-beanie':
      return (
        <svg viewBox="0 0 80 80" className={className} aria-hidden="true">
          <circle cx="40" cy="18" r="8" fill="#E8D8FF" stroke="#6E4A59" strokeWidth="3" />
          <path d="M18 52 a22 24 0 0 1 44 0 z" fill="#A98EDB" stroke="#6E4A59" strokeWidth="3" />
          <rect x="14" y="48" width="52" height="14" rx="7" fill="#CBB8F2" stroke="#6E4A59" strokeWidth="3" />
        </svg>
      );
    case 'hat-sun':
      return (
        <svg viewBox="0 0 80 80" className={className} aria-hidden="true">
          <ellipse cx="40" cy="52" rx="33" ry="12" fill="#F4D38B" stroke="#6E4A59" strokeWidth="3" />
          <path d="M22 48 a18 18 0 0 1 36 0 z" fill="#FADFA0" stroke="#6E4A59" strokeWidth="3" />
          <path d="M22 46 q18 6 36 0" fill="none" stroke="#E85D88" strokeWidth="6" />
        </svg>
      );
    case 'hat-crown':
      return (
        <svg viewBox="0 0 80 80" className={className} aria-hidden="true">
          <path d="M14 56 L18 26 L31 40 L40 18 L49 40 L62 26 L66 56 Z" fill="#FFD24C" stroke="#6E4A59" strokeWidth="3" strokeLinejoin="round" />
          <rect x="14" y="54" width="52" height="10" rx="4" fill="#F2AE2E" stroke="#6E4A59" strokeWidth="3" />
          <circle cx="40" cy="48" r="4" fill="#E85D88" />
          <circle cx="26" cy="49" r="3" fill="#63C2E8" />
          <circle cx="54" cy="49" r="3" fill="#63C2E8" />
        </svg>
      );
    case 'glasses-round':
      return (
        <svg viewBox="0 0 80 80" className={className} aria-hidden="true">
          <circle cx="24" cy="42" r="14" fill="#E3F5FF" fillOpacity="0.55" stroke="#C99628" strokeWidth="4" />
          <circle cx="56" cy="42" r="14" fill="#E3F5FF" fillOpacity="0.55" stroke="#C99628" strokeWidth="4" />
          <path d="M38 42 h4" stroke="#C99628" strokeWidth="4" strokeLinecap="round" />
        </svg>
      );
    case 'glasses-heart':
      return (
        <svg viewBox="0 0 80 80" className={className} aria-hidden="true">
          <path d="M24 55 c-14 -10 -15 -22 -6 -22 c4 0 6 4 6 4 s2 -4 6 -4 c9 0 8 12 -6 22z" fill="#FF7EA7" stroke="#6E4A59" strokeWidth="3" />
          <path d="M56 55 c-14 -10 -15 -22 -6 -22 c4 0 6 4 6 4 s2 -4 6 -4 c9 0 8 12 -6 22z" fill="#FF7EA7" stroke="#6E4A59" strokeWidth="3" />
          <path d="M36 40 h8" stroke="#6E4A59" strokeWidth="3" strokeLinecap="round" />
        </svg>
      );
    case 'glasses-cool':
      return (
        <svg viewBox="0 0 80 80" className={className} aria-hidden="true">
          <path d="M10 34 h26 l-3 18 h-19 z" fill="#469CD9" stroke="#3B2A34" strokeWidth="3" strokeLinejoin="round" />
          <path d="M44 34 h26 l-4 18 h-19 z" fill="#469CD9" stroke="#3B2A34" strokeWidth="3" strokeLinejoin="round" />
          <path d="M36 37 h8" stroke="#3B2A34" strokeWidth="3.5" />
          <path d="M15 39 l7 8 M49 39 l7 8" stroke="#FFFFFF" strokeWidth="2.5" opacity="0.6" strokeLinecap="round" />
        </svg>
      );
    case 'neck-bell':
      return (
        <svg viewBox="0 0 80 80" className={className} aria-hidden="true">
          <path d="M14 34 q26 18 52 0" fill="none" stroke="#E85D88" strokeWidth="9" strokeLinecap="round" />
          <circle cx="40" cy="52" r="12" fill="#FFD24C" stroke="#6E4A59" strokeWidth="3" />
          <circle cx="40" cy="55" r="2.5" fill="#6E4A59" />
          <path d="M40 57 v5" stroke="#6E4A59" strokeWidth="2.5" />
        </svg>
      );
    case 'neck-pearl':
      return (
        <svg viewBox="0 0 80 80" className={className} aria-hidden="true">
          {[14, 23, 31, 40, 49, 57, 66].map((cx, i) => {
            const cy = 32 + Math.sin((i / 6) * Math.PI) * 18;
            return <circle key={cx} cx={cx} cy={cy} r="6.2" fill="#FFFDF7" stroke="#8F7A84" strokeWidth="2" />;
          })}
        </svg>
      );
    case 'neck-star':
      return (
        <svg viewBox="0 0 80 80" className={className} aria-hidden="true">
          <path d="M14 32 q26 18 52 0" fill="none" stroke="#8364C4" strokeWidth="6" strokeLinecap="round" />
          <path d="M40 36 l5 10 11 1 -8 8 2 11 -10 -5 -10 5 2 -11 -8 -8 11 -1z" fill="#FFD24C" stroke="#6E4A59" strokeWidth="2.5" strokeLinejoin="round" />
        </svg>
      );
    case 'cloth-sweater':
      return (
        <svg viewBox="0 0 80 80" className={className} aria-hidden="true">
          <path d="M26 22 h28 l16 14 -8 10 -8 -6 v24 h-28 v-24 l-8 6 -8 -10z" fill="#7CD4B6" stroke="#6E4A59" strokeWidth="3" strokeLinejoin="round" />
          <rect x="26" y="42" width="28" height="7" fill="#FFFFFF" opacity="0.8" />
          <rect x="26" y="54" width="28" height="5" fill="#4BA889" />
        </svg>
      );
    case 'cloth-dress':
      return (
        <svg viewBox="0 0 80 80" className={className} aria-hidden="true">
          <path d="M28 20 h24 l12 42 h-48 z" fill="#FFABC5" stroke="#6E4A59" strokeWidth="3" strokeLinejoin="round" />
          <circle cx="34" cy="44" r="3.5" fill="#FFF7D1" />
          <circle cx="48" cy="50" r="3.5" fill="#FFF7D1" />
          <circle cx="40" cy="34" r="3" fill="#FFFFFF" />
        </svg>
      );
    case 'cloth-pajama':
      return (
        <svg viewBox="0 0 80 80" className={className} aria-hidden="true">
          <path d="M26 20 h28 l14 14 -8 10 -6 -6 v26 h-28 v-26 l-6 6 -8 -10z" fill="#C4B0F0" stroke="#6E4A59" strokeWidth="3" strokeLinejoin="round" />
          <circle cx="36" cy="38" r="2.5" fill="#FFF2A8" />
          <circle cx="48" cy="49" r="3" fill="#FFF2A8" />
          <circle cx="34" cy="56" r="2.5" fill="#FFFFFF" />
        </svg>
      );
    case 'cloth-cape':
      return (
        <svg viewBox="0 0 80 80" className={className} aria-hidden="true">
          <path d="M28 22 h24 l18 44 h-60 z" fill="#C9416D" stroke="#6E4A59" strokeWidth="3" strokeLinejoin="round" />
          <path d="M24 20 h32 q4 12 -16 12 q-20 0 -16 -12z" fill="#FFF9F2" stroke="#6E4A59" strokeWidth="3" />
          <circle cx="40" cy="28" r="4" fill="#FFD24C" />
        </svg>
      );

    // --- FURNITURE ---
    case 'bed-basket':
      return (
        <svg viewBox="0 0 110 70" className={className} aria-hidden="true">
          <ellipse cx="55" cy="58" rx="46" ry="9" fill="#B5937F" opacity="0.28" />
          <path d="M12 36 h86 l-8 24 q-35 8 -70 0z" fill="#D9A875" stroke="#6E4A59" strokeWidth="3" strokeLinejoin="round" />
          <ellipse cx="55" cy="36" rx="43" ry="13" fill="#FFE6EE" stroke="#6E4A59" strokeWidth="3" />
          <ellipse cx="55" cy="34" rx="34" ry="8" fill="#FFBCD1" />
        </svg>
      );
    case 'bed-royal':
      return (
        <svg viewBox="0 0 110 70" className={className} aria-hidden="true">
          <ellipse cx="55" cy="58" rx="48" ry="9" fill="#9E75A8" opacity="0.25" />
          <path d="M12 42 q0 -18 43 -18 q43 0 43 18 q0 18 -43 18 q-43 0 -43 -18z" fill="#9B70D6" stroke="#5B3F69" strokeWidth="3" />
          <ellipse cx="55" cy="39" rx="33" ry="10" fill="#B994EC" />
          <circle cx="14" cy="48" r="4.5" fill="#FFD24C" stroke="#6E4A59" strokeWidth="2" />
          <circle cx="96" cy="48" r="4.5" fill="#FFD24C" stroke="#6E4A59" strokeWidth="2" />
        </svg>
      );
    case 'bed-teepee':
      return (
        <svg viewBox="0 0 110 110" className={className} aria-hidden="true">
          <line x1="42" y1="10" x2="66" y2="28" stroke="#8C6239" strokeWidth="5" strokeLinecap="round" />
          <line x1="68" y1="10" x2="44" y2="28" stroke="#8C6239" strokeWidth="5" strokeLinecap="round" />
          <path d="M55 18 L96 96 H14 Z" fill="#FFF3E0" stroke="#6E4A59" strokeWidth="3" strokeLinejoin="round" />
          <path d="M55 18 L76 96 H34 Z" fill="#A9E2CD" opacity="0.55" />
          <path d="M55 46 L72 96 H38 Z" fill="#5E4652" />
          <ellipse cx="55" cy="93" rx="22" ry="6" fill="#FFBCD1" />
        </svg>
      );
    case 'sofa-loveseat':
      return (
        <svg viewBox="0 0 120 80" className={className} aria-hidden="true">
          <rect x="18" y="60" width="8" height="12" rx="3" fill="#9E7354" stroke="#6E4A59" strokeWidth="2.5" />
          <rect x="94" y="60" width="8" height="12" rx="3" fill="#9E7354" stroke="#6E4A59" strokeWidth="2.5" />
          <rect x="16" y="18" width="88" height="36" rx="16" fill="#F7A892" stroke="#6E4A59" strokeWidth="3" />
          <rect x="10" y="34" width="100" height="28" rx="12" fill="#FBB9A5" stroke="#6E4A59" strokeWidth="3" />
          <rect x="10" y="32" width="18" height="28" rx="9" fill="#EE9178" stroke="#6E4A59" strokeWidth="3" />
          <rect x="92" y="32" width="18" height="28" rx="9" fill="#EE9178" stroke="#6E4A59" strokeWidth="3" />
        </svg>
      );
    case 'sofa-pouf':
      return (
        <svg viewBox="0 0 90 70" className={className} aria-hidden="true">
          <ellipse cx="45" cy="44" rx="34" ry="20" fill="#89D6BC" stroke="#53786B" strokeWidth="3" />
          <ellipse cx="45" cy="36" rx="24" ry="10" fill="#B5ECDA" opacity="0.65" />
          <path d="M22 46 q23 12 46 0" fill="none" stroke="#66B89D" strokeWidth="3" strokeDasharray="5 5" />
        </svg>
      );
    case 'table-oak':
      return (
        <svg viewBox="0 0 90 76" className={className} aria-hidden="true">
          <rect x="20" y="34" width="7" height="32" rx="2" fill="#B07D52" stroke="#6E4A59" strokeWidth="2.5" />
          <rect x="63" y="34" width="7" height="32" rx="2" fill="#B07D52" stroke="#6E4A59" strokeWidth="2.5" />
          <ellipse cx="45" cy="30" rx="35" ry="12" fill="#E3B381" stroke="#6E4A59" strokeWidth="3" />
          <ellipse cx="45" cy="27" rx="28" ry="8" fill="#F2CA9E" opacity="0.6" />
        </svg>
      );
    case 'table-tea':
      return (
        <svg viewBox="0 0 110 76" className={className} aria-hidden="true">
          <rect x="24" y="48" width="8" height="18" rx="2" fill="#B07D52" stroke="#6E4A59" strokeWidth="2.5" />
          <rect x="78" y="48" width="8" height="18" rx="2" fill="#B07D52" stroke="#6E4A59" strokeWidth="2.5" />
          <ellipse cx="55" cy="46" rx="44" ry="13" fill="#F2CBA0" stroke="#6E4A59" strokeWidth="3" />
          <circle cx="48" cy="34" r="10" fill="#FFE0EB" stroke="#6E4A59" strokeWidth="2.5" />
          <path d="M58 34 h6 q4 0 0 6" fill="none" stroke="#6E4A59" strokeWidth="2.5" />
          <rect x="66" y="36" width="11" height="8" rx="3" fill="#FFFFFF" stroke="#6E4A59" strokeWidth="2.5" />
        </svg>
      );
    case 'lamp-mushroom':
      return (
        <svg viewBox="0 0 70 90" className={className} aria-hidden="true">
          <rect x="28" y="46" width="14" height="34" rx="6" fill="#FFF3E0" stroke="#6E4A59" strokeWidth="3" />
          <path d="M10 48 q0 -32 25 -32 q25 0 25 32 z" fill="#FFCE8A" stroke="#6E4A59" strokeWidth="3" />
          <circle cx="26" cy="30" r="4" fill="#FFF8E1" />
          <circle cx="44" cy="36" r="5" fill="#FFF8E1" />
        </svg>
      );
    case 'lamp-floor':
      return (
        <svg viewBox="0 0 70 120" className={className} aria-hidden="true">
          <ellipse cx="35" cy="110" rx="18" ry="6" fill="#C9A27A" stroke="#6E4A59" strokeWidth="2.5" />
          <rect x="32" y="40" width="6" height="70" fill="#C9A27A" stroke="#6E4A59" strokeWidth="2" />
          <path d="M16 44 L22 14 H48 L54 44 Z" fill="#FFF1C9" stroke="#6E4A59" strokeWidth="3" strokeLinejoin="round" />
        </svg>
      );
    case 'carpet-cream':
    case 'carpet-rainbow':
    case 'carpet-star': {
      const base = id === 'carpet-rainbow' ? '#FFBCD1' : id === 'carpet-star' ? '#CBB8F2' : '#FFF7EE';
      const ring = id === 'carpet-rainbow' ? '#9EE6CD' : id === 'carpet-star' ? '#FFE27A' : '#E8D6C3';
      return (
        <svg viewBox="0 0 180 60" className={className} aria-hidden="true">
          <ellipse cx="90" cy="32" rx="84" ry="24" fill={base} stroke="#9E8279" strokeWidth="2.5" />
          <ellipse cx="90" cy="32" rx="64" ry="17" fill="none" stroke={ring} strokeWidth="5" />
          {id === 'carpet-star' && (
            <path d="M90 18 l4 8 9 1 -7 6 2 9 -8 -5 -8 5 2 -9 -7 -6 9 -1z" fill="#FFE27A" />
          )}
        </svg>
      );
    }
    case 'shelf-books':
      return (
        <svg viewBox="0 0 110 70" className={className} aria-hidden="true">
          <rect x="10" y="46" width="90" height="10" rx="3" fill="#C9996B" stroke="#6E4A59" strokeWidth="3" />
          <rect x="20" y="16" width="12" height="30" rx="2" fill="#F2749C" stroke="#6E4A59" strokeWidth="2.5" />
          <rect x="33" y="20" width="11" height="26" rx="2" fill="#7CD4B6" stroke="#6E4A59" strokeWidth="2.5" />
          <rect x="45" y="14" width="13" height="32" rx="2" fill="#8DC6FA" stroke="#6E4A59" strokeWidth="2.5" />
          <rect x="74" y="28" width="18" height="18" rx="4" fill="#F2A47C" stroke="#6E4A59" strokeWidth="2.5" />
          <circle cx="83" cy="20" r="8" fill="#6BBF86" stroke="#6E4A59" strokeWidth="2" />
        </svg>
      );
    case 'shelf-trophies':
      return (
        <svg viewBox="0 0 110 70" className={className} aria-hidden="true">
          <rect x="10" y="46" width="90" height="10" rx="3" fill="#E3B381" stroke="#6E4A59" strokeWidth="3" />
          <path d="M24 20 h18 v12 a9 9 0 0 1 -18 0z" fill="#FFD24C" stroke="#6E4A59" strokeWidth="2.5" />
          <rect x="30" y="40" width="6" height="6" fill="#C99628" />
          <path d="M58 18 l4 8 9 1 -7 6 2 9 -8 -5 -8 5 2 -9 -7 -6 9 -1z" fill="#FFD24C" stroke="#6E4A59" strokeWidth="2" />
          <circle cx="84" cy="34" r="10" fill="#F294B2" stroke="#6E4A59" strokeWidth="2.5" />
        </svg>
      );

    // --- TOYS ---
    case 'toy-yarn':
      return (
        <svg viewBox="0 0 70 70" className={className} aria-hidden="true">
          <circle cx="35" cy="36" r="22" fill="#F2749C" stroke="#6E4A59" strokeWidth="3" />
          <path d="M18 28 q18 14 34 0 M16 42 q18 -12 36 8 M24 18 q10 22 0 36" fill="none" stroke="#FFC4D8" strokeWidth="3" />
          <path d="M52 50 q10 6 12 -4" fill="none" stroke="#F2749C" strokeWidth="3.5" strokeLinecap="round" />
        </svg>
      );
    case 'toy-bell':
      return (
        <svg viewBox="0 0 70 70" className={className} aria-hidden="true">
          <circle cx="35" cy="36" r="22" fill="#70D1B1" stroke="#53786B" strokeWidth="3" />
          <path d="M15 36 h40" stroke="#FFE27A" strokeWidth="5" />
          <circle cx="35" cy="36" r="8" fill="#FFD24C" stroke="#6E4A59" strokeWidth="2.5" />
          <circle cx="28" cy="22" r="4" fill="#FFFFFF" opacity="0.6" />
        </svg>
      );
    case 'toy-feather':
      return (
        <svg viewBox="0 0 80 80" className={className} aria-hidden="true">
          <line x1="16" y1="68" x2="54" y2="24" stroke="#8C6239" strokeWidth="5" strokeLinecap="round" />
          <path d="M54 24 q14 -14 18 0 q-4 14 -18 0z" fill="#FF92B7" stroke="#6E4A59" strokeWidth="2.5" />
          <path d="M54 24 q-2 -18 12 -14 q2 14 -12 14z" fill="#70D1B1" stroke="#6E4A59" strokeWidth="2.5" />
          <path d="M54 24 q18 2 14 14 q-14 2 -14 -14z" fill="#FFE27A" stroke="#6E4A59" strokeWidth="2.5" />
        </svg>
      );
    case 'toy-scratch':
      return (
        <svg viewBox="0 0 80 110" className={className} aria-hidden="true">
          <rect x="14" y="92" width="52" height="10" rx="4" fill="#F2C6D5" stroke="#6E4A59" strokeWidth="2.5" />
          <rect x="33" y="28" width="14" height="64" fill="#D9A875" stroke="#6E4A59" strokeWidth="2.5" />
          <path d="M33 40 h14 M33 52 h14 M33 64 h14 M33 76 h14" stroke="#B58252" strokeWidth="2.5" />
          <rect x="18" y="18" width="44" height="12" rx="5" fill="#F2C6D5" stroke="#6E4A59" strokeWidth="2.5" />
          <circle cx="52" cy="40" r="6" fill="#FFD24C" stroke="#6E4A59" strokeWidth="2" />
        </svg>
      );
    case 'toy-mouse':
      return (
        <svg viewBox="0 0 80 60" className={className} aria-hidden="true">
          <path d="M12 40 q-8 -12 2 -14" fill="none" stroke="#E88CA8" strokeWidth="3.5" strokeLinecap="round" />
          <ellipse cx="42" cy="36" rx="22" ry="14" fill="#B8C4D4" stroke="#5A6270" strokeWidth="3" />
          <circle cx="54" cy="22" r="7" fill="#B8C4D4" stroke="#5A6270" strokeWidth="2.5" />
          <circle cx="54" cy="22" r="3.5" fill="#FFB3C6" />
          <circle cx="62" cy="36" r="3.5" fill="#E85D88" />
          <circle cx="56" cy="31" r="2.5" fill="#3B2A34" />
        </svg>
      );
    case 'toy-bubbles':
      return (
        <svg viewBox="0 0 80 80" className={className} aria-hidden="true">
          <rect x="18" y="40" width="44" height="28" rx="10" fill="#8CCCF7" stroke="#4D6E8A" strokeWidth="3" />
          <circle cx="40" cy="54" r="9" fill="#FFFFFF" stroke="#4D6E8A" strokeWidth="2.5" />
          <circle cx="28" cy="24" r="7" fill="#E6F6FF" stroke="#7BC4F0" strokeWidth="2" />
          <circle cx="48" cy="18" r="9" fill="#FFEAF4" stroke="#F59FC0" strokeWidth="2" />
          <circle cx="62" cy="30" r="5" fill="#E6F6FF" stroke="#7BC4F0" strokeWidth="2" />
        </svg>
      );

    // --- WALLPAPERS & FLOORS ---
    case 'wall-cream':
    case 'wall-mint':
    case 'wall-lavender':
    case 'wall-peach':
    case 'wall-starry': {
      const colors: Record<string, string> = {
        'wall-cream': '#FFF3E4',
        'wall-mint': '#DFF5EC',
        'wall-lavender': '#ECE3FA',
        'wall-peach': '#FFE5D9',
        'wall-starry': '#3F4B7A',
      };
      return (
        <svg viewBox="0 0 80 80" className={className} aria-hidden="true">
          <rect x="8" y="8" width="64" height="64" rx="12" fill={colors[id]} stroke="#6E4A59" strokeWidth="3" />
          {id === 'wall-starry' ? (
            <>
              <circle cx="26" cy="28" r="3" fill="#FFE27A" />
              <circle cx="52" cy="24" r="2.5" fill="#FFFFFF" />
              <circle cx="44" cy="48" r="3.5" fill="#FFE27A" />
              <circle cx="24" cy="54" r="2" fill="#FFFFFF" />
            </>
          ) : (
            <>
              <rect x="20" y="10" width="8" height="60" fill="#FFFFFF" opacity="0.4" />
              <rect x="44" y="10" width="8" height="60" fill="#FFFFFF" opacity="0.4" />
            </>
          )}
        </svg>
      );
    }
    case 'floor-oak':
    case 'floor-birch':
    case 'floor-checker':
    case 'floor-terrazzo': {
      const bg: Record<string, string> = {
        'floor-oak': '#D9A875',
        'floor-birch': '#EED7BE',
        'floor-checker': '#FFF2F6',
        'floor-terrazzo': '#F4E4DC',
      };
      return (
        <svg viewBox="0 0 80 80" className={className} aria-hidden="true">
          <rect x="8" y="8" width="64" height="64" rx="12" fill={bg[id]} stroke="#6E4A59" strokeWidth="3" />
          {id === 'floor-checker' ? (
            <>
              <rect x="10" y="10" width="30" height="30" rx="4" fill="#FFD1DF" />
              <rect x="40" y="40" width="30" height="30" rx="4" fill="#FFD1DF" />
            </>
          ) : id === 'floor-terrazzo' ? (
            <>
              <circle cx="26" cy="28" r="4" fill="#E88CA8" />
              <circle cx="54" cy="30" r="5" fill="#8DC6B3" />
              <circle cx="38" cy="52" r="4.5" fill="#E0B15A" />
            </>
          ) : (
            <>
              <line x1="8" y1="30" x2="72" y2="30" stroke="#A67A51" strokeWidth="2" opacity="0.5" />
              <line x1="8" y1="50" x2="72" y2="50" stroke="#A67A51" strokeWidth="2" opacity="0.5" />
            </>
          )}
        </svg>
      );
    }

    // --- WINDOWS, PLANTS, PICTURES ---
    case 'win-garden':
    case 'win-arch':
    case 'win-sunset': {
      const sky = id === 'win-sunset' ? '#FFAE96' : '#BDE7FF';
      const hill = id === 'win-sunset' ? '#9C6C87' : '#8AD19B';
      return (
        <svg viewBox="0 0 110 95" className={className} aria-hidden="true">
          {id === 'win-arch' ? (
            <path d="M16 84 v-44 a39 32 0 0 1 78 0 v44 z" fill={sky} stroke="#FFFFFF" strokeWidth="7" />
          ) : (
            <rect x="16" y="12" width="78" height="72" rx="10" fill={sky} stroke="#FFFFFF" strokeWidth="7" />
          )}
          <path d="M18 68 q28 -18 52 -4 q16 -10 24 0 v20 h-76 z" fill={hill} />
          <circle cx="72" cy="30" r="9" fill={id === 'win-sunset' ? '#FFE27A' : '#FFF4A3'} />
          <line x1="55" y1="12" x2="55" y2="84" stroke="#FFFFFF" strokeWidth="5" />
          <line x1="16" y1="52" x2="94" y2="52" stroke="#FFFFFF" strokeWidth="5" />
          <rect x="12" y="80" width="86" height="8" rx="4" fill="#F2DEC9" stroke="#9C7F6B" strokeWidth="2" />
        </svg>
      );
    }
    case 'plant-monstera':
      return (
        <svg viewBox="0 0 70 95" className={className} aria-hidden="true">
          <path d="M20 56 h30 l-5 28 h-20 z" fill="#E08B67" stroke="#6E4A59" strokeWidth="3" strokeLinejoin="round" />
          <rect x="16" y="50" width="38" height="9" rx="4" fill="#EB9C7A" stroke="#6E4A59" strokeWidth="3" />
          <ellipse cx="24" cy="36" rx="14" ry="18" transform="rotate(-24 24 36)" fill="#5DB882" stroke="#3E6E52" strokeWidth="2.5" />
          <ellipse cx="46" cy="32" rx="14" ry="18" transform="rotate(24 46 32)" fill="#70CC94" stroke="#3E6E52" strokeWidth="2.5" />
          <ellipse cx="35" cy="24" rx="11" ry="16" fill="#4BA36E" stroke="#3E6E52" strokeWidth="2.5" />
        </svg>
      );
    case 'plant-tulip':
      return (
        <svg viewBox="0 0 70 95" className={className} aria-hidden="true">
          <path d="M22 56 h26 l-4 28 h-18 z" fill="#A9D8F5" stroke="#536E82" strokeWidth="3" strokeLinejoin="round" />
          <line x1="28" y1="54" x2="22" y2="28" stroke="#4BA36E" strokeWidth="4" />
          <line x1="42" y1="54" x2="48" y2="28" stroke="#4BA36E" strokeWidth="4" />
          <line x1="35" y1="54" x2="35" y2="22" stroke="#4BA36E" strokeWidth="4" />
          <path d="M16 30 q6 10 12 0 q-3 -10 -6 -4 q-3 -6 -6 4z" fill="#FF85AC" stroke="#6E4A59" strokeWidth="2" />
          <path d="M42 30 q6 10 12 0 q-3 -10 -6 -4 q-3 -6 -6 4z" fill="#FF85AC" stroke="#6E4A59" strokeWidth="2" />
          <path d="M28 24 q7 12 14 0 q-4 -12 -7 -5 q-3 -7 -7 5z" fill="#FFE066" stroke="#6E4A59" strokeWidth="2" />
        </svg>
      );
    case 'pic-cat':
    case 'pic-hills':
    case 'pic-moon':
      return (
        <svg viewBox="0 0 72 72" className={className} aria-hidden="true">
          <rect x="8" y="8" width="56" height="56" rx="8" fill="#E3B381" stroke="#6E4A59" strokeWidth="3" />
          <rect x="14" y="14" width="44" height="44" rx="4" fill={id === 'pic-moon' ? '#465282' : id === 'pic-hills' ? '#C7EBF7' : '#FFF1F5'} />
          {id === 'pic-cat' && (
            <>
              <circle cx="36" cy="40" r="14" fill="#FFFFFF" stroke="#6E4A59" strokeWidth="2" />
              <path d="M25 32 l-2 -10 8 6 M47 32 l2 -10 -8 6" fill="#FFFFFF" stroke="#6E4A59" strokeWidth="2" />
              <circle cx="31" cy="39" r="2" fill="#3B2A34" />
              <circle cx="41" cy="39" r="2" fill="#3B2A34" />
            </>
          )}
          {id === 'pic-hills' && (
            <>
              <circle cx="48" cy="24" r="6" fill="#FFE27A" />
              <path d="M14 48 q14 -16 26 -2 q10 -12 18 0 v12 h-44 z" fill="#70C994" />
            </>
          )}
          {id === 'pic-moon' && (
            <>
              <circle cx="36" cy="34" r="11" fill="#FFE484" />
              <circle cx="41" cy="31" r="9" fill="#465282" />
              <circle cx="24" cy="24" r="2" fill="#FFFFFF" />
              <circle cx="50" cy="44" r="2.2" fill="#FFFFFF" />
            </>
          )}
        </svg>
      );
    default:
      return (
        <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
          <circle cx="32" cy="32" r="24" fill="#FFE4EC" stroke="#E85D88" strokeWidth="3" />
          <circle cx="32" cy="32" r="10" fill="#E85D88" />
        </svg>
      );
  }
};
