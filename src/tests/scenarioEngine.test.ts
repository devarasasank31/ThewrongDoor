import { describe, expect, it } from 'vitest';
import { SCENARIOS } from '../data/scenarios';
import { SECRET_SCENARIO } from '../data/secretScenario';
import {
  applySpecial,
  buildRound,
  describeHint,
  difficultyForRound,
  eligiblePool,
  MAX_ROUNDS,
  outcomeQuality,
  pushHistory,
  rollSpecialType,
  selectScenario,
  specialChance,
  STARTING_LIVES,
} from '../engine/scenarioEngine';

const fixedRng = (value = 0) => () => value;

describe('scenario content', () => {
  it('ships at least 50 original scenarios', () => {
    expect(SCENARIOS.length).toBeGreaterThanOrEqual(50);
  });

  it('gives every scenario a unique id and complete door copy', () => {
    const ids = SCENARIOS.map((scenario) => scenario.id);
    expect(new Set(ids).size).toBe(ids.length);

    for (const scenario of SCENARIOS) {
      expect(scenario.title.length).toBeGreaterThan(0);
      expect(scenario.setup.length).toBeGreaterThan(0);
      expect(scenario.leftDoor.length).toBeGreaterThan(0);
      expect(scenario.rightDoor.length).toBeGreaterThan(0);
      expect(scenario.left.title.length).toBeGreaterThan(0);
      expect(scenario.right.title.length).toBeGreaterThan(0);
      expect(scenario.left.explanation.length).toBeGreaterThan(0);
      expect(scenario.right.explanation.length).toBeGreaterThan(0);
      expect(Number.isFinite(scenario.left.scoreChange)).toBe(true);
      expect(Number.isFinite(scenario.right.scoreChange)).toBe(true);
    }
  });

  it('does not favour one side as the better door', () => {
    const betterOnLeft = SCENARIOS.filter(
      (scenario) => outcomeQuality(scenario.left) > outcomeQuality(scenario.right),
    ).length;

    const ratio = betterOnLeft / SCENARIOS.length;
    expect(ratio).toBeGreaterThan(0.3);
    expect(ratio).toBeLessThan(0.7);
  });

  it('keeps the secret scenario rare and legendary', () => {
    expect(SECRET_SCENARIO.rarity).toBe('legendary');
    expect(SECRET_SCENARIO.left.ending).toBe('secret');
  });
});

describe('scenario selection', () => {
  it('never repeats the same scenario back to back', () => {
    let history: string[] = [];
    let previous = '';

    for (let round = 1; round <= 60; round += 1) {
      const scenario = selectScenario(history, round, Math.random);
      expect(scenario.id).not.toBe(previous);
      previous = scenario.id;
      history = pushHistory(history, scenario.id);
    }
  });

  it('never repeats with a constant rng either', () => {
    const rng = fixedRng(0);
    let history: string[] = [];
    let previous = '';

    for (let round = 1; round <= 40; round += 1) {
      const scenario = selectScenario(history, round, rng);
      expect(scenario.id).not.toBe(previous);
      previous = scenario.id;
      history = pushHistory(history, scenario.id);
    }
  });

  it('falls back to the full pool once everything recent has been used', () => {
    const allIds = SCENARIOS.map((scenario) => scenario.id);
    const scenario = selectScenario(allIds, 1, fixedRng(0));
    expect(allIds).toContain(scenario.id);
  });
});

describe('difficulty progression', () => {
  it('raises the expected tier as rounds advance', () => {
    expect(difficultyForRound(1)).toBe('easy');
    expect(difficultyForRound(3)).toBe('easy');
    expect(difficultyForRound(4)).toBe('medium');
    expect(difficultyForRound(8)).toBe('hard');
    expect(difficultyForRound(13)).toBe('chaotic');
    expect(difficultyForRound(MAX_ROUNDS)).toBe('chaotic');
  });

  it('keeps early rounds out of the hardest pool', () => {
    const early = eligiblePool(1);
    expect(early.every((scenario) => scenario.difficulty !== 'hard')).toBe(true);
    expect(early.every((scenario) => scenario.difficulty !== 'chaotic')).toBe(true);
  });

  it('drops the easiest scenarios once the run is deep', () => {
    const deep = eligiblePool(10);
    expect(deep.every((scenario) => scenario.difficulty !== 'easy')).toBe(true);

    const final = eligiblePool(16);
    expect(final.every((scenario) => scenario.difficulty === 'hard')).toBe(true);
  });

  it('always returns a usable pool', () => {
    for (let round = 1; round <= MAX_ROUNDS; round += 1) {
      expect(eligiblePool(round).length).toBeGreaterThan(0);
    }
  });
});

describe('special rounds', () => {
  it('never triggers before round three', () => {
    expect(specialChance(1)).toBe(0);
    expect(specialChance(2)).toBe(0);
    expect(rollSpecialType(1, fixedRng(0))).toBe('normal');
    expect(rollSpecialType(2, fixedRng(0))).toBe('normal');
  });

  it('increases the special round chance as rounds advance', () => {
    expect(specialChance(4)).toBeLessThan(specialChance(10));
    expect(specialChance(10)).toBeLessThanOrEqual(0.3);
  });

  it('guarantees at least one good door on a lucky round', () => {
    for (const scenario of SCENARIOS.slice(0, 20)) {
      const applied = applySpecial(scenario, 'lucky', fixedRng(0.42));
      const qualities = [applied.scenario.left, applied.scenario.right].map(outcomeQuality);
      expect(Math.max(...qualities)).toBeGreaterThan(0);
      expect(applied.special.luckySide).toBeDefined();
      expect(applied.special.type).toBe('lucky');
    }
  });

  it('guarantees at least one disaster on a trap round', () => {
    for (const scenario of SCENARIOS.slice(0, 20)) {
      const applied = applySpecial(scenario, 'trap', fixedRng(0.42));
      const hasDisaster =
        applied.scenario.left.category === 'disaster' ||
        applied.scenario.right.category === 'disaster';
      expect(hasDisaster).toBe(true);
      expect(applied.special.trapSide).toBeDefined();
    }
  });

  it('hides exactly one door on a mystery round', () => {
    const applied = applySpecial(SCENARIOS[0], 'mystery', fixedRng(0.9));
    expect(applied.special.hiddenSide === 'left' || applied.special.hiddenSide === 'right').toBe(
      true,
    );
    expect(applied.special.multiplier).toBe(1);
  });

  it('doubles the multiplier on double-or-nothing', () => {
    const applied = applySpecial(SCENARIOS[0], 'double-or-nothing', fixedRng(0.5));
    expect(applied.special.multiplier).toBe(2);
    expect(applied.scenario).toBe(SCENARIOS[0]);
  });

  it('leaves the scenario untouched on normal rounds', () => {
    const applied = applySpecial(SCENARIOS[0], 'normal');
    expect(applied.scenario).toBe(SCENARIOS[0]);
    expect(applied.special.multiplier).toBe(1);
    expect(applied.special.type).toBe('normal');
  });
});

describe('buildRound', () => {
  it('produces a numbered round with a scenario from the pool', () => {
    const round = buildRound(1, [], fixedRng(0));
    expect(round.number).toBe(1);
    expect(SCENARIOS.map((s) => s.id)).toContain(round.scenario.id);
    expect(round.special.multiplier).toBeGreaterThanOrEqual(1);
  });

  it('never deals the same scenario twice in a row across a full run', () => {
    let history: string[] = [];
    let previous = '';

    for (let number = 1; number <= MAX_ROUNDS; number += 1) {
      const round = buildRound(number, history, Math.random);
      expect(round.scenario.id).not.toBe(previous);
      previous = round.scenario.id;
      history = pushHistory(history, round.scenario.id);
    }
  });
});

describe('hint engine', () => {
  it('points at the clearly better door', () => {
    const round = buildRound(1, [], fixedRng(0));
    const hint = describeHint(round);
    const leftBetter =
      outcomeQuality(round.scenario.left) > outcomeQuality(round.scenario.right) + 60;
    const rightBetter =
      outcomeQuality(round.scenario.right) > outcomeQuality(round.scenario.left) + 60;

    if (leftBetter) expect(hint.read).toContain('LEFT');
    else if (rightBetter) expect(hint.read).toContain('RIGHT');
    else expect(hint.read.length).toBeGreaterThan(0);

    expect(hint.flavour.length).toBeGreaterThan(0);
  });

  it('always produces readable copy', () => {
    for (const scenario of SCENARIOS) {
      const hint = describeHint({
        number: 1,
        scenario,
        special: { type: 'normal', multiplier: 1, label: '', description: '' },
      });
      expect(hint.read.length).toBeGreaterThan(0);
      expect(hint.flavour.length).toBeGreaterThan(0);
    }
  });
});

describe('run constants', () => {
  it('starts the player with three lives and a twenty round goal', () => {
    expect(STARTING_LIVES).toBe(3);
    expect(MAX_ROUNDS).toBe(20);
  });

  it('trims history to the configured window', () => {
    const history = pushHistory(['a', 'b', 'c', 'd', 'e'], 'f');
    expect(history).toEqual(['b', 'c', 'd', 'e', 'f']);
    expect(pushHistory([], 'a')).toEqual(['a']);
  });
});
