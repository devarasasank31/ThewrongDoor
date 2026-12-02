import { SCENARIOS, LUCKY_POOL, TRAP_POOL } from '../data/scenarios';
import { SECRET_SCENARIO } from '../data/secretScenario';
import type {
  Difficulty,
  Outcome,
  Rarity,
  Round,
  Scenario,
  Side,
  SpecialRound,
  SpecialRoundType,
} from '../types/game';

/** Injectable RNG so tests can make "random" behaviour deterministic. */
export type Rng = () => number;

export const defaultRng: Rng = () => Math.random();

export const MAX_ROUNDS = 20;
export const STARTING_LIVES = 3;
export const MAX_LIVES = 3;

const DIFFICULTY_RANK: Record<Difficulty, number> = {
  easy: 0,
  medium: 1,
  hard: 2,
  chaotic: 3,
};

const RARITY_WEIGHT: Record<Rarity, number> = {
  common: 10,
  uncommon: 6,
  rare: 3,
  legendary: 1,
};

/**
 * Which difficulty ranks each round tier may draw from. Ranges are inclusive
 * and expressed as `DIFFICULTY_RANK` values, so every tier keeps a wide enough
 * pool to avoid repeats while still ramping up.
 */
const POOL_RANK_RANGE: Record<Difficulty, readonly [number, number]> = {
  easy: [0, 1],
  medium: [0, 2],
  hard: [1, 3],
  chaotic: [2, 3],
};

/** Difficulty tier expected for a given round number. */
export function difficultyForRound(round: number): Difficulty {
  if (round <= 3) return 'easy';
  if (round <= 7) return 'medium';
  if (round <= 12) return 'hard';
  return 'chaotic';
}

/** Score used to decide which side of a scenario is currently the better bet. */
export function outcomeQuality(outcome: Outcome): number {
  return outcome.scoreChange + outcome.lifeDelta * 120;
}

/**
 * Rounds narrow the pool to the difficulty tiers they are allowed to use.
 * Falls back to the whole pool if a filter ever empties it.
 */
export function eligiblePool(round: number, pool: Scenario[] = SCENARIOS): Scenario[] {
  const [minRank, maxRank] = POOL_RANK_RANGE[difficultyForRound(round)];
  const narrowed = pool.filter((s) => {
    const rank = DIFFICULTY_RANK[s.difficulty];
    return rank >= minRank && rank <= maxRank;
  });
  return narrowed.length > 0 ? narrowed : pool;
}

function weightedPick(candidates: Scenario[], rng: Rng): Scenario {
  const total = candidates.reduce((sum, s) => sum + RARITY_WEIGHT[s.rarity], 0);
  let roll = rng() * total;
  for (const candidate of candidates) {
    roll -= RARITY_WEIGHT[candidate.rarity];
    if (roll <= 0) return candidate;
  }
  return candidates[candidates.length - 1];
}

/**
 * Picks a scenario while avoiding any id in `recent` (the last few rounds).
 * Falls back to the full candidate list once every option has been used.
 */
export function selectScenario(
  recent: readonly string[],
  round: number,
  rng: Rng = defaultRng,
  pool: Scenario[] = SCENARIOS,
): Scenario {
  const candidates = eligiblePool(round, pool);
  const fresh = candidates.filter((s) => !recent.includes(s.id));
  const source = fresh.length > 0 ? fresh : candidates;
  return weightedPick(source, rng);
}

/** Probability that a round carries a special mechanic. */
export function specialChance(round: number): number {
  if (round < 3) return 0;
  if (round < 6) return 0.18;
  return 0.3;
}

export function rollSpecialType(round: number, rng: Rng = defaultRng): SpecialRoundType {
  if (rng() >= specialChance(round)) return 'normal';
  const pool: SpecialRoundType[] = ['mystery', 'lucky', 'trap', 'double-or-nothing'];
  return pool[Math.floor(rng() * pool.length)];
}

function sideOfBetter(scenario: Scenario): Side {
  return outcomeQuality(scenario.left) >= outcomeQuality(scenario.right) ? 'left' : 'right';
}

function sideOfWorse(scenario: Scenario): Side {
  return sideOfBetter(scenario) === 'left' ? 'right' : 'left';
}

function pick<T>(items: T[], rng: Rng): T {
  return items[Math.floor(rng() * items.length) % items.length];
}

export interface SpecialApplication {
  scenario: Scenario;
  special: SpecialRound;
}

const NORMAL_SPECIAL: SpecialRound = {
  type: 'normal',
  multiplier: 1,
  label: '',
  description: '',
};

/**
 * Materialises a special round by rewriting the scenario's outcomes.
 * Lucky rounds guarantee at least one good door, trap rounds guarantee at
 * least one disaster, mystery rounds hide one door's copy.
 */
export function applySpecial(
  scenario: Scenario,
  type: SpecialRoundType,
  rng: Rng = defaultRng,
): SpecialApplication {
  if (type === 'normal') {
    return { scenario, special: NORMAL_SPECIAL };
  }

  if (type === 'lucky') {
    const side = sideOfWorse(scenario);
    const replacement = pick(LUCKY_POOL, rng);
    return {
      scenario: swapOutcome(scenario, side, replacement),
      special: {
        type,
        multiplier: 1,
        luckySide: side,
        label: 'LUCKY DOOR',
        description: 'One of these doors is guaranteed to contain something wonderful.',
      },
    };
  }

  if (type === 'trap') {
    const side = sideOfBetter(scenario);
    const replacement = pick(TRAP_POOL, rng);
    return {
      scenario: swapOutcome(scenario, side, replacement),
      special: {
        type,
        multiplier: 1,
        trapSide: side,
        label: 'TRAP DOOR',
        description: 'One of these doors is a guaranteed disaster. Choose wisely-ish.',
      },
    };
  }

  if (type === 'mystery') {
    const side: Side = rng() < 0.5 ? 'left' : 'right';
    return {
      scenario,
      special: {
        type,
        multiplier: 1,
        hiddenSide: side,
        label: 'MYSTERY DOOR',
        description: 'One door refuses to tell you what it is hiding.',
      },
    };
  }

  return {
    scenario,
    special: {
      type: 'double-or-nothing',
      multiplier: 2,
      label: 'DOUBLE OR NOTHING',
      description: 'Points are doubled this round. So are the regrets.',
    },
  };
}

function swapOutcome(scenario: Scenario, side: Side, replacement: Outcome): Scenario {
  return side === 'left' ? { ...scenario, left: replacement } : { ...scenario, right: replacement };
}

/** How likely the hidden third door is to appear once the run gets deep. */
export function secretScenarioChance(round: number): number {
  if (round < 10) return 0;
  return 0.1;
}

/** Builds the next round: scenario choice, repeat avoidance and special rules. */
export function buildRound(
  number: number,
  history: readonly string[],
  rng: Rng = defaultRng,
): Round {
  if (number >= 10 && rng() < secretScenarioChance(number)) {
    const { scenario, special } = applySpecial(SECRET_SCENARIO, rollSpecialType(number, rng), rng);
    return { number, scenario, special };
  }

  const type = rollSpecialType(number, rng);
  const base = selectScenario(history, number, rng);
  const { scenario, special } = applySpecial(base, type, rng);
  return { number, scenario, special };
}

/** Keeps a short memory of recent scenarios for repeat avoidance. */
export function pushHistory(history: readonly string[], id: string, window = 5): string[] {
  const next = [...history, id];
  return next.length > window ? next.slice(next.length - window) : next;
}

export interface HintRead {
  /** Flavour text written by the scenario author. */
  flavour: string;
  /** Engine-derived read on which side is actually the better bet. */
  read: string;
}

/**
 * The one-time hint power-up reads the real outcome values, so the advice is
 * always truthful rather than decorative.
 */
export function describeHint(round: Round): HintRead {
  const leftQuality = outcomeQuality(round.scenario.left);
  const rightQuality = outcomeQuality(round.scenario.right);

  let read: string;
  if (leftQuality > rightQuality + 60) {
    read = 'Your gut insists the LEFT door hides the better prize.';
  } else if (rightQuality > leftQuality + 60) {
    read = 'Your gut insists the RIGHT door hides the better prize.';
  } else if (leftQuality < -50 && rightQuality < -50) {
    read = 'Both doors reek of disaster. Pick your favourite flavour of regret.';
  } else {
    read = 'Both doors feel equally suspicious. This is coin-flip territory.';
  }

  return { flavour: round.scenario.hint ?? 'No particular instinct on this one.', read };
}
