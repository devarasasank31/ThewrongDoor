/** Core domain types for THE WRONG DOOR. All game logic is typed through this module. */

export type Side = 'left' | 'right';

export type OutcomeCategory =
  | 'lucky-escape'
  | 'unexpected-reward'
  | 'disaster'
  | 'funny-surprise'
  | 'trick-question'
  | 'mystery'
  | 'legendary';

export type Rarity = 'common' | 'uncommon' | 'rare' | 'legendary';

export type Difficulty = 'easy' | 'medium' | 'hard' | 'chaotic';

/** How a run terminates. `secret` is the rare hidden ending. */
export type EndingType = 'eliminated' | 'champion' | 'secret';

export interface Outcome {
  /** Short, punchy headline shown after the door swings open. */
  title: string;
  /** One or two sentences of comedic payoff. */
  explanation: string;
  category: OutcomeCategory;
  /** Raw score delta contributed by this outcome (may be negative). */
  scoreChange: number;
  /** Lives delta: -1 hurts, +1 restores, 0 is neutral. */
  lifeDelta: number;
  /** Emoji used as the visual reaction. */
  emoji: string;
  /** Per-outcome rarity override; falls back to the scenario rarity. */
  rarity?: Rarity;
  /** When set, surviving this outcome ends the run with this ending. */
  ending?: EndingType;
}

export interface Scenario {
  /** Stable unique identifier, also used for repeat-avoidance. */
  id: string;
  title: string;
  /** One-line premise displayed above the doors. */
  setup: string;
  /** Door copy shown before the player chooses. */
  leftDoor: string;
  rightDoor: string;
  left: Outcome;
  right: Outcome;
  difficulty: Difficulty;
  /** Optional flavour hint surfaced by the one-time hint power-up. */
  hint?: string;
  rarity: Rarity;
}

export type SpecialRoundType = 'normal' | 'mystery' | 'lucky' | 'trap' | 'double-or-nothing';

export interface SpecialRound {
  type: SpecialRoundType;
  /** Side whose door text is hidden (mystery rounds). */
  hiddenSide?: Side;
  /** Side guaranteed to hold a good outcome (lucky rounds). */
  luckySide?: Side;
  /** Side guaranteed to hold a disaster (trap rounds). */
  trapSide?: Side;
  /** Score multiplier applied to the round (double-or-nothing). */
  multiplier: number;
  /** Player-facing announcement copy. */
  label: string;
  description: string;
}

export interface Round {
  /** Monotonically increasing round number, starting at 1. */
  number: number;
  scenario: Scenario;
  special: SpecialRound;
}

export type GamePhase = 'choosing' | 'animating' | 'revealed';

export type GameStatus = 'idle' | 'playing' | 'over';

export interface RoundResult {
  side: Side;
  outcome: Outcome;
  /** Score actually applied after multipliers, streaks and bonuses. */
  scoreDelta: number;
  lifeDelta: number;
  /** True when the second-chance charm absorbed a fatal blow. */
  secondChanceUsed: boolean;
  streakAfter: number;
}

export interface RunStats {
  doorsSelected: number;
  roundsSurvived: number;
  bestStreak: number;
  outcomes: Record<OutcomeCategory, number>;
  luckyEscapes: number;
  disasters: number;
  legendaryHits: number;
  doubleOrNothingPlayed: boolean;
}

export interface GameState {
  status: GameStatus;
  phase: GamePhase;
  paused: boolean;
  round: Round | null;
  score: number;
  lives: number;
  streak: number;
  maxLives: number;
  hintUsed: boolean;
  secondChanceAvailable: boolean;
  /** Last round's result, present once the outcome card is on screen. */
  lastResult: RoundResult | null;
  stats: RunStats;
  ending: EndingType | null;
  /** Scenario ids already seen this run, used for repeat avoidance. */
  history: string[];
  /** Monotonic token used to guard against stale/duplicate selections. */
  selectionToken: number;
}

export interface AchievementDef {
  id: string;
  name: string;
  description: string;
  emoji: string;
  /** Pure predicate evaluated against a snapshot of run + lifetime stats. */
  condition: (ctx: AchievementContext) => boolean;
}

export interface AchievementContext {
  run: RunStats;
  score: number;
  rounds: number;
  streak: number;
  bestStreak: number;
  lives: number;
  ending: EndingType | null;
  /** Lifetime totals; null while a run is still in progress. */
  lifetime: LifetimeStats | null;
}

export interface LifetimeStats {
  version: number;
  bestScore: number;
  totalGames: number;
  totalRounds: number;
  totalDoors: number;
  bestStreak: number;
  outcomes: Record<OutcomeCategory, number>;
  achievements: string[];
  soundEnabled: boolean;
}

export interface AchievementUnlock {
  id: string;
  name: string;
  description: string;
  emoji: string;
}

export type ShareStatus = 'shared' | 'copied' | 'failed';

export interface GameOverSummary {
  score: number;
  rounds: number;
  bestStreak: number;
  lives: number;
  ending: EndingType;
  runStats: RunStats;
  achievements: AchievementUnlock[];
}
