import React, { useState } from 'react';
import {
  Award,
  Check,
  Coins,
  Download,
  Gift,
  Lock,
  Music,
  RotateCcw,
  ShieldCheck,
  Smartphone,
  Upload,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { soundEngine } from '../game/audio';
import {
  ACHIEVEMENTS,
  FOOD_CATALOG,
  ROOM_THEMES,
  STORE_CATALOG,
  getFoodById,
  getStoreItemById,
} from '../game/catalog';
import { getGrowthStage, xpForLevel } from '../game/storage';
import type {
  FoodCategory,
  SaveState,
  StoreCategory,
  StoreItem,
} from '../game/types';
import { ItemArt } from './ItemArt';

// ==================== FOOD VIEW ====================
interface FoodViewProps {
  save: SaveState;
  onBuyFood: (foodId: string) => void;
  onFeedFood: (foodId: string) => void;
}

export const FoodView: React.FC<FoodViewProps> = ({ save, onBuyFood, onFeedFood }) => {
  const [cat, setCat] = useState<'all' | FoodCategory>('all');
  const categories: { id: 'all' | FoodCategory; label: string }[] = [
    { id: 'all', label: 'All' },
    { id: 'kibble', label: 'Cat Food' },
    { id: 'fish', label: 'Fish' },
    { id: 'milk', label: 'Milk' },
    { id: 'chicken', label: 'Chicken' },
    { id: 'treat', label: 'Treats' },
    { id: 'cake', label: 'Cakes' },
  ];

  const items = cat === 'all' ? FOOD_CATALOG : FOOD_CATALOG.filter((f) => f.category === cat);

  return (
    <div className="flex flex-col gap-4">
      <div>
        <h2 className="font-display font-extrabold text-xl">Food Shop</h2>
        <p className="text-xs text-[#7B626F]">Buy tasty meals into your pantry and feed Mimi anytime</p>
      </div>

      <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1">
        {categories.map((c) => (
          <button
            key={c.id}
            onClick={() => {
              soundEngine.playClick();
              setCat(c.id);
            }}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold whitespace-nowrap shrink-0 min-h-[38px] transition-colors ${
              cat === c.id
                ? 'bg-[#E85D88] text-white'
                : 'bg-white border border-[#3B2A34]/10 text-[#7B626F] hover:text-[#3B2A34]'
            }`}
          >
            {c.label}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
        {items.map((food) => {
          const owned = save.foodInventory[food.id] || 0;
          const locked = save.level < food.unlockLevel;
          const canAfford = save.coins >= food.price;
          return (
            <div
              key={food.id}
              className="bg-white rounded-3xl p-3.5 border border-[#3B2A34]/10 shadow-xs flex flex-col justify-between gap-2.5"
            >
              <div className="flex flex-col items-center text-center gap-1">
                <div className="relative w-16 h-16 flex items-center justify-center">
                  <ItemArt id={food.id} className={`w-15 h-15 ${locked ? 'opacity-40 grayscale' : ''}`} />
                  {owned > 0 && (
                    <span className="absolute -top-1 -right-2 text-[11px] font-extrabold text-[#2C9F72] bg-[#E7F7F0] px-1.5 py-0.5 rounded-full tabular-nums">
                      ×{owned}
                    </span>
                  )}
                </div>
                <h3 className="font-display font-extrabold text-sm text-[#3B2A34] leading-tight">
                  {food.name}
                </h3>
                <p className="text-[11px] text-[#7B626F] leading-snug line-clamp-2">
                  +{food.hunger} Hunger · +{food.happiness} Happy
                  {food.thirst > 0 ? ` · +${food.thirst} Thirst` : ''}
                </p>
              </div>

              <div className="flex flex-col gap-1.5">
                {owned > 0 && !locked && (
                  <button
                    onClick={() => onFeedFood(food.id)}
                    className="w-full py-2 rounded-xl bg-[#E7F7F0] text-[#2C9F72] border border-[#2C9F72]/30 text-xs font-extrabold min-h-[38px] active:scale-95 transition-transform"
                  >
                    Feed Now
                  </button>
                )}
                <button
                  disabled={locked || !canAfford}
                  onClick={() => onBuyFood(food.id)}
                  className={`w-full py-2 rounded-xl text-xs font-extrabold min-h-[40px] flex items-center justify-center gap-1 tabular-nums transition-transform active:scale-95 ${
                    locked
                      ? 'bg-[#F3E4D7] text-[#7B626F] cursor-not-allowed'
                      : canAfford
                      ? 'bg-[#E85D88] text-white'
                      : 'bg-[#F3E4D7] text-[#7B626F]/70 cursor-not-allowed'
                  }`}
                >
                  {locked ? (
                    <>
                      <Lock className="w-3.5 h-3.5" />
                      Lv {food.unlockLevel}
                    </>
                  ) : (
                    <>
                      <Coins className="w-3.5 h-3.5" />
                      Buy {food.price}
                    </>
                  )}
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

// ==================== PET STORE VIEW ====================
interface ShopViewProps {
  save: SaveState;
  onBuyItem: (item: StoreItem) => void;
  onUseItem: (item: StoreItem) => void;
}

export const ShopView: React.FC<ShopViewProps> = ({ save, onBuyItem, onUseItem }) => {
  const [cat, setCat] = useState<StoreCategory>('accessories');
  const tabs: { id: StoreCategory; label: string }[] = [
    { id: 'accessories', label: 'Accessories' },
    { id: 'furniture', label: 'Furniture' },
    { id: 'toys', label: 'Toys' },
    { id: 'decorations', label: 'Decor' },
  ];

  const items = STORE_CATALOG.filter((item) => item.category === cat);
  const currentRoom = save.rooms[save.activeRoomId];

  const isItemActive = (item: StoreItem): boolean => {
    if (item.category === 'accessories') {
      return save.equipped[item.subCategory as keyof SaveState['equipped']] === item.id;
    }
    if (item.subCategory === 'wallpaper') return currentRoom.wallpaperId === item.id;
    if (item.subCategory === 'floor') return currentRoom.floorId === item.id;
    return currentRoom.placed.some((p) => p.itemId === item.id);
  };

  return (
    <div className="flex flex-col gap-4">
      <div>
        <h2 className="font-display font-extrabold text-xl">Pet Store</h2>
        <p className="text-xs text-[#7B626F]">Outfits, cozy furniture, toys, wallpapers, and room decor</p>
      </div>

      <div className="grid grid-cols-4 gap-1 p-1 rounded-2xl bg-[#F3E4D7]">
        {tabs.map((t) => (
          <button
            key={t.id}
            onClick={() => {
              soundEngine.playClick();
              setCat(t.id);
            }}
            className={`py-2 px-1 rounded-xl text-xs font-bold whitespace-nowrap truncate min-h-[40px] transition-colors ${
              cat === t.id ? 'bg-white text-[#3B2A34] shadow-xs' : 'text-[#7B626F]'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
        {items.map((item) => {
          const owned = save.ownedItems.includes(item.id);
          const locked = save.level < item.unlockLevel;
          const active = isItemActive(item);
          const canAfford = save.coins >= item.price;

          return (
            <div
              key={item.id}
              className="bg-white rounded-3xl p-3.5 border border-[#3B2A34]/10 shadow-xs flex flex-col justify-between gap-2.5"
            >
              <div className="flex flex-col items-center text-center gap-1">
                <ItemArt
                  id={item.id}
                  className={`w-16 h-16 ${locked && !owned ? 'opacity-40 grayscale' : ''}`}
                />
                <h3 className="font-display font-extrabold text-sm text-[#3B2A34] leading-tight">
                  {item.name}
                </h3>
                <p className="text-[11px] text-[#7B626F] capitalize">
                  {item.subCategory} · {item.description.split('.')[0]}
                </p>
              </div>

              {owned ? (
                <button
                  onClick={() => onUseItem(item)}
                  className={`w-full py-2 rounded-xl text-xs font-extrabold min-h-[40px] flex items-center justify-center gap-1 active:scale-95 transition-transform ${
                    active
                      ? 'bg-[#E7F7F0] text-[#2C9F72] border border-[#2C9F72]/30'
                      : 'bg-[#F8E9DD] text-[#3B2A34]'
                  }`}
                >
                  {active ? (
                    <>
                      <Check className="w-3.5 h-3.5" />
                      {item.category === 'accessories' ? 'Equipped' : 'Placed'}
                    </>
                  ) : item.category === 'accessories' ? (
                    'Wear'
                  ) : item.subCategory === 'wallpaper' || item.subCategory === 'floor' ? (
                    'Apply'
                  ) : (
                    'Place in Room'
                  )}
                </button>
              ) : (
                <button
                  disabled={locked || !canAfford}
                  onClick={() => onBuyItem(item)}
                  className={`w-full py-2 rounded-xl text-xs font-extrabold min-h-[40px] flex items-center justify-center gap-1 tabular-nums active:scale-95 transition-transform ${
                    locked
                      ? 'bg-[#F3E4D7] text-[#7B626F] cursor-not-allowed'
                      : canAfford
                      ? 'bg-[#E85D88] text-white'
                      : 'bg-[#F3E4D7] text-[#7B626F]/70 cursor-not-allowed'
                  }`}
                >
                  {locked ? (
                    <>
                      <Lock className="w-3.5 h-3.5" />
                      Lv {item.unlockLevel}
                    </>
                  ) : (
                    <>
                      <Coins className="w-3.5 h-3.5" />
                      Buy {item.price}
                    </>
                  )}
                </button>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};

// ==================== INVENTORY VIEW ====================
interface InventoryViewProps {
  save: SaveState;
  onFeedFood: (foodId: string) => void;
  onUseItem: (item: StoreItem) => void;
  onPlayToy: (toyId: string) => void;
  onSwitchRoom: (roomId: string) => void;
}

export const InventoryView: React.FC<InventoryViewProps> = ({
  save,
  onFeedFood,
  onUseItem,
  onPlayToy,
  onSwitchRoom,
}) => {
  const [section, setSection] = useState<'food' | 'wardrobe' | 'rooms'>('food');
  const foodEntries = Object.entries(save.foodInventory).filter(([, qty]) => qty > 0);
  const ownedStore = save.ownedItems
    .map((id) => getStoreItemById(id))
    .filter((i): i is StoreItem => Boolean(i));
  const currentRoom = save.rooms[save.activeRoomId];

  return (
    <div className="flex flex-col gap-4">
      <div>
        <h2 className="font-display font-extrabold text-xl">Inventory</h2>
        <p className="text-xs text-[#7B626F]">Your saved food, outfits, toys, and home themes</p>
      </div>

      <div className="grid grid-cols-3 gap-1 p-1 rounded-2xl bg-[#F3E4D7]">
        {[
          { id: 'food', label: 'Food Pantry' },
          { id: 'wardrobe', label: 'Wardrobe & Room' },
          { id: 'rooms', label: 'Rooms' },
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => {
              soundEngine.playClick();
              setSection(tab.id as 'food' | 'wardrobe' | 'rooms');
            }}
            className={`py-2 px-1 rounded-xl text-xs font-bold whitespace-nowrap truncate min-h-[40px] ${
              section === tab.id ? 'bg-white text-[#3B2A34] shadow-xs' : 'text-[#7B626F]'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {section === 'food' && (
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
          {foodEntries.length === 0 ? (
            <div className="col-span-full bg-white rounded-3xl p-6 text-center text-sm text-[#7B626F] border border-[#3B2A34]/10">
              Your pantry is empty — visit the Food Shop to stock up!
            </div>
          ) : (
            foodEntries.map(([id, qty]) => {
              const food = getFoodById(id);
              if (!food) return null;
              return (
                <div
                  key={id}
                  className="bg-white rounded-3xl p-3.5 border border-[#3B2A34]/10 flex flex-col items-center text-center gap-2"
                >
                  <ItemArt id={food.id} className="w-15 h-15" />
                  <div>
                    <p className="font-display font-extrabold text-sm">{food.name}</p>
                    <p className="text-xs text-[#7B626F] tabular-nums">In pantry: {qty}</p>
                  </div>
                  <button
                    onClick={() => onFeedFood(food.id)}
                    className="w-full py-2 rounded-xl bg-[#E85D88] text-white text-xs font-extrabold min-h-[40px]"
                  >
                    Feed Mimi
                  </button>
                </div>
              );
            })
          )}
        </div>
      )}

      {section === 'wardrobe' && (
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
          {ownedStore.map((item) => {
            const active =
              item.category === 'accessories'
                ? save.equipped[item.subCategory as keyof SaveState['equipped']] === item.id
                : item.subCategory === 'wallpaper'
                ? currentRoom.wallpaperId === item.id
                : item.subCategory === 'floor'
                ? currentRoom.floorId === item.id
                : currentRoom.placed.some((p) => p.itemId === item.id);
            return (
              <div
                key={item.id}
                className="bg-white rounded-3xl p-3.5 border border-[#3B2A34]/10 flex flex-col items-center text-center gap-2"
              >
                <ItemArt id={item.id} className="w-14 h-14" />
                <div>
                  <p className="font-display font-extrabold text-sm leading-tight">{item.name}</p>
                  <p className="text-[11px] text-[#7B626F] capitalize">{item.subCategory}</p>
                </div>
                <div className="w-full flex flex-col gap-1.5">
                  <button
                    onClick={() => onUseItem(item)}
                    className={`w-full py-2 rounded-xl text-xs font-extrabold min-h-[38px] ${
                      active ? 'bg-[#E7F7F0] text-[#2C9F72]' : 'bg-[#F8E9DD] text-[#3B2A34]'
                    }`}
                  >
                    {active ? (item.category === 'accessories' ? 'Take Off' : 'Active') : item.category === 'accessories' ? 'Equip' : 'Use in Room'}
                  </button>
                  {item.category === 'toys' && (
                    <button
                      onClick={() => onPlayToy(item.id)}
                      className="w-full py-2 rounded-xl bg-[#E85D88] text-white text-xs font-extrabold min-h-[38px]"
                    >
                      Play With Toy
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {section === 'rooms' && (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {ROOM_THEMES.map((theme) => {
            const locked = save.level < theme.unlockLevel;
            const active = save.activeRoomId === theme.id;
            return (
              <div
                key={theme.id}
                className={`bg-white rounded-3xl p-4 border flex flex-col justify-between gap-3 ${
                  active ? 'border-[#E85D88] ring-2 ring-[#E85D88]/20' : 'border-[#3B2A34]/10'
                }`}
              >
                <div>
                  <div className="h-2 rounded-full mb-3" style={{ backgroundColor: theme.accentColor }} />
                  <h3 className="font-display font-extrabold text-base">{theme.name}</h3>
                  <p className="text-xs text-[#7B626F] mt-1">{theme.description}</p>
                </div>
                <button
                  disabled={locked}
                  onClick={() => onSwitchRoom(theme.id)}
                  className={`w-full py-2.5 rounded-xl text-xs font-extrabold min-h-[42px] flex items-center justify-center gap-1 ${
                    locked
                      ? 'bg-[#F3E4D7] text-[#7B626F]'
                      : active
                      ? 'bg-[#E7F7F0] text-[#2C9F72]'
                      : 'bg-[#E85D88] text-white'
                  }`}
                >
                  {locked ? (
                    <>
                      <Lock className="w-3.5 h-3.5" />
                      Unlocks Lv {theme.unlockLevel}
                    </>
                  ) : active ? (
                    'Current Room'
                  ) : (
                    'Move Here'
                  )}
                </button>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

// ==================== MISSIONS VIEW ====================
interface MissionsViewProps {
  save: SaveState;
  onClaimMission: (scope: 'daily' | 'weekly', missionId: string) => void;
  onOpenDailyGift: () => void;
}

export const MissionsView: React.FC<MissionsViewProps> = ({
  save,
  onClaimMission,
  onOpenDailyGift,
}) => {
  const [tab, setTab] = useState<'daily' | 'weekly'>('daily');
  const list = tab === 'daily' ? save.dailyMissions : save.weeklyMissions;
  const giftReady = save.dailyRewardClaimedDate !== save.dailyDate;

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between gap-2">
        <div>
          <h2 className="font-display font-extrabold text-xl">Missions</h2>
          <p className="text-xs text-[#7B626F]">Complete tasks for bonus coins and experience</p>
        </div>
        <button
          onClick={onOpenDailyGift}
          className={`flex items-center gap-1.5 px-3.5 py-2 rounded-2xl text-xs font-extrabold min-h-[42px] ${
            giftReady ? 'bg-[#FEF5E2] text-[#9C6A08] border border-[#D99414]/40' : 'bg-white border border-[#3B2A34]/10 text-[#7B626F]'
          }`}
        >
          <Gift className="w-4 h-4" />
          {giftReady ? 'Claim Daily Gift' : `Streak ${save.loginStreak}d`}
        </button>
      </div>

      <div className="grid grid-cols-2 gap-1 p-1 rounded-2xl bg-[#F3E4D7]">
        <button
          onClick={() => {
            soundEngine.playClick();
            setTab('daily');
          }}
          className={`py-2 rounded-xl text-xs font-bold min-h-[40px] ${
            tab === 'daily' ? 'bg-white text-[#3B2A34] shadow-xs' : 'text-[#7B626F]'
          }`}
        >
          Daily Tasks
        </button>
        <button
          onClick={() => {
            soundEngine.playClick();
            setTab('weekly');
          }}
          className={`py-2 rounded-xl text-xs font-bold min-h-[40px] ${
            tab === 'weekly' ? 'bg-white text-[#3B2A34] shadow-xs' : 'text-[#7B626F]'
          }`}
        >
          Weekly Challenges
        </button>
      </div>

      <div className="flex flex-col gap-2.5">
        {list.map((m) => {
          const pct = Math.min(100, Math.round((m.progress / m.target) * 100));
          const complete = m.progress >= m.target;
          return (
            <div
              key={m.id}
              className="bg-white rounded-3xl p-4 border border-[#3B2A34]/10 flex items-center justify-between gap-3"
            >
              <div className="flex-1 min-w-0">
                <p className="font-display font-extrabold text-sm text-[#3B2A34]">{m.title}</p>
                <p className="text-xs text-[#7B626F] mt-0.5 tabular-nums">
                  Reward: +{m.rewardCoins} coins · +{m.rewardXp} XP
                </p>
                <div className="mt-2 h-2.5 w-full rounded-full bg-[#F3E4D7] overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all duration-300 ${
                      complete ? 'bg-[#2C9F72]' : 'bg-[#E85D88]'
                    }`}
                    style={{ width: `${pct}%` }}
                  />
                </div>
                <p className="text-[11px] font-semibold text-[#7B626F] mt-1 tabular-nums">
                  {Math.min(m.progress, m.target)} / {m.target}
                </p>
              </div>

              <button
                disabled={!complete || m.claimed}
                onClick={() => onClaimMission(tab, m.id)}
                className={`px-3.5 py-2 rounded-xl text-xs font-extrabold whitespace-nowrap min-h-[42px] ${
                  m.claimed
                    ? 'bg-[#E7F7F0] text-[#2C9F72]'
                    : complete
                    ? 'bg-[#E85D88] text-white shadow-sm'
                    : 'bg-[#F3E4D7] text-[#7B626F]/70'
                }`}
              >
                {m.claimed ? 'Claimed' : complete ? 'Claim' : 'In Progress'}
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
};

// ==================== PROFILE VIEW ====================
interface ProfileViewProps {
  save: SaveState;
  onUpdateSettings: (patch: Partial<SaveState['settings']>) => void;
  onClaimAchievement: (id: string) => void;
  onImportSave: (json: string) => boolean;
  onResetSave: () => void;
}

export const ProfileView: React.FC<ProfileViewProps> = ({
  save,
  onUpdateSettings,
  onClaimAchievement,
  onImportSave,
  onResetSave,
}) => {
  const [nameDraft, setNameDraft] = useState(save.settings.petName);
  const [confirmReset, setConfirmReset] = useState(false);
  const [backupStatus, setBackupStatus] = useState('');

  const needXp = xpForLevel(save.level);
  const xpPct = Math.min(100, Math.round((save.xp / needXp) * 100));

  const getAchProgress = (statKey: string): number => {
    switch (statKey) {
      case 'ownedItems':
        return save.ownedItems.length;
      case 'loginStreak':
        return save.loginStreak;
      case 'level':
        return save.level;
      default:
        return (save.counters as unknown as Record<string, number>)[statKey] || 0;
    }
  };

  const handleExport = () => {
    const blob = new Blob([JSON.stringify(save, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `mimi-world-save-${save.dailyDate}.json`;
    a.click();
    URL.revokeObjectURL(url);
    setBackupStatus('Save exported to device.');
  };

  const handleImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const ok = onImportSave(String(reader.result || ''));
      setBackupStatus(ok ? 'Save restored successfully!' : 'Invalid backup file.');
    };
    reader.readAsText(file);
  };

  return (
    <div className="flex flex-col gap-4">
      {/* Pet Card */}
      <div className="bg-white rounded-3xl p-4 border border-[#3B2A34]/10 flex flex-col gap-3">
        <div className="flex items-center justify-between gap-3">
          <div>
            <h2 className="font-display font-extrabold text-xl">{save.settings.petName}</h2>
            <p className="text-xs text-[#7B626F]">
              Level {save.level} · {getGrowthStage(save.level)} · {save.loginStreak} day streak
            </p>
          </div>
          <div className="text-right tabular-nums">
            <p className="text-sm font-extrabold text-[#D99414]">{save.coins} coins</p>
            <p className="text-xs text-[#7B626F]">{save.ownedItems.length} items owned</p>
          </div>
        </div>

        <div>
          <div className="flex justify-between text-xs font-semibold text-[#7B626F] mb-1 tabular-nums">
            <span>XP Progress</span>
            <span>{save.xp} / {needXp}</span>
          </div>
          <div className="h-3 rounded-full bg-[#F3E4D7] overflow-hidden">
            <div className="h-full rounded-full bg-[#E85D88] transition-all" style={{ width: `${xpPct}%` }} />
          </div>
        </div>

        <div className="flex items-center gap-2 pt-1">
          <input
            type="text"
            maxLength={14}
            value={nameDraft}
            onChange={(e) => setNameDraft(e.target.value)}
            className="flex-1 px-3 py-2 rounded-xl bg-[#FDF4EC] border border-[#3B2A34]/12 text-sm font-bold min-h-[42px]"
            aria-label="Pet name"
          />
          <button
            onClick={() => {
              const cleaned = nameDraft.trim() || 'Mimi';
              onUpdateSettings({ petName: cleaned });
              soundEngine.playClick();
            }}
            className="px-4 py-2 rounded-xl bg-[#E85D88] text-white text-xs font-extrabold min-h-[42px]"
          >
            Save Name
          </button>
        </div>
      </div>

      {/* Audio & Offline Controls */}
      <div className="bg-white rounded-3xl p-4 border border-[#3B2A34]/10 flex flex-col gap-3">
        <h3 className="font-display font-extrabold text-base">Audio &amp; Device</h3>
        <div className="grid grid-cols-2 gap-2.5">
          <button
            onClick={() => {
              const next = !save.settings.sfxEnabled;
              onUpdateSettings({ sfxEnabled: next });
              if (next) soundEngine.playMeow();
            }}
            className={`rounded-2xl p-3 border flex items-center justify-center gap-2 text-xs font-extrabold min-h-[46px] ${
              save.settings.sfxEnabled
                ? 'bg-[#E7F7F0] border-[#2C9F72]/35 text-[#2C9F72]'
                : 'bg-[#FDF4EC] border-[#3B2A34]/10 text-[#7B626F]'
            }`}
          >
            {save.settings.sfxEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
            SFX {save.settings.sfxEnabled ? 'On' : 'Off'}
          </button>

          <button
            onClick={() => onUpdateSettings({ musicEnabled: !save.settings.musicEnabled })}
            className={`rounded-2xl p-3 border flex items-center justify-center gap-2 text-xs font-extrabold min-h-[46px] ${
              save.settings.musicEnabled
                ? 'bg-[#F2ECFC] border-[#8364C4]/35 text-[#8364C4]'
                : 'bg-[#FDF4EC] border-[#3B2A34]/10 text-[#7B626F]'
            }`}
          >
            <Music className="w-4 h-4" />
            Music {save.settings.musicEnabled ? 'On' : 'Off'}
          </button>
        </div>

        <div className="rounded-2xl bg-[#FDF4EC] p-3 flex items-start gap-2.5 text-xs text-[#5E4A55]">
          <Smartphone className="w-4 h-4 mt-0.5 text-[#E85D88] shrink-0" />
          <p>
            <strong>100% Offline Ready</strong> · Built for portrait Android 9+ devices (including OILSKY M303-PRO) with local storage, local SVG art, local synthesized sound, and no internet permission required.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            onClick={handleExport}
            className="flex-1 flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-xl bg-[#F8E9DD] text-[#3B2A34] text-xs font-bold min-h-[42px]"
          >
            <Download className="w-3.5 h-3.5" />
            Export Save
          </button>
          <label className="flex-1 flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-xl bg-[#F8E9DD] text-[#3B2A34] text-xs font-bold min-h-[42px] cursor-pointer">
            <Upload className="w-3.5 h-3.5" />
            Import Save
            <input type="file" accept="application/json" onChange={handleImport} className="hidden" />
          </label>
        </div>
        {backupStatus && <p className="text-xs font-semibold text-[#2C9F72]">{backupStatus}</p>}
      </div>

      {/* Achievements */}
      <div className="bg-white rounded-3xl p-4 border border-[#3B2A34]/10 flex flex-col gap-3">
        <div className="flex items-center gap-2">
          <Award className="w-5 h-5 text-[#D99414]" />
          <h3 className="font-display font-extrabold text-base">
            Achievements ({save.achievementsClaimed.length}/{ACHIEVEMENTS.length})
          </h3>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          {ACHIEVEMENTS.map((ach) => {
            const val = getAchProgress(ach.statKey);
            const reached = val >= ach.target;
            const claimed = save.achievementsClaimed.includes(ach.id);
            return (
              <div
                key={ach.id}
                className={`rounded-2xl p-3 border flex items-center justify-between gap-2 ${
                  claimed
                    ? 'bg-[#E7F7F0] border-[#2C9F72]/30'
                    : reached
                    ? 'bg-[#FEF5E2] border-[#D99414]/40'
                    : 'bg-[#FDF4EC] border-[#3B2A34]/8'
                }`}
              >
                <div className="min-w-0">
                  <p className="font-bold text-xs text-[#3B2A34] flex items-center gap-1">
                    {claimed && <ShieldCheck className="w-3.5 h-3.5 text-[#2C9F72]" />}
                    {ach.title}
                  </p>
                  <p className="text-[11px] text-[#7B626F] mt-0.5 leading-snug">{ach.description}</p>
                  <p className="text-[10px] font-semibold text-[#7B626F] mt-1 tabular-nums">
                    {Math.min(val, ach.target)}/{ach.target} · +{ach.rewardCoins} coins
                  </p>
                </div>
                {reached && !claimed && (
                  <button
                    onClick={() => onClaimAchievement(ach.id)}
                    className="px-3 py-1.5 rounded-xl bg-[#D99414] text-white text-xs font-extrabold shrink-0 min-h-[36px]"
                  >
                    Claim
                  </button>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Reset Save */}
      <div className="bg-white rounded-3xl p-4 border border-[#3B2A34]/10 flex items-center justify-between gap-3">
        <div className="text-xs text-[#7B626F]">Start fresh with a brand new kitten save.</div>
        {confirmReset ? (
          <div className="flex gap-1.5">
            <button
              onClick={() => {
                setConfirmReset(false);
                onResetSave();
              }}
              className="px-3 py-2 rounded-xl bg-[#D94A64] text-white text-xs font-extrabold min-h-[38px]"
            >
              Confirm
            </button>
            <button
              onClick={() => setConfirmReset(false)}
              className="px-3 py-2 rounded-xl bg-[#F3E4D7] text-[#3B2A34] text-xs font-bold min-h-[38px]"
            >
              Cancel
            </button>
          </div>
        ) : (
          <button
            onClick={() => setConfirmReset(true)}
            className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#FDECF2] text-[#C9416D] text-xs font-bold min-h-[40px]"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Reset
          </button>
        )}
      </div>
    </div>
  );
};
