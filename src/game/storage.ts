import { createDailyMissions, createWeeklyMissions } from './catalog';
import type { PetMood, PetStats, SaveState } from './types';

export const SAVE_KEY = 'mimi-world-save-v1';
export const SAVE_VERSION = 1;

export function getDateKey(date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function getWeekKey(date = new Date()): string {
  const copy = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  const day = (copy.getDay() + 6) % 7;
  copy.setDate(copy.getDate() - day);
  return getDateKey(copy);
}

export function xpForLevel(level: number): number {
  return 80 + (level - 1) * 45;
}

export function clampStat(value: number): number {
  return Math.max(0, Math.min(100, Math.round(value)));
}

export function getGrowthStage(level: number): string {
  if (level >= 10) return 'Royal Cat';
  if (level >= 6) return 'Grown Kitty';
  if (level >= 3) return 'Playful Kitten';
  return 'Little Kitten';
}

export function computePetMood(stats: PetStats, isSleeping: boolean): PetMood {
  if (stats.health < 45) return 'unwell';
  if (isSleeping || stats.energy < 24) return 'tired';
  const avg = (stats.hunger + stats.thirst + stats.happiness + stats.cleanliness) / 4;
  if (stats.hunger < 25 || stats.thirst < 25 || stats.happiness < 28 || stats.cleanliness < 25 || avg < 40) {
    return 'sad';
  }
  if (avg >= 62 && stats.health >= 65) return 'happy';
  return 'neutral';
}

export function createInitialSave(): SaveState {
  const today = getDateKey();
  const week = getWeekKey();
  return {
    version: SAVE_VERSION,
    lastSavedAt: Date.now(),
    coins: 260,
    level: 1,
    xp: 0,
    stats: {
      hunger: 78,
      thirst: 74,
      happiness: 84,
      energy: 88,
      cleanliness: 82,
      health: 95,
    },
    isSleeping: false,
    foodInventory: {
      'cat-kibble': 4,
      'fresh-milk': 3,
      'salmon-fillet': 1,
      'honey-biscuit': 1,
    },
    ownedItems: [
      'bed-basket',
      'carpet-cream',
      'win-garden',
      'wall-cream',
      'floor-oak',
      'toy-yarn',
      'bow-pink',
    ],
    equipped: {
      bow: 'bow-pink',
      hat: null,
      glasses: null,
      necklace: null,
      clothes: null,
    },
    activeToyId: 'toy-yarn',
    activeRoomId: 'bedroom',
    rooms: {
      bedroom: {
        wallpaperId: 'wall-cream',
        floorId: 'floor-oak',
        placed: [
          { itemId: 'win-garden', x: 50, y: 31 },
          { itemId: 'carpet-cream', x: 50, y: 84 },
          { itemId: 'bed-basket', x: 20, y: 76 },
          { itemId: 'toy-yarn', x: 74, y: 85 },
        ],
      },
      living: {
        wallpaperId: 'wall-mint',
        floorId: 'floor-birch',
        placed: [
          { itemId: 'win-garden', x: 50, y: 31 },
          { itemId: 'carpet-cream', x: 50, y: 84 },
          { itemId: 'bed-basket', x: 20, y: 76 },
          { itemId: 'toy-yarn', x: 74, y: 85 },
        ],
      },
      garden: {
        wallpaperId: 'wall-lavender',
        floorId: 'floor-checker',
        placed: [
          { itemId: 'win-garden', x: 50, y: 31 },
          { itemId: 'carpet-cream', x: 50, y: 84 },
          { itemId: 'bed-basket', x: 20, y: 76 },
          { itemId: 'toy-yarn', x: 74, y: 85 },
        ],
      },
    },
    highScores: {
      'fish-catcher': { easy: 0, normal: 0, hard: 0 },
      'memory-match': { easy: 0, normal: 0, hard: 0 },
      'color-puzzle': { easy: 0, normal: 0, hard: 0 },
      'ball-catch': { easy: 0, normal: 0, hard: 0 },
      'treasure-hunt': { easy: 0, normal: 0, hard: 0 },
    },
    dailyDate: today,
    dailyMissions: createDailyMissions(today),
    weeklyKey: week,
    weeklyMissions: createWeeklyMissions(week),
    lastLoginDate: today,
    loginStreak: 1,
    dailyRewardClaimedDate: '',
    achievementsClaimed: [],
    counters: {
      totalFeeds: 0,
      totalWaters: 0,
      totalPets: 0,
      totalBaths: 0,
      totalPlays: 0,
      totalSleeps: 0,
      totalCares: 0,
      totalGamesPlayed: 0,
      totalGamesWon: 0,
      totalCoinsEarned: 0,
      foodsTried: [],
    },
    settings: {
      sfxEnabled: true,
      musicEnabled: false,
      petName: 'Mimi',
    },
  };
}

export function applyElapsedDecay(save: SaveState, minutesElapsed: number): SaveState {
  // Cap offline decay so coming back after a long break keeps Mimi needy yet forgiving
  const capped = Math.min(Math.max(minutesElapsed, 0), 360);
  if (capped < 0.05) return save;

  const s = { ...save.stats };
  if (save.isSleeping) {
    s.energy = clampStat(s.energy + capped * 4.5);
    s.hunger = clampStat(s.hunger - capped * 0.25);
    s.thirst = clampStat(s.thirst - capped * 0.25);
    s.health = clampStat(s.health + capped * 0.35);
  } else {
    s.hunger = clampStat(s.hunger - capped * 0.45);
    s.thirst = clampStat(s.thirst - capped * 0.55);
    s.cleanliness = clampStat(s.cleanliness - capped * 0.35);
    s.energy = clampStat(s.energy - capped * 0.38);
    s.happiness = clampStat(s.happiness - capped * 0.42);
  }

  const lowCount = [s.hunger, s.thirst, s.cleanliness, s.energy, s.happiness].filter((v) => v < 25).length;
  if (lowCount > 0) {
    s.health = clampStat(s.health - capped * 0.22 * lowCount);
  } else if (s.hunger > 50 && s.thirst > 50 && s.cleanliness > 50) {
    s.health = clampStat(s.health + capped * 0.12);
  }

  return {
    ...save,
    stats: s,
    isSleeping: save.isSleeping && s.energy < 99,
    lastSavedAt: Date.now(),
  };
}

export function refreshCalendarState(save: SaveState): SaveState {
  const today = getDateKey();
  const week = getWeekKey();
  let next = { ...save };

  if (next.dailyDate !== today) {
    next.dailyDate = today;
    next.dailyMissions = createDailyMissions(today);
  }
  if (next.weeklyKey !== week) {
    next.weeklyKey = week;
    next.weeklyMissions = createWeeklyMissions(week);
  }
  if (next.lastLoginDate !== today) {
    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);
    const isConsecutive = next.lastLoginDate === getDateKey(yesterday);
    next.loginStreak = isConsecutive ? (next.loginStreak % 7) + 1 : 1;
    next.lastLoginDate = today;
  }

  return next;
}

export function loadSave(): SaveState {
  try {
    const raw = window.localStorage.getItem(SAVE_KEY);
    if (!raw) return createInitialSave();
    const parsed = JSON.parse(raw) as Partial<SaveState>;
    const base = createInitialSave();
    const merged: SaveState = {
      ...base,
      ...parsed,
      stats: { ...base.stats, ...(parsed.stats ?? {}) },
      foodInventory: { ...(parsed.foodInventory ?? base.foodInventory) },
      ownedItems: Array.isArray(parsed.ownedItems)
        ? Array.from(new Set([...base.ownedItems.slice(0, 6), ...parsed.ownedItems]))
        : base.ownedItems,
      equipped: { ...base.equipped, ...(parsed.equipped ?? {}) },
      rooms: { ...base.rooms, ...(parsed.rooms ?? {}) },
      highScores: { ...base.highScores, ...(parsed.highScores ?? {}) },
      counters: { ...base.counters, ...(parsed.counters ?? {}) },
      settings: { ...base.settings, ...(parsed.settings ?? {}) },
    };
    const minutesAway = (Date.now() - (merged.lastSavedAt || Date.now())) / 60000;
    return refreshCalendarState(applyElapsedDecay(merged, minutesAway));
  } catch {
    return createInitialSave();
  }
}

export function persistSave(save: SaveState): void {
  try {
    const payload = { ...save, lastSavedAt: Date.now() };
    window.localStorage.setItem(SAVE_KEY, JSON.stringify(payload));
  } catch {
    // Ignore storage quota errors cleanly
  }
}
