import { beforeEach, describe, expect, it } from 'vitest';
import {
  clearStats,
  defaultStats,
  loadStats,
  mostCommonOutcome,
  recordRun,
  saveStats,
  sanitizeStats,
  STORAGE_KEY,
  STORAGE_VERSION,
} from '../utils/storage';
import { emptyCategoryCounts } from '../engine/gameEngine';

function writeRaw(value: unknown): void {
  window.localStorage.setItem(
    STORAGE_KEY,
    typeof value === 'string' ? value : JSON.stringify(value),
  );
}

describe('default stats', () => {
  it('starts empty with sound muted', () => {
    const stats = defaultStats();
    expect(stats.version).toBe(STORAGE_VERSION);
    expect(stats.bestScore).toBe(0);
    expect(stats.totalGames).toBe(0);
    expect(stats.totalRounds).toBe(0);
    expect(stats.totalDoors).toBe(0);
    expect(stats.bestStreak).toBe(0);
    expect(stats.achievements).toEqual([]);
    expect(stats.soundEnabled).toBe(false);
    expect(stats.outcomes).toEqual(emptyCategoryCounts());
  });
});

describe('loading stats', () => {
  it('returns defaults when nothing is stored', () => {
    expect(loadStats()).toEqual(defaultStats());
  });

  it('round-trips saved stats', () => {
    const stats = {
      ...defaultStats(),
      bestScore: 1500,
      totalGames: 4,
      totalRounds: 27,
      totalDoors: 31,
      bestStreak: 9,
      achievements: ['first-choice', 'lucky-escape'],
      soundEnabled: true,
      outcomes: { ...emptyCategoryCounts(), disaster: 12 },
    };

    saveStats(stats);
    expect(loadStats()).toEqual({ ...stats, version: STORAGE_VERSION });
  });

  it('recovers from corrupted JSON', () => {
    writeRaw('{ this is not json');
    const stats = loadStats();
    expect(stats).toEqual(defaultStats());
  });

  it('recovers from a non-object payload', () => {
    writeRaw('"just a string"');
    expect(loadStats()).toEqual(defaultStats());

    writeRaw('[1,2,3]');
    expect(loadStats()).toEqual(defaultStats());

    writeRaw('null');
    expect(loadStats()).toEqual(defaultStats());
  });

  it('coerces malformed fields instead of throwing', () => {
    writeRaw({
      bestScore: 'lots',
      totalGames: -5,
      totalRounds: Number.NaN,
      totalDoors: 3.9,
      bestStreak: null,
      outcomes: 'nope',
      achievements: { not: 'an array' },
      soundEnabled: 'yes please',
    });

    const stats = loadStats();
    expect(stats.bestScore).toBe(0);
    expect(stats.totalGames).toBe(0);
    expect(stats.totalRounds).toBe(0);
    expect(stats.totalDoors).toBe(3);
    expect(stats.bestStreak).toBe(0);
    expect(stats.outcomes).toEqual(emptyCategoryCounts());
    expect(stats.achievements).toEqual([]);
    expect(stats.soundEnabled).toBe(false);
  });

  it('drops unknown achievement ids and duplicates', () => {
    writeRaw({
      ...defaultStats(),
      achievements: ['first-choice', 'first-choice', 'made-up-achievement', 42, null],
    });
    expect(loadStats().achievements).toEqual(['first-choice']);
  });

  it('clamps absurd counters', () => {
    writeRaw({ ...defaultStats(), bestScore: 1e12 });
    expect(loadStats().bestScore).toBe(10_000_000);
  });

  it('survives a storage that throws', () => {
    const original = window.localStorage;
    try {
      Object.defineProperty(window, 'localStorage', {
        configurable: true,
        get() {
          throw new Error('blocked');
        },
      });
      expect(loadStats()).toEqual(defaultStats());
      expect(saveStats(defaultStats())).toBe(false);
    } finally {
      Object.defineProperty(window, 'localStorage', {
        configurable: true,
        value: original,
      });
    }
  });
});

describe('sanitizeStats', () => {
  it('never throws on hostile input', () => {
    const hostile = [
      undefined,
      null,
      0,
      'text',
      [],
      { outcomes: { disaster: -3, legend: 5 } },
      { achievements: 'first-choice' },
    ];

    for (const input of hostile) {
      const stats = sanitizeStats(input);
      expect(stats.outcomes.disaster).toBeGreaterThanOrEqual(0);
      expect(Array.isArray(stats.achievements)).toBe(true);
      expect(typeof stats.soundEnabled).toBe('boolean');
    }
  });
});

describe('recording a run', () => {
  beforeEach(() => {
    clearStats();
  });

  it('accumulates lifetime totals across runs', () => {
    const first = recordRun(defaultStats(), {
      score: 500,
      rounds: 6,
      doors: 7,
      bestStreak: 4,
      outcomes: { ...emptyCategoryCounts(), disaster: 3, mystery: 2 },
      achievements: ['first-choice'],
    });

    const second = recordRun(first, {
      score: 1200,
      rounds: 9,
      doors: 10,
      bestStreak: 7,
      outcomes: { ...emptyCategoryCounts(), legendary: 1 },
      achievements: ['first-choice', 'legendary-discovery'],
    });

    expect(second.totalGames).toBe(2);
    expect(second.totalRounds).toBe(15);
    expect(second.totalDoors).toBe(17);
    expect(second.bestScore).toBe(1200);
    expect(second.bestStreak).toBe(7);
    expect(second.outcomes.disaster).toBe(3);
    expect(second.outcomes.mystery).toBe(2);
    expect(second.outcomes.legendary).toBe(1);
    expect(second.achievements).toEqual(['first-choice', 'legendary-discovery']);
  });

  it('keeps the highest score rather than the latest', () => {
    const high = recordRun(defaultStats(), {
      score: 3000,
      rounds: 20,
      doors: 20,
      bestStreak: 12,
      outcomes: emptyCategoryCounts(),
      achievements: [],
    });
    const low = recordRun(high, {
      score: 100,
      rounds: 1,
      doors: 1,
      bestStreak: 1,
      outcomes: emptyCategoryCounts(),
      achievements: [],
    });
    expect(low.bestScore).toBe(3000);
    expect(low.totalGames).toBe(2);
  });

  it('reports the most common lifetime outcome', () => {
    expect(mostCommonOutcome(defaultStats())).toBeNull();

    const stats = recordRun(defaultStats(), {
      score: 10,
      rounds: 1,
      doors: 1,
      bestStreak: 1,
      outcomes: { ...emptyCategoryCounts(), disaster: 4, 'funny-surprise': 9 },
      achievements: [],
    });
    expect(mostCommonOutcome(stats)).toBe('funny-surprise');
  });
});
