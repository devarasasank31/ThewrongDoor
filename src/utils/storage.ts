import { ACHIEVEMENT_IDS } from '../data/achievements';
import { emptyCategoryCounts } from '../engine/gameEngine';
import type { LifetimeStats, OutcomeCategory } from '../types/game';

export const STORAGE_KEY = 'the-wrong-door:stats';
export const STORAGE_VERSION = 1;

const CATEGORY_KEYS = Object.keys(emptyCategoryCounts()) as OutcomeCategory[];
const MAX_ACHIEVEMENTS = 200;

export function defaultStats(): LifetimeStats {
  return {
    version: STORAGE_VERSION,
    bestScore: 0,
    totalGames: 0,
    totalRounds: 0,
    totalDoors: 0,
    bestStreak: 0,
    outcomes: emptyCategoryCounts(),
    achievements: [],
    soundEnabled: false,
  };
}

function toCount(value: unknown, fallback = 0): number {
  if (typeof value !== 'number' || !Number.isFinite(value) || value < 0) return fallback;
  return Math.min(Math.floor(value), 10_000_000);
}

function toFlag(value: unknown, fallback: boolean): boolean {
  return typeof value === 'boolean' ? value : fallback;
}

function sanitizeOutcomes(raw: unknown): Record<OutcomeCategory, number> {
  const result = emptyCategoryCounts();
  if (raw === null || typeof raw !== 'object') return result;
  const record = raw as Record<string, unknown>;
  for (const key of CATEGORY_KEYS) {
    result[key] = toCount(record[key], 0);
  }
  return result;
}

function sanitizeAchievements(raw: unknown): string[] {
  if (!Array.isArray(raw)) return [];
  const known = new Set(ACHIEVEMENT_IDS);
  const seen = new Set<string>();
  const result: string[] = [];
  for (const entry of raw) {
    if (typeof entry !== 'string' || !known.has(entry) || seen.has(entry)) continue;
    seen.add(entry);
    result.push(entry);
    if (result.length >= MAX_ACHIEVEMENTS) break;
  }
  return result;
}

/**
 * Coerces arbitrary persisted data into a valid LifetimeStats. Anything
 * malformed falls back to a safe default instead of throwing.
 */
export function sanitizeStats(raw: unknown): LifetimeStats {
  if (raw === null || typeof raw !== 'object' || Array.isArray(raw)) return defaultStats();
  const record = raw as Record<string, unknown>;
  const fallback = defaultStats();
  return {
    version: STORAGE_VERSION,
    bestScore: toCount(record.bestScore, fallback.bestScore),
    totalGames: toCount(record.totalGames, fallback.totalGames),
    totalRounds: toCount(record.totalRounds, fallback.totalRounds),
    totalDoors: toCount(record.totalDoors, fallback.totalDoors),
    bestStreak: toCount(record.bestStreak, fallback.bestStreak),
    outcomes: sanitizeOutcomes(record.outcomes),
    achievements: sanitizeAchievements(record.achievements),
    soundEnabled: toFlag(record.soundEnabled, false),
  };
}

function getStorage(): Storage | null {
  try {
    if (typeof window === 'undefined') return null;
    return window.localStorage ?? null;
  } catch {
    // Storage can throw in private browsing or when blocked by policy.
    return null;
  }
}

export function loadStats(): LifetimeStats {
  const storage = getStorage();
  if (!storage) return defaultStats();
  try {
    const raw = storage.getItem(STORAGE_KEY);
    if (raw === null) return defaultStats();
    return sanitizeStats(JSON.parse(raw));
  } catch {
    return defaultStats();
  }
}

export function saveStats(stats: LifetimeStats): boolean {
  const storage = getStorage();
  if (!storage) return false;
  try {
    storage.setItem(STORAGE_KEY, JSON.stringify(sanitizeStats(stats)));
    return true;
  } catch {
    return false;
  }
}

export function clearStats(): void {
  const storage = getStorage();
  try {
    storage?.removeItem(STORAGE_KEY);
  } catch {
    /* ignore */
  }
}

/** Folds a finished run into lifetime totals. */
export function recordRun(
  current: LifetimeStats,
  input: {
    score: number;
    rounds: number;
    doors: number;
    bestStreak: number;
    outcomes: Record<OutcomeCategory, number>;
    achievements: string[];
  },
): LifetimeStats {
  const outcomes = emptyCategoryCounts();
  for (const key of CATEGORY_KEYS) {
    outcomes[key] = current.outcomes[key] + (input.outcomes[key] ?? 0);
  }

  const achievements = sanitizeAchievements([...current.achievements, ...input.achievements]);

  return sanitizeStats({
    ...current,
    version: STORAGE_VERSION,
    bestScore: Math.max(current.bestScore, input.score),
    totalGames: current.totalGames + 1,
    totalRounds: current.totalRounds + input.rounds,
    totalDoors: current.totalDoors + input.doors,
    bestStreak: Math.max(current.bestStreak, input.bestStreak),
    outcomes,
    achievements,
  });
}

/** The lifetime category the player has seen the most. */
export function mostCommonOutcome(stats: LifetimeStats): OutcomeCategory | null {
  let best: OutcomeCategory | null = null;
  let bestCount = 0;
  for (const key of CATEGORY_KEYS) {
    if (stats.outcomes[key] > bestCount) {
      bestCount = stats.outcomes[key];
      best = key;
    }
  }
  return best;
}
