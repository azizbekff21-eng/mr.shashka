import AsyncStorage from '@react-native-async-storage/async-storage';
import type { GameState, GameStats, Settings } from '@/context/GameContext';

const KEYS = {
  settings: 'mr-checkers:settings',
  stats: 'mr-checkers:stats',
  game: 'mr-checkers:game',
} as const;

async function readJson<T>(key: string, fallback: T): Promise<T> {
  try {
    const value = await AsyncStorage.getItem(key);
    return value ? (JSON.parse(value) as T) : fallback;
  } catch {
    return fallback;
  }
}

export function loadSettings() {
  return readJson<Settings | null>(KEYS.settings, null);
}

export function loadStats() {
  return readJson<GameStats | null>(KEYS.stats, null);
}

export function loadSavedGame() {
  return readJson<GameState | null>(KEYS.game, null);
}

export async function saveSettings(settings: Settings) {
  await AsyncStorage.setItem(KEYS.settings, JSON.stringify(settings));
}

export async function saveStats(stats: GameStats) {
  await AsyncStorage.setItem(KEYS.stats, JSON.stringify(stats));
}

export async function saveGame(game: GameState | null) {
  if (!game || game.status === 'finished') {
    await AsyncStorage.removeItem(KEYS.game);
    return;
  }
  await AsyncStorage.setItem(KEYS.game, JSON.stringify(game));
}

export async function clearSavedGame() {
  await AsyncStorage.removeItem(KEYS.game);
}
