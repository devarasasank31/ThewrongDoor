import { describe, expect, it } from 'vitest';
import {
  applyScore,
  clampScore,
  computeScoreDelta,
  isGoodCategory,
  isGoodOutcome,
  MAX_SCORE,
  MAX_STREAK_BONUS,
  RARITY_BONUS,
  STREAK_BONUS_PER_STEP,
  SURVIVAL_BONUS,
} from '../engine/scoringEngine';
import { makeOutcome, makeScenario, makeSpecial, RARITIES } from './helpers';

describe('good outcome detection', () => {
  it('treats positive scores as good and non-positive as not', () => {
    expect(isGoodOutcome(makeOutcome({ scoreChange: 10 }))).toBe(true);
    expect(isGoodOutcome(makeOutcome({ scoreChange: 0 }))).toBe(false);
    expect(isGoodOutcome(makeOutcome({ scoreChange: -10 }))).toBe(false);
  });

  it('classifies the favourable categories', () => {
    expect(isGoodCategory('lucky-escape')).toBe(true);
    expect(isGoodCategory('unexpected-reward')).toBe(true);
    expect(isGoodCategory('legendary')).toBe(true);
    expect(isGoodCategory('disaster')).toBe(false);
    expect(isGoodCategory('trick-question')).toBe(false);
  });
});

describe('score calculation', () => {
  it('adds the survival bonus to good outcomes only', () => {
    const scenario = makeScenario();
    const good = computeScoreDelta({
      outcome: makeOutcome({ scoreChange: 100 }),
      scenario,
      special: makeSpecial(),
      streakBefore: 0,
    });
    expect(good).toBe(100 + SURVIVAL_BONUS);

    const bad = computeScoreDelta({
      outcome: makeOutcome({ scoreChange: -100, category: 'disaster' }),
      scenario,
      special: makeSpecial(),
      streakBefore: 5,
    });
    expect(bad).toBe(-100);
  });

  it('pays a streak bonus that scales with the run so far', () => {
    const scenario = makeScenario();
    const input = {
      outcome: makeOutcome({ scoreChange: 100 }),
      scenario,
      special: makeSpecial(),
    };

    expect(computeScoreDelta({ ...input, streakBefore: 3 })).toBe(
      100 + SURVIVAL_BONUS + 3 * STREAK_BONUS_PER_STEP,
    );
    expect(computeScoreDelta({ ...input, streakBefore: 4 })).toBeGreaterThan(
      computeScoreDelta({ ...input, streakBefore: 3 }),
    );
  });

  it('caps the streak bonus', () => {
    const scenario = makeScenario();
    const delta = computeScoreDelta({
      outcome: makeOutcome({ scoreChange: 100 }),
      scenario,
      special: makeSpecial(),
      streakBefore: 500,
    });
    expect(delta).toBe(100 + SURVIVAL_BONUS + MAX_STREAK_BONUS);
  });

  it('adds rarity bonuses for rarer outcomes', () => {
    const scenario = makeScenario({ rarity: 'common' });
    const legendary = computeScoreDelta({
      outcome: makeOutcome({ scoreChange: 100, rarity: 'legendary' }),
      scenario,
      special: makeSpecial(),
      streakBefore: 0,
    });
    expect(legendary).toBe(100 + SURVIVAL_BONUS + RARITY_BONUS.legendary);

    const common = computeScoreDelta({
      outcome: makeOutcome({ scoreChange: 100, rarity: 'common' }),
      scenario,
      special: makeSpecial(),
      streakBefore: 0,
    });
    expect(common).toBe(100 + SURVIVAL_BONUS);
  });

  it('lets scenario rarity stand in when the outcome has none', () => {
    const scenario = makeScenario({ rarity: 'rare' });
    const delta = computeScoreDelta({
      outcome: makeOutcome({ scoreChange: 100 }),
      scenario,
      special: makeSpecial(),
      streakBefore: 0,
    });
    expect(delta).toBe(100 + SURVIVAL_BONUS + RARITY_BONUS.rare);
  });

  it('honours the double-or-nothing multiplier in both directions', () => {
    const scenario = makeScenario();
    const double = makeSpecial('double-or-nothing', 2);

    const gain = computeScoreDelta({
      outcome: makeOutcome({ scoreChange: 100 }),
      scenario,
      special: double,
      streakBefore: 0,
    });
    expect(gain).toBe((100 + SURVIVAL_BONUS) * 2);

    const loss = computeScoreDelta({
      outcome: makeOutcome({ scoreChange: -100, category: 'disaster' }),
      scenario,
      special: double,
      streakBefore: 0,
    });
    expect(loss).toBe(-200);
  });

  it('prefers an outcome rarity override over the scenario rarity', () => {
    for (const rarity of RARITIES) {
      const delta = computeScoreDelta({
        outcome: makeOutcome({ scoreChange: 100, rarity }),
        scenario: makeScenario({ rarity: 'legendary' }),
        special: makeSpecial(),
        streakBefore: 0,
      });
      expect(delta).toBe(100 + SURVIVAL_BONUS + RARITY_BONUS[rarity]);
    }
  });
});

describe('score clamping', () => {
  it('never lets the score drop below zero', () => {
    expect(applyScore(30, -500)).toBe(0);
    expect(applyScore(0, -1)).toBe(0);
  });

  it('never lets the score exceed the maximum', () => {
    expect(applyScore(MAX_SCORE - 5, 100)).toBe(MAX_SCORE);
    expect(clampScore(MAX_SCORE + 10_000)).toBe(MAX_SCORE);
  });

  it('ignores non-finite input', () => {
    expect(clampScore(Number.NaN)).toBe(0);
    expect(applyScore(Number.NaN, 50)).toBe(0);
    expect(applyScore(100, Number.NaN)).toBe(100);
    expect(applyScore(100, Number.POSITIVE_INFINITY)).toBe(100);
  });

  it('rounds fractional results', () => {
    expect(applyScore(10, 4.6)).toBe(15);
  });
});
