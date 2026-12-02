import { ACHIEVEMENTS } from '../data/achievements';
import type {
  AchievementContext,
  AchievementDef,
  AchievementUnlock,
  EndingType,
  GameState,
  LifetimeStats,
  OutcomeCategory,
  RoundResult,
  RunStats,
  Side,
} from '../types/game';
import {
  buildRound,
  MAX_LIVES,
  MAX_ROUNDS,
  pushHistory,
  STARTING_LIVES,
  defaultRng,
  type Rng,
} from './scenarioEngine';
import { applyScore, computeScoreDelta, isGoodOutcome, rarityOf } from './scoringEngine';

export function emptyRunStats(): RunStats {
  return {
    doorsSelected: 0,
    roundsSurvived: 0,
    bestStreak: 0,
    outcomes: emptyCategoryCounts(),
    luckyEscapes: 0,
    disasters: 0,
    legendaryHits: 0,
    doubleOrNothingPlayed: false,
  };
}

export function emptyCategoryCounts(): Record<OutcomeCategory, number> {
  return {
    'lucky-escape': 0,
    'unexpected-reward': 0,
    disaster: 0,
    'funny-surprise': 0,
    'trick-question': 0,
    mystery: 0,
    legendary: 0,
  };
}

export function createInitialState(): GameState {
  return {
    status: 'idle',
    phase: 'choosing',
    paused: false,
    round: null,
    score: 0,
    lives: STARTING_LIVES,
    streak: 0,
    maxLives: MAX_LIVES,
    hintUsed: false,
    secondChanceAvailable: true,
    lastResult: null,
    stats: emptyRunStats(),
    ending: null,
    history: [],
    selectionToken: 0,
  };
}

/** Starts a fresh run and deals round one. */
export function startRun(rng: Rng = defaultRng): GameState {
  const round = buildRound(1, [], rng);
  return {
    ...createInitialState(),
    status: 'playing',
    round,
    history: pushHistory([], round.scenario.id),
  };
}

export interface ChoiceOutcome {
  state: GameState;
  /** Achievement unlocks produced by this choice, for toast animations. */
  unlocks: AchievementUnlock[];
}

function categoryCount(stats: RunStats, category: OutcomeCategory): number {
  return stats.outcomes[category] ?? 0;
}

function evaluateAchievements(
  ctx: AchievementContext,
  unlockedIds: readonly string[],
): AchievementDef[] {
  return ACHIEVEMENTS.filter((a) => !unlockedIds.includes(a.id) && a.condition(ctx));
}

function toUnlock(def: AchievementDef): AchievementUnlock {
  return { id: def.id, name: def.name, description: def.description, emoji: def.emoji };
}

/**
 * Applies the player's door choice. Selection is locked while an outcome
 * animation is in flight, while paused, or when the run is already over.
 */
export function chooseDoor(
  state: GameState,
  side: Side,
  unlockedIds: readonly string[] = [],
): ChoiceOutcome {
  if (state.status !== 'playing' || state.phase !== 'choosing' || state.paused || !state.round) {
    return { state, unlocks: [] };
  }

  const { scenario, special, number } = state.round;
  const outcome = side === 'left' ? scenario.left : scenario.right;

  const scoreDelta = computeScoreDelta({
    outcome,
    scenario,
    special,
    streakBefore: state.streak,
  });

  const nextScore = applyScore(state.score, scoreDelta);
  const good = isGoodOutcome(outcome);
  const nextStreak = good ? state.streak + 1 : 0;

  let nextLives = state.lives;
  let secondChanceUsed = false;
  let secondChanceAvailable = state.secondChanceAvailable;

  if (outcome.lifeDelta < 0) {
    const after = state.lives + outcome.lifeDelta;
    if (after <= 0 && secondChanceAvailable) {
      // The charm absorbs the fatal blow: lose the charm, keep the run alive.
      nextLives = 1;
      secondChanceUsed = true;
      secondChanceAvailable = false;
    } else {
      nextLives = Math.max(after, 0);
    }
  } else if (outcome.lifeDelta > 0) {
    nextLives = Math.min(state.lives + outcome.lifeDelta, state.maxLives);
  }

  const stats: RunStats = {
    ...state.stats,
    doorsSelected: state.stats.doorsSelected + 1,
    bestStreak: Math.max(state.stats.bestStreak, nextStreak),
    outcomes: { ...state.stats.outcomes },
    luckyEscapes: state.stats.luckyEscapes + (outcome.category === 'lucky-escape' ? 1 : 0),
    disasters: state.stats.disasters + (outcome.category === 'disaster' ? 1 : 0),
    legendaryHits:
      state.stats.legendaryHits + (rarityOf(outcome, scenario) === 'legendary' ? 1 : 0),
    doubleOrNothingPlayed:
      state.stats.doubleOrNothingPlayed || special.type === 'double-or-nothing',
  };

  const eliminated = nextLives <= 0;
  const secretEnding = outcome.ending === 'secret';
  const champion = !eliminated && !secretEnding && number >= MAX_ROUNDS;

  let ending: EndingType | null = null;
  if (secretEnding) ending = 'secret';
  else if (eliminated) ending = 'eliminated';
  else if (champion) ending = 'champion';

  const survived = !eliminated;
  if (survived) {
    stats.roundsSurvived = state.stats.roundsSurvived + 1;
  }

  const result: RoundResult = {
    side,
    outcome,
    scoreDelta,
    lifeDelta: eliminated && secondChanceUsed ? 0 : outcome.lifeDelta,
    secondChanceUsed,
    streakAfter: nextStreak,
  };

  const next: GameState = {
    ...state,
    phase: 'revealed',
    score: nextScore,
    lives: nextLives,
    streak: nextStreak,
    secondChanceAvailable,
    lastResult: result,
    stats,
    ending,
    status: ending ? 'over' : 'playing',
    selectionToken: state.selectionToken + 1,
  };

  const ctx: AchievementContext = {
    run: stats,
    score: nextScore,
    rounds: stats.roundsSurvived,
    streak: nextStreak,
    bestStreak: stats.bestStreak,
    lives: nextLives,
    ending,
    lifetime: null,
  };

  const newlyUnlocked = evaluateAchievements(ctx, unlockedIds);
  return { state: next, unlocks: newlyUnlocked.map(toUnlock) };
}

/** Advances to the next round once the player dismisses the outcome card. */
export function continueRun(state: GameState, rng: Rng = defaultRng): GameState {
  if (state.status !== 'playing' || state.phase !== 'revealed' || !state.round) return state;

  const nextNumber = state.round.number + 1;
  const round = buildRound(nextNumber, state.history, rng);

  return {
    ...state,
    phase: 'choosing',
    round,
    history: pushHistory(state.history, round.scenario.id),
    lastResult: null,
  };
}

/** One-time hint for the current round. Locked once used or once chosen. */
export function applyHint(state: GameState): GameState {
  if (state.status !== 'playing' || state.phase !== 'choosing' || state.hintUsed) return state;
  return { ...state, hintUsed: true };
}

export function togglePause(state: GameState): GameState {
  if (state.status !== 'playing') return state;
  return { ...state, paused: !state.paused };
}

export function restartRun(rng: Rng = defaultRng): GameState {
  return startRun(rng);
}

/** Outcome totals across a finished run, for the results screen. */
export function summariseRun(stats: RunStats): { category: OutcomeCategory; count: number }[] {
  return (Object.keys(stats.outcomes) as OutcomeCategory[])
    .map((category) => ({ category, count: categoryCount(stats, category) }))
    .filter((entry) => entry.count > 0)
    .sort((a, b) => b.count - a.count);
}

export function achievementContextFor(
  state: GameState,
  lifetime: LifetimeStats,
): AchievementContext {
  return {
    run: state.stats,
    score: state.score,
    rounds: state.stats.roundsSurvived,
    streak: state.streak,
    bestStreak: state.stats.bestStreak,
    lives: state.lives,
    ending: state.ending,
    lifetime,
  };
}
