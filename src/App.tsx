import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  Backpack,
  Coins,
  Droplets,
  Gamepad2,
  Gift,
  Heart,
  HeartPulse,
  Home,
  ListChecks,
  Moon,
  Move,
  ShoppingBag,
  Sparkles,
  Store,
  Sun,
  User,
  Utensils,
  Volume2,
  VolumeX,
  Zap,
} from 'lucide-react';
import { DailyRewardModal, GentleCareModal, LevelUpModal } from './components/CareModals';
import { MiniGamesHub } from './components/games/MiniGamesHub';
import { ItemArt } from './components/ItemArt';
import { RoomScene } from './components/RoomScene';
import {
  FoodView,
  InventoryView,
  MissionsView,
  ProfileView,
  ShopView,
} from './components/Views';
import { soundEngine } from './game/audio';
import {
  ACHIEVEMENTS,
  DAILY_LOGIN_REWARDS,
  ROOM_THEMES,
  getFoodById,
  getStoreItemById,
} from './game/catalog';
import {
  applyElapsedDecay,
  clampStat,
  computePetMood,
  createInitialSave,
  getGrowthStage,
  loadSave,
  persistSave,
  refreshCalendarState,
  xpForLevel,
} from './game/storage';
import type {
  Difficulty,
  MiniGameId,
  MissionProgress,
  NavTab,
  PetAction,
  SaveState,
  StatKey,
  StoreItem,
  ToastMessage,
} from './game/types';

interface Particle {
  id: number;
  x: number;
  y: number;
  symbol: string;
  color: string;
}

const STAT_META: { key: StatKey; label: string; color: string; icon: React.ReactNode }[] = [
  { key: 'hunger', label: 'Hunger', color: '#EE8B54', icon: <Utensils className="w-3.5 h-3.5" /> },
  { key: 'thirst', label: 'Thirst', color: '#3B97DB', icon: <Droplets className="w-3.5 h-3.5" /> },
  { key: 'happiness', label: 'Happy', color: '#E85D88', icon: <Heart className="w-3.5 h-3.5" /> },
  { key: 'energy', label: 'Energy', color: '#8364C4', icon: <Zap className="w-3.5 h-3.5" /> },
  { key: 'cleanliness', label: 'Clean', color: '#2C9F72', icon: <Sparkles className="w-3.5 h-3.5" /> },
  { key: 'health', label: 'Health', color: '#D9536F', icon: <HeartPulse className="w-3.5 h-3.5" /> },
];

const NAV_ITEMS: { id: NavTab; label: string; icon: React.ReactNode }[] = [
  { id: 'home', label: 'Home', icon: <Home className="w-4 h-4" /> },
  { id: 'food', label: 'Food', icon: <Utensils className="w-4 h-4" /> },
  { id: 'shop', label: 'Shop', icon: <Store className="w-4 h-4" /> },
  { id: 'games', label: 'Games', icon: <Gamepad2 className="w-4 h-4" /> },
  { id: 'inventory', label: 'Bag', icon: <Backpack className="w-4 h-4" /> },
  { id: 'missions', label: 'Tasks', icon: <ListChecks className="w-4 h-4" /> },
  { id: 'profile', label: 'Profile', icon: <User className="w-4 h-4" /> },
];

function bumpMissions(
  missions: MissionProgress[],
  metric: MissionProgress['metric'],
  amount = 1
): MissionProgress[] {
  return missions.map((m) =>
    m.metric === metric && !m.claimed
      ? { ...m, progress: Math.min(m.target, m.progress + amount) }
      : m
  );
}

export default function App() {
  const [save, setSave] = useState<SaveState>(() => loadSave());
  const [tab, setTab] = useState<NavTab>('home');
  const [action, setAction] = useState<PetAction>(() => (save.isSleeping ? 'sleep' : 'idle'));
  const [activeBowl, setActiveBowl] = useState<'food' | 'water' | null>(null);
  const [decorateMode, setDecorateMode] = useState(false);
  const [showFoodTray, setShowFoodTray] = useState(false);
  const [showCareModal, setShowCareModal] = useState(false);
  const [showDailyModal, setShowDailyModal] = useState(false);
  const [levelUpInfo, setLevelUpInfo] = useState<{ level: number; bonus: number } | null>(null);
  const [particles, setParticles] = useState<Particle[]>([]);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const actionTimerRef = useRef<number | null>(null);
  const particleIdRef = useRef(1);
  const toastIdRef = useRef(1);

  // Sync audio settings with sound engine
  useEffect(() => {
    soundEngine.setSettings(save.settings.sfxEnabled, save.settings.musicEnabled);
    return () => {
      soundEngine.stopMusic();
    };
  }, [save.settings.sfxEnabled, save.settings.musicEnabled]);

  // Persist save state immediately on change
  useEffect(() => {
    persistSave(save);
  }, [save]);

  // Live gentle status decay every 15 seconds
  useEffect(() => {
    const timer = window.setInterval(() => {
      setSave((prev) => refreshCalendarState(applyElapsedDecay(prev, 0.25)));
    }, 15000);
    return () => window.clearInterval(timer);
  }, []);

  const pushToast = useCallback((text: string, tone: ToastMessage['tone'] = 'info') => {
    const id = `t-${toastIdRef.current++}`;
    setToasts((prev) => [...prev.slice(-2), { id, text, tone }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 2400);
  }, []);

  const spawnBurst = useCallback((symbol: string, color: string, count = 4) => {
    const created: Particle[] = [];
    for (let i = 0; i < count; i++) {
      created.push({
        id: particleIdRef.current++,
        x: 36 + Math.random() * 28,
        y: 36 + Math.random() * 24,
        symbol,
        color,
      });
    }
    setParticles((prev) => [...prev.slice(-12), ...created]);
    const ids = new Set(created.map((c) => c.id));
    window.setTimeout(() => {
      setParticles((prev) => prev.filter((p) => !ids.has(p.id)));
    }, 1250);
  }, []);

  const triggerAction = useCallback(
    (next: PetAction, durationMs = 1800, bowl: 'food' | 'water' | null = null) => {
      if (actionTimerRef.current) window.clearTimeout(actionTimerRef.current);
      setAction(next);
      setActiveBowl(bowl);
      if (next !== 'sleep') {
        actionTimerRef.current = window.setTimeout(() => {
          setAction('idle');
          setActiveBowl(null);
        }, durationMs);
      }
    },
    []
  );

  // Add coins & XP with automatic level-up check
  const applyProgress = useCallback(
    (prev: SaveState, addCoins: number, addXp: number): SaveState => {
      let coins = prev.coins + addCoins;
      let level = prev.level;
      let xp = prev.xp + addXp;
      let leveledBonus = 0;

      while (xp >= xpForLevel(level)) {
        xp -= xpForLevel(level);
        level += 1;
        leveledBonus += 50 + level * 15;
      }

      if (leveledBonus > 0) {
        coins += leveledBonus;
        window.setTimeout(() => {
          soundEngine.playLevelUp();
          setLevelUpInfo({ level, bonus: leveledBonus });
          spawnBurst('★', '#D99414', 6);
        }, 180);
      }

      const earnedTotal = addCoins + leveledBonus;
      return {
        ...prev,
        coins,
        level,
        xp,
        dailyMissions:
          earnedTotal > 0 ? bumpMissions(prev.dailyMissions, 'coinsEarned', earnedTotal) : prev.dailyMissions,
        weeklyMissions:
          earnedTotal > 0 ? bumpMissions(prev.weeklyMissions, 'coinsEarned', earnedTotal) : prev.weeklyMissions,
        counters: {
          ...prev.counters,
          totalCoinsEarned: prev.counters.totalCoinsEarned + earnedTotal,
        },
      };
    },
    [spawnBurst]
  );

  // Unlock audio context on first user tap (Android WebView compatibility)
  const unlockAudio = () => soundEngine.unlock();

  const handleTapMimi = (zone: 'head' | 'belly' | 'paws') => {
    unlockAudio();
    if (save.isSleeping) {
      soundEngine.playSleep();
      pushToast(`${save.settings.petName} is peacefully napping.`, 'info');
      return;
    }
    if (zone === 'head') soundEngine.playPurr();
    else soundEngine.playMeow();

    triggerAction('pet', 1400);
    spawnBurst('♥', '#E85D88', zone === 'belly' ? 5 : 3);
    setSave((prev) => {
      const next = {
        ...prev,
        stats: {
          ...prev.stats,
          happiness: clampStat(prev.stats.happiness + (zone === 'head' ? 6 : 5)),
          health: clampStat(prev.stats.health + 1),
        },
        dailyMissions: bumpMissions(prev.dailyMissions, 'pet', 1),
        weeklyMissions: bumpMissions(prev.weeklyMissions, 'pet', 1),
        counters: { ...prev.counters, totalPets: prev.counters.totalPets + 1 },
      };
      return applyProgress(next, 2, 4);
    });
  };

  const handleFeedFood = (foodId: string) => {
    unlockAudio();
    const food = getFoodById(foodId);
    if (!food) return;
    if ((save.foodInventory[foodId] || 0) <= 0) {
      pushToast(`No ${food.name} in pantry. Buy one first!`, 'warn');
      setTab('food');
      return;
    }
    soundEngine.playEat();
    setShowFoodTray(false);
    setTab('home');
    triggerAction('eat', 2000, 'food');
    spawnBurst('♥', '#EE8B54', 4);
    pushToast(`${save.settings.petName} loved the ${food.name}!`, 'success');

    setSave((prev) => {
      const qty = Math.max(0, (prev.foodInventory[foodId] || 0) - 1);
      const tried = prev.counters.foodsTried.includes(foodId)
        ? prev.counters.foodsTried
        : [...prev.counters.foodsTried, foodId];
      const next: SaveState = {
        ...prev,
        isSleeping: false,
        foodInventory: { ...prev.foodInventory, [foodId]: qty },
        stats: {
          ...prev.stats,
          hunger: clampStat(prev.stats.hunger + food.hunger),
          thirst: clampStat(prev.stats.thirst + food.thirst),
          happiness: clampStat(prev.stats.happiness + food.happiness),
          energy: clampStat(prev.stats.energy + food.energy),
          health: clampStat(prev.stats.health + food.health),
        },
        dailyMissions: bumpMissions(prev.dailyMissions, 'feed', 1),
        weeklyMissions: bumpMissions(prev.weeklyMissions, 'feed', 1),
        counters: {
          ...prev.counters,
          totalFeeds: prev.counters.totalFeeds + 1,
          foodsTried: tried,
        },
      };
      return applyProgress(next, 5, food.xp);
    });
  };

  const handleBuyFood = (foodId: string) => {
    unlockAudio();
    const food = getFoodById(foodId);
    if (!food) return;
    if (save.coins < food.price) {
      pushToast('Not enough coins — play a mini-game!', 'warn');
      return;
    }
    soundEngine.playCoin();
    pushToast(`Bought ${food.name} (+1 pantry)`, 'success');
    setSave((prev) => ({
      ...prev,
      coins: prev.coins - food.price,
      foodInventory: {
        ...prev.foodInventory,
        [foodId]: (prev.foodInventory[foodId] || 0) + 1,
      },
      dailyMissions: bumpMissions(prev.dailyMissions, 'buy', 1),
      weeklyMissions: bumpMissions(prev.weeklyMissions, 'buy', 1),
    }));
  };

  const handleGiveWater = () => {
    unlockAudio();
    soundEngine.playDrink();
    triggerAction('drink', 1700, 'water');
    spawnBurst('💧', '#3B97DB', 4);
    pushToast(`${save.settings.petName} feels refreshed!`, 'success');
    setSave((prev) => {
      const next: SaveState = {
        ...prev,
        isSleeping: false,
        stats: {
          ...prev.stats,
          thirst: clampStat(prev.stats.thirst + 28),
          happiness: clampStat(prev.stats.happiness + 4),
          health: clampStat(prev.stats.health + 3),
        },
        dailyMissions: bumpMissions(prev.dailyMissions, 'water', 1),
        weeklyMissions: bumpMissions(prev.weeklyMissions, 'water', 1),
        counters: { ...prev.counters, totalWaters: prev.counters.totalWaters + 1 },
      };
      return applyProgress(next, 4, 8);
    });
  };

  const handleBathe = () => {
    unlockAudio();
    soundEngine.playBath();
    triggerAction('bathe', 2200);
    spawnBurst('○', '#6EC2F5', 6);
    pushToast(`${save.settings.petName} is sparkling clean!`, 'success');
    setSave((prev) => {
      const next: SaveState = {
        ...prev,
        isSleeping: false,
        stats: {
          ...prev.stats,
          cleanliness: clampStat(prev.stats.cleanliness + 36),
          happiness: clampStat(prev.stats.happiness + 8),
          health: clampStat(prev.stats.health + 6),
        },
        dailyMissions: bumpMissions(prev.dailyMissions, 'bath', 1),
        weeklyMissions: bumpMissions(prev.weeklyMissions, 'bath', 1),
        counters: { ...prev.counters, totalBaths: prev.counters.totalBaths + 1 },
      };
      return applyProgress(next, 6, 12);
    });
  };

  const handlePlayToy = (toyId?: string) => {
    unlockAudio();
    const chosenId = toyId || save.activeToyId || 'toy-yarn';
    const toy = getStoreItemById(chosenId);
    if (save.stats.energy < 10) {
      pushToast(`${save.settings.petName} is sleepy — tuck her in for a nap!`, 'warn');
      return;
    }
    soundEngine.playJump();
    setTab('home');
    triggerAction('play', 1900);
    spawnBurst('★', '#E85D88', 5);
    pushToast(`Played with ${toy?.name || 'toy'}!`, 'success');

    setSave((prev) => {
      const next: SaveState = {
        ...prev,
        isSleeping: false,
        activeToyId: chosenId,
        stats: {
          ...prev.stats,
          happiness: clampStat(prev.stats.happiness + (toy?.happinessBonus || 18)),
          energy: clampStat(prev.stats.energy - 8),
          hunger: clampStat(prev.stats.hunger - 3),
        },
        dailyMissions: bumpMissions(prev.dailyMissions, 'play', 1),
        weeklyMissions: bumpMissions(prev.weeklyMissions, 'play', 1),
        counters: { ...prev.counters, totalPlays: prev.counters.totalPlays + 1 },
      };
      return applyProgress(next, 8, 12);
    });
  };

  const handleToggleSleep = () => {
    unlockAudio();
    const nextSleeping = !save.isSleeping;
    if (nextSleeping) {
      soundEngine.playSleep();
      setAction('sleep');
      setActiveBowl(null);
      pushToast(`Sweet dreams, ${save.settings.petName}.`, 'info');
    } else {
      soundEngine.playMeow();
      setAction('idle');
      pushToast(`${save.settings.petName} woke up refreshed!`, 'success');
    }
    setSave((prev) => {
      const next: SaveState = {
        ...prev,
        isSleeping: nextSleeping,
        stats: nextSleeping
          ? prev.stats
          : { ...prev.stats, energy: clampStat(prev.stats.energy + 18) },
        dailyMissions: nextSleeping ? bumpMissions(prev.dailyMissions, 'sleep', 1) : prev.dailyMissions,
        counters: {
          ...prev.counters,
          totalSleeps: prev.counters.totalSleeps + (nextSleeping ? 1 : 0),
        },
      };
      return nextSleeping ? applyProgress(next, 3, 6) : next;
    });
  };

  const handleCompleteCare = () => {
    setShowCareModal(false);
    triggerAction('gift', 2000);
    spawnBurst('♥', '#2C9F72', 6);
    pushToast(`${save.settings.petName} feels much better now!`, 'reward');
    setSave((prev) => {
      const next: SaveState = {
        ...prev,
        stats: {
          ...prev.stats,
          health: clampStat(prev.stats.health + 42),
          happiness: clampStat(prev.stats.happiness + 18),
          thirst: clampStat(prev.stats.thirst + 14),
        },
        counters: { ...prev.counters, totalCares: prev.counters.totalCares + 1 },
      };
      return applyProgress(next, 15, 22);
    });
  };

  const handleBuyStoreItem = (item: StoreItem) => {
    unlockAudio();
    if (save.ownedItems.includes(item.id) || save.coins < item.price) return;
    soundEngine.playReward();
    spawnBurst('★', '#D99414', 5);
    pushToast(`Unlocked ${item.name}!`, 'reward');

    setSave((prev) => {
      const next: SaveState = {
        ...prev,
        coins: prev.coins - item.price,
        ownedItems: [...prev.ownedItems, item.id],
        dailyMissions: bumpMissions(prev.dailyMissions, 'buy', 1),
        weeklyMissions: bumpMissions(prev.weeklyMissions, 'buy', 1),
      };
      // Auto-equip or place gift so player sees immediate delight!
      return applyStoreItemToSave(next, item);
    });
    if (item.category === 'accessories') {
      triggerAction('gift', 1800);
    }
  };

  const applyStoreItemToSave = (prev: SaveState, item: StoreItem): SaveState => {
    if (item.category === 'accessories') {
      const slot = item.subCategory as keyof SaveState['equipped'];
      const currently = prev.equipped[slot] === item.id;
      return {
        ...prev,
        equipped: { ...prev.equipped, [slot]: currently ? null : item.id },
      };
    }
    const room = prev.rooms[prev.activeRoomId];
    if (item.subCategory === 'wallpaper') {
      return {
        ...prev,
        rooms: { ...prev.rooms, [prev.activeRoomId]: { ...room, wallpaperId: item.id } },
      };
    }
    if (item.subCategory === 'floor') {
      return {
        ...prev,
        rooms: { ...prev.rooms, [prev.activeRoomId]: { ...room, floorId: item.id } },
      };
    }
    // Single-slot replacement for beds/carpets/windows so rooms stay tidy; multi-placeable for others
    const exists = room.placed.some((p) => p.itemId === item.id);
    let nextPlaced = room.placed;
    if (exists) {
      nextPlaced = room.placed.filter((p) => p.itemId !== item.id);
    } else {
      if (item.subCategory === 'bed' || item.subCategory === 'carpet' || item.subCategory === 'window') {
        nextPlaced = room.placed.filter((p) => getStoreItemById(p.itemId)?.subCategory !== item.subCategory);
      }
      nextPlaced = [
        ...nextPlaced,
        { itemId: item.id, x: item.defaultX ?? 50, y: item.defaultY ?? 72 },
      ];
    }
    return {
      ...prev,
      activeToyId: item.category === 'toys' ? item.id : prev.activeToyId,
      rooms: { ...prev.rooms, [prev.activeRoomId]: { ...room, placed: nextPlaced } },
    };
  };

  const handleUseStoreItem = (item: StoreItem) => {
    unlockAudio();
    soundEngine.playClick();
    setSave((prev) => applyStoreItemToSave(prev, item));
    if (item.category === 'accessories') {
      triggerAction('gift', 1400);
    }
    pushToast(`Updated ${item.name}!`, 'info');
  };

  const handleMovePlaced = (itemId: string, x: number, y: number) => {
    setSave((prev) => {
      const room = prev.rooms[prev.activeRoomId];
      return {
        ...prev,
        rooms: {
          ...prev.rooms,
          [prev.activeRoomId]: {
            ...room,
            placed: room.placed.map((p) => (p.itemId === itemId ? { ...p, x, y } : p)),
          },
        },
      };
    });
  };

  const handleSwitchRoom = (roomId: string) => {
    unlockAudio();
    soundEngine.playClick();
    setSave((prev) => ({ ...prev, activeRoomId: roomId }));
    setTab('home');
    pushToast(`Moved into ${ROOM_THEMES.find((r) => r.id === roomId)?.name || 'room'}!`, 'success');
  };

  const handleGameComplete = (
    gameId: MiniGameId,
    difficulty: Difficulty,
    result: { score: number; won: boolean; coins: number; xp: number }
  ) => {
    setSave((prev) => {
      const prevBest = prev.highScores[gameId][difficulty];
      const next: SaveState = {
        ...prev,
        stats: {
          ...prev.stats,
          happiness: clampStat(prev.stats.happiness + (result.won ? 14 : 6)),
          energy: clampStat(prev.stats.energy - 6),
        },
        highScores: {
          ...prev.highScores,
          [gameId]: {
            ...prev.highScores[gameId],
            [difficulty]: Math.max(prevBest, result.score),
          },
        },
        dailyMissions: result.won
          ? bumpMissions(bumpMissions(prev.dailyMissions, 'minigame', 1), 'minigameWin', 1)
          : bumpMissions(prev.dailyMissions, 'minigame', 1),
        weeklyMissions: result.won
          ? bumpMissions(bumpMissions(prev.weeklyMissions, 'minigame', 1), 'minigameWin', 1)
          : bumpMissions(prev.weeklyMissions, 'minigame', 1),
        counters: {
          ...prev.counters,
          totalGamesPlayed: prev.counters.totalGamesPlayed + 1,
          totalGamesWon: prev.counters.totalGamesWon + (result.won ? 1 : 0),
        },
      };
      return applyProgress(next, result.coins, result.xp);
    });
  };

  const handleClaimMission = (scope: 'daily' | 'weekly', missionId: string) => {
    unlockAudio();
    soundEngine.playReward();
    setSave((prev) => {
      const key = scope === 'daily' ? 'dailyMissions' : 'weeklyMissions';
      const mission = prev[key].find((m) => m.id === missionId);
      if (!mission || mission.claimed || mission.progress < mission.target) return prev;
      const updated = prev[key].map((m) => (m.id === missionId ? { ...m, claimed: true } : m));
      pushToast(`Claimed +${mission.rewardCoins} coins & +${mission.rewardXp} XP!`, 'reward');
      return applyProgress({ ...prev, [key]: updated }, mission.rewardCoins, mission.rewardXp);
    });
  };

  const handleClaimDailyGift = () => {
    unlockAudio();
    const reward =
      DAILY_LOGIN_REWARDS.find((r) => r.day === save.loginStreak) || DAILY_LOGIN_REWARDS[0];
    setSave((prev) => {
      if (prev.dailyRewardClaimedDate === prev.dailyDate) return prev;
      const next: SaveState = {
        ...prev,
        dailyRewardClaimedDate: prev.dailyDate,
        foodInventory: {
          ...prev.foodInventory,
          [reward.foodId]: (prev.foodInventory[reward.foodId] || 0) + reward.foodQty,
        },
      };
      return applyProgress(next, reward.coins, 20);
    });
    pushToast(`Claimed Day ${save.loginStreak} gift (+${reward.coins} coins)!`, 'reward');
    triggerAction('gift', 1900);
    spawnBurst('★', '#D99414', 6);
  };

  const handleClaimAchievement = (id: string) => {
    unlockAudio();
    const ach = ACHIEVEMENTS.find((a) => a.id === id);
    if (!ach || save.achievementsClaimed.includes(id)) return;
    soundEngine.playReward();
    setSave((prev) =>
      applyProgress(
        { ...prev, achievementsClaimed: [...prev.achievementsClaimed, id] },
        ach.rewardCoins,
        25
      )
    );
    pushToast(`Badge unlocked: ${ach.title} (+${ach.rewardCoins})`, 'reward');
  };

  const mood = computePetMood(save.stats, save.isSleeping);
  const currentRoom = save.rooms[save.activeRoomId] || save.rooms.bedroom;
  const roomMeta = ROOM_THEMES.find((r) => r.id === save.activeRoomId) || ROOM_THEMES[0];
  const dailyGiftReady = save.dailyRewardClaimedDate !== save.dailyDate;
  const ownedFoods = Object.entries(save.foodInventory).filter(([, qty]) => qty > 0);
  const claimableMissionsCount = [...save.dailyMissions, ...save.weeklyMissions].filter(
    (m) => !m.claimed && m.progress >= m.target
  ).length;

  return (
    <div
      className="min-h-dvh flex flex-col bg-[#FDF4EC] text-[#3B2A34]"
      onPointerDown={unlockAudio}
    >
      {/* Compact Sticky Top Bar */}
      <header className="sticky top-0 z-30 safe-pt bg-[#FDF4EC]/95 backdrop-blur-sm border-b border-[#3B2A34]/8">
        <div className="max-w-6xl mx-auto px-3 sm:px-5 h-14 flex items-center justify-between gap-2">
          <button
            onClick={() => setTab('home')}
            className="flex items-center gap-2 text-left min-w-0"
          >
            <div className="w-9 h-9 rounded-2xl bg-gradient-to-br from-[#F9A8C4] to-[#E85D88] flex items-center justify-center text-white font-display font-extrabold text-sm shadow-xs shrink-0">
              M
            </div>
            <div className="min-w-0">
              <div className="font-display font-extrabold text-base leading-none tracking-tight whitespace-nowrap">
                MIMI WORLD
              </div>
              <div className="text-[11px] font-semibold text-[#7B626F] mt-0.5 truncate">
                Lv {save.level} · {getGrowthStage(save.level)}
              </div>
            </div>
          </button>

          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            <div className="flex items-center gap-1.5 bg-white border border-[#3B2A34]/10 rounded-full px-3 py-1.5 text-xs font-extrabold tabular-nums shadow-xs">
              <Coins className="w-3.5 h-3.5 text-[#D99414]" />
              <span>{save.coins}</span>
            </div>

            <button
              onClick={() => {
                soundEngine.playClick();
                setShowDailyModal(true);
              }}
              className={`relative w-9 h-9 rounded-full flex items-center justify-center border min-h-[38px] min-w-[38px] ${
                dailyGiftReady
                  ? 'bg-[#FEF5E2] border-[#D99414]/50 text-[#D99414]'
                  : 'bg-white border-[#3B2A34]/10 text-[#7B626F]'
              }`}
              aria-label="Daily login rewards"
            >
              <Gift className="w-4 h-4" />
            </button>

            <button
              onClick={() => {
                const next = !save.settings.sfxEnabled;
                setSave((prev) => ({
                  ...prev,
                  settings: { ...prev.settings, sfxEnabled: next },
                }));
                if (next) soundEngine.playClick();
              }}
              className="w-9 h-9 rounded-full bg-white border border-[#3B2A34]/10 flex items-center justify-center text-[#7B626F] min-h-[38px] min-w-[38px]"
              aria-label={save.settings.sfxEnabled ? 'Mute sound' : 'Unmute sound'}
            >
              {save.settings.sfxEnabled ? (
                <Volume2 className="w-4 h-4" />
              ) : (
                <VolumeX className="w-4 h-4" />
              )}
            </button>
          </div>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="flex-1 max-w-6xl w-full mx-auto px-3 sm:px-5 pt-3 pb-24 lg:pb-6">
        <div
          className={`grid grid-cols-1 gap-4 ${
            tab === 'home' ? 'lg:grid-cols-12' : 'lg:grid-cols-12'
          }`}
        >
          {/* Left / Main Stage: Always keep Mimi visible on desktop; primary screen on mobile Home */}
          <section
            className={`flex flex-col gap-3 ${
              tab === 'home' ? 'lg:col-span-7 xl:col-span-7' : 'hidden lg:flex lg:col-span-5'
            }`}
          >
            {/* Interactive Room with Mimi */}
            <RoomScene
              room={currentRoom}
              roomName={roomMeta.name}
              mood={mood}
              action={action}
              equipped={save.equipped}
              level={save.level}
              isSleeping={save.isSleeping}
              decorateMode={decorateMode}
              particles={particles}
              activeBowl={activeBowl}
              onTapMimi={handleTapMimi}
              onMovePlaced={handleMovePlaced}
              onTapToy={() => handlePlayToy()}
            />

            {/* Room Quick Controls Row */}
            <div className="flex items-center justify-between gap-2 px-1">
              <div className="text-xs font-semibold text-[#7B626F]">
                {save.settings.petName} is feeling{' '}
                <strong className="text-[#3B2A34] capitalize">{save.isSleeping ? 'sleepy' : mood}</strong>
                {mood === 'unwell' ? ' · Needs gentle care!' : ''}
              </div>
              <button
                onClick={() => {
                  soundEngine.playClick();
                  setDecorateMode((d) => !d);
                }}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold min-h-[38px] whitespace-nowrap transition-colors ${
                  decorateMode
                    ? 'bg-[#E85D88] text-white'
                    : 'bg-white border border-[#3B2A34]/12 text-[#3B2A34]'
                }`}
              >
                <Move className="w-3.5 h-3.5" />
                {decorateMode ? 'Done Moving' : 'Decorate Room'}
              </button>
            </div>

            {/* 6 Independent Status Bars */}
            <div className="grid grid-cols-3 sm:grid-cols-6 lg:grid-cols-3 gap-2">
              {STAT_META.map((st) => {
                const value = save.stats[st.key];
                const low = value < 30;
                return (
                  <div
                    key={st.key}
                    className={`bg-white rounded-2xl p-2.5 border ${
                      low ? 'border-[#D9536F]/55 bg-[#FFF5F7]' : 'border-[#3B2A34]/10'
                    }`}
                  >
                    <div className="flex items-center justify-between text-[11px] font-bold mb-1.5">
                      <span className="flex items-center gap-1 text-[#5E4A55]">
                        <span style={{ color: st.color }}>{st.icon}</span>
                        {st.label}
                      </span>
                      <span className="tabular-nums text-[#3B2A34]">{value}%</span>
                    </div>
                    <div className="h-2 rounded-full bg-[#F3E4D7] overflow-hidden">
                      <div
                        className="h-full rounded-full transition-all duration-300"
                        style={{
                          width: `${value}%`,
                          backgroundColor: low ? '#D9536F' : st.color,
                        }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Primary Care Action Dock */}
            <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
              <button
                onClick={() => {
                  soundEngine.playClick();
                  setShowFoodTray((v) => !v);
                }}
                className="rounded-2xl bg-white border border-[#3B2A34]/12 py-2.5 px-2 flex flex-col items-center gap-1 text-[11px] font-extrabold text-[#3B2A34] shadow-xs active:scale-95 transition-transform min-h-[58px]"
              >
                <Utensils className="w-5 h-5 text-[#EE8B54]" />
                Feed
              </button>
              <button
                onClick={handleGiveWater}
                className="rounded-2xl bg-white border border-[#3B2A34]/12 py-2.5 px-2 flex flex-col items-center gap-1 text-[11px] font-extrabold text-[#3B2A34] shadow-xs active:scale-95 transition-transform min-h-[58px]"
              >
                <Droplets className="w-5 h-5 text-[#3B97DB]" />
                Water
              </button>
              <button
                onClick={handleBathe}
                className="rounded-2xl bg-white border border-[#3B2A34]/12 py-2.5 px-2 flex flex-col items-center gap-1 text-[11px] font-extrabold text-[#3B2A34] shadow-xs active:scale-95 transition-transform min-h-[58px]"
              >
                <Sparkles className="w-5 h-5 text-[#2C9F72]" />
                Bathe
              </button>
              <button
                onClick={() => handlePlayToy()}
                className="rounded-2xl bg-white border border-[#3B2A34]/12 py-2.5 px-2 flex flex-col items-center gap-1 text-[11px] font-extrabold text-[#3B2A34] shadow-xs active:scale-95 transition-transform min-h-[58px]"
              >
                <Heart className="w-5 h-5 text-[#E85D88]" />
                Play
              </button>
              <button
                onClick={handleToggleSleep}
                className={`rounded-2xl border py-2.5 px-2 flex flex-col items-center gap-1 text-[11px] font-extrabold shadow-xs active:scale-95 transition-transform min-h-[58px] ${
                  save.isSleeping
                    ? 'bg-[#ECE3FA] border-[#8364C4]/40 text-[#5C3FA0]'
                    : 'bg-white border-[#3B2A34]/12 text-[#3B2A34]'
                }`}
              >
                {save.isSleeping ? (
                  <Sun className="w-5 h-5 text-[#D99414]" />
                ) : (
                  <Moon className="w-5 h-5 text-[#8364C4]" />
                )}
                {save.isSleeping ? 'Wake' : 'Sleep'}
              </button>
              <button
                onClick={() => {
                  soundEngine.playClick();
                  setShowCareModal(true);
                }}
                className={`rounded-2xl border py-2.5 px-2 flex flex-col items-center gap-1 text-[11px] font-extrabold shadow-xs active:scale-95 transition-transform min-h-[58px] ${
                  save.stats.health < 75
                    ? 'bg-[#FDECF2] border-[#D9536F]/55 text-[#C9416D]'
                    : 'bg-white border-[#3B2A34]/12 text-[#3B2A34]'
                }`}
              >
                <HeartPulse className="w-5 h-5 text-[#D9536F]" />
                Care
              </button>
            </div>

            {/* Quick Food Tray */}
            {showFoodTray && (
              <div className="bg-white rounded-3xl p-3 border border-[#3B2A34]/12 shadow-sm anim-pop">
                <div className="flex items-center justify-between mb-2 px-1">
                  <span className="text-xs font-extrabold">Tap food from pantry to feed</span>
                  <button
                    onClick={() => {
                      setShowFoodTray(false);
                      setTab('food');
                    }}
                    className="text-xs font-bold text-[#E85D88]"
                  >
                    Open Food Shop
                  </button>
                </div>
                {ownedFoods.length === 0 ? (
                  <p className="text-xs text-[#7B626F] px-1 py-2">
                    No food left! Visit the Food Shop to buy more.
                  </p>
                ) : (
                  <div className="flex gap-2 overflow-x-auto no-scrollbar pb-1">
                    {ownedFoods.map(([id, qty]) => {
                      const f = getFoodById(id);
                      if (!f) return null;
                      return (
                        <button
                          key={id}
                          onClick={() => handleFeedFood(id)}
                          className="shrink-0 w-20 rounded-2xl bg-[#FDF4EC] border border-[#3B2A34]/10 p-2 flex flex-col items-center gap-1 active:scale-95 transition-transform"
                        >
                          <ItemArt id={id} className="w-10 h-10" />
                          <span className="text-[10px] font-bold truncate w-full text-center">
                            {f.name}
                          </span>
                          <span className="text-[10px] font-extrabold text-[#2C9F72]">×{qty}</span>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            )}
          </section>

          {/* Right Panel: Desktop Navigation + Active Section */}
          <section
            className={`flex flex-col gap-4 ${
              tab === 'home' ? 'lg:col-span-5 xl:col-span-5' : 'lg:col-span-7'
            }`}
          >
            {/* Desktop Tab Bar */}
            <div className="hidden lg:flex items-center gap-1 p-1 rounded-2xl bg-[#F3E4D7]">
              {NAV_ITEMS.map((item) => (
                <button
                  key={item.id}
                  onClick={() => {
                    soundEngine.playClick();
                    setTab(item.id);
                    setDecorateMode(false);
                  }}
                  className={`flex-1 flex items-center justify-center gap-1.5 py-2 px-2 rounded-xl text-xs font-bold whitespace-nowrap transition-colors min-h-[40px] ${
                    tab === item.id
                      ? 'bg-white text-[#E85D88] shadow-xs'
                      : 'text-[#7B626F] hover:text-[#3B2A34]'
                  }`}
                >
                  {item.icon}
                  <span>{item.label}</span>
                </button>
              ))}
            </div>

            {/* Active Section Content */}
            {tab === 'home' && (
              <div className="flex flex-col gap-3">
                {/* Daily Snapshot */}
                <div className="bg-white rounded-3xl p-4 border border-[#3B2A34]/10 flex items-center justify-between gap-3">
                  <div>
                    <h2 className="font-display font-extrabold text-base">Daily Checklist</h2>
                    <p className="text-xs text-[#7B626F] mt-0.5 tabular-nums">
                      {save.dailyMissions.filter((m) => m.progress >= m.target).length}/{save.dailyMissions.length} tasks ready
                      {claimableMissionsCount > 0 ? ` · ${claimableMissionsCount} unclaimed` : ''}
                    </p>
                  </div>
                  <button
                    onClick={() => {
                      soundEngine.playClick();
                      setTab('missions');
                    }}
                    className="px-4 py-2 rounded-xl bg-[#FDECF2] text-[#C9416D] text-xs font-extrabold whitespace-nowrap min-h-[40px]"
                  >
                    Open Tasks
                  </button>
                </div>

                {/* Quick Jump Cards */}
                <div className="grid grid-cols-2 gap-3">
                  <button
                    onClick={() => {
                      soundEngine.playClick();
                      setTab('games');
                    }}
                    className="text-left rounded-3xl p-4 bg-[#E8F4FD] border border-[#2D8FD5]/20 flex flex-col gap-2 active:scale-[0.98] transition-transform"
                  >
                    <Gamepad2 className="w-6 h-6 text-[#2D8FD5]" />
                    <div>
                      <p className="font-display font-extrabold text-sm">5 Mini-Games</p>
                      <p className="text-[11px] text-[#526B80]">Play to earn coins</p>
                    </div>
                  </button>
                  <button
                    onClick={() => {
                      soundEngine.playClick();
                      setTab('shop');
                    }}
                    className="text-left rounded-3xl p-4 bg-[#FDECF2] border border-[#E85D88]/20 flex flex-col gap-2 active:scale-[0.98] transition-transform"
                  >
                    <ShoppingBag className="w-6 h-6 text-[#E85D88]" />
                    <div>
                      <p className="font-display font-extrabold text-sm">Pet Store</p>
                      <p className="text-[11px] text-[#7B5263]">Outfits &amp; room decor</p>
                    </div>
                  </button>
                </div>

                {/* Active Outfit & Room Summary */}
                <div className="hidden lg:flex flex-col gap-2.5 bg-white rounded-3xl p-4 border border-[#3B2A34]/10">
                  <div className="flex items-center justify-between">
                    <h3 className="font-display font-extrabold text-sm">Room &amp; Wardrobe</h3>
                    <button
                      onClick={() => setTab('inventory')}
                      className="text-xs font-bold text-[#E85D88]"
                    >
                      Manage Bag
                    </button>
                  </div>
                  <div className="grid grid-cols-3 gap-2 text-center">
                    {ROOM_THEMES.map((r) => {
                      const locked = save.level < r.unlockLevel;
                      const active = save.activeRoomId === r.id;
                      return (
                        <button
                          key={r.id}
                          disabled={locked}
                          onClick={() => handleSwitchRoom(r.id)}
                          className={`rounded-2xl p-2.5 border text-xs font-bold min-h-[46px] ${
                            active
                              ? 'bg-[#E7F7F0] border-[#2C9F72]/35 text-[#2C9F72]'
                              : locked
                              ? 'bg-[#FDF4EC] border-[#3B2A34]/8 text-[#7B626F]/55'
                              : 'bg-[#FDF4EC] border-[#3B2A34]/10 text-[#3B2A34]'
                          }`}
                        >
                          {r.name.split(' ')[0]}
                          {locked ? ` (Lv ${r.unlockLevel})` : ''}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            )}

            {tab === 'food' && (
              <FoodView
                save={save}
                onBuyFood={handleBuyFood}
                onFeedFood={handleFeedFood}
              />
            )}

            {tab === 'shop' && (
              <ShopView
                save={save}
                onBuyItem={handleBuyStoreItem}
                onUseItem={handleUseStoreItem}
              />
            )}

            {tab === 'games' && (
              <MiniGamesHub
                level={save.level}
                highScores={save.highScores}
                onGameComplete={handleGameComplete}
              />
            )}

            {tab === 'inventory' && (
              <InventoryView
                save={save}
                onFeedFood={handleFeedFood}
                onUseItem={handleUseStoreItem}
                onPlayToy={handlePlayToy}
                onSwitchRoom={handleSwitchRoom}
              />
            )}

            {tab === 'missions' && (
              <MissionsView
                save={save}
                onClaimMission={handleClaimMission}
                onOpenDailyGift={() => setShowDailyModal(true)}
              />
            )}

            {tab === 'profile' && (
              <ProfileView
                save={save}
                onUpdateSettings={(patch) =>
                  setSave((prev) => ({ ...prev, settings: { ...prev.settings, ...patch } }))
                }
                onClaimAchievement={handleClaimAchievement}
                onImportSave={(raw) => {
                  try {
                    const parsed = JSON.parse(raw) as SaveState;
                    if (!parsed || typeof parsed.coins !== 'number' || !parsed.stats) return false;
                    setSave(refreshCalendarState(parsed));
                    pushToast('Backup restored!', 'success');
                    return true;
                  } catch {
                    return false;
                  }
                }}
                onResetSave={() => {
                  const fresh = createInitialSave();
                  setSave(fresh);
                  setAction('idle');
                  setTab('home');
                  pushToast('Started a new adventure with Mimi!', 'info');
                }}
              />
            )}
          </section>
        </div>
      </main>

      {/* Mobile Bottom Navigation Bar (All 7 sections) */}
      <nav
        aria-label="Main navigation"
        className="lg:hidden fixed bottom-0 inset-x-0 z-40 safe-pb bg-white/95 backdrop-blur-md border-t border-[#3B2A34]/10 shadow-[0_-4px_18px_rgba(59,42,52,0.06)]"
      >
        <div className="grid grid-cols-7 items-center h-16 px-0.5">
          {NAV_ITEMS.map((item) => {
            const active = tab === item.id;
            const showNotice = item.id === 'missions' && claimableMissionsCount > 0;
            return (
              <button
                key={item.id}
                onClick={() => {
                  soundEngine.playClick();
                  setTab(item.id);
                  setDecorateMode(false);
                }}
                className={`relative flex flex-col items-center justify-center gap-0.5 h-full min-h-[44px] rounded-xl transition-colors ${
                  active ? 'text-[#E85D88]' : 'text-[#7B626F]'
                }`}
              >
                <div
                  className={`p-1 rounded-xl transition-colors ${
                    active ? 'bg-[#FDECF2]' : ''
                  }`}
                >
                  {item.icon}
                </div>
                <span className="text-[10px] font-bold leading-none tracking-tight whitespace-nowrap">
                  {item.label}
                </span>
                {showNotice && (
                  <span className="absolute top-1.5 right-2 w-2 h-2 rounded-full bg-[#D99414]" />
                )}
              </button>
            );
          })}
        </div>
      </nav>

      {/* Interactive Modals */}
      {showCareModal && (
        <GentleCareModal
          petName={save.settings.petName}
          onComplete={handleCompleteCare}
          onClose={() => setShowCareModal(false)}
        />
      )}

      {showDailyModal && (
        <DailyRewardModal
          streak={save.loginStreak}
          claimedToday={save.dailyRewardClaimedDate === save.dailyDate}
          onClaim={handleClaimDailyGift}
          onClose={() => setShowDailyModal(false)}
        />
      )}

      {levelUpInfo && (
        <LevelUpModal
          level={levelUpInfo.level}
          bonusCoins={levelUpInfo.bonus}
          onClose={() => setLevelUpInfo(null)}
        />
      )}

      {/* Subtle Floating Toasts */}
      <div className="pointer-events-none fixed top-16 left-1/2 -translate-x-1/2 z-50 flex flex-col items-center gap-1.5 w-full max-w-xs px-3">
        {toasts.map((t) => (
          <div
            key={t.id}
            className={`px-3.5 py-2 rounded-2xl text-xs font-extrabold shadow-md anim-pop text-center ${
              t.tone === 'reward'
                ? 'bg-[#D99414] text-white'
                : t.tone === 'success'
                ? 'bg-[#2C9F72] text-white'
                : t.tone === 'warn'
                ? 'bg-[#D9536F] text-white'
                : 'bg-[#3B2A34] text-white'
            }`}
          >
            {t.text}
          </div>
        ))}
      </div>
    </div>
  );
}
