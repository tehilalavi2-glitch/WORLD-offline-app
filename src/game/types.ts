export type NavTab =
  | 'home'
  | 'food'
  | 'shop'
  | 'games'
  | 'inventory'
  | 'missions'
  | 'profile';

export type MiniGameId =
  | 'fish-catcher'
  | 'memory-match'
  | 'color-puzzle'
  | 'ball-catch'
  | 'treasure-hunt';

export type Difficulty = 'easy' | 'normal' | 'hard';

export type PetAction =
  | 'idle'
  | 'walk'
  | 'sit'
  | 'sleep'
  | 'eat'
  | 'drink'
  | 'bathe'
  | 'play'
  | 'pet'
  | 'gift'
  | 'care';

export type PetMood = 'happy' | 'neutral' | 'sad' | 'tired' | 'unwell';

export type StatKey =
  | 'hunger'
  | 'thirst'
  | 'happiness'
  | 'energy'
  | 'cleanliness'
  | 'health';

export interface PetStats {
  hunger: number;
  thirst: number;
  happiness: number;
  energy: number;
  cleanliness: number;
  health: number;
}

export type FoodCategory = 'kibble' | 'fish' | 'milk' | 'chicken' | 'treat' | 'cake';

export interface FoodItem {
  id: string;
  name: string;
  category: FoodCategory;
  price: number;
  unlockLevel: number;
  hunger: number;
  thirst: number;
  happiness: number;
  energy: number;
  health: number;
  xp: number;
  description: string;
}

export type AccessorySlot = 'bow' | 'hat' | 'glasses' | 'necklace' | 'clothes';

export type StoreCategory = 'accessories' | 'furniture' | 'toys' | 'decorations';

export type PlacementSlot =
  | 'bed'
  | 'sofa'
  | 'table'
  | 'lamp'
  | 'carpet'
  | 'shelf'
  | 'window'
  | 'plant'
  | 'picture'
  | 'toy';

export interface StoreItem {
  id: string;
  name: string;
  category: StoreCategory;
  subCategory: AccessorySlot | PlacementSlot | 'wallpaper' | 'floor';
  price: number;
  unlockLevel: number;
  description: string;
  happinessBonus?: number;
  defaultX?: number; // percentage 0..100 inside room
  defaultY?: number; // percentage 0..100 inside room
  scale?: number;
}

export interface RoomTheme {
  id: string;
  name: string;
  unlockLevel: number;
  description: string;
  defaultWallpaper: string;
  defaultFloor: string;
  accentColor: string;
}

export interface PlacedItem {
  itemId: string;
  x: number; // % 6..94
  y: number; // % 12..94
}

export interface RoomConfig {
  wallpaperId: string;
  floorId: string;
  placed: PlacedItem[];
}

export interface MissionProgress {
  id: string;
  title: string;
  metric:
    | 'feed'
    | 'water'
    | 'bath'
    | 'play'
    | 'sleep'
    | 'pet'
    | 'minigame'
    | 'minigameWin'
    | 'buy'
    | 'care'
    | 'coinsEarned';
  target: number;
  progress: number;
  rewardCoins: number;
  rewardXp: number;
  claimed: boolean;
}

export interface AchievementDef {
  id: string;
  title: string;
  description: string;
  rewardCoins: number;
  target: number;
  statKey:
    | 'totalFeeds'
    | 'totalPets'
    | 'totalBaths'
    | 'totalPlays'
    | 'totalSleeps'
    | 'totalCares'
    | 'totalGamesPlayed'
    | 'totalGamesWon'
    | 'totalCoinsEarned'
    | 'ownedItems'
    | 'loginStreak'
    | 'level';
}

export interface LifetimeCounters {
  totalFeeds: number;
  totalWaters: number;
  totalPets: number;
  totalBaths: number;
  totalPlays: number;
  totalSleeps: number;
  totalCares: number;
  totalGamesPlayed: number;
  totalGamesWon: number;
  totalCoinsEarned: number;
  foodsTried: string[];
}

export interface EquippedAccessories {
  bow: string | null;
  hat: string | null;
  glasses: string | null;
  necklace: string | null;
  clothes: string | null;
}

export interface GameSettings {
  sfxEnabled: boolean;
  musicEnabled: boolean;
  petName: string;
}

export interface SaveState {
  version: number;
  lastSavedAt: number;
  coins: number;
  level: number;
  xp: number;
  stats: PetStats;
  isSleeping: boolean;
  foodInventory: Record<string, number>;
  ownedItems: string[];
  equipped: EquippedAccessories;
  activeToyId: string | null;
  activeRoomId: string;
  rooms: Record<string, RoomConfig>;
  highScores: Record<MiniGameId, Record<Difficulty, number>>;
  dailyDate: string;
  dailyMissions: MissionProgress[];
  weeklyKey: string;
  weeklyMissions: MissionProgress[];
  lastLoginDate: string;
  loginStreak: number;
  dailyRewardClaimedDate: string;
  achievementsClaimed: string[];
  counters: LifetimeCounters;
  settings: GameSettings;
}

export interface ToastMessage {
  id: string;
  text: string;
  tone: 'info' | 'success' | 'reward' | 'warn';
}
