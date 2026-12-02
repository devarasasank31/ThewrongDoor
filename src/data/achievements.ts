import type { AchievementDef } from '../types/game';

/**
 * Achievements are pure predicates over a context snapshot, so the engine can
 * evaluate them after every round without any React involvement.
 */
export const ACHIEVEMENTS: AchievementDef[] = [
  {
    id: 'first-choice',
    name: 'First Choice',
    description: 'Pick your very first door.',
    emoji: '🚪',
    condition: (ctx) => ctx.run.doorsSelected >= 1,
  },
  {
    id: 'lucky-escape',
    name: 'Lucky Escape',
    description: 'Survive a Lucky Escape outcome.',
    emoji: '🍀',
    condition: (ctx) => ctx.run.luckyEscapes >= 1,
  },
  {
    id: 'disaster-magnet',
    name: 'Disaster Magnet',
    description: 'Walk into three disasters in a single run.',
    emoji: '🧲',
    condition: (ctx) => ctx.run.disasters >= 3,
  },
  {
    id: 'five-round-survivor',
    name: 'Five-Round Survivor',
    description: 'Still standing after five rounds.',
    emoji: '🥉',
    condition: (ctx) => ctx.rounds >= 5,
  },
  {
    id: 'ten-round-survivor',
    name: 'Ten-Round Survivor',
    description: 'Still standing after ten rounds.',
    emoji: '🥈',
    condition: (ctx) => ctx.rounds >= 10,
  },
  {
    id: 'marathon-survivor',
    name: 'Maximum Rounds',
    description: 'Survive all twenty rounds.',
    emoji: '🏅',
    condition: (ctx) => ctx.rounds >= 20,
  },
  {
    id: 'risk-taker',
    name: 'Risk Taker',
    description: 'Play a Double-or-Nothing round.',
    emoji: '🎲',
    condition: (ctx) => ctx.run.doubleOrNothingPlayed,
  },
  {
    id: 'legendary-discovery',
    name: 'Legendary Discovery',
    description: 'Trigger a Rare Legendary outcome.',
    emoji: '🐉',
    condition: (ctx) => ctx.run.legendaryHits >= 1,
  },
  {
    id: 'perfect-streak',
    name: 'Perfect Streak',
    description: 'Bank eight good outcomes in a row.',
    emoji: '🔥',
    condition: (ctx) => ctx.bestStreak >= 8,
  },
  {
    id: 'clutch-survivor',
    name: 'Clutch Survivor',
    description: 'Reach round six clinging to your last life.',
    emoji: '💓',
    condition: (ctx) => ctx.lives === 1 && ctx.rounds >= 6,
  },
  {
    id: 'high-roller',
    name: 'High Roller',
    description: 'Finish a run with 2000 points or more.',
    emoji: '💎',
    condition: (ctx) => ctx.score >= 2000,
  },
  {
    id: 'secret-ending',
    name: 'The Real Door',
    description: 'Discover the rare hidden ending.',
    emoji: '🌅',
    condition: (ctx) => ctx.ending === 'secret',
  },
];

export const ACHIEVEMENT_IDS: string[] = ACHIEVEMENTS.map((a) => a.id);

export const ACHIEVEMENT_BY_ID: Record<string, AchievementDef> = Object.fromEntries(
  ACHIEVEMENTS.map((a) => [a.id, a]),
);
