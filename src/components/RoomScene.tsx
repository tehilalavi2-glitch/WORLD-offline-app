import React, { useEffect, useRef, useState } from 'react';
import { getStoreItemById } from '../game/catalog';
import type {
  EquippedAccessories,
  PetAction,
  PetMood,
  PlacedItem,
  RoomConfig,
} from '../game/types';
import { ItemArt } from './ItemArt';
import { MimiCharacter } from './MimiCharacter';

interface Particle {
  id: number;
  x: number;
  y: number;
  symbol: string;
  color: string;
}

interface RoomSceneProps {
  room: RoomConfig;
  roomName: string;
  mood: PetMood;
  action: PetAction;
  equipped: EquippedAccessories;
  level: number;
  isSleeping: boolean;
  decorateMode: boolean;
  particles: Particle[];
  activeBowl: 'food' | 'water' | null;
  onTapMimi: (zone: 'head' | 'belly' | 'paws') => void;
  onMovePlaced: (itemId: string, x: number, y: number) => void;
  onTapToy?: () => void;
}

function getWallpaperStyle(wallId: string): React.CSSProperties {
  switch (wallId) {
    case 'wall-mint':
      return {
        backgroundColor: '#DFF4EC',
        backgroundImage:
          'radial-gradient(#FFFFFF 2px, transparent 2px), linear-gradient(180deg, #E8FAF2 0%, #D4EFE4 100%)',
        backgroundSize: '28px 28px, 100% 100%',
      };
    case 'wall-lavender':
      return {
        backgroundColor: '#EBE2FA',
        backgroundImage:
          'repeating-linear-gradient(90deg, rgba(255,255,255,0.4) 0px, rgba(255,255,255,0.4) 16px, transparent 16px, transparent 36px)',
      };
    case 'wall-peach':
      return {
        backgroundColor: '#FFE8DD',
        backgroundImage:
          'repeating-linear-gradient(90deg, rgba(255,255,255,0.45) 0px, rgba(255,255,255,0.45) 18px, transparent 18px, transparent 40px)',
      };
    case 'wall-starry':
      return {
        backgroundColor: '#3B4876',
        backgroundImage:
          'radial-gradient(circle at 20% 24%, #FFE27A 1.5px, transparent 2px), radial-gradient(circle at 75% 18%, #FFFFFF 1.5px, transparent 2px), radial-gradient(circle at 46% 36%, #FFE27A 1.2px, transparent 2px), linear-gradient(180deg, #323D68 0%, #4C5B92 100%)',
        backgroundSize: '120px 120px, 160px 140px, 95px 110px, 100% 100%',
      };
    default:
      return {
        backgroundColor: '#FFF3E6',
        backgroundImage: 'linear-gradient(180deg, #FFF8F0 0%, #FBEBD9 100%)',
      };
  }
}

function getFloorStyle(floorId: string): React.CSSProperties {
  switch (floorId) {
    case 'floor-birch':
      return {
        backgroundColor: '#EDD7BF',
        backgroundImage:
          'repeating-linear-gradient(0deg, rgba(160,120,82,0.12) 0px, rgba(160,120,82,0.12) 2px, transparent 2px, transparent 26px)',
      };
    case 'floor-checker':
      return {
        backgroundColor: '#FFF2F6',
        backgroundImage:
          'linear-gradient(45deg, #FFD3E1 25%, transparent 25%), linear-gradient(-45deg, #FFD3E1 25%, transparent 25%), linear-gradient(45deg, transparent 75%, #FFD3E1 75%), linear-gradient(-45deg, transparent 75%, #FFD3E1 75%)',
        backgroundSize: '42px 42px',
        backgroundPosition: '0 0, 0 21px, 21px -21px, -21px 0',
      };
    case 'floor-terrazzo':
      return {
        backgroundColor: '#F3E3DC',
        backgroundImage:
          'radial-gradient(#E894B0 2px, transparent 2.5px), radial-gradient(#85C9B4 2.5px, transparent 3px), radial-gradient(#E0B15A 2px, transparent 2.5px)',
        backgroundSize: '54px 42px, 68px 48px, 46px 38px',
        backgroundPosition: '0 0, 18px 14px, 32px 6px',
      };
    default:
      return {
        backgroundColor: '#DDB082',
        backgroundImage:
          'repeating-linear-gradient(0deg, rgba(110,70,38,0.18) 0px, rgba(110,70,38,0.18) 2px, transparent 2px, transparent 24px)',
      };
  }
}

function getItemDimensions(subCategory: string): string {
  switch (subCategory) {
    case 'carpet':
      return 'w-52 sm:w-64 h-16 sm:h-20';
    case 'window':
      return 'w-28 sm:w-36 h-24 sm:h-30';
    case 'bed':
      return 'w-28 sm:w-34 h-22 sm:h-26';
    case 'sofa':
      return 'w-32 sm:w-40 h-22 sm:h-26';
    case 'table':
      return 'w-24 sm:w-28 h-20 sm:h-22';
    case 'lamp':
      return 'w-16 sm:w-20 h-26 sm:h-32';
    case 'shelf':
      return 'w-28 sm:w-32 h-18 sm:h-20';
    case 'plant':
      return 'w-18 sm:w-22 h-24 sm:h-28';
    case 'picture':
      return 'w-18 sm:w-22 h-18 sm:h-22';
    case 'toy':
      return 'w-14 sm:w-16 h-14 sm:h-16';
    default:
      return 'w-20 h-20';
  }
}

export const RoomScene: React.FC<RoomSceneProps> = ({
  room,
  roomName,
  mood,
  action,
  equipped,
  level,
  isSleeping,
  decorateMode,
  particles,
  activeBowl,
  onTapMimi,
  onMovePlaced,
  onTapToy,
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [draggingId, setDraggingId] = useState<string | null>(null);
  const [mimiPosX, setMimiPosX] = useState(50);
  const [mimiFacing, setMimiFacing] = useState<'left' | 'right'>('right');
  const [localActionWalk, setLocalActionWalk] = useState(false);

  // Autonomous playful wandering around her room while idle
  useEffect(() => {
    if (isSleeping || decorateMode || action !== 'idle') {
      setLocalActionWalk(false);
      if (isSleeping) setMimiPosX(32);
      return;
    }
    const timer = window.setInterval(() => {
      if (Math.random() < 0.65) {
        const nextX = 28 + Math.random() * 44;
        setMimiFacing(nextX < mimiPosX ? 'left' : 'right');
        setLocalActionWalk(true);
        setMimiPosX(nextX);
        window.setTimeout(() => setLocalActionWalk(false), 1200);
      }
    }, 4800);
    return () => window.clearInterval(timer);
  }, [action, decorateMode, isSleeping, mimiPosX]);

  const handlePointerDown = (itemId: string) => (e: React.PointerEvent) => {
    if (!decorateMode) return;
    e.stopPropagation();
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
    setDraggingId(itemId);
  };

  const handlePointerMove = (item: PlacedItem) => (e: React.PointerEvent) => {
    if (!decorateMode || draggingId !== item.itemId || !containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const x = Math.max(8, Math.min(92, ((e.clientX - rect.left) / rect.width) * 100));
    const y = Math.max(16, Math.min(92, ((e.clientY - rect.top) / rect.height) * 100));
    onMovePlaced(item.itemId, Math.round(x), Math.round(y));
  };

  const handlePointerUp = () => {
    setDraggingId(null);
  };

  // Layer ordering: windows/pictures/shelves -> carpet -> furniture -> Mimi -> front toy/bowls
  const backLayer = room.placed.filter((p) => {
    const def = getStoreItemById(p.itemId);
    return def && (def.subCategory === 'window' || def.subCategory === 'picture' || def.subCategory === 'shelf');
  });
  const carpetLayer = room.placed.filter((p) => getStoreItemById(p.itemId)?.subCategory === 'carpet');
  const midLayer = room.placed.filter((p) => {
    const sub = getStoreItemById(p.itemId)?.subCategory;
    return sub === 'bed' || sub === 'sofa' || sub === 'table' || sub === 'lamp' || sub === 'plant';
  });
  const toyLayer = room.placed.filter((p) => getStoreItemById(p.itemId)?.subCategory === 'toy');

  const renderPlaced = (p: PlacedItem, zClass: string, isToy = false) => {
    const def = getStoreItemById(p.itemId);
    if (!def) return null;
    const dims = getItemDimensions(def.subCategory);
    return (
      <div
        key={p.itemId}
        onPointerDown={handlePointerDown(p.itemId)}
        onPointerMove={handlePointerMove(p)}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        onClick={
          !decorateMode && isToy
            ? (e) => {
                e.stopPropagation();
                onTapToy?.();
              }
            : undefined
        }
        style={{
          left: `${p.x}%`,
          top: `${p.y}%`,
          transform: 'translate(-50%, -50%)',
          touchAction: decorateMode ? 'none' : 'auto',
        }}
        className={`absolute ${zClass} ${dims} flex items-center justify-center transition-shadow ${
          decorateMode
            ? `cursor-grab active:cursor-grabbing rounded-2xl ring-2 ${
                draggingId === p.itemId ? 'ring-[#E85D88] scale-105 bg-white/30' : 'ring-dashed ring-[#E85D88]/65'
              }`
            : isToy
            ? 'cursor-pointer hover:scale-110 active:scale-95 transition-transform'
            : ''
        }`}
        title={decorateMode ? `Drag ${def.name}` : def.name}
      >
        <ItemArt id={def.id} className="w-full h-full drop-shadow-sm" />
      </div>
    );
  };

  const effectiveAction: PetAction = action === 'idle' && localActionWalk ? 'walk' : action;

  return (
    <div
      ref={containerRef}
      className="relative w-full h-[310px] sm:h-[360px] lg:h-[430px] rounded-3xl overflow-hidden border border-[#3B2A34]/10 shadow-[0_10px_28px_rgba(95,62,76,0.12)]"
    >
      {/* Wall */}
      <div className="absolute inset-x-0 top-0 h-[62%]" style={getWallpaperStyle(room.wallpaperId)} />

      {/* Baseboard trim */}
      <div className="absolute inset-x-0 top-[61%] h-3 bg-[#FFF8F1] border-y border-[#3B2A34]/10" />

      {/* Floor */}
      <div className="absolute inset-x-0 bottom-0 h-[39%]" style={getFloorStyle(room.floorId)}>
        <div className="absolute inset-x-0 top-0 h-6 bg-gradient-to-b from-[#3B2A34]/12 to-transparent" />
      </div>

      {/* Night / sleep cozy dimming overlay */}
      <div
        className={`pointer-events-none absolute inset-0 transition-opacity duration-500 ${
          isSleeping ? 'opacity-100' : 'opacity-0'
        }`}
        style={{
          background:
            'radial-gradient(circle at 28% 58%, rgba(255,214,130,0.22) 0%, rgba(28,24,58,0.48) 70%)',
        }}
      />

      {/* Room label */}
      <div className="pointer-events-none absolute left-3 top-3 z-30 text-xs font-semibold tracking-tight text-[#3B2A34]/80 bg-white/75 backdrop-blur-xs px-2.5 py-1 rounded-full">
        {roomName}
        {decorateMode ? ' · Drag items' : ''}
      </div>

      {/* Back wall decor */}
      {backLayer.map((p) => renderPlaced(p, 'z-10'))}

      {/* Carpet */}
      {carpetLayer.map((p) => renderPlaced(p, 'z-10'))}

      {/* Furniture */}
      {midLayer.map((p) => renderPlaced(p, 'z-15'))}

      {/* Active food or water bowl right beside Mimi */}
      {activeBowl && (
        <div
          className="absolute z-25 bottom-6 left-[50%] -translate-x-1/2 translate-y-1 animate-bounce pointer-events-none"
          style={{ marginLeft: activeBowl === 'food' ? '-58px' : '58px' }}
        >
          <div className="w-16 h-12 bg-white/95 rounded-2xl border border-[#3B2A34]/10 shadow-md flex items-center justify-center p-1">
            {activeBowl === 'food' ? (
              <ItemArt id="cat-kibble" className="w-11 h-11" />
            ) : (
              <svg viewBox="0 0 64 48" className="w-11 h-9">
                <path d="M10 18 h44 l-5 20 q-17 6 -34 0z" fill="#6EC2F5" stroke="#3E6B8A" strokeWidth="3" />
                <ellipse cx="32" cy="18" rx="22" ry="6" fill="#C4ECFF" stroke="#3E6B8A" strokeWidth="2.5" />
              </svg>
            )}
          </div>
        </div>
      )}

      {/* Mimi character */}
      <div
        className={`absolute z-20 bottom-4 sm:bottom-6 -translate-x-1/2 transition-[left] duration-1000 ease-in-out ${
          decorateMode ? 'pointer-events-none opacity-65' : ''
        }`}
        style={{ left: `${action === 'idle' || action === 'walk' || isSleeping ? mimiPosX : 50}%` }}
      >
        <MimiCharacter
          mood={mood}
          action={effectiveAction}
          equipped={equipped}
          level={level}
          facing={mimiFacing}
          onTap={onTapMimi}
          sizeClass="w-44 h-48 sm:w-52 sm:h-56 lg:w-60 lg:h-64"
        />
      </div>

      {/* Toys */}
      {toyLayer.map((p) => renderPlaced(p, 'z-25', true))}

      {/* Floating reaction particles */}
      {particles.map((pt) => (
        <div
          key={pt.id}
          className="pointer-events-none absolute z-30 anim-particle font-display font-extrabold text-xl drop-shadow-sm"
          style={{ left: `${pt.x}%`, top: `${pt.y}%`, color: pt.color }}
        >
          {pt.symbol}
        </div>
      ))}
    </div>
  );
};
