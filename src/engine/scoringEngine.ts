import type { Outcome, Rarity, Scenario, SpecialRound } from '../types/game';

export const MAX_SCORE = 999999;
export const MIN_SCORE = 0;

export const SURVIVAL_BONUS = 25;
export const STREAK_BONUS_PER_STEP = 15;
export const MAX_STREAK_BONUS = 150;

export const RARITY_BONUS: Record<Rarity, number> = {
  common: 0,
  uncommon: 15,
  rare: 40,
  legendary: 120,
};

export const RARITY_LABEL: Record<Rarity, string> = {
  common: 'Common',
  uncommon: 'Uncommon',
  rare: 'Rare',
  legendary: 'Legendary',
};

const GOOD_CATEGORIES = new Set<string>(['lucky-escape', 'unexpected-reward', 'legendary']);

/** Whether a category is generally favourable (used for UI tinting). */
export function isGoodCategory(category: Outcome['category']): boolean {
  return GOOD_CATEGORIES.has(category);
}

/**
 * An outcome counts toward the streak only when it is genuinely good news.
 * The score sign is the source of truth so trick outcomes stay honest.
 */
export function isGoodOutcome(outcome: Outcome): boolean {
  return outcome.scoreChange > 0;
}

export function rarityOf(outcome: Outcome, scenario: Scenario): Rarity {
  return outcome.rarity ?? scenario.rarity;
}

export interface ScoreInput {
  outcome: Outcome;
  scenario: Scenario;
  special: SpecialRound;
  /** Streak before this round is applied, so the bonus rewards the run so far. */
  streakBefore: number;
}

/**
 * Base points + survival bonus + capped streak bonus + rarity bonus,
 * then the round multiplier (double-or-nothing) is applied last.
 */
export function computeScoreDelta(input: ScoreInput): number {
  const { outcome, scenario, special, streakBefore } = input;
  const good = isGoodOutcome(outcome);

  let subtotal = outcome.scoreChange;

  if (good) {
    subtotal += SURVIVAL_BONUS;
    const streakBonus = Math.min(
      Math.max(streakBefore, 0) * STREAK_BONUS_PER_STEP,
      MAX_STREAK_BONUS,
    );
    subtotal += streakBonus;
    subtotal += RARITY_BONUS[rarityOf(outcome, scenario)];
  }

  const multiplied = Math.round(subtotal * special.multiplier);
  return clamp(multiplied, -MAX_SCORE, MAX_SCORE);
}

export function clampScore(value: number): number {
  if (!Number.isFinite(value)) return MIN_SCORE;
  return Math.min(Math.max(Math.round(value), MIN_SCORE), MAX_SCORE);
}

export function applyScore(current: number, delta: number): number {
  if (!Number.isFinite(current)) return MIN_SCORE;
  return clampScore(current + (Number.isFinite(delta) ? delta : 0));
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), max);
}
