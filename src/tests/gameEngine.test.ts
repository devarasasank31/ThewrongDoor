import { describe, expect, it } from 'vitest';
import {
  applyHint,
  chooseDoor,
  continueRun,
  createInitialState,
  emptyRunStats,
  restartRun,
  startRun,
  summariseRun,
  togglePause,
} from '../engine/gameEngine';
import { buildRound, MAX_ROUNDS, STARTING_LIVES } from '../engine/scenarioEngine';
import { SURVIVAL_BONUS } from '../engine/scoringEngine';
import type { GameState, Scenario } from '../types/game';
import { makeOutcome, makeScenario, makeSpecial } from './helpers';

const fixedRng = (value = 0) => () => value;

function playingState(scenario: Scenario, overrides: Partial<GameState> = {}): GameState {
  return {
    ...createInitialState(),
    status: 'playing',
    phase: 'choosing',
    round: { number: 1, scenario, special: makeSpecial() },
    history: [scenario.id],
    ...overrides,
  };
}

describe('starting a run', () => {
  it('begins at round one with three lives and no score', () => {
    const state = startRun(fixedRng(0));
    expect(state.status).toBe('playing');
    expect(state.phase).toBe('choosing');
    expect(state.round?.number).toBe(1);
    expect(state.lives).toBe(STARTING_LIVES);
    expect(state.score).toBe(0);
    expect(state.streak).toBe(0);
    expect(state.hintUsed).toBe(false);
    expect(state.secondChanceAvailable).toBe(true);
    expect(state.ending).toBeNull();
    expect(state.paused).toBe(false);
  });

  it('resets every run statistic on restart', () => {
    const dirty = playingState(makeScenario(), {
      score: 4800,
      lives: 1,
      streak: 9,
      hintUsed: true,
      secondChanceAvailable: false,
      stats: { ...emptyRunStats(), doorsSelected: 12, disasters: 7, bestStreak: 9 },
      history: ['a', 'b'],
    });

    const fresh = restartRun(fixedRng(0));
    expect(fresh.score).toBe(0);
    expect(fresh.lives).toBe(STARTING_LIVES);
    expect(fresh.streak).toBe(0);
    expect(fresh.hintUsed).toBe(false);
    expect(fresh.secondChanceAvailable).toBe(true);
    expect(fresh.stats.doorsSelected).toBe(0);
    expect(fresh.stats.disasters).toBe(0);
    expect(fresh.history).toHaveLength(1);
    expect(dirty.stats.doorsSelected).toBe(12);
  });
});

describe('scoring through choices', () => {
  it('awards base points plus the survival bonus for a good outcome', () => {
    const scenario = makeScenario({
      left: makeOutcome({ scoreChange: 100, category: 'unexpected-reward' }),
    });
    const { state } = chooseDoor(playingState(scenario), 'left');
    expect(state.score).toBe(100 + SURVIVAL_BONUS);
    expect(state.lastResult?.scoreDelta).toBe(100 + SURVIVAL_BONUS);
    expect(state.stats.doorsSelected).toBe(1);
  });

  it('applies a straight penalty for a disaster', () => {
    const scenario = makeScenario({
      left: makeOutcome({ scoreChange: -100, category: 'disaster' }),
    });
    const { state } = chooseDoor(playingState(scenario), 'left');
    expect(state.score).toBe(0);
    expect(state.lastResult?.scoreDelta).toBe(-100);
  });

  it('applies the double-or-nothing multiplier', () => {
    const scenario = makeScenario({
      left: makeOutcome({ scoreChange: 100, category: 'unexpected-reward' }),
    });
    const round = { number: 1, scenario, special: makeSpecial('double-or-nothing', 2) };
    const state = playingState(scenario, { round });
    const { state: next } = chooseDoor(state, 'left');
    expect(next.score).toBe((100 + SURVIVAL_BONUS) * 2);
    expect(next.stats.doubleOrNothingPlayed).toBe(true);
  });

  it('reads the outcome from the chosen side only', () => {
    const scenario = makeScenario();
    const left = chooseDoor(playingState(scenario), 'left').state;
    const right = chooseDoor(playingState(scenario), 'right').state;
    expect(left.lastResult?.side).toBe('left');
    expect(right.lastResult?.side).toBe('right');
    expect(left.score).not.toBe(right.score);
  });
});

describe('lives', () => {
  it('loses a life on a dangerous outcome', () => {
    const scenario = makeScenario({
      left: makeOutcome({ scoreChange: -80, category: 'disaster', lifeDelta: -1 }),
    });
    const { state } = chooseDoor(playingState(scenario), 'left');
    expect(state.lives).toBe(STARTING_LIVES - 1);
    expect(state.lastResult?.lifeDelta).toBe(-1);
    expect(state.status).toBe('playing');
  });

  it('restores a life on a fortunate outcome without exceeding the maximum', () => {
    const scenario = makeScenario({
      left: makeOutcome({
        scoreChange: 60,
        category: 'lucky-escape',
        lifeDelta: 1,
      }),
    });

    const wounded = playingState(scenario, { lives: 1 });
    expect(chooseDoor(wounded, 'left').state.lives).toBe(2);

    const full = playingState(scenario, { lives: STARTING_LIVES });
    expect(chooseDoor(full, 'left').state.lives).toBe(STARTING_LIVES);
  });

  it('ends the run when lives reach zero', () => {
    const scenario = makeScenario({
      left: makeOutcome({ scoreChange: -80, category: 'disaster', lifeDelta: -1 }),
    });
    const { state } = chooseDoor(
      playingState(scenario, { lives: 1, secondChanceAvailable: false }),
      'left',
    );
    expect(state.lives).toBe(0);
    expect(state.status).toBe('over');
    expect(state.ending).toBe('eliminated');
  });

  it('consumes the second chance instead of dying', () => {
    const scenario = makeScenario({
      left: makeOutcome({ scoreChange: -80, category: 'disaster', lifeDelta: -1 }),
    });

    const doomed = chooseDoor(
      playingState(scenario, { lives: 1, secondChanceAvailable: false }),
      'left',
    ).state;
    expect(doomed.lives).toBe(0);
    expect(doomed.status).toBe('over');

    const saved = chooseDoor(
      playingState(scenario, { lives: 1, secondChanceAvailable: true }),
      'left',
    ).state;
    expect(saved.lives).toBe(1);
    expect(saved.status).toBe('playing');
    expect(saved.secondChanceAvailable).toBe(false);
    expect(saved.lastResult?.secondChanceUsed).toBe(true);
    expect(saved.lastResult?.lifeDelta).toBe(0);
  });

  it('still dies once the second chance is spent', () => {
    const scenario = makeScenario({
      left: makeOutcome({ scoreChange: -80, category: 'disaster', lifeDelta: -1 }),
    });
    const { state } = chooseDoor(
      playingState(scenario, { lives: 1, secondChanceAvailable: false }),
      'left',
    );
    expect(state.lives).toBe(0);
    expect(state.status).toBe('over');
    expect(state.lastResult?.secondChanceUsed).toBe(false);
  });
});

describe('streaks', () => {
  it('increments on good outcomes and resets on bad ones', () => {
    const good = makeScenario({
      left: makeOutcome({ scoreChange: 90, category: 'unexpected-reward' }),
    });
    const bad = makeScenario({
      left: makeOutcome({ scoreChange: -90, category: 'disaster' }),
    });

    const afterGood = chooseDoor(playingState(good, { streak: 2 }), 'left').state;
    expect(afterGood.streak).toBe(3);
    expect(afterGood.stats.bestStreak).toBe(3);

    const roundTwo = { number: 2, scenario: bad, special: makeSpecial() };
    const afterBad = chooseDoor({ ...afterGood, phase: 'choosing', round: roundTwo }, 'left')
      .state;
    expect(afterBad.streak).toBe(0);
    expect(afterBad.stats.bestStreak).toBe(3);
  });

  it('carries the streak into the score bonus', () => {
    const good = makeScenario({
      left: makeOutcome({ scoreChange: 100, category: 'unexpected-reward' }),
    });
    const withoutStreak = chooseDoor(playingState(good, { streak: 0 }), 'left').state.score;
    const withStreak = chooseDoor(playingState(good, { streak: 4 }), 'left').state.score;
    expect(withStreak).toBeGreaterThan(withoutStreak);
  });
});

describe('selection lock', () => {
  it('ignores input while the outcome is animating', () => {
    const scenario = makeScenario();
    const state = playingState(scenario, { phase: 'animating' });
    const result = chooseDoor(state, 'left');
    expect(result.state).toBe(state);
    expect(result.unlocks).toEqual([]);
  });

  it('ignores input once the outcome is revealed', () => {
    const scenario = makeScenario();
    const revealed = chooseDoor(playingState(scenario), 'left').state;
    const again = chooseDoor(revealed, 'right');
    expect(again.state).toBe(revealed);
    expect(again.state.stats.doorsSelected).toBe(1);
  });

  it('ignores input while the game is paused or over', () => {
    const scenario = makeScenario();
    const paused = chooseDoor(playingState(scenario, { paused: true }), 'left');
    expect(paused.state.paused).toBe(true);

    const over = chooseDoor(playingState(scenario, { status: 'over' }), 'left');
    expect(over.state.stats.doorsSelected).toBe(0);
  });

  it('toggles the pause flag only while a run is active', () => {
    const state = playingState(makeScenario());
    expect(togglePause(state).paused).toBe(true);
    expect(togglePause({ ...state, status: 'idle' }).paused).toBe(false);
  });
});

describe('round progression', () => {
  it('advances the round only from a revealed outcome', () => {
    const state = playingState(makeScenario());
    expect(continueRun(state)).toBe(state);

    const revealed = chooseDoor(state, 'left').state;
    const next = continueRun(revealed);
    expect(next.round?.number).toBe(2);
    expect(next.phase).toBe('choosing');
    expect(next.lastResult).toBeNull();
  });

  it('never deals the same scenario twice in a row during a run', () => {
    let state = startRun(Math.random);
    const first = state.round;
    if (!first) throw new Error('run should start with a round');
    const seen = [first.scenario.id];

    for (let i = 0; i < 15; i += 1) {
      const picked = chooseDoor(state, i % 2 === 0 ? 'left' : 'right').state;
      if (picked.status === 'over') break;
      state = continueRun(picked);
      const next = state.round;
      if (!next) break;
      seen.push(next.scenario.id);
    }

    for (let i = 1; i < seen.length; i += 1) {
      expect(seen[i]).not.toBe(seen[i - 1]);
    }
    expect(seen.length).toBeGreaterThan(1);
  });

  it('reaches the champion ending when every round is survived', () => {
    const safe = makeScenario({
      left: makeOutcome({ scoreChange: 100, category: 'unexpected-reward' }),
      right: makeOutcome({ scoreChange: 100, category: 'unexpected-reward' }),
    });

    let state = playingState(safe);
    for (let number = 1; number <= MAX_ROUNDS; number += 1) {
      state = { ...state, phase: 'choosing', round: { number, scenario: safe, special: makeSpecial() } };
      state = chooseDoor(state, 'left').state;
      if (state.status === 'over') break;
    }

    expect(state.ending).toBe('champion');
    expect(state.status).toBe('over');
    expect(state.stats.roundsSurvived).toBe(MAX_ROUNDS);
    expect(state.lives).toBe(STARTING_LIVES);
  });
});

describe('endings', () => {
  it('rewards surviving the final round with the champion ending', () => {
    const scenario = makeScenario({
      left: makeOutcome({ scoreChange: 100, category: 'unexpected-reward' }),
    });
    const state = playingState(scenario, {
      round: { number: MAX_ROUNDS, scenario, special: makeSpecial() },
      stats: { ...emptyRunStats(), roundsSurvived: MAX_ROUNDS - 1 },
    });
    const { state: finished } = chooseDoor(state, 'left');
    expect(finished.ending).toBe('champion');
    expect(finished.status).toBe('over');
    expect(finished.stats.roundsSurvived).toBe(MAX_ROUNDS);
  });

  it('ends the run early when the secret outcome is found', () => {
    const scenario = makeScenario({
      left: makeOutcome({
        scoreChange: 1000,
        category: 'legendary',
        ending: 'secret',
        rarity: 'legendary',
      }),
    });
    const { state } = chooseDoor(playingState(scenario), 'left');
    expect(state.ending).toBe('secret');
    expect(state.status).toBe('over');
    expect(state.stats.legendaryHits).toBe(1);
  });
});

describe('hint power-up', () => {
  it('can only be used once and only before choosing', () => {
    const first = applyHint(playingState(makeScenario()));
    expect(first.hintUsed).toBe(true);

    expect(applyHint(first)).toBe(first);

    const revealed = chooseDoor(first, 'left').state;
    expect(applyHint(revealed)).toBe(revealed);

    const spent = playingState(makeScenario(), { hintUsed: true });
    expect(applyHint(spent)).toBe(spent);
  });
});

describe('achievements', () => {
  it('unlocks the first achievement on the first door choice', () => {
    const { unlocks } = chooseDoor(playingState(makeScenario()), 'left', []);
    expect(unlocks.map((unlock) => unlock.id)).toContain('first-choice');
  });

  it('does not re-unlock achievements the player already owns', () => {
    const { unlocks } = chooseDoor(playingState(makeScenario()), 'left', ['first-choice']);
    expect(unlocks.map((unlock) => unlock.id)).not.toContain('first-choice');
  });

  it('unlocks survivor achievements at the right round counts', () => {
    const scenario = makeScenario({
      left: makeOutcome({ scoreChange: 80, category: 'unexpected-reward' }),
    });

    const fourRounds = chooseDoor(playingState(scenario, { stats: { ...emptyRunStats(), roundsSurvived: 4 } }), 'left', []);
    expect(fourRounds.unlocks.map((u) => u.id)).toContain('five-round-survivor');

    const nineRounds = chooseDoor(playingState(scenario, { stats: { ...emptyRunStats(), roundsSurvived: 9 } }), 'left', []);
    expect(nineRounds.unlocks.map((u) => u.id)).toContain('ten-round-survivor');
  });

  it('unlocks the perfect streak achievement at eight in a row', () => {
    const scenario = makeScenario({
      left: makeOutcome({ scoreChange: 80, category: 'unexpected-reward' }),
    });
    const state = playingState(scenario, { streak: 7, stats: { ...emptyRunStats(), bestStreak: 7 } });
    const { unlocks } = chooseDoor(state, 'left');
    expect(unlocks.map((u) => u.id)).toContain('perfect-streak');
  });

  it('unlocks the risk taker achievement on a double-or-nothing round', () => {
    const scenario = makeScenario({
      left: makeOutcome({ scoreChange: 80, category: 'unexpected-reward' }),
    });
    const round = { number: 1, scenario, special: makeSpecial('double-or-nothing', 2) };
    const { unlocks } = chooseDoor(playingState(scenario, { round }), 'left');
    expect(unlocks.map((u) => u.id)).toContain('risk-taker');
  });
});

describe('run summary', () => {
  it('lists only the categories that actually happened, most frequent first', () => {
    const stats = { ...emptyRunStats() };
    stats.outcomes.disaster = 3;
    stats.outcomes.mystery = 1;
    stats.outcomes.legendary = 5;

    const summary = summariseRun(stats);
    expect(summary.map((entry) => entry.category)).toEqual([
      'legendary',
      'disaster',
      'mystery',
    ]);
    expect(summariseRun(emptyRunStats())).toEqual([]);
  });
});

describe('round construction', () => {
  it('produces rounds numbered from one upward', () => {
    const first = buildRound(1, [], fixedRng(0));
    expect(first.number).toBe(1);
  });
});
